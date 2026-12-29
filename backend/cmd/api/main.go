package main

import (
	"context"
	"flag"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/etrabaho-backend/fiber-api/internal/auth"
	"github.com/etrabaho-backend/fiber-api/internal/config"
	"github.com/etrabaho-backend/fiber-api/internal/database"

	"github.com/etrabaho-backend/fiber-api/internal/modules"
	// "github.com/etrabaho-backend/fiber-api/internal/modules/burials"
	// "github.com/etrabaho-backend/fiber-api/internal/modules/plots"
	// "github.com/etrabaho-backend/fiber-api/internal/modules/reservations"
	// "github.com/etrabaho-backend/fiber-api/internal/modules/services"
	"github.com/etrabaho-backend/fiber-api/internal/server"
)

func main() {
	healthcheck := flag.Bool("healthcheck", false, "probe /health on the local server and exit")
	flag.Parse()
	if *healthcheck {
		os.Exit(probeHealth())
	}

	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	if err := run(); err != nil {
		slog.Error("fatal", slog.Any("err", err))
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return fmt.Errorf("invalid configuration:\n%w", err)
	}
	log := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: cfg.LogLevel}))
	slog.SetDefault(log)

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := database.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	verifier, err := auth.NewVerifier(ctx, cfg.JWKSURL, cfg.Issuer, cfg.Audience)
	if err != nil {
		return fmt.Errorf("JWKS setup: %w", err)
	}

	// Feature modules. Add new ones here; each brings its own routes and tables.
	plotsMod := plots.New(pool)
	burialsMod := burials.New(pool, plotsMod)
	mods := []modules.Module{
		plotsMod,
		burialsMod,
		reservations.New(pool, plotsMod, burialsMod),
		services.New(pool),
	}
	if err := migrate(ctx, log, pool, mods); err != nil {
		return err
	}

	app := server.New(server.Deps{
		Log: log, Pool: pool, Verifier: verifier,
		Users: auth.NewPGUserStore(pool), RateLimit: cfg.RateLimit,
		PublicRateLimit: cfg.PublicRateLimit, TrustProxy: cfg.TrustProxy,
		Modules: mods,
	})

	listenErr := make(chan error, 1)
	go func() { listenErr <- app.Listen(":" + cfg.Port) }()
	log.Info("server started", slog.String("port", cfg.Port), slog.String("jwks", cfg.JWKSURL))

	select {
	case err := <-listenErr:
		return fmt.Errorf("listen: %w", err)
	case <-ctx.Done():
	}
	log.Info("shutting down", slog.String("timeout", cfg.ShutdownTimeout.String()))
	if err := app.ShutdownWithTimeout(cfg.ShutdownTimeout); err != nil {
		return fmt.Errorf("shutdown: %w", err)
	}
	log.Info("shutdown complete")
	return nil
}

func migrate(ctx context.Context, log *slog.Logger, pool *pgxpool.Pool, mods []modules.Module) error {
	seen := map[string]bool{}
	for _, m := range mods {
		if seen[m.Name()] {
			return fmt.Errorf("two modules are named %q", m.Name())
		}
		seen[m.Name()] = true
		applied, err := database.Migrate(ctx, pool, m.Name(), m.Migrations())
		if err != nil {
			return fmt.Errorf("migrate %s: %w", m.Name(), err)
		}
		for _, v := range applied {
			log.Info("migration applied", slog.String("module", m.Name()), slog.String("version", v))
		}
	}
	return nil
}

func probeHealth() int {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	client := http.Client{Timeout: 3 * time.Second}
	resp, err := client.Get("http://127.0.0.1:" + port + "/health")
	if err != nil {
		return 1
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return 1
	}
	return 0
}
