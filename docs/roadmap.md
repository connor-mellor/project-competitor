# MVP roadmap

Statuses: `todo` · `in-progress` · `done` · `blocked` · `needs-decision`.
See `workflow.md` for how to pick a task and what "done" means.

## M0: Foundations

| ID   | Task                                    | Status | Deps |
| ---- | --------------------------------------- | ------ | ---- |
| M0-1 | Context docs (`CLAUDE.md`, `docs/`)     | done   | –    |
| M0-2 | Add Vitest + `npm test`                 | done   | –    |
| M0-3 | Remove themes; retro tokens and base UI | done   | –    |
| M0-4 | New mock data model and `mockDb` API    | done   | M0-2 |
| M0-5 | Route and nav restructure               | done   | M0-3 |

**M0-2**: Add Vitest (jsdom env) with an `npm test` script that runs once (no watch mode).
Add one sample test. _AC:_ `npm test` exits 0. CI-friendly.

**M0-3**: Remove the theme system (`src/themes/`, `ThemePicker`, `ThemeProvider`, `useTerm`,
RuneScape CSS) and hard-code the copy it supplied. Rewrite the tokens in `src/styles/theme.css`
per `design.md`, and add `Button`, `Input`, `StatTile` and `Panel` components. _AC:_ no theme
code remains; no raw hex values in new component CSS; existing pages still render.
_Note:_ legacy `index.css` (2.1k lines from the old HTML app) was replaced; old var names are
aliased in `theme.css` until M4-3. ESLint now allows `_`-prefixed unused vars.

**M0-4**: Replace the `members`/`seasons`/`sessions` mocks with `users`, `boards`,
`board_members` and `logs` per `data-model.md` (seed 4 users, 2 boards with overlapping members,
about 6 weeks of logs). Expose async functions: `listMyBoards`, `getBoard`, `createBoard`,
`updateBoard`, `deleteBoard`, `joinBoardByCode`, `leaveBoard`, `removeMember`,
`regenerateInviteCode`, `getBoardMembers`, `getTodayLog`, `upsertTodayLog`, `deleteTodayLog`,
`listLogs({ userId?, boardId?, from?, to? })`, `updateProfile`. Add pure `src/lib/stats.ts`
(`daysLogged`, `currentStreak`, `bestStreak`, `rankMembers`, `activityBreakdown`).
_AC:_ every rule in `data-model.md` is enforced and covered by tests; auth uses `users`.
_Note:_ seeds use `today±N` tokens (see `data-model.md`). Old `Board`/`Entry`/`TotalSessions`
were deleted (they relied on seasons); `CountdownBar` now takes `endsAt`. `/boards` is an interim
list until M1-1.

**M0-5**: Routes per `architecture.md`. Nav: Today, Boards, Stats, Profile. Remove or hide
Dashboard, Rankings, Challenges and Settings. _AC:_ every nav link resolves; `/` → `/today`.
_Note:_ removed those four pages; `/today`, `/stats`, `/boards/:id` and `/join/:code` are
placeholders for M2-1, M3-1, M1-3 and M1-4. `App.test.tsx` smoke-tests every route. Visual check
of M0-3/M0-5 not done yet: no browser tool was connected in this session.

## M1: Boards

| ID   | Task                                        | Status | Deps       |
| ---- | ------------------------------------------- | ------ | ---------- |
| M1-1 | Boards list page                            | done   | M0-4, M0-5 |
| M1-2 | Create board form                           | done   | M1-1       |
| M1-3 | Board detail: scoreboard                    | done   | M1-1       |
| M1-4 | Invite code/link and join flow              | done   | M1-3       |
| M1-5 | Board management (owner and member actions) | done   | M1-3       |

**M1-1**: `/boards` lists my boards with name, icon, my rank, member count and days left.
Empty state with create/join actions. **M1-2**: name, icon and optional end date; redirects
to the new board. **M1-3**: ranked scoreboard rows per `design.md`, a logged-today mark, each
member's latest activity and note, the current user highlighted, and a countdown when
`ends_at` is set (reuse `CountdownBar`). **M1-4**: show and copy the invite code and
`/join/:code` link, a join-by-code input on `/boards`, and a `/join/:code` route (works after
login). **M1-5**: owner can rename, change the end date, regenerate the code, remove members
and delete the board; a member can leave.
_AC (all):_ the rules in `data-model.md` hold, and errors show inline.
_Note:_ destructive actions use an inline two-step `ConfirmButton`, not `window.confirm`.
UI verified by jsdom page tests only; no browser was connected for a visual check of M1.

## M2: Logging

| ID   | Task                        | Status | Deps       |
| ---- | --------------------------- | ------ | ---------- |
| M2-1 | Today page: log form        | done   | M0-4, M0-5 |
| M2-2 | Edit/delete today's log     | done   | M2-1       |
| M2-3 | Today page: boards snapshot | done   | M2-1, M1-3 |

**M2-1**: one primary _Log today_ action that opens the activity picker (icon grid), the
optional duration and the optional note (counter showing 280). Confirm with a "stamp" animation.
**M2-2**: once logged, the page shows the log with edit and delete. **M2-3**: below the log,
each of my boards with my rank and who hasn't logged today.
_Note:_ ended boards are left out of the snapshot. M2 was verified by jsdom page tests only (no
browser connected); check the stamp animation and activity grid by eye.

## M3: Stats and profile

| ID   | Task                          | Status | Deps |
| ---- | ----------------------------- | ------ | ---- |
| M3-1 | Stats page: overall           | done   | M0-4 |
| M3-2 | Stats page: board filter      | done   | M3-1 |
| M3-3 | Profile: name, icon, sign out | done   | M0-4 |

**M3-1**: stat tiles, a 12-week heatmap, the activity breakdown and recent logs, per
`data-model.md`. **M3-2**: a board selector synced to `?board=`, with my rank on that board.
_Note:_ Profile also has a "Reset demo data" action (`resetMockDb`) while data is browser-only.
M3 verified by jsdom page tests only; check heatmap sizing at 375px by eye.

## M4: Polish

| ID   | Task                                                                            | Status  | Deps       |
| ---- | ------------------------------------------------------------------------------- | ------- | ---------- |
| M4-1 | Login/sign-up restyle and mock sign-up                                          | done    | M0-3, M0-4 |
| M4-2 | Responsive pass (375px → desktop) and a11y pass                                 | blocked | M1, M2, M3 |
| M4-3 | Remove dead code (legacy CSS aliases, helpers/test.ts, emojis, Supabase client) | done    | M1, M2, M3 |

**M4-2** _blocked: needs a browser._ Static pass done: token contrast computed and fixed to AA
(`--text-muted`, `--danger`), reduced-motion respected globally, skip link, closed nav made
`inert` + Escape closes it, 44px back link, desktop overflow with the nav open fixed.
**Still to do by eye** at 375px, 768px and 1280px: Today activity grid, scoreboard rows with long
names/notes, 12-week heatmap fit, stat tiles, nav toggle overlap with headers, login card.
Unblock by connecting the Chrome extension (or a person checking) and fixing what turns up.

**M4-3** _Note:_ removed the legacy CSS aliases, `src/helpers/`, `constants/emojis.ts` and the
empty `RequireAuth.module.css`. **Kept on purpose:** `src/lib/supabaseClient.ts` and the
`@supabase/supabase-js` dependency (ADR 0001: we may return to Supabase), `gymster-light.png`
(brand asset for a future light mode) and `legacy-html/` (original app, reference only).

## M5: Gym Poster ’86 restyle

Direction C, chosen 2026-12-07. The spec is `design.md`.

| ID   | Task                                                  | Status | Deps |
| ---- | ----------------------------------------------------- | ------ | ---- |
| M5-1 | Poster tokens, fonts, halftone page, base UI          | done   | –    |
| M5-2 | Bottom tab bar (phone) / top bar (wide) nav           | done   | M5-1 |
| M5-3 | Poster page header with gerbil stamp; restyle pages   | done   | M5-2 |
| M5-4 | Gerbil voice (`lib/gerbil.ts`) in nudges/empty states | done   | M5-3 |

**M5-1**: new tokens and fonts, halftone `body`, and Button, Input, Panel, StatTile, HexBadge,
Scoreboard, Heatmap and LoggedCard restyled to spec. _AC:_ no hex outside `theme.css`; text
contrast ≥ 4.5:1. **M5-2**: replace the slide-out nav, backdrop and toggle with a 4-cell tab bar
(fixed bottom ≤ 768px, sticky top bar with the logo above that); keep the skip link. _AC:_ no
hidden or off-screen links; the active tab is `aria-current`. **M5-3**: `Header` becomes kicker

- title + optional stamp; every page and component that's still off-spec is restyled. **M5-4**:
  deterministic one-liners (same line all day) for the Today prompt, logged confirmation,
  inactive members on a board (≥ 2 days) and empty states; unit-tested. _Note:_ grew into the coach gerbil on Today (user idea): a new SVG
  mascot whose line follows your mood (fresh, logged, on fire, streak at risk, slacking), animated
  on load and tap.

## Later (not MVP)

Supabase backend (see `architecture.md`), themes (incl. RuneScape) and light mode, global
rankings, challenges, badges, reactions, email invites, backfilling yesterday,
notifications/reminders, PWA install.

**XP and levels: the hamster wheel.** From the rejected "Hamster Wheel" design direction:
progress to the next level is a wheel that fills around the gerbil as you earn XP, and
"spins up" to the next level when full. Show it on Profile and as a small wheel on Today.
XP rules (per log, streak bonuses, level curve) need a product decision first.
