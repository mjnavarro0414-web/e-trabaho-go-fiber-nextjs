package auth

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PGUserStore struct {
	db *pgxpool.Pool
}

func NewPGUserStore(db *pgxpool.Pool) *PGUserStore {
	return &PGUserStore{db: db}
}

func (s *PGUserStore) Status(ctx context.Context, userID string) (UserStatus, error) {
	var (
		st     UserStatus
		role   *string
		banned *bool
	)
	err := s.db.QueryRow(ctx,
		`SELECT role, banned, ban_expires FROM "user" WHERE id = $1`, userID,
	).Scan(&role, &banned, &st.BanExpires)
	if errors.Is(err, pgx.ErrNoRows) {
		return UserStatus{}, ErrUserNotFound
	}
	if err != nil {
		return UserStatus{}, err
	}
	if role != nil {
		st.Role = *role
	}
	st.Banned = banned != nil && *banned
	return st, nil
}
