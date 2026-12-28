/** Columns the users table can be sorted by, as they appear in the URL. */
export const userSorts = ["name", "createdAt"] as const;

export type UserSort = {
  by: (typeof userSorts)[number];
  direction: "asc" | "desc";
};

/** Newest first. Left out of the URL. */
export const defaultUserSort: UserSort = { by: "createdAt", direction: "desc" };

/** Reads ?sort=name&dir=asc, ignoring anything it doesn't know. */
export function parseUserSort(sort: unknown, dir: unknown): UserSort {
  const by = userSorts.find((name) => name === sort);
  if (!by) return defaultUserSort;
  return { by, direction: dir === "desc" ? "desc" : "asc" };
}

export const isDefaultUserSort = ({ by, direction }: UserSort) =>
  by === defaultUserSort.by && direction === defaultUserSort.direction;
