import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { closePostAction, removePostAction, reopenPostAction } from "@/actions/posts";
import { Eyebrow } from "@/components/site/Eyebrow";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { Notice } from "@/components/ui/Notice";
import { getAccount } from "@/features/accounts/account";
import { isClosed, manilaToday } from "@/features/jobs/dates";
import { OfferHelpForm } from "@/features/jobs/components/OfferHelpForm";
import { Block } from "@/features/jobs/components/post-parts";
import { PrintButton, ShareButton } from "@/features/jobs/components/PostActions";
import { PostCard } from "@/features/jobs/components/PostCard";
import { ServiceView } from "@/features/jobs/components/ServiceView";
import {
  findOffer,
  getHelpOffers,
  getOpenPosts,
  getOwnPost,
  getPublicPost,
  type JobPost,
} from "@/features/jobs/posts";
import { ReportLink } from "@/features/safety/components/ReportLink";
import { VerifiedBadge } from "@/features/services/components/VerifiedBadge";
import { formatRating } from "@/features/services/format";
import { getT } from "@/lib/i18n/server";
import { can } from "@/lib/authentication/permissions";
import { getSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/jobs/[id]">): Promise<Metadata> {
  const post = await getPublicPost((await params).id);
  if (!post) return { title: (await getT())("Post") };
  return { title: post.title, description: post.summary };
}

export default async function PostPage({ params }: PageProps<"/jobs/[id]">) {
  const t = await getT();
  const { id } = await params;
  const session = await getSession();
  const user = session?.user;
  const shown = await getPublicPost(id);
  // Whoever posted it can still open it after it leaves the board.
  const post = shown ?? (user ? await getOwnPost(id, user.id) : null);
  if (!post) notFound();

  const isOwn = post.posterId === user?.id;
  const [offers, openPosts] = await Promise.all([
    isOwn && post.intent === "need" ? getHelpOffers(post.id) : null,
    getOpenPosts(),
  ]);
  // Two more to look at, the same kind of work first.
  const others = openPosts.filter((other) => other.id !== post.id);
  const more = [
    ...others.filter((other) => other.categoryId === post.categoryId),
    ...others.filter((other) => other.categoryId !== post.categoryId),
  ].slice(0, 2);

  return (
    <>
      <SiteHeader current="jobs" signedIn={user !== undefined} />
      <main
        id="top"
        className="post-page mx-auto max-w-[80rem] px-6 pt-26 md:px-10 md:pt-30"
      >
        <div className="no-print mb-12 flex items-center justify-between gap-6 border-b border-line pb-3 md:mb-16">
          <Link
            href={routes.jobs}
            className="py-2.5 font-mono text-xs font-medium text-ink-muted uppercase transition-colors hover:text-ink"
          >
            <span aria-hidden="true">← </span>
            {t("Job board")}
          </Link>
          <div className="flex gap-6">
            <ShareButton title={post.title} />
            <PrintButton />
          </div>
        </div>

        {isOwn && !shown ? (
          <div className="mb-12 max-w-xl">
            {post.status === "filled" ? (
              <Notice tone="success">
                {t("This is filled: a service provider accepted your booking. It's off the job board, and only you can see it.")}
              </Notice>
            ) : (
              <Notice tone="error">
                {t("Only you can see this. It isn't on the job board anymore.")}
              </Notice>
            )}
          </div>
        ) : null}

        <ServiceView
          post={post}
          action={
            <>
              <PostAction post={post} userId={user?.id} isShown={shown !== null} />
              {isOwn ? null : (
                <ReportLink from="post" id={post.id} name={post.posterName} className="mt-4" />
              )}
            </>
          }
        >
          {offers ? (
            <Block title={t("Offers to help")}>
              {offers.length === 0 ? (
                <p className="border-y border-line py-5 text-ink-muted">
                  {t("Nobody has offered yet. You'll get an email when someone does.")}
                </p>
              ) : (
                <ul className="border-t border-line">
                  {offers.map((offer) => (
                    <li key={offer.id} className="border-b border-line py-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="min-w-0 font-medium break-words">{offer.name}</p>
                        {offer.verifiedAt ? <VerifiedBadge /> : null}
                      </div>
                      <p className="mt-1 text-sm break-words text-ink-muted">
                        {offer.headline} ·{" "}
                        {formatRating(offer.rating, offer.reviewCount, t) ??
                          t("No reviews yet")}
                      </p>
                      <p className="mt-3 leading-relaxed break-words whitespace-pre-line">
                        {offer.body}
                      </p>
                      <Link
                        href={`${routes.providers}/${offer.providerId}?post=${post.id}`}
                        aria-label={t("See {name} and book", { name: offer.name })}
                        className={buttonStyles({ size: "sm", className: "mt-4 mr-3" })}
                      >
                        {t("See and book")}
                      </Link>
                      <Link
                        href={`${routes.messages}/${offer.conversationId}`}
                        aria-label={t("Reply to {name}", { name: offer.name })}
                        className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-4" })}
                      >
                        {t("Reply")}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Block>
          ) : null}
        </ServiceView>

        {shown && !isOwn && can(user?.role, { post: ["remove"] }) ? (
          <section className="no-print mt-16 border-t border-line pt-8">
            <h2 className="label mb-4 text-ink-muted">{t("Admin")}</h2>
            <ConfirmAction
              action={removePostAction}
              values={{ postId: post.id }}
              about={post.title}
              label={t("Remove post")}
              question={t("Take this off the job board? It can't be put back.")}
              confirm={t("Yes, remove it")}
              dismiss={t("Keep it")}
            />
          </section>
        ) : null}

        {more.length > 0 ? (
          <section aria-labelledby="more-title" className="no-print mt-24 md:mt-32">
            <Eyebrow as="h2" id="more-title">
              {t("More posts")}
            </Eyebrow>
            <ul className="mt-9 grid gap-6 md:grid-cols-2">
              {more.map((other, i) => (
                <PostCard key={other.id} post={other} order={i} />
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <div className="no-print">
        <SiteFooter />
      </div>
    </>
  );
}

/** The one thing the person looking can do with this post. */
async function PostAction({
  post,
  userId,
  isShown,
}: {
  post: JobPost;
  userId: string | undefined;
  isShown: boolean;
}) {
  const t = await getT();
  const wide = buttonStyles({ className: "h-12 w-full" });
  if (post.posterId === userId)
    return isShown ? (
      <ConfirmAction
        action={closePostAction}
        values={{ postId: post.id }}
        about={post.title}
        label={t("Close post")}
        question={t("Take this off the job board? You can't reopen it.")}
        confirm={t("Yes, close it")}
        dismiss={t("Keep it")}
      />
    ) : post.status === "filled" &&
      !(post.deadline && isClosed(post.deadline, manilaToday())) ? (
      <ConfirmAction
        action={reopenPostAction}
        values={{ postId: post.id }}
        about={post.title}
        label={t("Put back on the board")}
        question={t("Look for more people? Others can offer to help again.")}
        confirm={t("Yes, put it back")}
        dismiss={t("Not now")}
      />
    ) : (
      <Link href={routes.newPost} className={wide}>
        {t("Post again")}
      </Link>
    );

  if (post.intent === "offer")
    return (
      <Link href={`${routes.providers}/${post.posterId}?post=${post.id}`} className={wide}>
        {t("Request a booking")}
      </Link>
    );

  if (!userId)
    return (
      <Link
        href={`${routes.signIn}?callbackUrl=${encodeURIComponent(`${routes.jobs}/${post.id}`)}`}
        className={wide}
      >
        {t("Sign in to offer help")}
      </Link>
    );

  const { provider } = await getAccount(userId);
  if (!provider)
    return (
      <>
        <Link href={routes.profileProvider} className={wide}>
          {t("Offer your services")}
        </Link>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {t("Set up a service profile first, so they can see who you are.")}
        </p>
      </>
    );
  if (provider.suspendedAt)
    return (
      <p className="text-sm leading-relaxed text-ink-muted">
        {t("You can't offer to help while your service profile is suspended.")}
      </p>
    );
  const offerId = await findOffer(post.id, userId);
  if (offerId)
    return (
      <>
        <Notice tone="success">
          {t("You offered to help. If they book you, the request shows on your dashboard.")}
        </Notice>
        <Link
          href={`${routes.messages}/${offerId}`}
          className={buttonStyles({ variant: "secondary", className: "mt-4 w-full" })}
        >
          {t("Open conversation")}
        </Link>
      </>
    );
  return <OfferHelpForm postId={post.id} />;
}
