"use client";

import { useT } from "@/lib/i18n/client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { markReadAction } from "@/actions/messages";

const CHECK_EVERY_MS = 20_000;

/**
 * The scrolling list of messages. It stays at the newest one, marks messages
 * as read while they're on the screen, and looks for new ones.
 */
export function MessageLog({
  conversationId,
  lastId,
  unreadId,
  children,
}: {
  conversationId: string;
  lastId: string | undefined;
  /** The newest message this person hasn't opened. */
  unreadId: string | undefined;
  children: React.ReactNode;
}) {
  const t = useT();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lastId]);

  useEffect(() => {
    if (!unreadId) return;
    const read = () => {
      if (document.visibilityState === "visible")
        markReadAction(conversationId).catch(() => {});
    };
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [conversationId, unreadId]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [router]);

  return (
    <div
      ref={box}
      role="log"
      aria-label={t("Messages")}
      tabIndex={0}
      className="max-h-[55dvh] overflow-y-auto border-y border-line py-6"
    >
      {children}
    </div>
  );
}
