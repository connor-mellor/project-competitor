# Design: Gym Poster ’86

The app should feel like a **1980s gym noticeboard**: the standings sheet pinned by the
squat rack, printed in one ink and one spot colour on newsprint and stamped with the club
mascot. It's warm, flat, minimal and a bit funny. The **Gymster gerbil**
is the club mascot and appears as a rubber stamp, never as a glossy illustration.

**Logo:** `LogoMark` (`src/components/LogoMark`, also `public/favicon.svg`) is a minimal SVG redraw
of the original badge: double hexagon, gerbil in cap and headphones behind a barbell, no wordmark.
It draws in `currentColor`; its stencil gaps use `--logo-paper` (default `--bg`). The raster
originals in `src/assets/images/` (relabelled GYMSTER) are kept as brand assets, not used in the UI.

Chosen from three directions on 2026-12-07 (canvas: "Gymboard design directions", made before the rename). The
rejected "Hamster Wheel" direction's wheel motif is reserved for XP/levels (see `roadmap.md`, Later).

## Principles

1. **Two inks on paper.** Ink (`--text`) does almost everything. Varsity red (`--accent`) is the
   spot colour, kept for rank 1, "logged today", the stamp and the one primary action per screen.
   No other colours.
2. **Print, not screen.** Flat fills, 2px ink rules, dashed dividers, square corners. No shadows,
   gradients, blur or glow. A faint halftone dot texture on the page is the only texture.
3. **Type is the decoration.** A slab serif (`--font-display`) for titles, ranks and big numbers.
   A typewriter mono (`--font-body`) for everything else. Ranks are zero-padded (`01`, `02`).
4. **The gerbil has a voice.** Short, dry, deadpan copy from the mascot ("The gerbil has noted
   your absence.") in empty states, nudges and confirmations. Never more than one line per screen.
   Lines live in `src/lib/gerbil.ts`.
5. **One primary action per screen**: an ink-filled block (e.g. _Log today_).
6. **Mobile-first.** Design at 375px. Tap targets ≥ 44px. A bottom tab bar on phones and a top
   bar on wider screens.

## Tokens (set in `src/styles/theme.css`)

| Token               | Value                        | Use                                                             |
| ------------------- | ---------------------------- | --------------------------------------------------------------- |
| `--bg`              | `#ece4d4` (newsprint)        | Page background, with the halftone dots                         |
| `--surface`         | `#f3ecdf` (fresh paper)      | Inputs, cards that need lifting off the page                    |
| `--surface-raised`  | `#ddd2bd` (worn paper)       | Hover, selected-but-not-primary. **No red text on it** (4.25:1) |
| `--surface-border`  | `#2a2622` (ink)              | 2px rules and outlines                                          |
| `--line-muted`      | `#8f8475`                    | Dashed dividers, empty heatmap cells (decorative only)          |
| `--text`            | `#2a2622` (ink)              | Body text, ink-filled buttons                                   |
| `--text-muted`      | `#5c544b`                    | Secondary text (≥ 4.9:1 on all surfaces)                        |
| `--accent`          | `#a63c28` (varsity red)      | Spot colour (≥ 5:1 on paper and surface)                        |
| `--accent-contrast` | `#f3ecdf`                    | Text on red or on ink                                           |
| `--danger`          | `#8c2f1f`                    | Destructive actions only (outlined, never filled)               |
| `--radius`          | `0`                          |                                                                 |
| `--border-width`    | `2px`                        |                                                                 |
| `--font-display`    | `'Alfa Slab One', serif`     | Titles, ranks, big numbers                                      |
| `--font-body`       | `'IBM Plex Mono', monospace` | Everything else                                                 |

Both fonts load from Google Fonts in `index.html`. Don't add more typefaces. Spacing
(`--space-1`…`--space-7`: 4–48px), type sizes (`--text-xs`…`--text-2xl`) and `--tap` (44px) are
also tokens.

## Type scale

Display: 40 / 28 / 20px, uppercase, slab. Body: 15px mono, 13px small, 11–12px labels
(uppercase, letter-spacing 0.12em+). Use `font-variant-numeric: tabular-nums` for numbers.

## Components (target look)

- **Page header**: a 2px ink box with a small uppercase kicker, the page title in red slab, and
  the gerbil stamp (inverted logo, multiplied onto the paper, rotated ~8°) in the top right.
- **Button**: mono uppercase. Primary is an ink fill with paper text that turns red on hover.
  Secondary is an ink outline. Ghost is text only. Danger is a `--danger` outline. Pressed
  state: nudge 2px down/right. No shadows.
- **Scoreboard row**: `01 | badge | NAME + tags / activity line | days`. Rank and days in slab;
  rank 1 in red. Dashed ink dividers. The **YOU** tag is outlined and **✓ TODAY** is a red fill.
- **Stat tile**: label above a big slab number, inside a 2px ink box.
- **Heatmap**: square cells with 2px gaps. Empty = dashed/outlined, logged = red fill. Binary, no scale.
- **Badges** (board icons, avatars): the hexagon from the logo, ink outline; red fill = logged today.
- **Stamp**: the _LOGGED_ confirmation is a red rubber stamp that thumps in.
- **Coach gerbil** (`GerbilSays` + `GerbilArt`): on Today, an SVG gerbil in the logo’s stencil
  style (ink silhouette, paper gaps, cap, headphones, belt) curling a dumbbell, beside a speech
  bubble. Its mood follows your logging (`lib/gerbil.ts`). On load and on tap it does one rep
  (dip and lift, two curls, a blink); tapping also gives the next line. Never loops. Red-ruled
  bubble on a hot streak.
- **Inputs**: fresh-paper fill, 2px ink border, red border on focus.
- **Tab bar**: four equal ink-ruled cells. The active one is ink-filled with paper text.

## Don't

- Add colours outside the tokens, fill a whole screen with red, or put red text on `--surface-raised`.
- Use shadows, gradients, rounded corners, pills or emoji as decoration in headings.
- Let the gerbil say more than one line per screen.
- Animate anything except the button nudge, the stamp, the coach gerbil’s rep and route fades.
  Nothing loops. Respect reduced motion.
