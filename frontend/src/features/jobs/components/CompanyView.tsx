import { Eyebrow } from "@/components/site/Eyebrow";

import { formatDay, isClosed, timeLeft } from "../dates";
import { postKind, type CompanyPost } from "../example-posts";
import { Block, PendingAction, RuledList } from "./post-parts";

const steps = [
  ["Sent", "The company gets your application."],
  ["In review", "They read it. You can check back any time."],
  ["Interview", "If it's a match, they set a date with you."],
];

/** Is this job right for me: terms first, then the work, then applying. */
export function CompanyView({ post, today }: { post: CompanyPost; today: string }) {
  const closed = isClosed(post.deadline, today);

  return (
    <article>
      <header>
        <Eyebrow>{postKind(post)}</Eyebrow>
        <h1 className="display mt-6 text-[clamp(3rem,8vw,7rem)]">{post.title}</h1>
        <p className="mt-5 text-lg text-ink-muted">
          {post.postedBy}, {post.area}
        </p>
      </header>

      <dl className="mt-12 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
        {[
          ["Pay", post.pay],
          ["Schedule", post.schedule],
          ["Type", post.employment],
          ["Openings", String(post.openings)],
        ].map(([label, value]) => (
          <div key={label} className="border-r border-b border-line p-5 sm:p-7">
            <dt className="label text-ink-muted">{label}</dt>
            <dd className="display mt-3 text-[clamp(1.375rem,2.4vw,1.875rem)]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-8">
          <p className="display max-w-2xl text-[clamp(1.5rem,2.6vw,2.125rem)] leading-tight!">
            {post.summary}
          </p>
          <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
            <Block title="What you'll do">
              <RuledList items={post.duties} />
            </Block>
            <Block title="What you need">
              <RuledList items={post.requirements} />
            </Block>
          </div>
          <Block title="About the company" className="mt-14">
            <p className="max-w-xl leading-relaxed text-ink-muted">{post.about}</p>
          </Block>
        </div>

        <aside className="lg:col-span-4">
          <div className="border border-line p-7 lg:sticky lg:top-28">
            <p className="label text-ink-muted">Apply by</p>
            <p className="display mt-3 text-3xl">{formatDay(post.deadline)}</p>
            <p className="mt-2 text-sm text-ink-muted">
              {timeLeft(post.deadline, today)}
            </p>
            <PendingAction
              className="mt-7"
              label={closed ? "Applications closed" : "Apply online"}
              note="This is an example post, so applying isn't available yet."
            />
            <h2 className="label mt-7 border-t border-line pt-7 text-ink-muted">
              After you apply
            </h2>
            <ol className="mt-5">
              {steps.map(([name, text], i) => (
                <li key={name} className="relative pb-5 pl-7 last:pb-0">
                  {i < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 bottom-[-0.5rem] left-[0.3125rem] w-px bg-line"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-0 size-[0.6875rem] rounded-full border border-ink bg-paper"
                  />
                  <span className="block">{name}</span>
                  <span className="block text-sm leading-relaxed text-ink-muted">
                    {text}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </article>
  );
}
