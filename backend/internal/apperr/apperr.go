// Package apperr holds the errors modules return for problems the caller
// caused. The server's error handler turns each kind into an HTTP status, so
// modules never deal with status codes:
//
//	apperr.Invalid("a note can't be empty")  → 400 with that message
//	apperr.NotFound("note")                  → 404 "note not found"
//	apperr.Conflict("plot is already taken") → 409 with that message
//	apperr.ErrForbidden                      → 403
//
// Any other error is treated as a bug: logged, and answered with a generic 500,
// so internal details never reach the caller.
package apperr

import (
	"errors"
	"fmt"
)

var (
	ErrInvalid   = errors.New("invalid input")
	ErrNotFound  = errors.New("not found")
	ErrConflict  = errors.New("conflict")
	ErrForbidden = errors.New("you do not have permission to do this")
)

// Error is a caller-facing error: Kind decides the status, Message is shown
// to the caller as-is, so it must never contain internal details. Fields, when
// set, says which input fields are wrong ({"last_name": "Enter a surname."}),
// so a form can highlight them.
type Error struct {
	Kind    error
	Message string
	Fields  map[string]string
}

func (e *Error) Error() string { return e.Message }
func (e *Error) Unwrap() error { return e.Kind }

// Invalid reports bad input. The message is shown to the caller.
func Invalid(format string, a ...any) error {
	return &Error{Kind: ErrInvalid, Message: fmt.Sprintf(format, a...)}
}

// InvalidFields reports bad input field by field. Message is the summary
// ("Check the highlighted fields."); fields maps each JSON field name to what
// is wrong with it. Returns nil when fields is empty, so a validator can end
// with `return apperr.InvalidFields(msg, problems)`.
func InvalidFields(message string, fields map[string]string) error {
	if len(fields) == 0 {
		return nil
	}
	return &Error{Kind: ErrInvalid, Message: message, Fields: fields}
}

// NotFound reports a missing thing, named for the message: NotFound("note")
// gives "note not found". Use it for other people's records too, so callers
// can't tell whether something exists if it isn't theirs.
func NotFound(what string) error {
	return &Error{Kind: ErrNotFound, Message: what + " not found"}
}

// Conflict reports a request that clashes with the current state, such as a
// plot that is already reserved. The message is shown to the caller.
func Conflict(format string, a ...any) error {
	return &Error{Kind: ErrConflict, Message: fmt.Sprintf(format, a...)}
}
