// Package handler holds example endpoints. Replace them with your own; the
// pattern (read auth.CurrentIdentity, never trust IDs from the request body)
// is what matters.
package handler

import (
	"github.com/gofiber/fiber/v3"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/etrabaho-backend/fiber-api/internal/auth"
)

type Handler struct{ db *pgxpool.Pool }

func New(db *pgxpool.Pool) *Handler { return &Handler{db: db} }

// Me returns who the token says the caller is.
// GET /api/me (any signed-in user)
func (h *Handler) Me(c fiber.Ctx) error {
	return c.JSON(auth.CurrentIdentity(c))
}

// AdminOverview is an example admin-only endpoint.
// GET /api/admin/overview (admin, owner; role re-checked in the database)
func (h *Handler) AdminOverview(c fiber.Ctx) error {
	var total, suspended int
	err := h.db.QueryRow(c.Context(),
		`SELECT count(*), count(*) FILTER (WHERE banned IS TRUE) FROM "user"`,
	).Scan(&total, &suspended)
	if err != nil {
		return err
	}
	return c.JSON(fiber.Map{"users": total, "suspended": suspended, "checked_by": auth.CurrentIdentity(c)})
}

// OwnerOverview is an example owner-only endpoint.
// GET /api/owner/overview (owner; role re-checked in the database)
func (h *Handler) OwnerOverview(c fiber.Ctx) error {
	rows, err := h.db.Query(c.Context(),
		`SELECT coalesce(role, 'user'), count(*) FROM "user" GROUP BY 1 ORDER BY 1`)
	if err != nil {
		return err
	}
	defer rows.Close()
	byRole := map[string]int{}
	for rows.Next() {
		var role string
		var n int
		if err := rows.Scan(&role, &n); err != nil {
			return err
		}
		byRole[role] = n
	}
	if err := rows.Err(); err != nil {
		return err
	}
	return c.JSON(fiber.Map{"users_by_role": byRole})
}
