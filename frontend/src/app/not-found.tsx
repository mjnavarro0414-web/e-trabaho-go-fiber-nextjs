import Link from "next/link";

import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export default async function NotFound() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main id="top" className="mx-auto max-w-[80rem] px-6 pt-40 pb-10 md:px-10">
        <h1 className="display text-[clamp(2.75rem,6vw,5rem)]">
          {t("There’s nothing here.")}
        </h1>
        <p className="mt-6 max-w-md leading-relaxed text-ink-muted">
          {t("The post may have been taken down, or the link may be wrong.")}
        </p>
        <Link href={routes.jobs} className={buttonStyles({ className: "mt-8" })}>
          {t("Go to the job board")}
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
