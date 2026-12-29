package auth

import (
	"context"
	"errors"
	"log/slog"
	"strings"
	"time"

	"github.com/gofiber/fiber/v3"
)

var (
	errUnauthorized = fiber.NewError(fiber.StatusUnauthorized, "authentication required")
	errForbidden    = fiber.NewError(fiber.StatusForbidden, "you do not have permission to do this")
	errSuspended    = fiber.NewError(fiber.StatusForbidden, "account is suspended")
)

const localsIdentity = "auth.identity"

// Identity is the authenticated caller, available to handlers.
type Identity struct {
	UserID    string    `json:"user_id"`
	Role      string    `json:"role"`
	ExpiresAt time.Time `json:"token_expires_at"`
	// Fresh is true when Role was re-read from the database in this request.
	Fresh bool `json:"role_checked_in_database"`
}

// CurrentIdentity returns the caller set by Authenticate, or nil.
func CurrentIdentity(c fiber.Ctx) *Identity {
	id, _ := c.Locals(localsIdentity).(*Identity)
	return id
}

// Authenticate requires "Authorization: Bearer <Better Auth JWT>".
// It does no database work: tokens are trusted until they expire (15m).
func (v *Verifier) Authenticate() fiber.Handler {
	return func(c fiber.Ctx) error {
		h := c.Get(fiber.HeaderAuthorization)
		if len(h) < 8 || !strings.EqualFold(h[:7], "bearer ") {
			slog.DebugContext(c.Context(), "token rejected", slog.String("reason", "missing bearer token"))
			return errUnauthorized
		}
		claims, err := v.Verify(strings.TrimSpace(h[7:]))
		if err != nil {
			// The client only ever sees "authentication required"; the reason
			// (bad issuer, audience, expiry, unknown key...) goes to the log.
			slog.DebugContext(c.Context(), "token rejected", slog.String("reason", err.Error()))
			return errUnauthorized
		}
		c.Locals(localsIdentity, &Identity{
			UserID:    claims.Subject,
			Role:      claims.Role,
			ExpiresAt: claims.ExpiresAt.Time,
		})
		return c.Next()
	}
}

// UserStatus is the part of the user record that matters for access.
type UserStatus struct {
	Role       string
	Banned     bool
	BanExpires *time.Time
}

// Suspended reports whether a ban is in effect at time now.
func (s UserStatus) Suspended(now time.Time) bool {
	return s.Banned && (s.BanExpires == nil || s.BanExpires.After(now))
}

var ErrUserNotFound = errors.New("user not found")

// UserStore reads user status from the database Better Auth writes to.
type UserStore interface {
	Status(ctx context.Context, userID string) (UserStatus, error)
}

// RequireFreshUser re-reads the user from the database. Use it on sensitive
// routes: a banned user or a revoked role is rejected immediately instead of
// when their token expires. Run it after Authenticate and before RequireRole.
func RequireFreshUser(store UserStore) fiber.Handler {
	return func(c fiber.Ctx) error {
		id := CurrentIdentity(c)
		if id == nil {
			return errUnauthorized
		}
		st, err := store.Status(c.Context(), id.UserID)
		if errors.Is(err, ErrUserNotFound) {
			return errUnauthorized
		}
		if err != nil {
			return err
		}
		if st.Suspended(time.Now()) {
			return errSuspended
		}
		id.Role = st.Role
		id.Fresh = true
		return c.Next()
	}
}

// RequireRole allows the request only if the caller has one of roles.
func RequireRole(roles ...string) fiber.Handler {
	return func(c fiber.Ctx) error {
		id := CurrentIdentity(c)
		if id == nil {
			return errUnauthorized
		}
		if !hasRole(id.Role, roles) {
			return errForbidden
		}
		return c.Next()
	}
}
