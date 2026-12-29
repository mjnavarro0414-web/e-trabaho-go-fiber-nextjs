# Client and service provider features

What clients and service providers can do in E-Trabaho today, as of December 29, 2026. The admin area and company and LGU accounts are not covered here.

- [How accounts work](#how-accounts-work)
- [Client features](#client-features)
- [Service provider features](#service-provider-features)
- [Features both sides share](#features-both-sides-share)
- [How a booking moves](#how-a-booking-moves)
- [Limits](#limits)
- [Not built yet](#not-built-yet)

## How accounts work

One account can be both. Everyone who finishes setup can hire people. Adding a service profile, at setup or later, also makes them a service provider. Their menu then puts finding work first and keeps hiring under "Hiring someone".

## Client features

### Dashboard (`/dashboard`)

- Shows today's help, jobs to mark as done and requests still waiting.
- Search box for finding help.
- Totals: coming up, waiting, jobs done and the client's own rating.
- The next seven days, by morning and afternoon.
- Bookings that were declined or cancelled by the provider, while there is still time to ask someone else.
- Finished jobs to review, three suggested service providers, and what providers said about the client.
- Someone who is also a service provider opens this at `/client`.

### Find help (`/providers`)

- Search by work, name or barangay. Everyday English and Filipino words work too: "tubero" finds plumbers.
- Filter by kind of work, barangay and the day they're usually free.
- Lists only people taking work, up to 60 at a time.
- Fair ranking: one perfect review doesn't beat many good ones, new providers come before badly rated ones, and ties are shuffled daily.

### Service provider page (`/providers/[id]`)

- Work, description, kinds of work, barangay, years of experience, rating, latest reviews and usual free times.
- Verified badge for providers an admin has checked. It is optional.
- "Ask a question first" starts a conversation without booking.

### Booking

- Request a booking with the kind of work, description, date, morning, afternoon or all day, and barangay. Exact address and a price offer are optional.
- Warns when the chosen time is outside the provider's usual free times. The client can still ask.
- Stops a second request to the same provider for the same day and time.
- A request started from a job board post is already partly filled in.
- Payment is made directly to the provider, outside the site.

### Your bookings (`/bookings`)

- Current and earlier bookings with their status.
- The provider's contact number, once they accept.
- Cancel a request until its day has passed, or an accepted booking until the day before the job.
- Mark work as done from the day of the job.
- Report that the provider didn't come, from the day after the job.
- Review the provider when the work is done.

### Posting what you need (`/posts`)

- Post a need on the job board with a price, details, preferred times and last day. Price, details, times and last day are optional.
- See who offered to help, with their rating and message, then reply or book them.
- The post leaves the board when a booking made from it is accepted. It returns if that provider cancels and nobody else is booked for it.
- Put a filled post back to find more people, or close a post for good.

## Service provider features

### Service profile (`/profile/provider`)

- What they do, description, kinds of work, years of experience and usual free times for each morning and afternoon of the week.
- The dashboard lists what is still missing from the profile.
- Turn "taking work" on or off. While it's off they aren't in search and can't get new requests.

### Dashboard (`/dashboard`)

- Requests to answer come first, then the next job.
- Totals: coming up, rating, jobs done and open offers.
- The next seven days of jobs and requests over their usual free times.
- Accepted jobs, jobs the client cancelled, clients to review and latest reviews.

### Answering and doing jobs

- Accept or decline a request. The client's rating is shown first, with a warning if there is already a job at that time.
- The client's contact number and exact address appear only after accepting.
- Cancel an accepted job. The client gets an email.
- Mark a job as done if the client hasn't within 7 days after the job.
- Answer a no-show report within 7 days by saying they did come. The job then counts as done and both sides can review.
- Review the client when the work is done.

### Past jobs (`/dashboard/jobs`)

- Every accepted job that was done, cancelled or reported as a no-show, 20 per page.
- Shows the rating and comment received, the rating given, and a review form if they haven't reviewed yet.

### Finding work

- Offer to help with a need on the job board, once per post. This starts a conversation with the client.
- Post their own services on the job board. Clients can book from the post.

## Features both sides share

### Job board (`/jobs`)

- Open to everyone, even without an account. Newest first.
- Search, and filter by offered or needed.
- Share or print a post.
- A post leaves the board after its last day, if it has one.

### Messages (`/messages`)

- A client can write to any provider taking work. A provider can write to a client who asked to book them, or by offering to help with a post.
- Unread count in the menu. An open conversation looks for new messages every 20 seconds.
- An email says there is a new message, never what it says. It's skipped when the person is already reading along or was just told.

### Reviews

- Each side reviews the other once per finished booking: 1 to 5 stars and an optional comment.
- Ratings as a client and as a service provider are kept apart.

### Emails

- The other side is told when a booking is requested, accepted, declined, cancelled, marked as done or reported as a no-show, and when a no-show report is answered.
- Clients are told when someone offers to help with their post.
- These emails come in English and Tagalog, and never include a phone number or exact address.

### Safety

- Report someone from their page, a post, a conversation or a booking. Admins review it.
- Block someone, so neither can book, message or find the other in search. They aren't told. Their job board posts still show, because the board is public.
- Unblock people in Settings.

### Account

- Sign up and sign in with email and password. Google and GitHub sign-in appear when their keys are set up.
- Reset a forgotten password by email.
- Edit name, barangay and contact number (`/profile`).
- In Settings: language, password, signed-in devices, blocked people and deleting the account.
- Deleting the account calls off upcoming bookings, emails the people affected and removes personal details. Admins, and providers whose service profile is suspended, can't delete their own account.
- Privacy page at `/privacy`.

### Language

- English and Tagalog, switched from the menu or Settings. See [languages.md](languages.md).
- What people write is shown as they wrote it.

## How a booking moves

| Status | Meaning | What can happen next |
| --- | --- | --- |
| Waiting for an answer | The client sent a request | The provider accepts or declines, or the client cancels |
| Not answered in time | The day passed with no answer | Nothing |
| Accepted | Both can see each other's contact number | Done, cancelled or reported as a no-show |
| Declined | The provider said no | Nothing |
| Cancelled | Either side called it off | Nothing |
| Didn't come | The client reported a no-show | Becomes done if the provider says they came within 7 days |
| Done | The work is finished | Each side can review the other |

## Limits

| What | Limit |
| --- | --- |
| Booking date | Up to 180 days ahead |
| Last day of a post | Up to 180 days ahead |
| Booking requests | 20 a day |
| New posts | 10 a day |
| Offers to help | 30 a day |
| Messages | 100 an hour, and 20 new conversations a day |
| Reports | 10 a day |

## Not built yet

- Reminders before a job.
- Photos of past work.
- Text messages (SMS).
- Job posts from companies and LGU offices.
- A fixed list of barangays. They are typed by hand, so different spellings count as different places.
- Changing a booking's price after it's sent. A price agreed in messages doesn't update the booking.
- A contact email on the privacy page.

New accounts confirm their email address before they can sign in (`src/lib/authentication/verification.ts`). The bot check on sign-in and sign-up turns on once the Cloudflare Turnstile keys are set (`src/lib/authentication/captcha.ts`). A public site won't start without those keys and an email sender on its own domain (`src/env.ts`).
