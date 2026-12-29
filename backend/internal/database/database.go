// Package database owns the Postgres connection pool and schema migrations.
package database

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	connectAttempts = 15
	connectDelay    = 2 * time.Second
)

// Connect opens a pool and waits for Postgres to accept connections (Neon may
// need a moment to wake a suspended compute). Use Neon's pooled URL: this API
// uses only protocol-level prepared statements, which the pooler supports.
//
// Session settings sent at connect time are not applied through the pooler, so
// set timeouts on the database role instead, once, in the Neon SQL editor:
//
//	ALTER ROLE ecemetery_api SET statement_timeout = '10s';
func Connect(ctx context.Context, url string) (*pgxpool.Pool, error) {
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		return nil, fmt.Errorf("parse DATABASE_URL: %w", err)
	}
	cfg.MaxConnLifetime = time.Hour
	// Close idle connections before Neon scales the compute to zero (after
	// 5 minutes idle by default), so requests never get a dead connection.
	// MinConns stays 0: an idle API holds no connections and Neon can sleep.
	cfg.MaxConnIdleTime = 4 * time.Minute
	cfg.HealthCheckPeriod = time.Minute

	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, fmt.Errorf("create pool: %w", err)
	}

	for attempt := 1; ; attempt++ {
		pingCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		err = pool.Ping(pingCtx)
		cancel()
		if err == nil {
			return pool, nil
		}
		if attempt == connectAttempts {
			pool.Close()
			return nil, fmt.Errorf("database unreachable after %d attempts: %w", attempt, err)
		}
		slog.Warn("waiting for database", "attempt", attempt, "err", err)

		select {
		case <-ctx.Done():
			pool.Close()
			return nil, ctx.Err()
		case <-time.After(connectDelay):
		}
	}
}
