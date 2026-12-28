"use client";

import { ArrowUpRight, Ellipsis } from "lucide-react";
import Link from "next/link";

import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { routes } from "@/lib/routes";

import { postKinds, postPrice } from "../format";
import type { JobPost } from "../posts";
import { categoryIcons } from "./post-icons";

/** The whole card opens the post. */
export function PostCard({ post, order }: { post: JobPost; order: number }) {
  const t = useT();
  const Icon = categoryIcons[post.icon ?? ""] ?? Ellipsis;
  return (
    <li
      data-flip-id={post.id}
      className="job-card group relative flex min-w-0 flex-col p-7"
      style={{ animationDelay: `${Math.min(order, 5) * 60}ms` }}
    >
      <div className="flex items-center justify-between gap-4">
        <Icon aria-hidden="true" strokeWidth={1.25} className="size-6 shrink-0" />
        <p className="label text-right text-ink-muted">
          {t(postKinds[post.intent])}
        </p>
      </div>
      <h2 className="display mt-6 text-[clamp(1.75rem,2.6vw,2.125rem)] break-words">
        <Link
          href={`${routes.jobs}/${post.id}`}
          className="outline-none after:absolute after:inset-0"
        >
          {post.title}
        </Link>
      </h2>
      <p className="mt-3 mb-8 line-clamp-3 text-[0.9375rem] leading-relaxed break-words text-ink-muted">
        {post.summary}
      </p>
      <dl className="mt-auto text-sm">
        {[
          [say("Posted by"), post.posterName],
          [say("Barangay"), post.barangay],
          [say("Price"), postPrice(post.priceAmount, post.priceUnit, t)],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-t border-line py-3">
            <dt className="text-ink-muted">{t(label)}</dt>
            <dd className="min-w-0 text-right break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
        <p aria-hidden="true" className="label">{t("View post")}</p>
        <ArrowUpRight
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </div>
    </li>
  );
}
