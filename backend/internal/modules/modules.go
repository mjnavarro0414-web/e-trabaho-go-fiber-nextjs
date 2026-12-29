package modules

import (
	"io/fs"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/limiter"

	"github.com/etrabaho-backend/fiber-api/internal/auth"
)

type Router struct {
	API, Admin, Owner, Public *fiber.App

	FreshUser fiber.Handler
}

func PerUser(max int, duration time.Duration) fiber.Handler {
	return limiter.New(limiter.Config{
		Max:        max,
		Expiration: duration,
		KeyGenerator: func(c fiber.Ctx) string {
			return auth.CurrentIdentity(c).UserID
		},
		LimitReached: func(c fiber.Ctx) error {
			return fiber.NewError(fiber.StatusTooManyRequests, "rate limit exceeded")
		},
	})
}

type Module interface {
	Name () string

	Migrations() fs.FS

	Router() *Router
}