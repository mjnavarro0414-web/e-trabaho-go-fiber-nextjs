import Link from "next/link";

import { formatMessageTime } from "@/features/messages/format";
import { getThreads } from "@/features/messages/messages";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Messages");

export default async function MessagesPage() {
  const t = await getT();
  const { user } = await requireSession();
  const threads = await getThreads(user.id);

  return (
    <>
      <h1 className="display text-4xl">{t("Messages")}</h1>
      <p className="mt-2 mb-10 text-sm text-ink-muted">
        {t("Between you and the people you work with or hire.")}
      </p>
      {threads.length === 0 ? (
        <div className="border border-dashed border-line px-6 py-10">
          <p className="max-w-md leading-relaxed text-ink-muted">
            {t("No messages yet. You can ask a service provider a question from their page.")}
          </p>
          <Link href={routes.providers} className={buttonStyles({ className: "mt-6" })}>
            {t("Find help")}
          </Link>
        </div>
      ) : (
        <ul className="border-t border-line">
          {threads.map((thread) => (
            <li key={thread.id} className="border-b border-line">
              <Link
                href={`${routes.messages}/${thread.id}`}
                className="group grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[1fr_auto]"
              >
                <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={cn(
                      "min-w-0 break-words underline-offset-4 group-hover:underline",
                      thread.unread > 0 && "font-medium",
                    )}
                  >
                    {thread.otherName}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {thread.asProvider ? t("Client") : t("Service provider")}
                  </span>
                  {thread.unread > 0 ? (
                    <span className="bg-[var(--art-sun)] px-2 py-1 font-mono text-xs uppercase">
                      {t("{n} new", { n: thread.unread })}
                    </span>
                  ) : null}
                </span>
                <span className="text-sm text-ink-muted sm:text-right">
                  {thread.lastMessageAt ? formatMessageTime(thread.lastMessageAt, t) : null}
                </span>
                {thread.postTitle ? (
                  <span className="text-sm break-words text-ink-muted sm:col-span-2">
                    {t("About: {title}", { title: thread.postTitle })}
                  </span>
                ) : null}
                <span className="line-clamp-2 min-w-0 text-sm leading-relaxed break-words sm:col-span-2">
                  {thread.lastIsMine ? t("You: ") : ""}
                  {thread.lastBody}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
