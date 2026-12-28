# E-Trabaho database schema (draft)

Last updated: 2026-12-23

The schema is being designed one role at a time. Service providers and clients come first; employers and LGU offices are set aside for now.

| Part | Status |
|---|---|
| Accounts: `profile`, `organization`, `organization_member` | In code and applied to Neon |
| Service providers and clients: everything under [Services and hiring](#services-and-hiring) | In code and applied to Neon |
| Blocking and reporting: `user_block`, `report` | In code and applied to Neon |
| Employers, LGU offices, barangay list | Draft designs only, see [Not built yet](#not-built-yet) |

The code is the source of truth: [`src/db/schema/accounts.ts`](../src/db/schema/accounts.ts) and [`src/db/schema/services.ts`](../src/db/schema/services.ts). Option lists live in [`src/features/accounts/types.ts`](../src/features/accounts/types.ts) and [`src/features/services/types.ts`](../src/features/services/types.ts).

## Roles

Roles are not a column on the user. What someone can do comes from which rows they have:

| Role | How it's stored |
|---|---|
| Client | Any user with a `profile` |
| Service provider | A `profile` plus a `service_provider` row |
| Employer | Member of an approved `company` organization |
| LGU | Member of an approved `lgu` organization |
| Admin, owner | `user.role`, for running the site only |

One person can be a client and a service provider at the same time.

## Conventions

- Timestamps are `timestamptz`. Dates without a time, like deadlines, are `date` in Philippine time.
- IDs are UUIDs, except users (text, from Better Auth) and categories (integer).
- Fixed option lists are stored as `text` and checked in the app. The database checks only lists where a typo would quietly break searches, such as availability.
- Barangay is typed text until the barangay list is added.

## Accounts

### `profile`
The person behind a login. Anyone with a profile can hire people and apply for work.

| Column | Type | Notes |
|---|---|---|
| `user_id` | text | PK, FK `user`, deleted with the user |
| `display_name` | text | |
| `phone` | text | Philippine number, spaces removed |
| `barangay` | text | |
| `created_at`, `updated_at` | timestamptz | |

### `service_provider`
Having a row here makes someone a service provider.

| Column | Type | Notes |
|---|---|---|
| `user_id` | text | PK, FK `profile`, deleted with it |
| `headline` | text | The work they do, e.g. "Carpenter, roofs and cabinets" |
| `bio` | text | Optional |
| `years_experience` | integer | Optional, 0 or more |
| `is_available` | boolean | Taking new work; default true |
| `availability` | text[] | Usual free times, e.g. `mon_am`, `sat_pm`; shown on all their offers |
| `verified_at` | timestamptz | Optional "Verified" badge, set by an admin |
| `verified_by` | text | FK `user`, emptied if that admin is deleted |
| `suspended_at` | timestamptz | Set by an admin; hides them and their offers |
| `created_at`, `updated_at` | timestamptz | |

Availability slots are the morning (`_am`) and afternoon (`_pm`) of each day, `mon` to `sun`.

### `organization`
A company or LGU office. Posts will belong to the organization, so they survive staff changes. It may post only while approved.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `type` | text | `company` or `lgu` |
| `name`, `phone`, `barangay` | text | |
| `address`, `email` | text | Optional |
| `status` | text | `pending` (default), `approved`, `declined`, `suspended` |
| `review_note` | text | Why it was declined, shown to its members |
| `reviewed_by` | text | FK `user`, emptied if deleted |
| `reviewed_at` | timestamptz | |
| `created_by` | text | FK `user`, emptied if deleted |
| `created_at`, `updated_at` | timestamptz | |

### `organization_member`

| Column | Type | Notes |
|---|---|---|
| `organization_id` | uuid | PK part, FK `organization` |
| `user_id` | text | PK part, FK `user` |
| `role` | text | `owner` or `staff` |
| `created_at` | timestamptz | |

## Services and hiring

### `category`
Kinds of work: one list for the whole site, managed by admins.

| Column | Type | Notes |
|---|---|---|
| `id` | integer | PK, generated |
| `slug` | text | Unique, e.g. `carpentry` |
| `name` | text | |
| `icon` | text | Icon key the site shows |
| `sort_order` | integer | |
| `is_active` | boolean | Off hides it from new posts; old posts keep it |

Starter categories: Carpentry and construction, Electrical, Plumbing, Cleaning and laundry, Tutoring, Driving and delivery, Farm and fishing work, Food and catering, Beauty and wellness, Retail and sales, Office and clerical, Other.

### `service_provider_category`
What each provider does. PK is `user_id` + `category_id`.

### `post`
What every post shares: what the job board lists and searches. Only `service` posts exist for now; company and LGU posts will add their own detail tables.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `type` | text | `service` |
| `user_id` | text | FK `profile`, deleted with it |
| `category_id` | integer | FK `category` |
| `title`, `summary`, `barangay` | text | |
| `place` | text | Optional landmark, e.g. "Public market" |
| `status` | text | `draft` (default), `open`, `filled` (its booking was accepted), `closed`, `removed` (an admin hid it) |
| `deadline` | date | Optional for service posts |
| `published_at` | timestamptz | |
| `created_at`, `updated_at` | timestamptz | |

### `service_post`
A service offered or needed.

| Column | Type | Notes |
|---|---|---|
| `post_id` | uuid | PK, FK `post` |
| `intent` | text | `offer` or `need` |
| `price_unit` | text | `job`, `hour`, `day`, `load`, `negotiable` |
| `price_amount` | numeric(10,2) | Optional, 0 or more |
| `price_note` | text | Optional |
| `availability` | text[] | For needs only; offers show the provider's own week |
| `details` | text[] | |

### `conversation`
Messages between a client and a provider, about one post or none.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `client_id` | text | FK `profile` |
| `provider_id` | text | FK `service_provider` |
| `post_id` | uuid | Optional, emptied if the post is deleted |
| `last_message_at` | timestamptz | |
| `created_at` | timestamptz | |

One conversation per client, provider and post. "No post" counts as one post. Client and provider must be different people.

### `message`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `conversation_id` | uuid | FK `conversation` |
| `sender_id` | text | FK `user` |
| `body` | text | |
| `read_at` | timestamptz | |
| `created_at` | timestamptz | |

### `booking`
Work a client and a provider agreed on.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `client_id` | text | FK `profile`, emptied if the client deletes their account |
| `provider_id` | text | FK `service_provider`, emptied likewise |
| `conversation_id`, `post_id` | uuid | Optional |
| `category_id` | integer | FK `category` |
| `description` | text | What was agreed |
| `barangay` | text | |
| `address` | text | Optional |
| `scheduled_on` | date | |
| `time_slot` | text | `morning`, `afternoon`, `all_day` |
| `price_amount` | numeric(10,2) | Optional, 0 or more |
| `price_unit` | text | `job`, `hour`, `day`, `load` |
| `status` | text | `requested` (default), `accepted`, `declined`, `cancelled`, `completed`, `no_show` |
| `cancelled_by` | text | FK `user` |
| `cancel_reason` | text | |
| `accepted_at`, `completed_at` | timestamptz | |
| `created_at`, `updated_at` | timestamptz | |

### `review`
One review from each side of a booking.

| Column | Type | Notes |
|---|---|---|
| `booking_id` | uuid | PK part, FK `booking` |
| `author` | text | PK part: `client` or `provider` |
| `rating` | smallint | 1 to 5 |
| `comment` | text | Optional |
| `created_at` | timestamptz | |

Who wrote a review and who it's about come from the booking, so a review can't name anyone else. A provider's rating is the average of the reviews clients wrote about them.

### `user_block`
Someone who doesn't want to deal with someone else.

| Column | Type | Notes |
|---|---|---|
| `blocker_id`, `blocked_id` | text | PK together, FK `profile`, deleted with either account |
| `created_at` | timestamptz | |

### `report`
One person telling the admins about another.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `reporter_id`, `reported_id` | text | FK `user`, emptied if the account is deleted |
| `reason` | text | `scam`, `harassment`, `unsafe`, `fake`, `spam`, `other` |
| `details` | text | |
| `conversation_id`, `post_id`, `booking_id` | uuid | Where it came from; at most one |
| `status` | text | `open` (default), `acted`, `dismissed` |
| `handled_by`, `handled_at`, `admin_note` | | Filled in when an admin closes it |
| `created_at` | timestamptz | |

## Rules

### Enforced by the database
- Availability holds only the 14 known slots.
- Ratings are 1 to 5, and prices and years of experience can't be negative.
- Nobody can message or book themselves.
- Each side reviews a booking once.

### What happens when an account is deleted
People delete their own account in Settings (`src/features/accounts/delete-account.ts`). It's one transaction: the foreign keys do most of it, and the code does what they can't. Keep `/privacy` in step with this list.

- **Profile, posts, conversations, messages, blocks and sessions** are removed.
- **Upcoming bookings** (today or later) are called off and the other side is emailed. A provider's waiting requests become `declined`; everything else becomes `cancelled`. Needs a provider was booked for go back on the board.
- **All their bookings** stay for the other side with this person emptied. When the client leaves, the description is replaced and the address erased.
- **Reviews** they wrote stay without a name. Reviews about them keep the rating and lose the comment.
- **Reports** stay with the person emptied. A reported conversation is gone, so admins lose its messages.
- **An organization** is removed if they were its only member. Otherwise it stays, with `created_by` or `reviewed_by` emptied.
- Admins and owners must give up their role first. A suspended service provider can't delete their own account, so they can't sign up again to undo the suspension.
- Accounts without a password must have signed in within the last 15 minutes.

### Enforced by the app
- Only service providers can post offers. Anyone with a profile can post a need.
- The client requests a booking and the provider accepts it.
- After the provider accepts, both sides see each other's phone number and the provider sees the client's exact address. Not before.
- A request is for today up to 180 days ahead, and only to a provider who is taking work.
- A request nobody answered by the end of its day has expired. This isn't stored: it's a `requested` booking whose date has passed, and it can't be accepted, declined or cancelled.
- The client can cancel a request until it expires, and an accepted job until the day before. From the day of the job only the provider can cancel it, so finished work can't be cancelled to avoid a review.
- The provider can cancel a job they accepted until it's marked done. They still see accepted jobs the client cancelled, until the date passes.
- From the day after an accepted job, the client can report that the provider didn't come (`no_show`). The provider has 7 days to say they did, which marks the job as done so both can review it. Admins see how many no-shows a provider has; clients don't.
- Payment happens directly between them, outside the site.
- Reviews are allowed only on completed bookings.
- The client marks work done. If they don't within 7 days of the scheduled date, the provider can.
- The client can mark work done from the day of the job.
- Find help ranks everyone as if they also had five average reviews, so one perfect review doesn't beat many good ones. New providers rank as average. Ties are shuffled daily.
- Reviews can't be changed. Providers see a client's rating on their request.
- Admins approve organizations, and can't review one they belong to.
- Admins verify and suspend service providers, but not themselves. Suspending hides a provider and their offers; bookings already made stay.
- Posts go on the job board right away. The owner can close one and an admin can remove one; neither can be undone.
- A need is filled, and leaves the board, when a provider accepts a booking made from it. If the provider cancels and nobody else is booked, it goes back on the board. Its owner can also put it back, to find more people. Offers of service are never filled.
- A post leaves the board after its last day, or while its account is suspended.
- A service provider offers to help with a need once per post. The offer is a `conversation` with its first `message`. Only offers to help have a `post_id`.
- Every other pair of client and provider shares one conversation without a post. A client can start it with any provider taking work. A provider can start it only with a client who has an open booking with them.
- Blocking works both ways: the two can't book, message, offer to help or find each other in Find help. Their open bookings stay, but a waiting request can't be accepted. The blocked person isn't told.
- People can report someone only from something they can see: a provider's page, a post, a conversation or a booking they share. Reports go to admins, who can't see or handle one they're part of.
- Only the two people in a conversation can read it. When one of them reports it, admins can read the last 20 messages before the report. Nobody can write in it while the provider is suspended or the other account is banned.
- A new message is emailed, without its text, unless the other person is reading along or still has an unread message from the last hour.
- A booking made from a post keeps its `post_id`.
- A service provider picks at least one kind of work. Everyday words for each kind, like "tubero", are in `src/features/services/search-words.ts`.
- The other side is emailed when a booking is requested, accepted, declined, cancelled or done, and when someone offers to help. Emails never hold a phone number or exact address.
- Only an organization's owner can fix and resend it after it's declined.

## Not built yet

These are draft designs, not in the code.

### Barangay list
A fixed list for the one municipality the site serves. `profile`, `organization`, `post` and `booking` would switch from typed text to it.

```text
barangay
  id, name (unique), sort_order

service_provider_area          where a provider will work
  user_id + barangay_id        PK

service_provider
  serves_all_areas             boolean, added with this list
```

### Employers
```text
organization            add: about, website (logo later)

organization_invite
  id, organization_id, email, role
  token_hash, invited_by, expires_at (7 days)
  accepted_at, revoked_at, created_at

company_post            detail table for post.type = 'company'
  post_id, employment, pay_unit, pay_min, pay_max
  schedule, openings, duties, requirements

resume                  one per person, a form on the site
  user_id, summary, education, experience, skills

job_application
  id, post_id, applicant_id, cover_note, resume_snapshot
  status: submitted, viewed, shortlisted, interview,
          hired, not_selected, withdrawn
  interview_at, interview_place, employer_note
  unique (post_id, applicant_id)
```

### LGU offices
```text
lgu_post                detail table for post.type = 'lgu'
  post_id, item_number, salary_grade, monthly_salary
  vacancies, assignment
  education, experience, training, eligibility
  duties, documents
  accepts_online, in_person_instructions
```

LGU applications will also need uploaded documents, such as the Personal Data Sheet, so they wait on file storage.

### Also later
- Past-work photos, certificates and message photos, after file storage is chosen
- Saved or favorite providers
