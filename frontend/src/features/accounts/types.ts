import { say } from "@/lib/i18n/translate";
export const ORGANIZATION_TYPES = ["company", "lgu"] as const;
export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const ORGANIZATION_STATUSES = [
  "pending",
  "approved",
  "declined",
  "suspended",
] as const;
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number];

/** What a member may do inside their organization. Site roles are separate. */
export const ORGANIZATION_ROLES = ["owner", "staff"] as const;
export type OrganizationRole = (typeof ORGANIZATION_ROLES)[number];

export const organizationTypes: Record<
  OrganizationType,
  { label: string; nameLabel: string }
> = {
  company: { label: say("Company"), nameLabel: say("Company name") },
  lgu: { label: say("LGU office"), nameLabel: say("Office name") },
};

export const organizationStatuses: Record<OrganizationStatus, string> = {
  pending: say("Waiting for approval"),
  approved: say("Approved"),
  declined: say("Declined"),
  suspended: say("Suspended"),
};

/**
 * What someone picks at setup. Everyone gets a personal profile; the other two
 * also create an organization.
 */
export const SETUP_TYPES = ["personal", ...ORGANIZATION_TYPES] as const;
export type SetupType = (typeof SETUP_TYPES)[number];

export const setupTypes: Record<
  SetupType,
  { label: string; description: string }
> = {
  personal: {
    label: "Personal",
    description: "Hire people, offer your services or apply for jobs.",
  },
  company: {
    label: say("Company"),
    description: "Post job openings for a business. An admin approves it first.",
  },
  lgu: {
    label: say("LGU office"),
    description: "Post government openings. An admin approves it first.",
  },
};
