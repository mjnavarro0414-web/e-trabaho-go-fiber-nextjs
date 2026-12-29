import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";

import { say } from "@/lib/i18n/translate";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";
import { buttonStyles } from "@/styles/button-styles";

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
  const year = new Date().getFullYear();

  return (
    <footer className="mx-auto w-full max-w-[80rem] px-6 pt-24 md:px-10 md:pt-32">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-10 md:grid-cols-12 md:pt-12">
        <div className="col-span-2 md:col-span-6">
          <p className="max-w-xs text-lg leading-snug text-ink md:text-xl">
            {t(siteConfig.description)}
          </p>
          <Link
            href={routes.jobs}
            className={buttonStyles({ className: "mt-6" })}
          >
            {t("Browse jobs")}
            <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
          </Link>
        </div>

        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={t(title)} className="md:col-span-3">
            <h2 className="label text-ink-subtle">{t(title)}</h2>
            <ul className="mt-3">
              {links.map(([text, href]) => (
                <li key={text}>
                  <Link
                    href={href}
                    className="inline-block py-1.5 font-mono text-xs font-medium tracking-[0.08em] text-ink-muted uppercase transition-colors hover:text-ink"
                  >
                    {t(text)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <Link
        href={routes.home}
        aria-label={siteConfig.name}
        className="display mt-14 block text-center text-[clamp(3rem,17vw,16rem)] leading-[0.8] whitespace-nowrap select-none md:mt-20"
      >
        {siteConfig.name}
      </Link>

      <div className="mt-8 flex flex-col gap-4 border-t border-line py-6 text-xs text-ink-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {siteConfig.name}
          <span className="mx-2 text-line">/</span>
          {t("An independent project. It is not an official website of the municipal government.")}
        </p>
        <a
          href="#top"
          className="group inline-flex items-center gap-2 self-start font-mono font-medium tracking-[0.08em] text-ink uppercase md:self-auto"
        >
          {t("Back to top")}
          <ArrowUp
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:-translate-y-0.5"
            strokeWidth={1.75}
          />
        </a>
      </div>
    </footer>
  );
}
