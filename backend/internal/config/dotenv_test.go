package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadDotEnv(t *testing.T) {
	path := filepath.Join(t.TempDir(), ".env")
	content := "# comment\n\nPLAIN=one\nQUOTED=\"postgresql://u:p@h/db?a=1&b=2\"\nSINGLE='two'\nexport EXPORTED=three\nPRESET=from-file\n"
	if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	for _, k := range []string{"PLAIN", "QUOTED", "SINGLE", "EXPORTED"} {
		t.Setenv(k, "") // registers cleanup
		os.Unsetenv(k)
	}
	t.Setenv("PRESET", "from-shell")

	if err := loadDotEnv(path); err != nil {
		t.Fatal(err)
	}
	want := map[string]string{
		"PLAIN":    "one",
		"QUOTED":   "postgresql://u:p@h/db?a=1&b=2",
		"SINGLE":   "two",
		"EXPORTED": "three",
		"PRESET":   "from-shell", // the shell wins over the file
	}
	for k, v := range want {
		if got := os.Getenv(k); got != v {
			t.Errorf("%s = %q, want %q", k, got, v)
		}
	}

	if err := loadDotEnv(filepath.Join(t.TempDir(), "missing.env")); err != nil {
		t.Errorf("missing file should be ignored, got %v", err)
	}
}
