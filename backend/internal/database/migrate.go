package database

import (
	"context"
	"fmt"
	"io/fs"
	"regexp"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var migrationName = regexp.MustCompile(`^\d{4}_[a-z0-9_]+\.sql$`)

// Different from the frontend's lock (7262391841), which guards the auth
// tables; the two never touch the same tables.
const migrationLockID int64 = 7_262_391_842

// MigrationFiles lists the SQL files at the root of files, in apply order.
// A .sql file with a malformed name is an error rather than silently skipped.
func MigrationFiles(files fs.FS) ([]string, error) {
	entries, err := fs.ReadDir(files, ".")
	if err != nil {
		return nil, err
	}
	var names []string
	for _, e := range entries { // fs.ReadDir returns entries sorted by name
		if e.IsDir() || !strings.HasSuffix(e.Name(), ".sql") {
			continue
		}
		if !migrationName.MatchString(e.Name()) {
			return nil, fmt.Errorf("migration %q: name it like 0001_create_things.sql", e.Name())
		}
		names = append(names, e.Name())
	}
	return names, nil
}

// Migrate applies a module's pending SQL files and records them in
// api.migrations. Returns the versions applied.
//
// All of a module's pending files run in one transaction under a
// transaction-level advisory lock. That works through Neon's pooler (unlike a
// session-level lock), stops two starting instances from migrating at once,
// and means a failing file leaves nothing half-applied.
//
// Rules: never edit a file that has been applied anywhere; add the next one.
func Migrate(ctx context.Context, pool *pgxpool.Pool, module string, files fs.FS) ([]string, error) {
	if files == nil {
		return nil, nil
	}
	names, err := MigrationFiles(files)
	if err != nil || len(names) == 0 {
		return nil, err
	}

	tx, err := pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }() // no-op after Commit

	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock($1)`, migrationLockID); err != nil {
		return nil, fmt.Errorf("migration lock: %w", err)
	}
	// The bookkeeping lives in the API's own "api" schema, not in public: the
	// API's database role may create schemas but not tables in public, which
	// belongs to the frontend.
	if _, err := tx.Exec(ctx, `CREATE SCHEMA IF NOT EXISTS api;
	CREATE TABLE IF NOT EXISTS api.migrations (
		module     text        NOT NULL,
		version    text        NOT NULL,
		applied_at timestamptz NOT NULL DEFAULT now(),
		PRIMARY KEY (module, version)
	)`); err != nil {
		return nil, err
	}

	rows, err := tx.Query(ctx, `SELECT version FROM api.migrations WHERE module = $1`, module)
	if err != nil {
		return nil, err
	}
	versions, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	done := make(map[string]bool, len(versions))
	for _, v := range versions {
		done[v] = true
	}

	var applied []string
	for _, name := range names {
		version := strings.TrimSuffix(name, ".sql")
		if done[version] {
			continue
		}
		sql, err := fs.ReadFile(files, name)
		if err != nil {
			return nil, err
		}
		// No arguments, so pgx uses the simple protocol: a file may hold
		// several statements.
		if _, err := tx.Exec(ctx, string(sql)); err != nil {
			return nil, fmt.Errorf("migration %s/%s: %w", module, name, err)
		}
		if _, err := tx.Exec(ctx,
			`INSERT INTO api.migrations (module, version) VALUES ($1, $2)`, module, version,
		); err != nil {
			return nil, err
		}
		applied = append(applied, version)
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return applied, nil
}
