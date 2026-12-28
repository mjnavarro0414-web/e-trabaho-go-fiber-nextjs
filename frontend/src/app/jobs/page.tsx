
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { JobBoard } from "@/features/jobs/components/JobBoard";
import { getOpenPosts } from "@/features/jobs/posts";
import { pageTitle } from "@/lib/i18n/server";
import { getSession } from "@/lib/authentication/session";

export const generateMetadata = pageTitle("Job board");

export const instant = false;

export default async function JobsPage({ searchParams }: PageProps<"/jobs">) {
  const { q } = await searchParams;
  const initialQuery = typeof q === "string" ? q.trim().slice(0, 100) : "";
  // The session read also keeps this from being built once and never updated.
  const session = await getSession();
  const posts = await getOpenPosts();

  return (
    <>
      <SiteHeader current="jobs" signedIn={session !== null} />
      <main id="top">
        <JobBoard key={initialQuery} posts={posts} initialQuery={initialQuery} />
      </main>
      <SiteFooter />
    </>
  );
}
