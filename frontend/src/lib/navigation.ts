import { routes } from "./routes";

/** The link for this page, or for the closest page above it. */
export function findCurrentHref(hrefs: readonly string[], pathname: string) {
  // Without a link of its own, the client dashboard counts as the dashboard.
  const path =
    pathname === routes.client && !hrefs.includes(routes.client)
      ? routes.dashboard
      : pathname;
  return hrefs
    .filter((href) => path === href || path.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}
