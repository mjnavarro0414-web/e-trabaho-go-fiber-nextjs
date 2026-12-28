# Languages

The site is in English and Tagalog. The admin area is only in English.

- English is the text in the code. Tagalog is in [`src/lib/i18n/tl.ts`](../src/lib/i18n/tl.ts), listed by its English text. A local speaker can fix wording there without touching anything else.
- `const t = await getT()` translates in Server Components and actions, `const t = useT()` in Client Components: `t("Hello, {name}", { name })`. Use `t.rich` when a value is a link or another element.
- Write whole sentences. Tagalog puts words in another order, so don't join pieces.
- `say("…")` marks text that is stored first and translated where it's shown, like labels in a list.
- Form errors and action messages stay in English on the server. The form parts (`Field`, `Select`, `TextArea`, `FormMessage`) translate them.
- The choice is a cookie on the device. Without one, a browser set to Filipino gets Tagalog and everyone else gets English.
- Emails someone asks for (verify, reset) are in their language. Notices to the other person come in both, because the site doesn't know which one they read.
- Names, posts, messages and reviews are shown as people wrote them.

`npm test` fails when an English text has no Tagalog, when a `{name}` doesn't match, or when a translation isn't used anymore.
