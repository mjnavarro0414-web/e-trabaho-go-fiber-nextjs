import { DAYS } from "@/features/services/types";
import { dayLabels, slotOf } from "@/features/services/days";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/** A read-only week: sun for mornings, blue for afternoons. */
export async function WeekView({ availability }: { availability: string[] }) {
  const t = await getT();
  const chosen = new Set(availability);
  return (
    <ol className="grid grid-cols-7 border-t border-l border-line text-center">
      {DAYS.map((day) => {
        const am = chosen.has(slotOf(day, "am"));
        const pm = chosen.has(slotOf(day, "pm"));
        const said =
          am && pm
            ? t("All day")
            : am
              ? t("Morning")
              : pm
                ? t("Afternoon")
                : t("Not free");
        return (
          <li key={day} className="border-r border-b border-line">
            <p className="label py-1.5 tracking-[0.06em] text-ink-muted">
              {t(dayLabels[day].short)}
            </p>
            <div aria-hidden="true" className="grid h-10 grid-rows-2 border-t border-line">
              <span className={cn(am && "bg-[var(--art-sun)]")} />
              <span className={cn(pm && "bg-[var(--art-blue)]")} />
            </div>
            <p className="sr-only">
              {t(dayLabels[day].long)}: {said}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
