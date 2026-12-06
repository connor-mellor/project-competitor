# Workflow: humans, agents and loops

This project is set up so an agent (including a recurring/looped Claude Code session) can
take tasks from `roadmap.md` without being told what to do each time. The rules below keep that safe.

## Picking a task

1. Open `docs/roadmap.md`.
2. Take the **first** task with status `todo` whose `deps` are all `done`. Skip tasks marked `blocked` or `needs-decision`.
3. Set it to `in-progress` and make that change part of your work.
4. If the task is ambiguous or conflicts with `data-model.md`, set it to `needs-decision`, write the question under the task, and stop. **Don't guess on product rules.**

## Doing the task

- Read the docs the task links to first (always `design.md` for UI and `data-model.md` for data).
- Keep the change scoped to the task. Note any unrelated problems you find as new `todo`
  tasks at the bottom of the relevant milestone instead of fixing them.
- Business logic goes in `src/lib/` with unit tests once the test runner exists (M0-2).

## Definition of done

A task is `done` only when **all** of these hold:

- [ ] Every acceptance criterion in the task is met
- [ ] `npm run build` passes
- [ ] `npm run lint` passes
- [ ] `npm test` passes (once M0-2 is done) and new logic in `src/lib/` has tests
- [ ] Prettier has been run on the touched files
- [ ] UI tasks were checked in the browser at 375px and desktop widths
- [ ] Docs updated if behaviour or rules changed
- [ ] Roadmap status set to `done`, with a one-line note of anything surprising

## Hand-off

- One task = one commit (or a small series) referencing the task ID. Commit on the current
  working branch unless told to branch per task.
- Leave a short summary covering what changed, how you verified it and any follow-ups added to the roadmap.
- Never merge, force-push shared branches or delete data/seed files without being asked.

## Loop guard rails

- Stop the loop if the build or lint fails twice in a row on the same task. Mark the task `blocked` with the error.
- Stop when there's no eligible `todo` task.
- Don't change `CLAUDE.md`, `workflow.md` or ADRs inside a loop. Propose changes to them in the summary instead.
