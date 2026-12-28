
import { Notice } from "@/components/ui/Notice";
import { manilaToday } from "@/features/jobs/dates";
import { getClientBookings } from "@/features/services/client-bookings";
import { ClientBookings } from "@/features/services/components/ClientBookings";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";

export const instant = false;

export const generateMetadata = pageTitle("Your bookings");

export default async function BookingsPage({
  searchParams,
}: PageProps<"/bookings">) {
  const t = await getT();
  const { user } = await requireSession();
  const today = manilaToday();
  const [{ sent }, bookings] = await Promise.all([
    searchParams,
    getClientBookings(user.id, today),
  ]);

  return (
    <>
      <h1 className="display text-4xl">{t("Your bookings")}</h1>
      <p className="mt-2 mb-10 text-sm text-ink-muted">
        {t("People you asked to do work for you.")}
      </p>
      {sent && bookings.length > 0 ? (
        <div className="mb-10 max-w-xl">
          <Notice tone="success">
            {t("Your request is sent. Their answer will show here.")}
          </Notice>
        </div>
      ) : null}
      <ClientBookings bookings={bookings} today={today} />
    </>
  );
}
