// Package auth verifies Better Auth JWTs and enforces roles.
//
// Better Auth (in the Next.js app) signs short-lived tokens with an Ed25519
// private key and publishes the public keys as a JWKS. This API only ever sees
// public keys: it can check tokens but never create them.
package auth

import (
	"context"
	"errors"
	"log/slog"
	"strings"
	"time"

	"github.com/MicahParks/keyfunc/v3"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/time/rate"
)

// maxTokenBytes rejects absurd inputs before any parsing work.
const maxTokenBytes = 8 << 10

// Claims is the token payload. Role is added by definePayload in the
// frontend's auth config; Subject is the Better Auth user ID.
type Claims struct {
	Role string `json:"role"`
	jwt.RegisteredClaims
}

// Verifier checks signature, algorithm, issuer, audience and expiry.
type Verifier struct {
	keyfunc  jwt.Keyfunc
	issuer   string
	audience string
	now      func() time.Time
}

// NewVerifier fetches and caches the JWKS. Keys are refreshed every hour and
// when a token arrives with an unknown key ID (after a key rotation), at most
// once per 30 seconds so random key IDs can't be used to flood the frontend.
// It does not fail if the frontend is still starting; the first token with an
// unknown key ID triggers a fetch.
func NewVerifier(ctx context.Context, jwksURL, issuer, audience string) (*Verifier, error) {
	kf, err := keyfunc.NewDefaultOverrideCtx(ctx, []string{jwksURL}, keyfunc.Override{
		HTTPTimeout:       10 * time.Second,
		RefreshInterval:   time.Hour,
		RefreshUnknownKID: rate.NewLimiter(rate.Every(30*time.Second), 1),
		RateLimitWaitMax:  time.Second,
		RefreshErrorHandlerFunc: func(u string) func(context.Context, error) {
			return func(ctx context.Context, err error) {
				slog.WarnContext(ctx, "JWKS refresh failed", slog.String("url", u), slog.Any("err", err))
			}
		},
	})
	if err != nil {
		return nil, err
	}
	return newVerifier(kf.Keyfunc, issuer, audience), nil
}

func newVerifier(kf jwt.Keyfunc, issuer, audience string) *Verifier {
	return &Verifier{keyfunc: kf, issuer: issuer, audience: audience, now: time.Now}
}

// Verify returns the claims of a valid token.
func (v *Verifier) Verify(raw string) (*Claims, error) {
	if raw == "" || len(raw) > maxTokenBytes {
		return nil, errors.New("token missing or too large")
	}
	claims := &Claims{}
	_, err := jwt.ParseWithClaims(raw, claims, v.keyfunc,
		// Only EdDSA: blocks "none" and the HS256-with-public-key trick.
		jwt.WithValidMethods([]string{jwt.SigningMethodEdDSA.Alg()}),
		jwt.WithIssuer(v.issuer),
		jwt.WithAudience(v.audience),
		jwt.WithExpirationRequired(),
		jwt.WithIssuedAt(),
		jwt.WithLeeway(30*time.Second),
		jwt.WithTimeFunc(v.now),
	)
	if err != nil {
		return nil, err
	}
	if claims.Subject == "" {
		return nil, errors.New("token has no subject")
	}
	return claims, nil
}

// hasRole supports Better Auth's comma-separated multi-role values.
func hasRole(value string, allowed []string) bool {
	for _, r := range strings.Split(value, ",") {
		for _, a := range allowed {
			if strings.TrimSpace(r) == a {
				return true
			}
		}
	}
	return false
}
