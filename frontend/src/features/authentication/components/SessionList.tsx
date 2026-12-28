import {
  revokeOtherSessionsAction,
  revokeSessionAction,
} from "@/actions/account";

import { getT } from "@/lib/i18n/server";
import { describeUserAgent, formatDateTime } from "@/lib/utils";
import { SubmitButton } from "@/components/ui/SubmitButton";

type SessionItem = {
  id: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * Server Component: only IDs and display data are rendered.
 * Session tokens stay on the server (see revokeSessionAction).
 */
export async function SessionList({
  sessions,
  currentSessionId,
}: {
  sessions: SessionItem[];
  currentSessionId: string;
}) {
  const t = await getT();
  const sorted = [...sessions].sort((a, b) => {
    if (a.id === currentSessionId) return -1;
    if (b.id === currentSessionId) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
  const hasOthers = sorted.some((s) => s.id !== currentSessionId);

  return (
    <div>
      <ul className="divide-y divide-line border-y border-line">
        {sorted.map((s) => {
          const isCurrent = s.id === currentSessionId;
          return (
            <li
              key={s.id}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {describeUserAgent(s.userAgent, t)}
                  {isCurrent ? (
                    <span className="bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                      {t("This device")}
                    </span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-[13px] text-ink-subtle">
                  {isCurrent
                    ? t("Active now")
                    : t("Last active {when}", { when: formatDateTime(s.updatedAt, t) })}
                  {s.ipAddress ? `, IP ${s.ipAddress}` : ""}
                </p>
              </div>
              {isCurrent ? null : (
                <form action={revokeSessionAction}>
                  <input type="hidden" name="sessionId" value={s.id} />
                  <SubmitButton
                    variant="secondary"
                    size="sm"
                    pendingLabel={t("Signing out…")}
                  >
                    {t("Sign out")}
                  </SubmitButton>
                </form>
              )}
            </li>
          );
        })}
      </ul>

      {hasOthers ? (
        <form action={revokeOtherSessionsAction} className="mt-5">
          <SubmitButton variant="secondary" pendingLabel={t("Signing out…")}>
            {t("Sign out of all other devices")}
          </SubmitButton>
        </form>
      ) : (
        <p className="mt-4 text-sm text-ink-subtle">
          {t("You're not signed in anywhere else.")}
        </p>
      )}
    </div>
  );
}
