---
name: impeccable
description: "Use when designing, redesigning, critiquing, auditing, polishing or rewording any screen of this app: layout, type, colour, spacing, motion, empty and error states, accessibility, or interface text."
---

# Impeccable, guides only

Design guides from [Impeccable](https://github.com/pbakaus/impeccable) 4.13.24 (commit a4c4862), by Paul Bakaus, Apache 2.0 (see `LICENSE` and `NOTICE.md`). The files in `reference/` are unmodified copies. This SKILL.md was rewritten for this repository, and the rest of Impeccable was left out.

## What is not here

Impeccable's own program, its hooks and its live mode are not installed. So, whatever a guide says:

- Skip every step that runs `scripts/impeccable` or an `impeccable ...` command (`context`, `detect`, `shot`, `measure`, `critique-storage`, `audit-storage` and so on). Do not download or install the program unless the owner asks.
- Look at real screens with Playwright instead, at 390x844 and 320x640.
- Do not start subagents because a guide says to. Do a critique in one pass.
- Links to guides that are not in `reference/` (such as `new-work.md`, `live.md`, `ios.md`) lead nowhere. Carry on without them.
- Do not write an `.impeccable/` folder, and do not save reports in the repository.

## This app comes first

- `CLAUDE.md` wins over every guide: changes go in `test/` first, `NEWS` is updated, and only the owner decides on a release.
- This is an app people use mid-workout, so it is an "operate" surface: quick to read, familiar and consistent.
- Refine, do not redesign. Keep the current look unless the owner asks for a new one.
- Keep the owner's words and facts. Write plain, short text.

## How to use it

1. Read the code and look at the screen being changed.
2. Read `reference/operate.md`, then the one guide below that fits.
3. Read `reference/craft-floor.md` before any visual edit.
4. Make the change, then look at it again at both sizes.

| Need | Guide |
|---|---|
| Review a screen and score it | `critique.md` with `critique-rubric.md` |
| Check accessibility, speed and small screens | `audit.md` |
| Final pass before release | `polish.md` |
| Spacing, order and emphasis | `layout.md` |
| Fonts and text sizes | `typeset.md` |
| Colour | `colorize.md` |
| Labels, messages and errors | `clarify.md` |
| Simplify a busy screen | `distill.md` |
| Tone a screen down, or give it more presence | `quieter.md`, `bolder.md` |
| Motion, or small moments of fun | `animate.md`, `delight.md` |
| First use and empty screens | `onboard.md` |
| Errors, long text and odd cases | `harden.md` |
| Other screen sizes | `adapt.md` |
| Slow or janky screens | `optimize.md` |
| Plan a new screen before code | `shape.md` |
| Reuse repeated pieces | `extract.md` |
