/**
 * Whether people must confirm their email address before they can sign in.
 *
 * On: a new account gets no session until its owner clicks the link sent to their address, and
 * an unverified user who tries to sign in is sent a fresh link. Without it, anyone could sign up
 * with someone else's email and act under that identity.
 *
 * Needs RESEND_API_KEY and an EMAIL_FROM on a domain verified in Resend, or the emails never
 * arrive (in development they are printed to the server console instead). env.ts refuses to
 * start a public site without them.
 */
// Switched off for now: people are signed in right after signing up. Set back to true to turn it on.
export const EMAIL_VERIFICATION_REQUIRED: boolean = false;
