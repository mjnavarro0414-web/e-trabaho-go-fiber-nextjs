import Link from "next/link";

import {
  cancelBookingAction,
  denyNoShowAction,
  finishBookingAction,
  reportNoShowAction,
} from "@/actions/bookings";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

type Step = {
  bookingId: string;
  /** Names the booking for screen readers. */
  about: string;
};

/** Opens the conversation with the other side of a booking, or starts it. */
export async function MessageAboutBooking({ bookingId, about }: Step) {
  const t = await getT();
  return (
    <Link
      href={`${routes.newMessage}?booking=${bookingId}`}
      aria-label={t("Message: {about}", { about })}
      className={buttonStyles({ variant: "secondary", size: "sm" })}
    >
      {t("Message")}
    </Link>
  );
}

/** Cancels a booking after asking once more. */
export async function CancelBooking({
  bookingId,
  about,
  question,
}: Step & { question?: string }) {
  const t = await getT();
  return (
    <ConfirmAction
      action={cancelBookingAction}
      values={{ bookingId }}
      about={about}
      label={t("Cancel booking")}
      question={question ?? t("Cancel this booking? You can't undo this.")}
      confirm={t("Yes, cancel")}
      dismiss={t("Keep it")}
    />
  );
}

/** The client says the service provider never came. */
export async function ReportNoShow({ bookingId, about }: Step) {
  const t = await getT();
  return (
    <ConfirmAction
      action={reportNoShowAction}
      values={{ bookingId }}
      about={about}
      label={t("They didn't come")}
      question={t("Report that they didn't come? We'll email them, and they can answer. You can't undo this.")}
      confirm={t("Yes, report it")}
      dismiss={t("Go back")}
    />
  );
}

/** The service provider answers that they did come. */
export async function DenyNoShow({ bookingId, about }: Step) {
  const t = await getT();
  return (
    <ConfirmAction
      action={denyNoShowAction}
      values={{ bookingId }}
      about={about}
      variant="primary"
      label={t("I did come")}
      question={t("Mark this job as done? You and the client can then review each other. You can't undo this.")}
      confirm={t("Yes, I came")}
      dismiss={t("Go back")}
    />
  );
}

/** Marks accepted work as done after asking once more. */
export async function FinishBooking({ bookingId, about }: Step) {
  const t = await getT();
  return (
    <ConfirmAction
      action={finishBookingAction}
      values={{ bookingId }}
      about={about}
      variant="primary"
      label={t("Mark as done")}
      question={t("Is all the work done? You can't undo this.")}
      confirm={t("Yes, it's done")}
      dismiss={t("Not yet")}
    />
  );
}
