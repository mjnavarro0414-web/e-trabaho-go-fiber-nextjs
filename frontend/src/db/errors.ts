import "server-only";

/**
 * Whether a query failed on a unique constraint or index, optionally a given
 * one. Drizzle wraps the driver's error, so the Postgres code is looked for
 * along the cause chain.
 */
export function isUniqueViolation(error: unknown, constraint?: string): boolean {
  for (let e = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const { code, constraint: name } = e as { code?: unknown; constraint?: unknown };
    if (code === "23505") return constraint === undefined || name === constraint;
  }
  return false;
}
