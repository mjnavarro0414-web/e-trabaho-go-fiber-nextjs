import Link from "next/link";
import { redirect } from "next/navigation";

import { CornerTicks } from "@/components/site/CornerTicks";
import { Eyebrow } from "@/components/site/Eyebrow";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Jeepney } from "@/components/art";
import { DaySection } from "@/features/landing/components/DaySection";
import { LandingMotion } from "@/features/landing/components/LandingMotion";
import { StartSection } from "@/features/landing/components/StartSection";
import { TownScene } from "@/features/landing/components/TownScene";
import { getT } from "@/lib/i18n/server";
import { homeFor } from "@/lib/authentication/home";
import { getSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

const delay = (seconds: number) =>
  ({ "--at": `${seconds}s` }) as React.CSSProperties;

/** Public landing page. Signed-in people go straight to their own home. */
export default async function Home() {
  const t = await getT();
  // A real session check, not just the cookie, so a stale cookie can't bounce anyone.
  const session = await getSession();
  if (session) redirect(homeFor(session.user.role));

  return (
    <LandingMotion>
      <SiteHeader current="home" />
      <main id="top">
        {/* The headline is the layout: a street runs between its two lines. */}
        <section
          aria-labelledby="home-title"
          data-hero
          className="grid overflow-clip border-b border-line pt-24 pb-10 md:pt-26 md:pb-8"
        >
          <h1
            id="home-title"
            className="display min-w-0 text-[min(14.2vw,23svh)] leading-[0.95]! tracking-[-0.045em]! whitespace-nowrap lg:col-start-1 lg:row-start-1"
          >
            <span className="reveal block px-6 md:px-10" style={delay(0.1)}>
              {t("Find work")}{" "}
            </span>
            <TownScene className="mt-6 block h-[clamp(14rem,min(20.2vw,38svh),26rem)] w-full [--sw:1.7] md:mt-0" />
            <span
              className="reveal block px-6 pt-3 text-right md:px-10 md:pt-0"
              style={delay(0.3)}
            >
              {t("close to home.")}
            </span>
          </h1>
          <p
            className="reveal mt-8 max-w-md px-6 leading-relaxed text-ink-muted md:px-10 lg:col-start-1 lg:row-start-1 lg:mt-4 lg:mr-10 lg:max-w-[17rem] lg:justify-self-end lg:px-0 xl:max-w-[22rem] xl:text-lg"
            style={delay(0.5)}
          >
            {t("Local services in our municipality, on one board. Company and LGU jobs are coming later.")}{" "}
            <Link
              href={routes.jobs}
              className="text-ink underline decoration-ink/35 underline-offset-4 transition-colors hover:decoration-ink"
            >
              {t("Look around without an account.")}
            </Link>
          </p>
        </section>

        <StartSection />

        <DaySection />

        <section
          aria-labelledby="join-title"
          className="mx-auto w-full max-w-[80rem] px-6 pt-24 md:px-10 md:pt-32"
        >
          <div className="relative border border-line px-6 pt-12 sm:px-12 sm:pt-20">
            <CornerTicks />
            <div className="grid items-end gap-10 lg:grid-cols-[1fr_21rem] lg:gap-16">
              <div>
                <Eyebrow>{t("Your stop")}</Eyebrow>
                <h2
                  id="join-title"
                  className="display mt-6 text-[clamp(2.5rem,5.4vw,4.5rem)]"
                >
                  {t("One account, whichever side you’re on.")}
                </h2>
                <p className="mt-5 max-w-md leading-relaxed text-ink-muted">
                  {t("Use it to offer a service, hire someone, or both.")}
                </p>
              </div>
              <div className="grid gap-3">
                <Link
                  href={routes.signUp}
                  className={buttonStyles({ className: "h-12" })}
                >
                  {t("Create an account")}
                </Link>
                <Link
                  href={routes.signIn}
                  className={buttonStyles({ variant: "secondary", className: "h-12" })}
                >
                  {t("Sign in")}
                </Link>
              </div>
            </div>
            <div data-ride aria-hidden="true" className="relative mt-14 h-28 overflow-clip">
              <div className="absolute inset-x-0 bottom-10 h-px bg-line" />
              <div
                data-ride-line
                className="absolute inset-x-0 bottom-10 h-px origin-left bg-ink"
              />
              <div data-ride-jeep className="absolute right-0 bottom-[2.35rem] w-36">
                <Jeepney className="w-full overflow-visible" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </LandingMotion>
  );
}
