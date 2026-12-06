# Conventions

## Files and folders

- Component or page = a folder: `Name/Name.tsx`, `Name/Name.module.css`, `Name/index.ts` (`export { default } from './Name'`).
- Pages export from `src/pages/index.ts`.
- Pure logic goes in `src/lib/` (no React). Constants go in `src/constants/`.
- Import with the `@/` alias, not long relative paths.

## TypeScript

- Strict mode. No `any`. Prefer `type` imports (`import type { X }`); `verbatimModuleSyntax` is on.
- Row types live in `mockDb.ts` (later `src/lib/types.ts`) and mirror `data-model.md` field names (snake_case).
- Default-export components, and name-export everything else.

## React

- Function components and hooks only. Keep data fetching in pages and pass data down as props.
- Async effects guard against setting state after unmount (`let cancelled = false` pattern).
- After a mutation, re-fetch through `mockDb` rather than hand-patching local state. Keep it simple until it hurts.
- Forms: controlled inputs, disable the submit button while submitting, and show `Error.message` from `mockDb` inline.
- Accessibility: real `<button>`s and `<label>`s, `aria-*` on toggles and tabs, and visible focus styles.

## Styling

- CSS Modules only. Use tokens from `theme.css`, never raw hex values in component CSS.
- Class names are camelCase in modules.
- Follow `design.md`.

## Formatting and linting

- Prettier config: `.prettierrc` (single quotes, semicolons, width 100). Run it on the files you touch.
- `npm run lint` and `npm run build` must pass.

## Git

- Work on the current feature branch; use `<task-id>-short-slug` branches only when asked.
- Conventional-ish commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`. Put the task ID in the body.
- PRs target `master`. Never merge PRs yourself.
