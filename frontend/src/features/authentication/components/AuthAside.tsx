"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

import { House, Palm, Picture, Store, Tree, Walker } from "@/components/art";
import { CornerTicks } from "@/components/site/CornerTicks";
import { Eyebrow } from "@/components/site/Eyebrow";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { routes } from "@/lib/routes";

import { textLink } from "./AuthHeading";

/**
 * The framed drawing beside the auth forms. Sign-up explains what comes after
 * the form; every other page points to the public job board. Small screens get
 * the text without the drawing, below the form.
 */
export function AuthAside({ verifyEmail }: { verifyEmail: boolean }) {
  const isSignUp = useSelectedLayoutSegment() === "sign-up";

  return (
    <aside
      aria-labelledby="auth-aside-title"
      className="relative flex flex-col max-lg:mx-auto max-lg:w-full max-lg:max-w-96 lg:border lg:border-line"
    >
      <div className="hidden lg:contents">
        <CornerTicks />
        <div className="relative min-h-56 flex-1 overflow-clip">
          {/* A new key redraws the picture from its first line. */}
          <Picture
            key={isSignUp ? "sign-up" : "sign-in"}
            // The sign-up text is longer, which leaves less sky for the clouds.
            tall={!isSignUp}
            className="absolute inset-y-0 left-[6%] h-full w-[88%]"
          >
            {isSignUp ? <HiringStreet /> : <HomeStreet />}
          </Picture>
        </div>
      </div>
      <div className="border-t border-line pt-8 lg:p-8">
        {isSignUp ? <NextSteps verifyEmail={verifyEmail} /> : <LookAround />}
      </div>
    </aside>
  );
}

function HomeStreet() {
  return (
    <>
      <g transform="translate(-116 0)"><Palm h={128} t={0.4} /></g>
      <g transform="translate(4 0)"><House roof="fixed" /></g>
      <g transform="translate(122 0)"><Tree t={0.6} /></g>
      <g transform="translate(-82 16) scale(.8)"><Walker shirt="art-blue" t={1.2} /></g>
    </>
  );
}

function HiringStreet() {
  return (
    <>
      <g transform="translate(122 0)"><Tree t={0.4} /></g>
      <g transform="translate(-12 0)"><Store /></g>
      <g transform="translate(-122 16) scale(.8)"><Walker shirt="art-roof" envelope t={1.2} /></g>
    </>
  );
}

function LookAround() {
  const t = useT();
  return (
    <>
      <Eyebrow as="h2" id="auth-aside-title">
        {t("Just looking?")}
      </Eyebrow>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
        {t("Posts for local services are open for anyone to read.")}{" "}
        <Link href={routes.jobs} className={textLink}>
          {t("See the job board")}
        </Link>
      </p>
    </>
  );
}

function NextSteps({ verifyEmail }: { verifyEmail: boolean }) {
  const t = useT();
  const steps = [
    ...(verifyEmail
      ? [[say("Confirm your email"), say("Open the link we send you.")]]
      : []),
    [
      say("Choose how you'll use it"),
      say("Hire people, offer your services, or both. Companies and LGU offices are approved by an admin first."),
    ],
    [say("Complete your profile"), say("Your name, barangay and contact number.")],
  ];

  return (
    <>
      <Eyebrow as="h2" id="auth-aside-title">
        {t("What comes next")}
      </Eyebrow>
      <ol className="mt-5 grid gap-4">
        {steps.map(([title, text], i) => (
          <li key={title} className="flex gap-4 text-sm leading-relaxed">
            <span aria-hidden="true" className="font-mono text-xs leading-6 text-ink-subtle">
              {i + 1}
            </span>
            <span>
              <span className="block font-medium">{t(title)}</span>
              <span className="block text-ink-muted">{t(text)}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
