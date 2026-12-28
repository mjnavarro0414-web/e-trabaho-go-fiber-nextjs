import Link from "next/link";

import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";

/** The app's name at the top of every auth page. Swap in your logo. */
export function AuthBrand() {
  return (
    <Link
      href={routes.home}
      className="font-serif text-2xl font-light tracking-tight text-ink"
    >
      {siteConfig.name}
    </Link>
  );
}
