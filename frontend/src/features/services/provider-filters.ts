import { DAYS } from "./types";

export type ProviderFilters = {
  query?: string;
  /** A category's id. */
  kind?: number;
  barangay?: string;
  /** A weekday they're usually free on, morning or afternoon. */
  day?: (typeof DAYS)[number];
};

type Params = Record<string, string | string[] | undefined>;

/** Reads the filters from the address. Anything unknown is left out. */
export function readProviderFilters(params: Params): ProviderFilters {
  const text = (name: string) => {
    const value = params[name];
    return (typeof value === "string" && value.trim().slice(0, 100)) || undefined;
  };
  const kind = text("kind");
  return {
    query: text("q"),
    kind: kind && /^[1-9]\d{0,8}$/.test(kind) ? Number(kind) : undefined,
    barangay: text("barangay"),
    day: DAYS.find((day) => day === text("day")),
  };
}
