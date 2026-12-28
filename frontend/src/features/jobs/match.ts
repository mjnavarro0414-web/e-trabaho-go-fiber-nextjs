import { categoriesFor } from "@/features/services/search-words";

import type { JobPost } from "./posts";

export type PostFilters = { intent: "all" | "offer" | "need"; query: string };

/**
 * Whether a post is what someone is looking for. Each word has to be in the
 * post, or be an everyday word for its kind of work, like "tubero".
 */
export function matchesPost(
  post: Pick<
    JobPost,
    | "intent"
    | "title"
    | "posterName"
    | "barangay"
    | "summary"
    | "category"
    | "categorySlug"
  >,
  { intent, query }: PostFilters,
) {
  if (intent !== "all" && post.intent !== intent) return false;
  const text = [
    post.title,
    post.posterName,
    post.barangay,
    post.summary,
    post.category,
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every(
      (word) =>
        text.includes(word) || categoriesFor(word).includes(post.categorySlug),
    );
}
