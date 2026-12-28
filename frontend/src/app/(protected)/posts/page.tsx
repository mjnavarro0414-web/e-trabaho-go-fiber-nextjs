import Link from "next/link";

import { closePostAction, reopenPostAction } from "@/actions/posts";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { formatDay, manilaToday } from "@/features/jobs/dates";
import { postKinds } from "@/features/jobs/format";
import { getOwnPosts } from "@/features/jobs/posts";
import { plural } from "@/features/services/format";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Your posts");

export default async function PostsPage() {
  const t = await getT();
  const { user } = await requireSession();
  const posts = await getOwnPosts(user.id);
  const today = manilaToday();

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-4xl">{t("Your posts")}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {t.rich("What you put on the {board}.", {
              board: (
                <Link href={routes.jobs} className="text-ink underline underline-offset-4">
                  {t("job board")}
                </Link>
              ),
            })}
          </p>
        </div>
        <Link href={routes.newPost} className={buttonStyles()}>
          {t("New post")}
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="border border-dashed border-line px-6 py-10 leading-relaxed text-ink-muted">
          {t("You haven't posted anything yet. Say what you need done, and service providers can offer to help.")}
        </p>
      ) : (
        <ul className="border-t border-line">
          {posts.map((item) => {
            const ended = item.deadline !== null && item.deadline < today;
            const status =
              item.status === "removed"
                ? t("Removed by an admin")
                : item.status === "filled"
                  ? t("Filled, off the board")
                  : item.status !== "open"
                    ? t("Closed")
                    : ended
                      ? t("Last day has passed")
                      : item.deadline
                        ? t("On the board until {day}", { day: formatDay(item.deadline, t) })
                        : t("On the board");
            return (
              <li
                key={item.id}
                className="grid gap-x-8 gap-y-4 border-b border-line py-6 sm:grid-cols-[1fr_14rem]"
              >
                <div className="min-w-0">
                  <p className="label text-ink-muted">
                    {t(postKinds[item.intent])} · {t(item.category)}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl leading-tight font-light break-words">
                    <Link
                      href={`${routes.jobs}/${item.id}`}
                      className="underline decoration-line underline-offset-4 hover:decoration-ink"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-ink-muted">
                    {status}
                    
                    {item.intent === "need"
                      ? ` · ${item.offers ? plural(item.offers, "offer", t) : t("No offers yet")}`
                      : ""}
                  </p>
                </div>
                {item.status === "open" ? (
                  <div className="grid content-start justify-items-start">
                    <ConfirmAction
                      action={closePostAction}
                      values={{ postId: item.id }}
                      about={item.title}
                      label={t("Close post")}
                      question={t("Take this off the job board? You can't reopen it.")}
                      confirm={t("Yes, close it")}
                      dismiss={t("Keep it")}
                    />
                  </div>
                ) : item.status === "filled" && !ended ? (
                  <div className="grid content-start justify-items-start">
                    <ConfirmAction
                      action={reopenPostAction}
                      values={{ postId: item.id }}
                      about={item.title}
                      label={t("Put back on the board")}
                      question={t("Look for more people? Others can offer to help again.")}
                      confirm={t("Yes, put it back")}
                      dismiss={t("Not now")}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
