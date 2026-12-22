# JKOSI site redesign — design

Date: 2026-12-22
Status: approved direction, awaiting final doc review
Reference mockups (git-ignored; open them in a browser):
- Homepage: `.superpowers/brainstorm/514-1797878859/content/homepage-original-content-v3.html`
- All other pages: `.superpowers/brainstorm/514-1797878859/content/all-pages-v3.html` (the tab bar at the top switches pages and exists only in the mockup)

## Intent and why

The whole JKOSI site — every public page and the admin panel — should feel like a top-tier product site, at the level of polish people associate with Vercel, Linear or Stripe. The goal is that every kind of visitor takes the initiative seriously in the first few seconds. Visitors are a mix: business and high-profile people (who may partner, sponsor or hire), students, working developers, and the JKOSI community itself. The redesign changes **how the site looks and behaves**, not **what it says**. The owner explicitly asked to keep each page's original sections and wording, "nothing else".

## Goals

- Rebuild every page in the chosen **Contribution grid** visual direction, matching the reference mockups:
  - Public: `/`, `/projects`, `/projects/[id]`, `/submit`, `/join`, `/about`, `/support`, `/guidelines`, `/privacy`.
  - Admin: `/admin/login`, `/admin/submissions`, `/admin/submissions/[id]`, `/admin/repositories`, `/admin/join-applications`, `/admin/subscribers`.
- Keep every page's original sections, in the original order, with the original copy verbatim (see Content source).
- **Dark only.** Remove the theme switcher, the five `theme-*` classes and the pre-hydration theme loader script (owner's decision).
- One shared design system (tokens plus a small set of components) used by every page, replacing today's Material-style tokens.
- Ship to a high craft bar: responsive from 375px to 1440px+, accessible, smooth motion that respects reduced-motion settings, no layout shift.

## Non-goals

- Changing copy, adding sections (people, events, partner page, stats) or removing sections.
- Backend or API changes. Pages keep calling the same endpoints with the same payloads and behaviour.
- The security and data bugs from the earlier review (public member emails, unsanitised README HTML, token in localStorage, duplicate repos on re-approval, and others). They are tracked separately. The redesign must not make them worse; for example, keep `rehype-raw` behaviour exactly as it is now rather than widening it.
- New admin features. The admin panel gets the new look with the same actions.

## Anti-goals (would count as failure even if it "works")

- Any wording that differs from the original, or any invented content (fake names, projects or numbers) shipped to production.
- A heavy site: the canvas grids must not stutter on a mid-range Android phone or delay first paint.
- Motion people can't turn off, text below 11px, or icon names read aloud by screen readers (the current site's problems).
- A form that loses existing behaviour: validation, step gating, loading states, success screens, and the submit and join payloads.

## Constraints

- Next.js 16.2 (this repo's version has breaking changes from older Next.js: read `node_modules/next/dist/docs/` before writing code, per `AGENTS.md`), React 19, Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`), deployed to Cloudflare Workers via OpenNext.
- Fonts: Plus Jakarta Sans (headings) and Inter (body), already loaded via `next/font/google`. Add JetBrains Mono the same way. Drop the Material Symbols stylesheet; icons become inline SVG.
- Data sources stay as they are today: the homepage fetches `/api/repositories` on the client, the directory and project page query D1 on the server (`/projects` passes `initialProjects` to its client component), join reads `/api/members`, and admin pages call the admin APIs with the bearer token.
- `npx tsc --noEmit` must pass and the touched files must not add ESLint errors.

## Approaches considered

1. **Rebuild in place on the existing stack, with a shared design system first (chosen).** Replace the tokens in `globals.css`, build shared components (`Navbar`, `Footer`, `PageHeader`, `Section`, `Card`, `ProjectCard`, `Button`, `Chip`, `Field`, `Stepper`, `GridCanvas`), then rebuild each page from them. One styling system, every page consistent, and each page can be reviewed and shipped on its own.
2. **Port the mockup HTML and CSS more or less as-is.** Fastest to get pixels on screen, but it creates a parallel CSS system next to Tailwind, and fifteen pages of hand-copied CSS would drift apart.
3. **Add a component library and animation framework (for example shadcn/ui plus heavier Motion usage).** Ready-made primitives, but more dependencies and a look that is harder to make distinctive. The pages are mostly bespoke layout, so a library saves little.

Approach 1 was my call: the owner described outcomes and left the how to me.

## Build order

Each step ends with a working site.

1. **Design system and chrome:** tokens, fonts, shared components, new `Navbar` and `Footer`, and removal of the theme system. Old pages keep working on the new chrome while they wait their turn.
2. Homepage.
3. Directory and project page.
4. Submit and Join.
5. About, Support, Guidelines and Privacy.
6. Admin: login, shell, then the four admin screens.

## Visual system

- **Colour (dark only):** background `#050505`; card `#0c0c0c`; hairline borders `#1c1c1c` / `#262626`; text `#fafafa`; muted `#a1a1a1`; dim `#6b6b6b`; accent orange `#ff6a2b`; light accent `#ffc29e`; deep accent `#3a1a0c`; success `#5fd08a`; warning `#e3b341`; error `#ff8a8a` (borders `#e5484d`). Heatmap ramp: `#121212 → #3a1a0c → #7a2d0f → #c4461a → #ff6a2b → #ffc29e`.
- **Type:** Plus Jakarta Sans 700 with tight tracking (−0.03 to −0.045em) for headings (home hero 84px, page titles 64px, section titles 48px, card titles 20–24px, all scaling down on mobile); Inter for body (14–19px); JetBrains Mono 11–12px for labels, kickers, tags, statuses and file names. Nothing under 11px; nav links 14px.
- **Shape:** cards with 18–20px radius, 1px hairline border, 24–36px padding; buttons with 10px radius (white primary, outlined ghost, orange for Join and commit actions); inputs with 10px radius on `#070707` and an orange focus ring.
- **Depth:** no heavy shadows. Depth comes from borders, a −2px lift and brighter border on hover, and one soft orange radial glow on feature panels (mission, contact, code of conduct).
- **Page header (all inner pages):** orange mono kicker carrying the page's original number ("01 — Registries"), a 64px title, the original subtitle, and on Directory and About a faded strip of the mountain grid on the right. Submit and Join use a centred variant.
- **Section frame:** top hairline, 120px vertical padding (64px on mobile), kicker plus title on the left and subtitle on the right.

## Shared chrome

- **Navbar (all public pages):** sticky, 64px, blurred translucent black with a bottom hairline. Logo; Directory, Submit, About, Support (the current page in white, others muted); project search (submits to `/projects?search=`, with a `/` shortcut to focus it); GitHub link; orange **Join Us**. No theme button. On mobile: logo, Join Us, and a working menu button that opens a full-width sheet with links and search; focus is trapped inside and Escape closes it. Pages remove their old top padding that cleared the floating pill.
- **Footer (all public pages, one variant):** logo, original blurb and a small decorative heatmap; columns Navigation (About Us, Guidelines, Privacy Policy, Contact Support), Ecosystem (GitHub, Newsletter, Mentorship) and Legal (Terms, Cookies); bottom line with the original copyright text and a GitHub link. Today's `home`/`projects` variant prop is dropped.
- **Admin chrome:** no public nav or footer. Left sidebar with the logo "JKOSI Admin", Submissions, Repositories, Join Applications, Subscribers (pending counts as small orange numbers where the data is already loaded) and Logout at the bottom. Content area on the card background.

## Pages

All copy below is the original, verbatim.

### Homepage `/`

1. **Hero.** "JKOSI v1.0.0" pill; two-line headline "Jammu & Kashmir" / "Open Source" (the second line in an orange gradient); original tagline; Browse Directory (→ `/projects`) and Submit a Project (→ `/submit`). Behind it, the animated contribution-grid canvas: rounded squares whose lit cells form two mountain peaks with a dimmer reflection below a horizon, with occasional cells that twinkle; fades into the background at top and bottom.
2. **Active Showcases.** A strip between hairlines: "Active showcases" label on the left, "live from the directory" on the right, and an auto-scrolling row of project chips (icon square, name, category, green LIVE tag) from `/api/repositories?limit=100`. Pauses on hover. With fewer than 4 projects it shows a static row.
3. **00 — Ecosystem Domains.** Three cards: *Any Stack or Language* (seven language chips with GitHub language colours), *Any Project Scope* (a ladder of four widening bars: CLI tool → utility package → full-stack app → ML framework · edge firmware), *Any Practical Utility* (a cloud of the five example uses). Each ends with its two original tags.
4. **01 — Community Ecosystem.** Mission panel ("Learn about our mission" → `/about`) next to the Ecosystem Pillars 2×2 grid ("Verified standards" in green). Below, three role cards (Developer, Designer, Mentor) with icon tile, copy and an arrow link.
5. **02 — Submission Workflow.** One bordered strip with three stages, each with an orange "Stage 1.0/2.0/3.0" label, a large outlined number, title, copy, a status badge (submitted / in review / live) and a progress bar at 33% / 66% / 100%.
6. **03 — Featured Repositories.** Three `ProjectCard`s from `/api/repositories?limit=3` (category, stars, name, description, tags, owner avatar and username, "View →" to `/projects/<id>`), plus "Explore all repos" → `/projects`. Skeletons while loading. With no projects, one card links to `/submit` using the "Submit a Project" wording.
7. **04 — Community Quality Standards.** Four-column table (Audit dimension, Methodology, Requirement, Status) with the requirement as a bordered tag and "✓ Active" in green. On mobile each row becomes a stacked card.
8. **05 — Common Questions.** Title on the left; the four questions as an accordion on the right (native `<details>`, first one open).
9. **Final call to action.** A faded grid strip; "Ready to contribute to the region's future?"; the 1,500-builders line; email input plus orange **Join Community** posting to `/api/subscribe` with the existing loading, success and error states shown inline; "No spam · Bi-weekly newsletter only".

### Directory `/projects`

Page header "01 — Registries / Project Directory" with its subtitle and the grid strip. Below it, a filter bar that stays pinned under the nav: the large search field (original placeholder, `/` shortcut), category chips All Projects, Web, Mobile, AI/ML, IoT, Blockchain, and a live result count. A three-column grid of `ProjectCard`s (link label "Inspect"). Search and filter behaviour and the `?search=` URL parameter work as today. The "No Projects Match" empty state is a dashed card with its original text.

### Project page `/projects/[id]`

Breadcrumb "Directory / <name>". A header with a project mark tile, category and stars, the name at 52px, the description, and Repository and Live Demo buttons (Live Demo only if a URL exists, as today). Two columns:
- Left: the README card, with a "README.md" tab bar and GitHub-style typography for headings, lists, tables, code and images (same rendering pipeline as today).
- Right sidebar: Maintainer (avatar, username, GitHub bio), Stars and Status, Review Status (CI QUALITY, DOCS AUDIT, LICENSE, SECURITY rows, with the labels and values the page shows today), and Technologies tags.

Then "02 — Explore / Suggested Projects" with three `ProjectCard`s and "Directory Index". The current 404 for valid projects (see the earlier review) is a separate bug; the redesign keeps the same data function.

### Submit `/submit`

Centred header "03 — Directory / Submit Your Project". First the guidelines gate: a card titled "Guidelines for Getting Featured on JKOSI" with the eight guidelines as a two-column numbered grid, the "Please Note:" box (three paragraphs, warm orange tint) and "I Understand, Continue". Then the existing three-step wizard: a stepper (Core Details, Tech Stack, Finalize), the form card on the left and a side panel on the right with the README tip and the Vetted Directory, Cloud Credits and Peer Review perks. Fields, placeholders, validation messages, tech chips, the Collaboration Status options, the consent checkbox, Back/Continue, "Submitting...", and the "Submission Successful!" screen with "Return to Home" all keep their current text and logic. Errors show inline under fields (red border plus message, linked with `aria-describedby`); the `alert()` on network failure becomes an inline error banner.

### Join `/join`

Centred header "04 — Interactive Journey / Shape the Future of J&K Technology". Stepper (Step 1: Choose Role, Step 2: Your Info, Step 3: Bio & Skills). Step 1: two large role cards, Apply as Volunteer and Apply as Mentor, each with icon, copy and two ✓ perks; the selected card gets an orange outline and a filled radio. Steps 2 and 3 use the shared `Field` components with the original labels and placeholders, plus the Public Consent checkbox. The "Welcome to JKOSI!" success state keeps its text and its two buttons (Explore Directory, Submit Another). Below the form, the "Meet the Community" section: member cards (avatar, MENTOR / VOLUNTEER / MEMBER badge, name, location or "JKOSI Ecosystem", bio), "View Full Directory", and the original loading and "No Public Members Listed Yet" states.

### About `/about`

Header "01 — Platform / About JKOSI" with the grid strip. "Our Mission" as a large statement (32px, medium weight). "What We Do" as two cards with large outlined numbers 1 and 2. "Our Core Values" as three columns, each with a mono number, bold title and text.

### Support `/support`

Header "04 — Support / Contact Support". Two columns: "Common Support Requests" as four cards in a 2×2 grid, with Report Security Risks highlighted in a warm tint and `[SECURITY]` as inline code; and a contact panel with Support Email (plus a copy button), Contact Number (`tel:` link, as today) and the GitHub Repository link.

### Guidelines `/guidelines`

Header "02 — Guidelines / Ecosystem Standards". "Repository Submission Criteria" with its intro, then the four criteria as cards in a 2×2 grid, each with a mono number and a file tag (`LICENSE`, `README.md`, `.env.template`, and `src/` for Originality). Then the "Community Code of Conduct" panel with the soft glow.

### Privacy `/privacy`

Header "03 — Legal / Privacy Policy". A reading layout: on desktop an "On this page" list that stays on the left and highlights the current section; on the right the "Data Transparency" callout (orange left border) and the four numbered sections at a comfortable 16px/1.75 reading size, max width about 720px.

### Admin

- **Login:** a centred card with "JKOSI Admin", "Sign in to manage submissions", Email and Password fields with their placeholders, and an orange Sign in button. Same auth flow.
- **Submissions list:** title, status filter chips (All, Pending, Approved, Rejected), and a table (Project with repo URL in mono, Submitter, Submitted date, Status, actions Details / Approve / Reject). Status labels: pending amber, approved green, rejected red. The empty state "No submissions yet".
- **Submission detail:** same layout as the public project page (README card plus sidebar with Submitter, Stars, Status, Review Status, Details, Technologies, Admin Notes), with an Actions card and "← Back to List".
- **Repositories, Subscribers:** the same table style with their current columns, actions and empty states; repository delete keeps its inline "Delete this repository?" Confirm / Cancel.
- **Join Applications:** role and status filters, then application cards (name, role badge, contact, "Skills & Expertise:", "Applicant Bio:") with Approve / Reject / Disapprove / Delete exactly as today; the `confirm()` on delete becomes an inline confirm like repositories.

## Content source

The copy lives today in each page file under `src/app/(frontend)/` and `src/app/admin/`, and in `src/components/Footer.tsx`. The builder copies it verbatim from there. That includes labels, placeholders, validation and empty-state messages, and button text. Card and form contents that come from the database stay dynamic.

**How "verbatim" applies (resolved after review):**
- **Sentences, headings, labels and messages from the source are kept word for word.** No source sentence is reworded or dropped.
- **Small decorative interface labels shown in the approved mockups are allowed**, because the owner saw and approved them: "Active showcases", "live from the directory", the LIVE tag, the four scope-ladder labels, the seven language chips (the names come from the source sentence), the workflow status badges (submitted / in review / live) with 33/66/100% bars, the "Verified standards" treatment, the `src/` file tag, the directory result count ("{n} projects"), "Our mission" panel label, and the "README.md / rendered from GitHub" tab. Nothing beyond these is added.
- **Information the source shows is never dropped, even where a mockup omits it**; the mockup decides layout, the source decides what information appears:
  - Join role cards keep their "Select Path" / "Selected Path" text (as the card's button label), alongside the filled radio.
  - Footer keeps its social links (GitHub plus the two existing community links) as small icon buttons in the bottom line.
  - Admin Submissions list keeps the description, tech stack chips, submitter email and the "Pending: n / Approved: n" counts. The table gets a second line per row for description and tech chips, and the counts sit next to the title.
  - Admin Join Applications keeps its pending, mentor, volunteer and approved counts as a row of small stat chips above the filters.
  - Admin pages keep the signed-in user's email, shown at the bottom of the sidebar above Logout.

## Motion

- Canvas grids (home hero, page-header strips, final call to action, footer): animate only the home hero; the others draw one static frame. The hero animates only while it's on screen, pauses when the tab is hidden, and is sized with device-pixel-ratio scaling. Under `prefers-reduced-motion: reduce` it draws one static frame.
- Showcase marquee: CSS transform; paused on hover and under reduced motion.
- Sections: a short fade-and-rise (8px, 400ms) as each enters the viewport, once only, disabled under reduced motion.
- Hover: card lift −2px with a border brighten; arrow links nudge 3–4px. Transitions 200–250ms.

## Accessibility

- Decorative canvases and icons get `aria-hidden="true"`; no Material Symbols ligature text anywhere.
- Visible focus rings on every interactive element.
- Form errors linked to their fields (`aria-invalid`, `aria-describedby`); status messages in `aria-live` regions; every input has a label.
- Muted text meets WCAG AA contrast on its background (check `#a1a1a1` on `#0c0c0c`).
- One `h1` per page; section titles `h2`; card titles `h3`.

## Responsive

- 1440 / 1200: as in the mockups, content max width 1200px.
- Tablet (768–1024): three-column grids go to two; two-column page layouts (project page, submit, support, privacy) stack the sidebar under the main column; the admin sidebar collapses to a top bar.
- Mobile (375): single column; page titles about 40px; the directory filter bar becomes search on one row and horizontally scrolling chips on the next; tables become stacked cards; nav collapses to the menu sheet.

## Calls I made (check these)

- **Role card links on the homepage** (not wired today): Start Coding → `/submit`, Improve UX → `/join`, Become a Mentor → `/join`.
- **Footer links with no target today** (Newsletter, Mentorship, Terms, Cookies): Newsletter → the homepage sign-up; Mentorship → `/join`; Terms and Cookies stay as plain text until those pages exist.
- **Nav search** is visible on every public page, not only the homepage.
- **Nav is sticky, not fixed**; each page's old top padding is removed as it is rebuilt.
- **One footer for all public pages**; the variant prop is dropped.
- **`alert()` and `confirm()`** become inline messages and confirms. The wording stays the same where it exists.
- **Guidelines file tag for Originality** is `src/` (the original has tags only for the first three).

## Left to the builder

- Component boundaries and server/client split (only the canvases, marquee, nav sheet, forms and admin pages need client code).
- Token names in `globals.css`, and retiring the old Material-style tokens once no page uses them.
- Skeleton styling, exact breakpoints within the ranges above, and canvas implementation details.
- Verifying each page in the browser at 375, 768 and 1440px against the mockups.
