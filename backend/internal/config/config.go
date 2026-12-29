// Package config loads and validates settings from environment variables.
package config

import (
	"errors"
	"fmt"
	"log/slog"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Env      string
	Port     string
	LogLevel slog.Level

	DatabaseURL string

	// Where Better Auth publishes its public keys, e.g.
	// http://frontend:3000/api/auth/jwks (internal URL is fine).
	JWKSURL string
	// Must match Better Auth's jwt.issuer / jwt.audience settings.
	Issuer   string
	Audience string

	RateLimit       int // requests per minute per user
	PublicRateLimit int // requests per minute per client IP, on routes with no login
	// TrustProxy: running behind a platform proxy (Render), so the client IP
	// comes from X-Forwarded-For, set only by that proxy.
	TrustProxy      bool
	ShutdownTimeout time.Duration
}

// Load reads the environment and reports every problem at once.
func Load() (*Config, error) {
	if err := loadDotEnv(".env"); err != nil {
		return nil, fmt.Errorf("read .env: %w", err)
	}

	var errs []error
	fail := func(format string, a ...any) { errs = append(errs, fmt.Errorf(format, a...)) }
	get := func(k, def string) string {
		if v, ok := os.LookupEnv(k); ok {
			return strings.TrimSpace(v)
		}
		return def
	}

	cfg := &Config{
		Env:         get("APP_ENV", "production"),
		Port:        get("PORT", "8080"),
		DatabaseURL: get("DATABASE_URL", ""),
		JWKSURL:     get("AUTH_JWKS_URL", ""),
		Issuer:      get("AUTH_ISSUER", ""),
		Audience:    get("AUTH_AUDIENCE", ""),
	}

	if err := cfg.LogLevel.UnmarshalText([]byte(get("LOG_LEVEL", "info"))); err != nil {
		fail("LOG_LEVEL must be debug, info, warn or error")
	}
	n, err := strconv.Atoi(get("RATE_LIMIT", "300"))
	if err != nil || n < 1 {
		fail("RATE_LIMIT must be a positive integer")
	}
	cfg.RateLimit = n
	n, err = strconv.Atoi(get("PUBLIC_RATE_LIMIT", "60"))
	if err != nil || n < 1 {
		fail("PUBLIC_RATE_LIMIT must be a positive integer")
	}
	cfg.PublicRateLimit = n
	if cfg.TrustProxy, err = strconv.ParseBool(get("TRUST_PROXY", "false")); err != nil {
		fail("TRUST_PROXY must be true or false")
	}
	d, err := time.ParseDuration(get("SHUTDOWN_TIMEOUT", "10s"))
	if err != nil {
		fail("SHUTDOWN_TIMEOUT must be a duration like 10s")
	}
	cfg.ShutdownTimeout = d

	if cfg.DatabaseURL == "" {
		fail("DATABASE_URL is required")
	}
	if u, err := url.Parse(cfg.JWKSURL); err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
		fail("AUTH_JWKS_URL must be an http(s) URL, e.g. http://frontend:3000/api/auth/jwks")
	} else if cfg.Env == "production" && u.Scheme != "https" {
		// Over plain HTTP, anyone on the path could swap in their own keys and
		// then sign any token they like, an owner's included.
		fail("AUTH_JWKS_URL must use https:// when APP_ENV is production")
	}
	if cfg.Issuer == "" {
		fail("AUTH_ISSUER is required (your site URL, same as BETTER_AUTH_URL)")
	}
	if cfg.Audience == "" {
		fail("AUTH_AUDIENCE is required (same value as the frontend's AUTH_AUDIENCE)")
	}
	if err := errors.Join(errs...); err != nil {
		return nil, err
	}
	return cfg, nil
}
