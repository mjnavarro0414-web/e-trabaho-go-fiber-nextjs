import type { FormState } from "@/lib/form-state";

export const signedIn: { user: { id: string; role: string } | null } = {
  user: null,
};
export const signInAs = (id: string, role = "user") => {
  signedIn.user = { id, role };
};

export const sentEmails = {
  sent: [] as { to: string; subject: string; text: string }[],
  pending: [] as Promise<void>[],
};
/** Notices are in English and then Tagalog; this keeps the English subject. */
export const inEnglish = <Email extends { subject: string }>(email: Email) => ({
  ...email,
  subject: email.subject.split(" / ")[0]!,
});

/** Emails sent since the last call, once the background work is done. */
export async function takeEmails() {
  await Promise.all(sentEmails.pending.splice(0));
  return sentEmails.sent.splice(0).map(inEnglish);
}

type Action = (state: FormState, data: FormData) => Promise<FormState>;

/** Submits a form the way the browser would. Gives the URL if it redirects. */
export async function submit(
  action: Action,
  values: Record<string, string | string[]>,
): Promise<FormState & { url?: string }> {
  const data = new FormData();
  for (const [name, value] of Object.entries(values))
    for (const item of [value].flat()) data.append(name, item);
  try {
    return await action({ status: "idle" }, data);
  } catch (error) {
    if (error instanceof Error && "url" in error)
      return { status: "success", url: String(error.url) };
    throw error;
  }
}

/** Adds an account with a profile, and a service profile if it has a headline. */
export async function addPerson(id: string, headline?: string) {
  const { db } = await import("@/db");
  const { profile, serviceProvider, user } = await import("@/db/schema");
  await db
    .insert(user)
    .values({ id, name: id, email: `${id}@example.test`, emailVerified: true });
  await db.insert(profile).values({
    userId: id,
    displayName: id,
    phone: "09170000000",
    barangay: "Poblacion",
  });
  if (headline) await db.insert(serviceProvider).values({ userId: id, headline });
}
