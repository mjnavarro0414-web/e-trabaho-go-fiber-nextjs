package server

import (
	"errors"
	"log/slog"
	"time"

	"github.com/gofiber/fiber/v3"

	"github.com/etrabaho-backend/fiber-api/internal/apperr"
	"github.com/etrabaho-backend/fiber-api/internal/auth"
)

// statusFor is the one place an apperr kind becomes an HTTP status.
var statusFor = []struct {
	kind   error
	status int
}{
	{apperr.ErrInvalid, fiber.StatusBadRequest},
	{apperr.ErrNotFound, fiber.StatusNotFound},
	{apperr.ErrConflict, fiber.StatusConflict},
	{apperr.ErrForbidden, fiber.StatusForbidden},
}

// errorHandler renders every error as {"error": "..."}. Fiber errors and
// apperr errors keep their status and message; anything else is a bug: it is
// logged with the request ID and the caller gets a generic 500.
func errorHandler(log *slog.Logger) fiber.ErrorHandler {
	return func(c fiber.Ctx, err error) error {
		var fe *fiber.Error
		if errors.As(err, &fe) {
			return c.Status(fe.Code).JSON(fiber.Map{"error": fe.Message})
		}
		for _, s := range statusFor {
			if !errors.Is(err, s.kind) {
				continue
			}
			// Show the apperr message, never err.Error(): a module may have
			// wrapped it with internal context ("load plot 12: note not found").
			body := fiber.Map{"error": s.kind.Error()}
			var ae *apperr.Error
			if errors.As(err, &ae) {
				body["error"] = ae.Message
				if len(ae.Fields) > 0 {
					body["fields"] = ae.Fields
				}
			}
			return c.Status(s.status).JSON(body)
		}
		log.ErrorContext(c.Context(), "unhandled error",
			slog.String("request_id", c.GetRespHeader(fiber.HeaderXRequestID)),
			slog.String("path", c.Path()), slog.Any("err", err))
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "internal server error"})
	}
}

// requestLogger writes one structured line per request, with the real status.
func requestLogger(log *slog.Logger) fiber.Handler {
	return func(c fiber.Ctx) error {
		start := time.Now()
		if err := c.Next(); err != nil {
			if herr := c.App().Config().ErrorHandler(c, err); herr != nil {
				_ = c.SendStatus(fiber.StatusInternalServerError)
			}
		}
		status := c.Response().StatusCode()
		level := slog.LevelInfo
		if status >= fiber.StatusInternalServerError {
			level = slog.LevelError
		}
		attrs := []slog.Attr{
			slog.String("request_id", c.GetRespHeader(fiber.HeaderXRequestID)),
			slog.String("method", c.Method()),
			slog.String("path", c.Path()),
			slog.Int("status", status),
			slog.Float64("duration_ms", float64(time.Since(start).Microseconds())/1000),
		}
		if id := auth.CurrentIdentity(c); id != nil {
			attrs = append(attrs, slog.String("user_id", id.UserID))
		}
		log.LogAttrs(c.Context(), level, "request", attrs...)
		return nil
	}
}
