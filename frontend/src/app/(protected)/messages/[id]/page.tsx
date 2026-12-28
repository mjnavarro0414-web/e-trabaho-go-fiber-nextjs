import Link from "next/link";
import { notFound } from "next/navigation";

import { isClosed, manilaToday } from "@/features/jobs/dates";
import { MessageForm } from "@/features/messages/components/MessageForm";
import { MessageLog } from "@/features/messages/components/MessageLog";
import { formatMessageTime } from "@/features/messages/format";
import { ReportLink } from "@/features/safety/components/ReportLink";
import {
  getMessages,
  getThread,
  MESSAGES_SHOWN,
} from "@/features/messages/messages";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Conversation");

export default async function ThreadPage({ params }: PageProps<"/messages/[id]">) {
  const t = await getT();
  const { user } = await requireSession();
  const { id } = await params;
  const thread = await getThread(id, user.id, t);
  if (!thread) notFound();
  const messages = await getMessages(thread.id);
  const { post } = thread;
  // Others can't open a post once it's off the board.
  const canOpenPost =
    post !== null &&
    (post.ownerId === user.id ||
      (post.status === "open" &&
        !(post.deadline && isClosed(post.deadline, manilaToday()))));

  return (
    <>
      <Link
        href={routes.messages}
        className="font-mono text-xs font-medium text-ink-muted uppercase hover:text-ink"
      >
        <span aria-hidden="true">← </span>
        {t("Messages")}
      </Link>
      <div className="mt-8 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="display text-4xl break-words">{thread.otherName}</h1>
          <p className="mt-2 text-sm break-words text-ink-muted">
            {thread.asProvider ? t("Client") : t("Service provider")}
            {post ? (
              <>
                {" "}·{" "}
                {t("About:")}{" "}
                {canOpenPost ? (
                  <Link
                    href={`${routes.jobs}/${post.id}`}
                    className="underline underline-offset-4 hover:text-ink"
                  >
                    {post.title}
                  </Link>
                ) : (
                  post.title
                )}
              </>
            ) : null}
          </p>
          <ReportLink from="conversation" id={thread.id} name={thread.otherName} className="mt-1" />
        </div>
        {thread.asProvider || thread.closed ? null : (
          <Link
            href={`${routes.providers}/${thread.providerId}${post ? `?post=${post.id}` : ""}`}
            className={buttonStyles({ variant: "secondary" })}
          >
            {t("See and book")}
          </Link>
        )}
      </div>

      <MessageLog
        conversationId={thread.id}
        lastId={messages.at(-1)?.id}
        unreadId={
          messages.findLast((item) => item.senderId !== user.id && !item.readAt)?.id
        }
      >
        {messages.length === MESSAGES_SHOWN ? (
          <p className="mb-6 text-center text-xs text-ink-muted">
            {t("Only the latest {n} messages are shown.", { n: MESSAGES_SHOWN })}
          </p>
        ) : null}
        <ol className="grid gap-5">
          {messages.map((item) => {
            const isMine = item.senderId === user.id;
            return (
              <li
                key={item.id}
                className={cn(
                  "grid max-w-[85%] gap-1.5 sm:max-w-[70%]",
                  isMine ? "justify-self-end" : "justify-self-start",
                )}
              >
                <p
                  className={cn(
                    "min-w-0 px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-line",
                    isMine ? "bg-ink text-btn-ink" : "bg-accent-soft",
                  )}
                >
                  <span className="sr-only">
                    {isMine ? t("You") : thread.otherName}:{" "}
                  </span>
                  {item.body}
                </p>
                <p className={cn("text-xs text-ink-muted", isMine && "text-right")}>
                  {formatMessageTime(item.createdAt, t)}
                </p>
              </li>
            );
          })}
        </ol>
      </MessageLog>

      <div className="mt-8">
        {thread.closed ? (
          <p className="text-sm leading-relaxed text-ink-muted">{thread.closed}</p>
        ) : (
          <MessageForm
            to={{ conversationId: thread.id }}
            otherName={thread.otherName}
          />
        )}
      </div>
    </>
  );
}
