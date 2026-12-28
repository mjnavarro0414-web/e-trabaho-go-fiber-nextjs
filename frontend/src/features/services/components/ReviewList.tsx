import { getT } from "@/lib/i18n/server";
import { Star } from "lucide-react";

type Review = {
  bookingId: string;
  rating: number;
  comment: string | null;
  /** Null when they deleted their account. */
  writerName: string | null;
};

/** What people wrote after a booking. */
export async function ReviewList({ reviews }: { reviews: Review[] }) {
  const t = await getT();
  return (
    <ul className="mt-5 border-t border-line">
      {reviews.map((item) => (
        <li key={item.bookingId} className="border-b border-line py-5">
          <p className="flex gap-0.5">
            <span className="sr-only">{t("{rating} out of 5", { rating: item.rating })}</span>
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                aria-hidden="true"
                strokeWidth={1.25}
                className="size-4"
                fill={i < item.rating ? "var(--art-sun)" : "none"}
              />
            ))}
          </p>
          {item.comment ? (
            <p className="mt-3 font-serif text-lg leading-snug font-light break-words">
              {item.comment}
            </p>
          ) : null}
          <p className="mt-2 text-sm text-ink-muted">
            {item.writerName ?? t("Former member")}
          </p>
        </li>
      ))}
    </ul>
  );
}
