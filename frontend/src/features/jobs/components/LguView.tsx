import { Hall } from "@/components/art";
import { CornerTicks } from "@/components/site/CornerTicks";
import { cn } from "@/lib/utils";

import { formatDay, isClosed, timeLeft } from "../dates";
import type { LguPost } from "../example-posts";
import { Block, PendingAction, RuledList } from "./post-parts";

/** A formal notice: do I qualify, what do I submit, where and by when. */
export function LguView({ post, today }: { post: LguPost; today: string }) {
  const closed = isClosed(post.deadline, today);
  const { education, experience, training, eligibility } = post.qualifications;

  return (
    <article className="relative mx-auto max-w-[58rem] border border-line">
      <CornerTicks />

      <p
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 px-6 py-4 sm:px-12 print:border-b print:border-ink print:bg-transparent print:text-ink",
          closed ? "bg-accent-soft text-ink-muted" : "bg-accent text-btn-ink",
        )}
      >
        <span>
          {closed ? "Applications closed on" : "Apply by"} {formatDay(post.deadline)}
        </span>
        {closed ? null : (
          // Left off paper, where the count would go stale.
          <span className="label no-print">{timeLeft(post.deadline, today)}</span>
        )}
      </p>

      <header className="px-6 pt-12 text-center sm:px-12 sm:pt-16">
        <svg viewBox="-135 -176 270 178" aria-hidden="true" className="art mx-auto w-44">
          <Hall />
        </svg>
        <p className="label mt-8 text-ink-muted">Notice of vacancy</p>
        <h1 className="display mt-4 text-[clamp(2.5rem,6vw,4.5rem)]">{post.title}</h1>
        <p className="mt-4 text-lg text-ink-muted">{post.postedBy}</p>
      </header>

      <div className="grid gap-14 px-6 py-12 sm:px-12 sm:py-16">
        <Table
          caption="Position details"
          rows={[
            ["Item number", post.itemNumber],
            ["Salary grade", post.salaryGrade],
            ["Vacancies", String(post.vacancies)],
            ["Place of assignment", post.assignment],
            ["Posted on", formatDay(post.postedOn)],
          ]}
        />
        <Block title="Duties">
          <RuledList items={post.duties} />
        </Block>
        <Block title="Who can apply">
          <Table
            caption="Minimum qualifications"
            rows={[
              ["Education", education],
              ["Experience", experience],
              ["Training", training],
              ["Eligibility", eligibility],
            ]}
          />
        </Block>
        <Block title="Documents to prepare">
          <ul className="border-t border-line">
            {post.documents.map((name) => (
              <li key={name} className="border-b border-line">
                <label className="flex cursor-pointer items-center gap-4 py-3.5 has-checked:text-ink-muted has-checked:line-through">
                  <input type="checkbox" className="size-5 shrink-0 accent-accent" />
                  {name}
                </label>
              </li>
            ))}
          </ul>
          <p className="no-print mt-4 text-sm text-ink-muted">
            Tick what you have ready, or print this page and bring it along.
            Ticks aren&apos;t saved when you leave.
          </p>
        </Block>
        <Block title="Where to submit">
          <div className="grid border-t border-l border-line sm:grid-cols-2">
            <Way title="Online" text={post.online}>
              {post.online && !closed ? (
                <PendingAction
                  className="mt-6"
                  label="Apply online"
                  note="This is an example post, so applying isn't available yet."
                />
              ) : null}
            </Way>
            <Way title="In person" text={post.inPerson} />
          </div>
        </Block>
        <p className="border-t border-line pt-6 text-sm leading-relaxed text-ink-muted">
          An example notice, not a real vacancy. A real one will link to the
          signed copy from the office, which is the one to follow if anything
          here differs.
        </p>
      </div>
    </article>
  );
}

function Table({ caption, rows }: { caption: string; rows: string[][] }) {
  return (
    <table className="w-full border-t border-line text-left">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-b border-line align-baseline">
            <th
              scope="row"
              className="w-[42%] py-3.5 pr-4 text-sm font-normal text-ink-muted sm:w-1/3"
            >
              {label}
            </th>
            <td className="py-3.5">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Way({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-r border-b border-line p-6 sm:p-7">
      <h3 className="label text-ink-muted">{title}</h3>
      <p className={cn("mt-3 leading-relaxed", !text && "text-ink-muted")}>
        {text ?? "Not accepted for this post."}
      </p>
      {children}
    </div>
  );
}
