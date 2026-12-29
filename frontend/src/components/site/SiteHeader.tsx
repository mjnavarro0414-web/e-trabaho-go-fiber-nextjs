"use client";

import Link from "next/link";
import { useRef } from "react";
import { Menu, X } from "lucide-react";

import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

const links = [
  { id: "home", href: routes.home, label: say("Home") },
  { id: "jobs", href: routes.jobs, label: say("Job board") },
  { id: "day", href: `${routes.home}#one-day`, label: say("How it works") },
] as const;

/** Fixed bar for the public pages. On phones the links open full screen. */
export function SiteHeader({
  current,
  signedIn = false,
}: {
  current?: "home" | "jobs";
  signedIn?: boolean;
}) {
  const t = useT();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  return (
    <header className="site-header fixed inset-x-0 top-0 z-40 bg-paper">
      <div className="flex h-18 items-center gap-2 px-6 md:gap-6 md:px-10 lg:gap-10">
        <Brand />
        <nav aria-label={t("Main")} className="hidden gap-5 md:flex lg:gap-7">
          {links.map(({ id, href, label }) => (
            <Link
              key={id}
              href={href}
              aria-current={id === current ? "page" : undefined}
              className={cn(
                "border-b py-2.5 font-mono text-xs font-medium whitespace-nowrap uppercase transition-colors hover:text-ink",
                id === current
                  ? "border-ink text-ink"
                  : "border-transparent text-ink-muted",
              )}
            >
              {t(label)}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4 md:gap-6">
          <LanguageSwitch />
          {signedIn ? (
            <Link
              href={routes.dashboard}
              className={buttonStyles({ className: "max-md:px-3.5" })}
            >
              {t("Dashboard")}
            </Link>
          ) : (
            <>
              <Link
                href={routes.signIn}
                className="hidden py-2.5 font-mono text-xs font-medium text-ink-muted whitespace-nowrap uppercase transition-colors hover:text-ink md:block"
              >
                {t("Sign in")}
              </Link>
              <Link
                href={routes.signUp}
                className={buttonStyles({ className: "max-md:hidden" })}
              >
                {t("Get started")}
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label={t("Open menu")}
            onClick={() => menu.current?.showModal()}
            className="-mr-2.5 grid size-11 cursor-pointer place-items-center md:hidden"
          >
            <Menu aria-hidden="true" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <dialog ref={menu} aria-label={t("Menu")} className="site-menu md:hidden">
        <div className="flex min-h-full flex-col px-6 pb-8">
          <div className="flex h-18 items-center justify-between">
            <Brand onClick={close} />
            <button
              type="button"
              aria-label={t("Close menu")}
              onClick={close}
              className="-mr-2.5 grid size-11 cursor-pointer place-items-center"
            >
              <X aria-hidden="true" strokeWidth={1.5} />
            </button>
          </div>
          <nav aria-label={t("Menu")} className="mt-8 border-t border-line">
            {links.map(({ id, href, label }) => (
              <Link
                key={id}
                href={href}
                onClick={close}
                aria-current={id === current ? "page" : undefined}
                className="display block border-b border-line py-5 text-4xl"
              >
              {t(label)}
            </Link>
            ))}
          </nav>
          <div className="mt-auto grid gap-3 pt-10">
            {signedIn ? (
              <Link href={routes.dashboard} className={buttonStyles()}>
                {t("Dashboard")}
              </Link>
            ) : (
              <>
                <Link href={routes.signUp} className={buttonStyles()}>
                  {t("Create an account")}
                </Link>
                <Link
                  href={routes.signIn}
                  className={buttonStyles({ variant: "secondary" })}
                >
                  {t("Sign in")}
                </Link>
              </>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href={routes.home}
      onClick={onClick}
      className="flex items-center gap-0.5 font-serif text-2xl font-light tracking-tight whitespace-nowrap"
    >
      {/* A plain <img> keeps the SVG's own CSS animation running. The file has
          room around the tools for the swing and shadow, hence the -ml. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-animated.svg"
        alt=""
        aria-hidden
        width={56}
        height={56}
        className="-my-2 -ml-3 size-14 shrink-0"
      />
      {siteConfig.name}
    </Link>
  );
}
