import { cn } from "@/lib/utils";

const corners = [
  "-top-3 -left-3 border-t border-l",
  "-top-3 -right-3 border-t border-r",
  "-bottom-3 -left-3 border-b border-l",
  "-right-3 -bottom-3 border-r border-b",
];

/** Small marks just outside the corners of a framed, `relative` box. */
export function CornerTicks() {
  return corners.map((corner) => (
    <span
      key={corner}
      aria-hidden="true"
      className={cn("absolute size-3 border-ink-subtle", corner)}
    />
  ));
}
