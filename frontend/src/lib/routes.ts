/**
 * Single source of truth for route paths and access rules.
 * Imported by proxy.ts, pages and server actions.
 */
export const routes = {
  home: "/",
  jobs: "/jobs",
  /** What the site keeps about people, open to everyone. */
  privacy: "/privacy",
  signIn: "/sign-in",
  signUp: "/sign-up",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  verifyEmail: "/verify-email",
  dashboard: "/dashboard",
  /** A service provider's jobs that are over. */
  pastJobs: "/dashboard/jobs",
  /** The client dashboard, for people who are also service providers. */
  client: "/client",
  settings: "/settings",
  /** The signed-in person's details as a client. */
  profile: "/profile",
  /** Their service provider profile, or the form to start one. */
  profileProvider: "/profile/provider",
  /** Service providers to book; one provider is at /providers/[id]. */
  providers: "/providers",
  /** What the signed-in person has booked as a client. */
  bookings: "/bookings",
  /** Conversations; one is at /messages/[id], a first message at /messages/new. */
  messages: "/messages",
  newMessage: "/messages/new",
  /** Report or block someone, reached from something of theirs. */
  report: "/report",
  /** What the signed-in person has posted; the form is at /posts/new. */
  posts: "/posts",
  newPost: "/posts/new",
  /**
   * Where a new account picks its roles and completes its profile. Every
   * protected page sends people here until they have a profile.
   */
  onboarding: "/onboarding",
  /** How the whole site is doing (admin, owner). Also the admin area's prefix. */
  admin: "/admin",
  /** Every account, with search; needs the user:list permission (owner). */
  adminUsers: "/admin/users",
  /** Companies and LGU offices waiting for approval (admin, owner). */
  adminAccounts: "/admin/accounts",
  /** Service providers to verify or suspend (admin, owner). */
  adminProviders: "/admin/providers",
  /** What people reported about each other (admin, owner). */
  adminReports: "/admin/reports",
} as const;

/** Where users land after signing in when no valid callbackUrl is given. */
export const DEFAULT_LOGIN_REDIRECT = routes.dashboard;

/** Every path under these prefixes requires a signed-in user. */
export const PROTECTED_ROUTE_PREFIXES: readonly string[] = [
  routes.dashboard,
  routes.client,
  routes.settings,
  routes.profile,
  routes.providers,
  routes.bookings,
  routes.messages,
  routes.report,
  routes.posts,
  routes.onboarding,
  routes.admin,
];

/** Signed-in users are sent away from these pages. */
export const AUTH_ROUTES: readonly string[] = [
  routes.signIn,
  routes.signUp,
  routes.forgotPassword,
  routes.resetPassword,
  routes.verifyEmail,
];

const matchesPrefix = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function isProtectedRoute(pathname: string) {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) =>
    matchesPrefix(pathname, prefix),
  );
}

export function isAuthRoute(pathname: string) {
  return AUTH_ROUTES.some((prefix) => matchesPrefix(pathname, prefix));
}

/**
 * Returns a safe, same-origin relative path to redirect to after sign-in.
 * Rejects absolute URLs, protocol-relative URLs ("//evil.com"), backslash
 * tricks ("/\\evil.com") and auth pages, preventing open redirects and loops.
 */
export function safeCallbackUrl(
  value: unknown,
  fallback: string = DEFAULT_LOGIN_REDIRECT,
): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048)
    return fallback;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  )
    return fallback;

  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    if (isAuthRoute(url.pathname)) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
