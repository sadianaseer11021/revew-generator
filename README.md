# Blue Rose Auto — Review Generator

Customers tap their questionnaire answers, and AI writes a natural Google review from ONLY what they selected. Built for Vercel. Same engine as the Kitchen Studio tool, re-skinned and re-worded for an auto repair, collision, and detailing shop.

## Deploy (5 minutes)

1. Go to https://vercel.com/new and import this folder as a **new, separate project**
   (push it to its own GitHub repo first, or drag-and-drop with `npx vercel` from this folder)
2. In Vercel → Project → **Settings → Environment Variables**, add:
   - `ANTHROPIC_API_KEY` = your key from https://console.anthropic.com
3. Deploy. Done — the form is at your Vercel URL, the AI runs at `/api/generate`.

## Logo

`logo.webp` is now the real Blue Rose Auto logo (shield, black/grey/cyan-blue), already
included in this folder and wired into `index.html`. No extra steps needed — it will show
automatically both locally and once deployed.

## Brand colors (final)

- **Cyan-blue** `#29abe2` — matches the car icon and rose icon in the real logo. Used for
  the primary "Next" / "Generate my review" buttons and progress bar.
- **Near-black** `#15171b` — matches the logo's shield color. Used for headings and selected chips.
- **Pink/magenta** `#e6127e` — matches the "BOOK NOW" button on blueroseauto.com. Used only
  for the final "Copy & post on Google" button so it stands out as the one distinct action.

## UI update (this version)

- Header now shows the real logo image (once you add `logo.png`) instead of text-only.
- The right-hand side is no longer empty before a review is generated. It now shows:
  a trust badge (4.9★, 883 Google reviews), a 3-step "how it works" guide, and a note
  directing unhappy customers to call the shop directly instead of posting a bad review —
  this also helps keep negative reviews off Google by catching them at the source.
- Once the customer taps "Generate my review," that same panel swaps to show the review.

## Before going live

- **Google review link** uses the verified Place ID from the Google Business Profile
  (`ChIJB85t-tMdwVQR4ikC7wC4-tk`):
  `https://search.google.com/local/writereview?placeid=ChIJB85t-tMdwVQR4ikC7wC4-tk`
  Still worth opening it once in a browser before going live to confirm it lands on the
  write-a-review box.
- Your Anthropic API key stays server-side in the Vercel function — never exposed to visitors.
- Add a custom subdomain (e.g. `review.blueroseauto.com`) in Vercel → Domains, then add a
  CNAME record for `review` → `cname.vercel-dns.com` in your DNS provider.
- Optional: add Vercel's free "Attack Challenge Mode" or basic rate limiting since this page
  will be public, so strangers can't burn your API credits.

## Files

- `index.html` — the branded form (steel blue / rose accent, Barlow Condensed + Inter,
  matching an automotive shop identity)
- `api/generate.js` — Vercel serverless function calling the Anthropic API with strict rules:
  only uses what the customer ticked, paraphrases, mentions the city naturally, 60-130 words,
  vocabulary tuned for auto repair/detailing/ceramic coating/PPF instead of kitchens.
