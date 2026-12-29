package config

import (
	"strings"
	"testing"
)

func setValid(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgres://user@localhost/db")
	t.Setenv("AUTH_ISSUER", "https://example.com")
	t.Setenv("AUTH_AUDIENCE", "fiber-api")
}

func TestJWKSMustBeHTTPSInProduction(t *testing.T) {
	setValid(t)
	t.Setenv("APP_ENV", "production")
	t.Setenv("AUTH_JWKS_URL", "http://example.com/api/auth/jwks")
	if _, err := Load(); err == nil || !strings.Contains(err.Error(), "https://") {
		t.Fatalf("http JWKS in production: err = %v, want an https error", err)
	}

	t.Setenv("AUTH_JWKS_URL", "https://example.com/api/auth/jwks")
	if _, err := Load(); err != nil {
		t.Fatalf("https JWKS in production: %v", err)
	}
}

func TestJWKSMayBeHTTPInDevelopment(t *testing.T) {
	setValid(t)
	t.Setenv("APP_ENV", "development")
	t.Setenv("AUTH_JWKS_URL", "http://localhost:3000/api/auth/jwks")
	if _, err := Load(); err != nil {
		t.Fatalf("http JWKS in development: %v", err)
	}
}

func TestProxyAndPublicLimit(t *testing.T) {
	setValid(t)
	t.Setenv("APP_ENV", "development")
	t.Setenv("AUTH_JWKS_URL", "http://localhost:3000/api/auth/jwks")
	t.Setenv("TRUST_PROXY", "true")
	t.Setenv("PUBLIC_RATE_LIMIT", "30")
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.TrustProxy || cfg.PublicRateLimit != 30 {
		t.Errorf("got TrustProxy=%v PublicRateLimit=%d", cfg.TrustProxy, cfg.PublicRateLimit)
	}

	t.Setenv("TRUST_PROXY", "yes please")
	if _, err := Load(); err == nil {
		t.Error("TRUST_PROXY=yes please should be refused")
	}
}
