import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  isNull,
  lte,
  ne,
  or,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import {
  booking,
  message,
  post,
  profile,
  report,
  serviceProvider,
  user,
} from "@/db/schema";

export const REPORTS_SHOWN = 25;
/** How much of a reported conversation admins can read. */
const MESSAGES_SHOWN = 20;

/** Nobody handles, or reads, a report they are part of. */
export const notAbout = (adminId: string) =>
  and(
    or(isNull(report.reporterId), ne(report.reporterId, adminId)),
    or(isNull(report.reportedId), ne(report.reportedId, adminId)),
  );

export const countOpenReports = (adminId: string) =>
  db.$count(report, and(eq(report.status, "open"), notAbout(adminId)));

/** Open reports, oldest first, or handled ones, latest first. */
export async function getReports(adminId: string, view: "open" | "handled") {
  const reporter = alias(profile, "reporter");
  const reported = alias(profile, "reported");
  const reportedUser = alias(user, "reported_user");
  const handler = alias(user, "handler");
  const every = alias(report, "every");
  const totals = db
    .select({ reportedId: every.reportedId, total: count().as("total") })
    .from(every)
    .groupBy(every.reportedId)
    .as("totals");

  const rows = await db
    .select({
      id: report.id,
      reason: report.reason,
      details: report.details,
      status: report.status,
      createdAt: report.createdAt,
      handledAt: report.handledAt,
      handlerName: handler.name,
      adminNote: report.adminNote,
      reporterName: reporter.displayName,
      reportedId: report.reportedId,
      reportedName: reported.displayName,
      reportedEmail: reportedUser.email,
      isProvider: serviceProvider.userId,
      suspendedAt: serviceProvider.suspendedAt,
      isBanned: reportedUser.banned,
      totalAbout: totals.total,
      conversationId: report.conversationId,
      post: { id: post.id, title: post.title, status: post.status },
      booking: {
        scheduledOn: booking.scheduledOn,
        description: booking.description,
      },
    })
    .from(report)
    // Left joins: a report stays after its people or its subject are gone.
    .leftJoin(reporter, eq(reporter.userId, report.reporterId))
    .leftJoin(reported, eq(reported.userId, report.reportedId))
    .leftJoin(reportedUser, eq(reportedUser.id, report.reportedId))
    .leftJoin(handler, eq(handler.id, report.handledBy))
    .leftJoin(serviceProvider, eq(serviceProvider.userId, report.reportedId))
    .leftJoin(totals, eq(totals.reportedId, report.reportedId))
    .leftJoin(post, eq(post.id, report.postId))
    .leftJoin(booking, eq(booking.id, report.bookingId))
    .where(
      and(
        view === "open" ? eq(report.status, "open") : ne(report.status, "open"),
        notAbout(adminId),
      ),
    )
    .orderBy(view === "open" ? asc(report.createdAt) : desc(report.handledAt))
    .limit(REPORTS_SHOWN);

  return Promise.all(
    rows.map(async ({ isProvider, ...row }) => ({
      ...row,
      isProvider: isProvider !== null,
      messages: row.conversationId
        ? await getEvidence(row.conversationId, row.createdAt)
        : [],
    })),
  );
}

export type ReportRow = Awaited<ReturnType<typeof getReports>>[number];

/** The end of a reported conversation, up to when it was reported. */
async function getEvidence(conversationId: string, until: Date) {
  // The database keeps finer time than JavaScript, so round up.
  const end = new Date(until.getTime() + 1);
  const rows = await db
    .select({
      id: message.id,
      senderId: message.senderId,
      senderName: profile.displayName,
      body: message.body,
      createdAt: message.createdAt,
    })
    .from(message)
    .leftJoin(profile, eq(profile.userId, message.senderId))
    .where(
      and(eq(message.conversationId, conversationId), lte(message.createdAt, end)),
    )
    .orderBy(desc(message.createdAt), desc(message.id))
    .limit(MESSAGES_SHOWN);
  return rows.reverse();
}
