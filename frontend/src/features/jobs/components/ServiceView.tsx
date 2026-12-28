import { getT } from "@/lib/i18n/server";
import { House, Palm, Picture } from "@/components/art";
import { Eyebrow } from "@/components/site/Eyebrow";
import { WeekView } from "@/features/profile/components/WeekView";
import { VerifiedBadge } from "@/features/services/components/VerifiedBadge";

import { formatDay, manilaDay } from "../dates";
import { postKinds, postPrice } from "../format";
import type { JobPost } from "../posts";
import { Block, RuledList } from "./post-parts";

/** Neighbor to neighbor: who it is, when they are free and what it costs. */
export async function ServiceView({
  post,
  action,
  children,
}: {
  post: JobPost;
  /** What the person looking can do about it, under the price. */
  action: React.ReactNode;
  /** More blocks for the main column. */
  children?: React.ReactNode;
}) {
  const t = await getT();
  const offer = post.intent === "offer";
  const steps = offer
    ? [
        t("Send a booking request with the day you need."),
        t("Once they accept, you'll see their number."),
        t("Pay them directly when the work is done."),
      ]
    : [
        t("Service providers offer to help here."),
        t("The person who posted picks one and books them."),
        t("They're paid directly when the work is done."),
      ];

  return (
    <article>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <header className="min-w-0 lg:col-span-7">
          <Eyebrow>
            {t(postKinds[post.intent])} · {t(post.category)}
          </Eyebrow>
          <h1 className="display mt-6 text-[clamp(2.5rem,5.5vw,4.5rem)] break-words">
            {post.title}
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed break-words whitespace-pre-line text-ink-muted">
            {post.summary}
          </p>
          <div className="mt-10 flex items-center gap-5">
            <span
              aria-hidden="true"
              className="grid size-16 shrink-0 place-items-center rounded-full bg-[var(--art-sun)] font-serif text-3xl font-light"
            >
              {post.posterName.trim()[0]?.toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
                <span className="min-w-0 break-words">{post.posterName}</span>
                {offer && post.verifiedAt ? <VerifiedBadge /> : null}
              </p>
              <p className="text-sm break-words text-ink-muted">
                {post.barangay}
                {post.publishedAt
                  ? t(", posted {day}", { day: formatDay(manilaDay(post.publishedAt), t) })
                  : ""}
              </p>
            </div>
          </div>
        </header>
        <div className="overflow-clip border border-line max-lg:hidden lg:col-span-5">
          <Picture className="block size-full">
            <g transform="translate(-112 0)"><Palm h={128} t={0.4} /></g>
            <g transform="translate(-4 0)">
              <House roof={!offer && post.icon === "hammer" ? "leaking" : "fixed"} />
            </g>
          </Picture>
        </div>
      </div>

      <div className="mt-16 grid gap-14 border-t border-line pt-14 lg:grid-cols-12 lg:gap-16">
        <div className="grid min-w-0 content-start gap-14 lg:col-span-8">
          {children}
          {post.availability.length > 0 ? (
            <Block title={offer ? t("Usually free") : t("When to come")}>
              <WeekView availability={post.availability} />
              <p aria-hidden="true" className="mt-4 flex gap-6 text-sm text-ink-muted">
                <span className="flex items-center gap-2">
                  <span className="size-3 bg-[var(--art-sun)]" /> {t("Morning")}
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 bg-[var(--art-blue)]" /> {t("Afternoon")}
                </span>
              </p>
            </Block>
          ) : null}
          {post.details.length > 0 ? (
            <Block title={offer ? t("What I can do") : t("About the work")}>
              <RuledList items={post.details} />
            </Block>
          ) : null}
        </div>

        <aside className="min-w-0 lg:col-span-4">
          <div className="border border-line p-7 lg:sticky lg:top-28">
            <p className="label text-ink-muted">{t("Price")}</p>
            <p className="display mt-3 text-4xl break-words">
              {postPrice(post.priceAmount, post.priceUnit, t)}
            </p>
            {post.priceNote ? (
              <p className="mt-3 text-sm leading-relaxed break-words text-ink-muted">
                {post.priceNote}
              </p>
            ) : null}
            {post.deadline ? (
              <p className="mt-3 text-sm text-ink-muted">
                {t("Open until {day}", { day: formatDay(post.deadline, t) })}
              </p>
            ) : null}
            <div className="no-print mt-7">{action}</div>
            <ol className="mt-7 border-t border-line pt-6 text-sm leading-relaxed">
              {steps.map((step, i) => (
                <li key={step} className="flex gap-4 py-1.5">
                  <span className="font-mono text-ink-subtle">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </article>
  );
}
