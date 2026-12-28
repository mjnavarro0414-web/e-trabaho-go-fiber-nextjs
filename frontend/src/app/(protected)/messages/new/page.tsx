import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { MessageForm } from "@/features/messages/components/MessageForm";
import { findRecipient } from "@/features/messages/messages";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

export const instant = false;

export const generateMetadata = pageTitle("New message");

/** Opened as ?provider=… by a client, or ?booking=… by either side of one. */
export default async function NewMessagePage({
  searchParams,
}: PageProps<"/messages/new">) {
  const t = await getT();
  const { user } = await requireSession();
  const { provider, booking } = await searchParams;
  const to =
    typeof booking === "string"
      ? { bookingId: booking }
      : typeof provider === "string"
        ? { providerId: provider }
        : null;
  const recipient = to ? await findRecipient(user.id, to, t) : null;
  if (!to || !recipient) notFound();
  // Two people who already talked keep to the same conversation.
  if (recipient.threadId) redirect(`${routes.messages}/${recipient.threadId}`);

  return (
    <>
      <Link
        href={routes.messages}
        className="font-mono text-xs font-medium text-ink-muted uppercase hover:text-ink"
      >
        <span aria-hidden="true">← </span>
        {t("Messages")}
      </Link>
      <h1 className="display mt-8 mb-8 text-4xl break-words">
        {t("Write to {name}", { name: recipient.otherName })}
      </h1>
      {recipient.closed ? (
        <p className="leading-relaxed text-ink-muted">{recipient.closed}</p>
      ) : (
        <div className="max-w-xl">
          <MessageForm to={to} otherName={recipient.otherName} />
        </div>
      )}
    </>
  );
}
