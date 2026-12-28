import { cn } from "@/lib/utils";

const monthDay = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const short = (day: string) => monthDay.format(new Date(day));

/** One count per week as bars. Hover or tab to a week for its number. */
export function WeeklyBars({
  title,
  unit,
  weeks,
}: {
  title: string;
  /** Table heading for the counts, like "Accounts". */
  unit: string;
  weeks: { from: string; to: string; total: number }[];
}) {
  const highest = Math.max(...weeks.map((week) => week.total));
  /** The tallest bar carries its number, which gives the rest their scale. */
  const peak = highest > 0 ? weeks.findIndex((week) => week.total === highest) : -1;
  const sum = weeks.reduce((total, week) => total + week.total, 0);
  const latest = weeks.at(-1)?.total ?? 0;

  return (
    <section className="min-w-0 border border-line p-6">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 text-sm text-ink-muted">
        {latest} in the last 7 days, {sum} in {weeks.length} weeks
      </p>
      <ol className="mt-12 grid h-36 grid-flow-col auto-cols-fr border-b border-ink/35">
        {weeks.map((week, i) => (
          <li
            key={week.from}
            tabIndex={0}
            className="group relative flex flex-col items-center justify-end outline-offset-2"
          >
            {i === peak ? (
              <span
                aria-hidden="true"
                className="absolute bottom-full mb-1 text-xs tabular-nums"
              >
                {highest}
              </span>
            ) : null}
            <span
              aria-hidden="true"
              className="w-full max-w-6 rounded-t-[4px] bg-ink transition-colors group-hover:bg-ink-subtle group-focus-visible:bg-ink-subtle"
              style={{ height: highest ? `${(week.total / highest) * 100}%` : 0 }}
            />
            <span
              className={cn(
                "pointer-events-none absolute bottom-full z-10 mb-2 bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-btn-ink opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                // Kept inside the card at both ends.
                i < 2 ? "left-0" : i > weeks.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2",
              )}
            >
              <strong className="font-medium">{week.total}</strong>{" "}
              <span className="opacity-75">
                {short(week.from)} to {short(week.to)}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="mt-2 flex justify-between text-xs text-ink-muted">
        <span>{weeks[0] ? short(weeks[0].from) : ""}</span>
        <span>Today</span>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-ink-muted hover:text-ink">
          Show as a table
        </summary>
        <table className="mt-3 w-full text-left tabular-nums">
          <thead className="text-ink-muted">
            <tr className="border-b border-line">
              <th className="py-2 font-normal">Week</th>
              <th className="py-2 text-right font-normal">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week.from} className="border-b border-line">
                <td className="py-2">
                  {short(week.from)} to {short(week.to)}
                </td>
                <td className="py-2 text-right">{week.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
