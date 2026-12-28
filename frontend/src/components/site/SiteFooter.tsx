import Link from "next/link";

import { say } from "@/lib/i18n/translate";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";

const columns = [
  {
    title: say("Explore"),
    links: [
      [say("Job board"), routes.jobs],
      [say("Post work"), routes.newPost],
      [say("How it works"), `${routes.home}#one-day`],
    ],
  },
  {
    title: say("Account"),
    links: [
      [say("Create an account"), routes.signUp],
      [say("Sign in"), routes.signIn],
      [say("Privacy"), routes.privacy],
    ],
  },
] as const;

export async function SiteFooter() {
  const t = await getT();
  return (
    <footer className="mx-auto w-full max-w-[80rem] px-6 pt-24 md:px-10 md:pt-32">
      <div className="grid gap-12 border-y border-line py-14 md:grid-cols-12 md:py-20">
        <div className="md:col-span-6">
          <p className="font-serif text-3xl font-light tracking-tight">
            {siteConfig.name}
          </p>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-muted">
            {t("An independent project. It is not an official website of the municipal government.")}
          </p>
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={t(title)} className="md:col-span-3">
            <h2 className="label">{t(title)}</h2>
            <ul className="mt-4">
              {links.map(([text, href]) => (
                <li key={text}>
                  <Link
                    href={href}
                    className="inline-block py-2 text-sm text-ink-muted transition-colors hover:text-ink"
                  >
                    {t(text)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="flex justify-between py-6 text-ink-muted">
        <p className="label">{siteConfig.name}</p>
        <a href="#top" className="label transition-colors hover:text-ink">
          {t("Back to top ↑")}
        </a>
      </div>
    </footer>
  );
}
