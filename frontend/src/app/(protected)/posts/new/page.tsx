import Link from "next/link";
import { redirect } from "next/navigation";

import { getAccount } from "@/features/accounts/account";
import { PostForm } from "@/features/jobs/components/PostForm";
import { manilaToday } from "@/features/jobs/dates";
import { POST_DAYS_AHEAD } from "@/features/jobs/validation";
import { addDays } from "@/features/services/format";
import { getCategories } from "@/features/services/providers";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

export const instant = false;

export const generateMetadata = pageTitle("New post");

export default async function NewPostPage() {
  const t = await getT();
  const { user } = await requireSession();
  const [{ profile, provider }, categories] = await Promise.all([
    getAccount(user.id),
    getCategories(),
  ]);
  if (!profile) redirect(routes.onboarding);
  const today = manilaToday();

  return (
    <div className="max-w-2xl">
      <Link
        href={routes.posts}
        className="font-mono text-xs font-medium text-ink-muted uppercase hover:text-ink"
      >
        <span aria-hidden="true">← </span>
        {t("Your posts")}
      </Link>
      <h1 className="display mt-8 mb-8 text-4xl">{t("Post on the job board")}</h1>
      <PostForm
        categories={categories}
        barangay={profile.barangay}
        canOffer={provider !== null && !provider.suspendedAt}
        firstDay={today}
        lastDay={addDays(today, POST_DAYS_AHEAD)}
      />
    </div>
  );
}
