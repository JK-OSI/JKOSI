# JKOSI Site Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every public page and the admin panel in the dark "Contribution grid" design, keeping each page's original wording and behaviour.

**Architecture:** First a shared design system: new Tailwind v4 tokens next to the old ones, fonts, inline-SVG icons, UI primitives, a deterministic grid-canvas renderer, and new site chrome. Then each page is rebuilt from those parts, one task per page group, keeping its data fetching and form logic and swapping only the markup. The old tokens, theme system, Material Symbols and unused components are removed in a final cleanup task, once nothing uses them.

**Tech Stack:** Next.js 16.2 (App Router), React 19, Tailwind CSS v4, TypeScript, Cloudflare Workers via OpenNext; Vitest + React Testing Library (added in Task 1).

**Spec:** `docs/superpowers/specs/2026-12-22-site-redesign-design.md`. Reference mockups: `.superpowers/brainstorm/514-1797878859/content/homepage-original-content-v3.html` and `all-pages-v3.html` (open in a browser; copy exact sizes, spacing and colours from their CSS).

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (`AGENTS.md`). This Next version differs from older ones.
- Copy every source sentence, heading, label, placeholder, validation and empty-state message word for word from the current file being replaced. The only added text allowed is the list under "How verbatim applies" in the spec. Information the source shows is never dropped.
- Dark only. No theme switcher, no `theme-*` classes, no `jkosi-theme` localStorage key after Task 13.
- Colours: bg `#050505`, card `#0c0c0c`, line `#1c1c1c`, line-strong `#262626`, fg `#fafafa`, muted `#a1a1a1`, dim `#6b6b6b`, accent `#ff6a2b`, accent-soft `#ffc29e`, accent-deep `#3a1a0c`, ok `#5fd08a`, warn `#e3b341`, bad `#ff8a8a`, bad-border `#e5484d`. Heat ramp: `#121212, #3a1a0c, #7a2d0f, #c4461a, #ff6a2b, #ffc29e`.
- Type: Plus Jakarta Sans (display), Inter (body), JetBrains Mono (labels). No text under 11px; nav links 14px.
- Respect `prefers-reduced-motion: reduce` everywhere (static canvas frame, no marquee, no reveal animation).
- Keep the API calls, payloads, request headers and auth flow exactly as in the current page files. No backend changes. Keep `rehype-raw` usage exactly as it is today.
- Decorative canvases and icons get `aria-hidden="true"`. One `h1` per page.
- `npx tsc --noEmit` passes after every task. `npx eslint <touched files>` adds no new errors.
- Work on branch `redesign/site`. Commit at the end of each task.

## Review Focus

1. **Long or missing data in cards.** A 60-character repo name, an unbroken URL, no description, no tags, no owner, or an avatar that fails to load must not overflow at 375px or break the card. Expected: names clamp to 2 lines, URLs break, empty fields are omitted, and avatars fall back to initials. Tested in Task 3 (`ProjectCard`).
2. **The `/` search shortcut while typing.** Pressing `/` inside any input or textarea must type a slash, not steal focus to nav search. Tested in Task 4.
3. **Canvas under reduced motion and in a hidden tab.** It draws exactly one frame under reduced motion, and stops requesting frames when `document.hidden`. Tested in Task 2 (`GridCanvas`).
4. **Form network failure.** When the POST fails or the network throws, submit, join and newsletter show an inline error, keep the entered values, and re-enable the button. Double clicks send one request. Tested in Tasks 5, 8 and 9.
5. **Mobile menu escape routes.** Escape, clicking a link, and resizing to desktop all close the sheet and return focus to the menu button. Tested in Task 4.

---

## File structure

```
vitest.config.mts                     test runner (Task 1)
src/test/setup.ts                     jest-dom matchers, matchMedia/IntersectionObserver/canvas stubs, next/navigation mock
src/lib/types.ts                      Repo, Member, Submission, JoinApplication (client-safe JSON shapes)
src/lib/grid.ts                       pure grid maths: buildGrid(), HEAT_RAMP
src/components/ui/                    Icon, Button, Chip, Kicker, PageHeader, Section, Card, Field, Stepper,
                                      StatusBadge, ProjectCard, GridCanvas, Reveal
src/components/site/                  Navbar, MobileMenu, Footer
src/components/home/                  Hero, Showcase, Domains, Ecosystem, Workflow, Featured, Quality, Faq, FinalCta
src/components/admin/                 AdminShell, AdminTable
src/app/(frontend)/**/page.tsx        rebuilt per task
src/app/admin/**/page.tsx             rebuilt per task
```

Tests sit next to the code as `*.test.tsx`.

---

### Task 1: Test harness

**Files:**
- Create: `vitest.config.mts`, `src/test/setup.ts`, `src/test/smoke.test.tsx`
- Modify: `package.json` (devDependencies, `"test": "vitest run"`)

**Interfaces:**
- Produces: `npm test` runs Vitest in jsdom with the `@/` alias. `src/test/setup.ts` mocks `next/navigation` (`useRouter` returns `{ push: vi.fn(), replace: vi.fn() }`, `usePathname` returns `'/'`, `useSearchParams` returns `new URLSearchParams()`), and stubs `window.matchMedia` (default `matches: false`), `IntersectionObserver` (calls back with `isIntersecting: true`) and `HTMLCanvasElement.prototype.getContext` (records calls). It also imports `@testing-library/jest-dom/vitest`.

- [ ] **Step 1:** Create branch: `git checkout -b redesign/site`
- [ ] **Step 2:** Install: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @testing-library/user-event vite-tsconfig-paths` (per `node_modules/next/dist/docs/01-app/02-guides/testing/vitest.md`).
- [ ] **Step 3:** Write `src/test/smoke.test.tsx`: render `<h1>ok</h1>` and `expect(screen.getByRole('heading', { name: 'ok' })).toBeInTheDocument()`.
- [ ] **Step 4:** Add `vitest.config.mts` (plugins `tsconfigPaths()`, `react()`; `environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']`, `include: ['src/**/*.test.{ts,tsx}']`) and the setup file.
- [ ] **Step 5:** Run `npm test`. Expected: 1 passed.
- [ ] **Step 6:** Run `npx tsc --noEmit`. Expected: no errors. If the test globals need types, add `"types": ["vitest/globals"]` only if you enabled `globals`; otherwise import from `vitest`.
- [ ] **Step 7:** Commit `chore: add vitest and testing library`.

---

### Task 2: Tokens, fonts, grid maths and GridCanvas

**Files:**
- Modify: `src/app/globals.css` (add new tokens; leave the old ones for now), `src/app/(frontend)/layout.tsx`, `src/app/admin/layout.tsx` (add JetBrains Mono)
- Create: `src/lib/grid.ts`, `src/lib/grid.test.ts`, `src/components/ui/GridCanvas.tsx`, `src/components/ui/GridCanvas.test.tsx`

**Interfaces:**
- Produces Tailwind tokens in `@theme`: `--color-bg`, `--color-card`, `--color-line`, `--color-line-strong`, `--color-fg`, `--color-muted`, `--color-dim`, `--color-accent`, `--color-accent-soft`, `--color-accent-deep`, `--color-ok`, `--color-warn`, `--color-bad`, `--color-bad-border`; `--font-display` (Plus Jakarta Sans), `--font-sans` (Inter), `--font-mono` (JetBrains Mono, variable `--font-jetbrains-mono`). These give utilities such as `bg-card`, `text-muted`, `border-line` and `font-mono`. Check that no new name collides with an existing token in `globals.css`; if one does, prefix the new token with `jk-`.
- Produces `src/lib/grid.ts`:
  - `export const HEAT_RAMP: readonly string[]` (the six ramp colours, index = level 0–5)
  - `export type GridVariant = 'hero' | 'strip' | 'noise'`
  - `export function buildGrid(cols: number, rows: number, variant: GridVariant, seed: number): { levels: number[][]; alpha: number[][] }`. Here `levels[y][x]` is 0–5. `hero` gives two peaks around 30% and 63% of the width, a horizon at 66% of rows, and a reflection below it with alpha ≤ 0.45. `strip` gives a single-sided ridge (no reflection, alpha 1). `noise` gives random levels for the footer and final call to action. The output is deterministic for a given seed (use a small seeded PRNG such as mulberry32). The shape formulas are in the hero script of the homepage mockup.
- Produces `GridCanvas` (client): `export default function GridCanvas(props: { variant: GridVariant; animate?: boolean; cell?: number; gap?: number; className?: string })`. It sizes to its parent with `devicePixelRatio`, draws with rounded squares (`cell` default 12, `gap` 4), and has `aria-hidden="true"`. When `animate` is set and reduced motion is off, it twinkles (a level-5 flash where `sin(t*0.0018 + r*60) > 0.985`) only while intersecting and `!document.hidden`.

- [ ] **Step 1: Write failing tests in `src/lib/grid.test.ts`:**
  - `buildGrid(75, 18, 'hero', 1)` equals `buildGrid(75, 18, 'hero', 1)` (deterministic).
  - Every level is an integer in `[0, 5]`.
  - In `hero`, the column at `Math.round(75*0.63)` has a taller lit run above the horizon than the column at index 0.
  - In `hero`, every alpha at `y >= Math.floor(18*0.66)` is `<= 0.45`.
  - In `strip`, every alpha is 1.
- [ ] **Step 2: Write failing tests in `GridCanvas.test.tsx`:**
  - With `matchMedia('(prefers-reduced-motion: reduce)').matches = true`, render `<GridCanvas variant="hero" animate />` with `requestAnimationFrame` spied. Expect the draw to run once and `requestAnimationFrame` to be called at most once.
  - With reduced motion off, set `document.hidden = true` and fire `visibilitychange`. Expect no further `requestAnimationFrame` calls after that event.
  - The canvas has `aria-hidden="true"`.
- [ ] **Step 3:** Run `npm test`. Expected: the new tests FAIL (modules missing).
- [ ] **Step 4:** Implement `grid.ts` and `GridCanvas.tsx`, add the tokens to `globals.css`, and load `JetBrains_Mono` (weights 400 and 500, variable `--font-jetbrains-mono`) in both layouts.
- [ ] **Step 5:** Run `npm test` and `npx tsc --noEmit`. Expected: all pass.
- [ ] **Step 6:** Commit `feat(ui): design tokens, mono font, grid renderer`.

---

### Task 3: UI primitives and ProjectCard

**Files:**
- Create in `src/components/ui/`: `Icon.tsx`, `Button.tsx`, `Chip.tsx`, `Kicker.tsx`, `PageHeader.tsx`, `Section.tsx`, `Card.tsx`, `Field.tsx`, `Stepper.tsx`, `StatusBadge.tsx`, `ProjectCard.tsx`, `Reveal.tsx`, and `ui.test.tsx`
- Create: `src/lib/types.ts`

**Interfaces:**
- `src/lib/types.ts`: `export interface Repo { id: string; name: string; url: string; description: string | null; stars: number; commits: number; category: string; owner: { id: string; githubUsername: string } | null; tags: { tag: string }[]; createdAt: string; updatedAt: string }` (the shape of `mapRepo` in `src/lib/db.ts`, which `/api/repositories` returns). Also `export interface CardProject { id: string; name: string; description: string; category: string; stars: number; tags: string[]; owner: string | null }`, plus `export function toCardProject(r: Repo): CardProject`.
- `Icon`: `export type IconName = 'arrow-right' | 'arrow-left' | 'search' | 'github' | 'star' | 'menu' | 'close' | 'check' | 'copy' | 'external' | 'code' | 'brush' | 'school' | 'layers' | 'build' | 'mail' | 'phone' | 'hub' | 'forum' | 'logout'`. `export default function Icon(p: { name: IconName; className?: string; label?: string })` renders inline SVG at 1em, with `aria-hidden="true"` unless `label` is given (then `role="img"` with an `aria-label`).
- `Button`: `export default function Button(p: { variant?: 'primary' | 'ghost' | 'orange'; href?: string; external?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>)`. With `href` it renders `next/link` (or `<a target="_blank" rel="noreferrer">` when `external`), otherwise a `<button>`. 10px radius, 14px semibold.
- `Chip`: `(p: { active?: boolean; onClick?: () => void; children: React.ReactNode })` renders a `<button aria-pressed={active}>`.
- `Kicker`: `(p: { children: React.ReactNode })` renders the orange mono label with a 6px square.
- `PageHeader`: `(p: { kicker: string; title: string; subtitle: string; align?: 'left' | 'center'; grid?: boolean })` renders an `<h1>`. `grid` adds a right-side `<GridCanvas variant="strip" />` faded with a mask.
- `Section`: `(p: { kicker: string; title: string; subtitle?: React.ReactNode; aside?: React.ReactNode; id?: string; children: React.ReactNode })` renders an `<h2>` and the top hairline, with 120px padding (64px on mobile).
- `Card`: `(p: { interactive?: boolean; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>)`. `interactive` adds hover lift and a brighter border.
- `Field`: `export function TextField(p: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>)` and `export function TextAreaField(...)`, same props on a textarea. Each renders `<label htmlFor>`, sets `aria-invalid={!!error}` and `aria-describedby={error ? id + '-error' : undefined}`, and renders the error with `id={id+'-error'}`.
- `Stepper`: `(p: { steps: string[]; current: number; onStepClick?: (i: number) => void; isEnabled?: (i: number) => boolean })`. Steps are 1-based, the current step has `aria-current="step"`, and disabled steps are `<button disabled>`.
- `StatusBadge`: `(p: { status: 'pending' | 'approved' | 'rejected' | 'submitted' | 'in review' | 'live' })` maps pending and in review to warn, approved and live to ok, rejected to bad, submitted to muted.
- `ProjectCard`: `(p: { project: CardProject; linkLabel: 'View' | 'Inspect' })` links to `/projects/{id}`. Owner avatar is `https://github.com/{owner}.png`, falling back to 2-letter initials `onError`. The name clamps to 2 lines and the description to 3. It shows at most 3 tags, then a `+{n}` chip for the rest (as the current directory does). Each part is omitted when empty.
- `Reveal`: `(p: { children: React.ReactNode })`. Once in view it fades and rises by 8px over 400ms. Under reduced motion it renders the children with no animation.

- [ ] **Step 1: Write failing tests in `ui.test.tsx`:**
  - `TextField id="email" label="Email" error="Bad"`: the input has `aria-invalid="true"` and `aria-describedby="email-error"`, and the element `#email-error` has text `Bad`.
  - `Stepper steps={['A','B','C']} current={2}`: the button "B" has `aria-current="step"`.
  - `ProjectCard` with `{name: 'x'.repeat(60), description: '', tags: [], owner: null}` renders no description paragraph, no tag list and no owner avatar, and the link has href `/projects/<id>`.
  - Firing `error` on the `ProjectCard` owner avatar shows initials text instead of the `<img>`.
  - `Icon name="star"` has `aria-hidden="true"`; with `label="Stars"` it has `role="img"` and name "Stars".
  - `Button href="/x"` renders a link to `/x`; `Button` without `href` renders a `button`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the components. Take sizes and states from the mockup CSS (`.tile`, `.proj`, `.btn`, `.chip`, `.formcard input`, `.stepper`, `.sp2`).
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass.
- [ ] **Step 5:** Commit `feat(ui): primitives and project card`.

---

### Task 4: Site chrome (Navbar, MobileMenu, Footer)

**Files:**
- Create: `src/components/site/Navbar.tsx`, `src/components/site/MobileMenu.tsx`, `src/components/site/Footer.tsx`, `src/components/site/chrome.test.tsx`
- Modify: every caller of the old `Navbar`/`Footer` (the nine pages listed under "Pages" in the spec). Switch their imports to the new components, and remove page top padding that existed only to clear the old floating pill (`pt-20`-style classes on the first wrapper).

**Interfaces:**
- `export type NavKey = 'directory' | 'submit' | 'about' | 'support' | 'join'` (exported from `Navbar.tsx`).
- `Navbar`: `export default function Navbar(p: { active?: NavKey })`. It is sticky at `top-0`, 64px tall, `bg-bg/72` with `backdrop-blur` and a bottom border. It has the links Directory `/projects`, Submit `/submit`, About `/about`, Support `/support`; the current link gets `aria-current="page"`; search submits `router.push('/projects?search=' + encodeURIComponent(q))` (or `/projects` when empty); a GitHub link to `https://github.com/JK-OSI/JKOSI`; and an orange Join Us link to `/join`. Pressing `/` focuses search unless the event target is an input, textarea, select or contentEditable.
- `MobileMenu`: `(p: { open: boolean; onClose: () => void; active?: NavKey })` is a full-width sheet with the same links and search. While open it traps focus, closes on Escape, on a link click, and on a `matchMedia('(min-width: 768px)')` change, then returns focus to the menu button.
- `Footer`: `export default function Footer()` with no props. Content and links are as described in the spec under "Shared chrome" and "How verbatim applies", including the GitHub, hub and forum icon links (their current `href`s), plus a decorative `<GridCanvas variant="noise" />`.

- [ ] **Step 1: Write failing tests in `chrome.test.tsx`:**
  - With `<Navbar active="submit" />`, the Submit link has `aria-current="page"` and no other link does.
  - Typing `koshur ocr` into search and pressing Enter calls `push('/projects?search=koshur%20ocr')`.
  - Pressing `/` on `document.body` focuses search. With focus inside an `<input>` rendered next to it, pressing `/` leaves focus there and types `/`.
  - Clicking the menu button opens a dialog named "Menu". Escape closes it and the menu button has focus. Reopening and clicking "About" closes it.
  - `Footer` contains each original text: the blurb, "About Us", "Guidelines", "Privacy Policy", "Contact Support", "GitHub", "Newsletter", "Mentorship", "Terms", "Cookies", and the copyright line copied from the old `Footer.tsx`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Map footer links per the spec's "Calls I made". Swap all nine callers to the new chrome. Keep the old `src/components/Navbar.tsx` and `Footer.tsx` files until Task 13 only if something still imports them; otherwise delete them now.
- [ ] **Step 4:** Run `npm test`, `npx tsc --noEmit`, and `npx eslint src/components/site`. Expected: pass.
- [ ] **Step 5: Browser check.** Start the dev server (`.claude/launch.json` config `jkosi-dev`). On `/about` at 375px and 1440px: the nav shows, the menu opens and closes, and content sits directly under the nav with no 80px gap.
- [ ] **Step 6:** Commit `feat(site): new navbar, mobile menu and footer`.

---

### Task 5: Homepage

**Files:**
- Create in `src/components/home/`: `Hero.tsx`, `Showcase.tsx`, `Domains.tsx`, `Ecosystem.tsx`, `Workflow.tsx`, `Featured.tsx`, `Quality.tsx`, `Faq.tsx`, `FinalCta.tsx`, `home.test.tsx`
- Modify: `src/app/(frontend)/page.tsx` (becomes a thin composition; keep it a client component only if needed for the fetches, otherwise move the fetches into `Showcase` and `Featured`)

**Interfaces:**
- `Showcase`: `(p: { projects: Repo[] })`. With 4 or more projects it shows a CSS marquee (items duplicated for a seamless loop, paused on hover and under reduced motion); with fewer it shows a static row.
- `Featured`: `(p: { projects: Repo[] | null })`. `null` shows three skeletons, `[]` shows the submit-invite card, and anything else shows the first three as `ProjectCard linkLabel="View"`.
- `FinalCta`: owns the newsletter state and keeps the existing `/api/subscribe` request and the `idle | loading | success | error` states from the current `page.tsx`. Messages go in an `aria-live="polite"` region.
- Data: same calls as today, `/api/repositories?limit=100` for the showcase and `?limit=3` for featured (the `&depth=1` parameter can be dropped; the API ignores it).

- [ ] **Step 1: Write failing tests in `home.test.tsx`:**
  - Render the homepage with `fetch` mocked to return `{ docs: [] }`. Every one of these source strings appears: "Ecosystem Domains", "Community Ecosystem", "Submission Workflow", "Featured Repositories", "Community Quality Standards", "Common Questions", the four FAQ questions, "Ready to contribute to the region's future?", "Join Community". There is exactly one `h1`.
  - `Featured projects={null}` renders 3 elements with `data-testid="skeleton"`. `projects={[]}` renders a link to `/submit`.
  - `Showcase` with 2 projects renders 2 chips (no duplication); with 5 projects it renders 10 (duplicated loop), and the duplicate set has `aria-hidden="true"`.
  - `FinalCta`: when `fetch` rejects, typing an email and clicking "Join Community" shows the error text in the live region, keeps the email in the input, and re-enables the button. Two rapid clicks result in one `fetch` call.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the sections per the spec's "Homepage" section and the homepage mockup, copying all copy from the current `page.tsx`. Use `GridCanvas variant="hero" animate` in `Hero` and `variant="noise"` in `FinalCta`. Role-card links: Start Coding → `/submit`, Improve UX → `/join`, Become a Mentor → `/join`; "Learn about our mission" → `/about`. Wrap each section in `Reveal`. Remove the `LineWaves` and `LogoCarousel` imports.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass.
- [ ] **Step 5: Browser check.** At 375, 768 and 1440px, `/` matches the mockup with no horizontal scroll (`document.documentElement.scrollWidth === clientWidth`). With reduced motion emulated, the hero is static and the marquee stops.
- [ ] **Step 6:** Commit `feat(home): redesigned homepage`.

---

### Task 6: Directory

**Files:**
- Modify: `src/app/(frontend)/projects/ProjectsClient.tsx` (markup only; keep the `Project` type, `initialProjects`, the search and filter state and the `?search=` sync)
- Create: `src/app/(frontend)/projects/directory.test.tsx`

**Interfaces:**
- Consumes `PageHeader` (`grid` on), `Chip`, `ProjectCard linkLabel="Inspect"` (map `Project` to `CardProject`: `desc` becomes `description`, `author === 'anonymous'` becomes `owner: null`), and `Icon`.
- The filter bar is sticky under the nav at `top-16` and shows the live count as `{n} projects`.

- [ ] **Step 1: Write failing tests:**
  - With 3 projects (categories Web, IoT, Web), clicking the "IoT" chip leaves 1 card and the count reads "1 projects" (format `{n} projects`, as allowed by the spec).
  - Typing a tag name that only one project has leaves that card.
  - A search matching nothing shows "No Projects Match" and its original sentence.
  - The heading "Project Directory" is the only `h1`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement per the spec and mockup. On mobile the chips scroll horizontally on their own row.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass. Browser check `/projects` and `/projects?search=x` at 375 and 1440px.
- [ ] **Step 5:** Commit `feat(directory): redesigned directory`.

---

### Task 7: Project page

**Files:**
- Modify: `src/app/(frontend)/projects/[id]/page.tsx` (markup only; keep `fetchProject`, `fetchSuggestedProjects`, README fetching, `getGithubBio`, the `ReactMarkdown` plugins and the `img` resolver unchanged)
- Create: `src/components/ui/ReadmeCard.tsx` (shared with the admin detail page in Task 12)

**Interfaces:**
- `ReadmeCard`: `(p: { markdown: string; rawBaseUrl: string })` renders the "README.md / rendered from GitHub" tab and the existing `ReactMarkdown` setup, moved here unchanged, with GitHub-style typography for `h1`–`h3`, `ul`, `ol`, `table`, `pre`, `code`, `img` and `blockquote` in the `.rbody` styles from the mockup.
- The sidebar uses `Card`. Review Status rows keep the labels and values the page shows today.

- [ ] **Step 1:** This page is an `async` Server Component, which Vitest can't render (see the Next docs). Write a unit test for `ReadmeCard` only: markdown `# Title\n\n![x](img.png)` with `rawBaseUrl="https://raw.githubusercontent.com/a/b/main"` renders `h1` "Title" and an `img` with `src` `https://raw.githubusercontent.com/a/b/main/img.png`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement `ReadmeCard` and rebuild the page markup per the spec and mockup ("Project page" tab).
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass.
- [ ] **Step 5: Browser check.** Open a project from `/projects`. If the page 404s in local dev (a known pre-existing bug in the review), temporarily log the error caught in `fetchProject` to find the cause, and report it rather than fixing it in this task unless the fix is one line. Then check the layout at 375 and 1440px.
- [ ] **Step 6:** Commit `feat(project): redesigned project page`.

---

### Task 8: Submit

**Files:**
- Modify: `src/app/(frontend)/submit/page.tsx` (keep all state, validation functions, step gating, the POST body and the success screen logic)
- Create: `src/app/(frontend)/submit/submit.test.tsx`

**Interfaces:**
- Consumes `PageHeader align="center"`, `Card`, `Stepper` (steps `["Core Details","Tech Stack","Finalize"]`, reusing the existing `handleStepClick` gating as `onStepClick` and `isEnabled`), `TextField`, `TextAreaField`, `Chip` (tech selection) and `Button`.
- Replace `alert(...)` with an inline error banner (`role="alert"`) that has the same text.

- [ ] **Step 1: Write failing tests:**
  - The guidelines gate shows all 8 guideline titles and "Please Note:". Clicking "I Understand, Continue" shows the "Project Details" form.
  - Clicking "Continue" with an empty form shows "Project name must be at least 3 characters." linked to the Project Name input via `aria-describedby`.
  - Entering `github.com/user` as the repo shows the original GitHub URL error message.
  - With valid steps filled and `fetch` rejecting, submitting shows "Something went wrong while submitting your project. Please try again." in a `role="alert"`, the form values are still present, and the button is enabled. A double click causes one `fetch`.
  - With `fetch` resolving ok, "Submission Successful!" appears.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the markup per the spec and mockup ("Submit" tab). Copy all strings from the current file.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass. Browser check at 375 and 1440px.
- [ ] **Step 5:** Commit `feat(submit): redesigned submit flow`.

---

### Task 9: Join

**Files:**
- Modify: `src/app/(frontend)/join/page.tsx` (keep state, validation, the POST to `/api/join`, the `/api/members` load and the success state)
- Create: `src/app/(frontend)/join/join.test.tsx`

**Interfaces:**
- Consumes `PageHeader align="center"`, `Stepper` (steps `["Step 1: Choose Role","Step 2: Your Info","Step 3: Bio & Skills"]`), `Card`, `TextField`, `TextAreaField` and `Button`.
- Role cards are `<button aria-pressed>` and show the filled radio plus their original "Select Path" / "Selected Path" label.
- Member cards keep the role badge logic as it is today (VOLUNTEER, MENTOR, MEMBER).

- [ ] **Step 1: Write failing tests:**
  - Clicking "Apply as Mentor" sets that card `aria-pressed="true"` and its label to "Selected Path".
  - `/api/members` returning `{ docs: [] }` shows "No Public Members Listed Yet". While pending it shows "Loading community members...".
  - A failed join POST shows an inline error, keeps the values and re-enables the button. A double click causes one request.
  - A successful POST shows "Welcome to JKOSI!" with "Explore Directory" and "Submit Another".
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement per the spec and mockup ("Join" tab).
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass. Browser check at 375 and 1440px.
- [ ] **Step 5:** Commit `feat(join): redesigned join flow`.

---

### Task 10: About, Support, Guidelines, Privacy

**Files:**
- Modify: `src/app/(frontend)/about/page.tsx`, `support/page.tsx`, `guidelines/page.tsx`, `privacy/page.tsx`
- Create: `src/components/ui/CopyButton.tsx`, `src/components/ui/Toc.tsx`, `src/app/(frontend)/info-pages.test.tsx`

**Interfaces:**
- `CopyButton`: `(p: { value: string; label: string })` copies with `navigator.clipboard.writeText`, then shows "Copied" for 2 seconds in an `aria-live` span.
- `Toc`: `(p: { items: { id: string; label: string }[] })` is a client component. It highlights the section in view (IntersectionObserver) with `aria-current="true"`, and is shown on desktop only.
- These pages are synchronous components, so they can be rendered in tests.

- [ ] **Step 1: Write failing tests:**
  - Each page renders its source headings: About ("About JKOSI", "Our Mission", "What We Do", "Our Core Values"); Support ("Contact Support", the four request titles, "jkosi.admin@gmail.com", a `tel:` link); Guidelines ("Ecosystem Standards", the four criteria titles, "Community Code of Conduct"); Privacy ("Privacy Policy", "Data Transparency", the four numbered titles). Each page has one `h1`.
  - Clicking `CopyButton value="a@b.c"` calls `writeText("a@b.c")` and shows "Copied".
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement per the spec and mockup tabs, copying all text from the current files.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass. Browser check all four pages at 375 and 1440px.
- [ ] **Step 5:** Commit `feat(pages): redesigned about, support, guidelines, privacy`.

---

### Task 11: Admin shell, login and lists

**Files:**
- Create: `src/components/admin/AdminShell.tsx`, `src/components/admin/AdminTable.tsx`, `src/components/admin/admin.test.tsx`
- Modify: `src/app/admin/layout.tsx` (body classes use the new tokens), `src/app/admin/login/page.tsx`, `src/app/admin/submissions/page.tsx`, `src/app/admin/repositories/page.tsx`, `src/app/admin/subscribers/page.tsx`

**Interfaces:**
- `AdminShell`: `(p: { active: 'submissions' | 'repositories' | 'join-applications' | 'subscribers'; userEmail: string | null; counts?: Partial<Record<'submissions' | 'join-applications', number>>; onLogout: () => void; children: React.ReactNode })`. It has a 180px sidebar with the links `/admin/submissions`, `/admin/repositories`, `/admin/join-applications`, `/admin/subscribers` (the active one gets `aria-current="page"`), the user email and the Logout button at the bottom. Below 1024px the sidebar becomes a top bar.
- `AdminTable`: `(p: { columns: { key: string; label: string; className?: string }[]; children: React.ReactNode; empty?: string })` renders a mono header row plus rows (fixed column template, so rows align); with no children and `empty` set, it shows the empty text. Each page keeps its own fetch, auth check, logout and actions logic.
- Submissions rows: line 1 shows project name and repo URL, submitter name and email, date, `StatusBadge` and actions (Details, plus Approve and Reject when pending); line 2 shows the description and tech chips. "Pending: n / Approved: n" sits next to the title.
- Repository delete keeps its inline confirm.

- [ ] **Step 1: Write failing tests:**
  - `AdminShell active="repositories" userEmail="a@b.c"`: the Repositories link has `aria-current="page"`, "a@b.c" is shown, and clicking Logout calls `onLogout`.
  - `AdminTable` with no rows and `empty="No submissions yet"` shows that text.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the shell and table, then rebuild login and the three list pages per the spec and mockup ("Admin" tab), keeping all logic.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass.
- [ ] **Step 5: Browser check.** Seed a local admin with `ADMIN_PASSWORD=<your choice> npm run db:seed-admin:local` (on Windows run the two commands by hand: `node scripts/seed-admin.mjs > tmp.sql`, then `npx wrangler d1 execute jkosi-db --local --file=tmp.sql`, then delete `tmp.sql`), sign in locally, and check each list at 1440 and 768px.
- [ ] **Step 6:** Commit `feat(admin): new shell, login and list screens`.

---

### Task 12: Admin submission detail and join applications

**Files:**
- Modify: `src/app/admin/submissions/[id]/page.tsx`, `src/app/admin/join-applications/page.tsx`

**Interfaces:**
- Consumes `AdminShell`, `ReadmeCard` (Task 7), `Card`, `StatusBadge`, `Chip` and `Button`.
- Join Applications: stat chips (pending, mentor, volunteer, approved, using the existing counts), the role and status filters as `Chip`s, and application cards with Approve, Reject, Disapprove and Delete, as today. The `confirm()` on delete becomes an inline "Delete this application?" Confirm/Cancel (using the existing wording, "Are you sure you want to delete this application?").

- [ ] **Step 1: Write a failing test** in `src/components/admin/admin.test.tsx`, or a page test if the page renders without network: clicking Delete on an application shows the inline confirm text and does not call `fetch` until Confirm is clicked.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement both pages per the spec, keeping all logic.
- [ ] **Step 4:** Run `npm test` and `npx tsc --noEmit`. Expected: pass. Browser check both pages while signed in.
- [ ] **Step 5:** Commit `feat(admin): submission detail and join applications`.

---

### Task 13: Cleanup and final verification

**Files:**
- Modify: `src/app/globals.css` (delete the old Material-style tokens, `@utility text-*` helpers no longer used, the five `.theme-*` blocks and `.theme-light` overrides), `src/app/(frontend)/layout.tsx` (delete the `theme-loader` script, the Material Symbols `<link>` and `suppressHydrationWarning` if no longer needed)
- Delete: `src/components/LineWaves.tsx`, `src/components/LineWaves.css`, `src/components/LogoCarousel.tsx`, and the old `src/components/Navbar.tsx` / `Footer.tsx` if they still exist

- [ ] **Step 1:** `grep -rn "material-symbols\|theme-\|jkosi-theme\|on-surface\|surface-container\|LineWaves\|LogoCarousel" src`. Expected: no matches, except in `privacy/page.tsx` copy. Fix any code match by switching it to the new tokens.
- [ ] **Step 2:** Delete the files and CSS listed above.
- [ ] **Step 3:** Run `npm test`, `npx tsc --noEmit`, `npx eslint src`, and `npm run build`. Expected: tests pass, no type errors, no lint errors in files this plan touched, and the build succeeds.
- [ ] **Step 4: Browser pass.** Visit every route at 375, 768 and 1440px. On each, check `scrollWidth === clientWidth`, no console errors, one `h1`, and that the page matches its mockup tab. Check reduced motion on `/`.
- [ ] **Step 5:** Commit `chore: remove theme system and legacy styles`.

---

## Notes for the executor

- The privacy page copy mentions saving theme preferences in local storage. It is kept verbatim per the content rule even though the switcher is removed. Flag it to the owner in the final report; don't edit it.
- Don't fix the backend bugs from the earlier review here, except as Task 7 Step 5 allows. Report anything new you notice.
