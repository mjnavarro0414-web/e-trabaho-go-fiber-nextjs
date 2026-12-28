import { notFound } from "next/navigation";

import { BlockButton, UnblockButton } from "@/features/safety/components/Blocking";
import { ReportForm } from "@/features/safety/components/ReportForm";
import { getBlock } from "@/features/safety/blocks";
import { findTarget, TARGET_KEYS } from "@/features/safety/target";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";

export const instant = false;

export const generateMetadata = pageTitle("Report or block");

/** Opened as ?provider=…, ?post=…, ?conversation=… or ?booking=…. */
export default async function ReportPage({ searchParams }: PageProps<"/report">) {
  const t = await getT();
  const { user } = await requireSession();
  const params = await searchParams;
  const key = TARGET_KEYS.find((name) => typeof params[name] === "string");
  const ref = key ? { [key]: String(params[key]) } : null;
  const target = ref ? await findTarget(user.id, ref) : null;
  if (!ref || !target) notFound();
  const { name, personId } = target;
  const isBlocked = (await getBlock(user.id, personId))?.byMe ?? false;

  return (
    <>
      <h1 className="display text-4xl break-words">{t("Report or block {name}", { name })}</h1>
      <div className="mt-10 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <section className="min-w-0 lg:col-span-7">
          <h2 className="display text-[1.75rem]">{t("Report")}</h2>
          <p className="mt-2 mb-6 text-sm leading-relaxed text-ink-muted">
            {t("If you're in danger, call 911 first.")}{" "}
            {target.conversationId
              ? t("Admins will be able to read the latest messages in this conversation.")
              : t("Admins will see who sent this.")}
          </p>
          <ReportForm target={ref} name={name} isBlocked={isBlocked} />
        </section>
        <section className="min-w-0 lg:col-span-5">
          <h2 className="display text-[1.75rem]">{isBlocked ? t("Blocked") : t("Block")}</h2>
          <p className="mt-2 mb-6 text-sm leading-relaxed text-ink-muted">
            {isBlocked
              ? t("You can't book or message each other, or see each other in Find help. Bookings you already have stay, so cancel those yourself.")
              : t("You won't be able to book or message each other, or see each other in Find help. Bookings you already have stay, so cancel those yourself.")}
          </p>
          {isBlocked ? (
            <UnblockButton personId={personId} name={name} />
          ) : (
            <BlockButton target={ref} name={name} />
          )}
        </section>
      </div>
    </>
  );
}
