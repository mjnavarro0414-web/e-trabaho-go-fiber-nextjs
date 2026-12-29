// Package server builds the Fiber app.
package server

import (
	"context"
	"log/slog"
	"runtime/debug"
	"strings"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/helmet"
	"github.com/gofiber/fiber/v3/middleware/limiter"
	"github.com/gofiber/fiber/v3/middleware/recover"
	"github.com/gofiber/fiber/v3/middleware/requestid"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/etrabaho-backend/fiber-api/internal/auth"
	"github.com/etrabaho-backend/fiber-api/internal/handler"
	// "github.com/etrabaho-backend/fiber-api/internal/modules"
)

type Deps struct {
	Log       *slog.Logger
	Pool      *pgxpool.Pool
	Verifier  *auth.Verifier
	Users     auth.UserStore
	RateLimit int
	// PublicRateLimit is requests per minute per client IP on the routes that
	// need no login.
	PublicRateLimit int
	// TrustProxy: the API sits behind a proxy on a private network (Render),
	// so the client's IP is read from X-Forwarded-For.
	TrustProxy bool
	// Modules    []modules.Module
}

func New(d Deps) *fiber.App {
	cfg := fiber.Config{
		AppName:      "fiber-api",
		ErrorHandler: errorHandler(d.Log),
		BodyLimit:    1 << 20,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}
	if d.TrustProxy {
		// Only requests arriving from a private address (the platform's own
		// proxy) may set the client IP; anyone else's header is ignored.
		cfg.TrustProxy = true
		cfg.TrustProxyConfig = fiber.TrustProxyConfig{Private: true, Loopback: true}
		cfg.ProxyHeader = fiber.HeaderXForwardedFor
		cfg.EnableIPValidation = true
	}
	app := fiber.New(cfg)

	app.Use(requestid.New())
	app.Use(requestLogger(d.Log))
	app.Use(recover.New(recover.Config{
		EnableStackTrace: true,
		StackTraceHandler: func(c fiber.Ctx, e any) {
			d.Log.Error("panic", slog.Any("panic", e), slog.String("stack", string(debug.Stack())))
		},
	}))
	app.Use(helmet.New())

	app.Get("/health", func(c fiber.Ctx) error { return c.JSON(fiber.Map{"status": "ok"}) })
	app.Get("/ready", func(c fiber.Ctx) error {
		ctx, cancel := context.WithTimeout(c.Context(), 2*time.Second)
		defer cancel()
		if err := d.Pool.Ping(ctx); err != nil {
			return fiber.NewError(fiber.StatusServiceUnavailable, "database unavailable")
		}
		return c.JSON(fiber.Map{"status": "ready"})
	})

	// Routes that need no login are limited per client IP. /api is limited
	// per user below instead: all of its traffic comes from the Next.js
	// server's address, so an IP limit there would be shared by everyone.
	app.Use(limiter.New(limiter.Config{
		Max:        d.PublicRateLimit,
		Expiration: time.Minute,
		Next: func(c fiber.Ctx) bool {
			p := c.Path()
			return p == "/api" || strings.HasPrefix(p, "/api/") || p == "/health" || p == "/ready"
		},
		LimitReached: func(c fiber.Ctx) error {
			return fiber.NewError(fiber.StatusTooManyRequests, "too many requests, please try again later")
		},
	}))

	h := handler.New(d.Pool)

	// Every /api route needs a valid token; limits are per user, since all
	// traffic arrives from the Next.js server's IP.
	api := app.Group("/api", d.Verifier.Authenticate(), limiter.New(limiter.Config{
		Max:        d.RateLimit,
		Expiration: time.Minute,
		KeyGenerator: func(c fiber.Ctx) string {
			return auth.CurrentIdentity(c).UserID
		},
		LimitReached: func(c fiber.Ctx) error {
			return fiber.NewError(fiber.StatusTooManyRequests, "too many requests, please try again later")
		},
	}))
	api.Get("/me", h.Me)

	// The office's day-to-day work (burial records, payment review, crew jobs).
	fresh := auth.RequireFreshUser(d.Users)
	// staff := api.Group("/staff", fresh, auth.RequireRole("staff", "admin", "owner"))

	admin := api.Group("/admin", fresh, auth.RequireRole("admin", "owner"))
	admin.Get("/overview", h.AdminOverview)

	owner := api.Group("/owner", fresh, auth.RequireRole("owner"))
	owner.Get("/overview", h.OwnerOverview)

	// Feature modules add their routes to the same groups, so they inherit
	// the token check, rate limit and role checks above.
	// routers := modules.Routers{API: api, Staff: staff, Admin: admin, Owner: owner, Public: app, FreshUser: fresh}
	// for _, m := range d.Modules {
	// 	m.Routes(routers)
	// }

	app.Use(func(c fiber.Ctx) error { return fiber.NewError(fiber.StatusNotFound, "route not found") })
	return app
}
