---
name: delegate
description: Orchestration rules for working on mrgyarmati.com — the main model writes all code itself and hands mechanical work to cheaper subagents (file rename/move/copy/delete and asset imports to `file-ops` on Haiku, lint/type-check/test/build runs to `check-runner` on Haiku, documentation lookups to `docs-researcher` on Sonnet). Use at the start of any multi-step task in this repo, and whenever a step involves moving or renaming files, importing assets, running the check suite, or looking up a library API.
---

# Delegate

Split every task by the kind of work, not by feature. You (the main model) are the only one who writes or changes code. Everything mechanical goes to a cheaper agent, in parallel where possible.

## Who does what

| Work | Owner | Model |
| --- | --- | --- |
| Architecture, design decisions, writing and editing code, config, schemas, styles, tests, commit messages, reviewing diffs | **You** — never delegate | session model |
| Rename, move, copy, delete files; create directory trees; import and rename asset batches; literal path fix-ups after a move | `file-ops` | Haiku |
| Run lint / `tsc` / tests / build and distil the failures | `check-runner` | Haiku |
| Look up a current API, config shape or documented fix | `docs-researcher` | Sonnet |
| Sweep the codebase to locate something across many files | `Explore` (built-in) | default |

The agents are defined in `.claude/agents/`. If a named agent type is not available in the session (agent files are loaded at session start), spawn `general-purpose` with the matching `model` (`haiku` or `sonnet`) and paste the rules from that agent's file at the top of the prompt.

## Rules

1. **Coding stays with you.** A subagent never authors logic, components, schemas or styles. The single exception is `file-ops` rewriting literal import/path strings broken by a move it just performed.
2. **Don't delegate the trivial.** One file to rename, or one quick command whose output you need in full, is faster done directly. Delegate when there are three or more file operations, a batch of assets, or check output that is likely to be long.
3. **Brief completely.** A subagent starts with no context. Every brief contains: absolute paths, the exact operations as a `from -> to` list (or exact commands), what must not be touched, and the report format wanted. Never write "tidy up" or "organise the files".
4. **Run independent agents in one message** so they work in parallel — e.g. `file-ops` importing assets while `docs-researcher` checks an API — and keep coding while they run. Do not wait idle, and never predict their results.
5. **Verify, don't trust.** When `file-ops` reports back, confirm with a `Glob` before writing code that depends on the new paths. When `check-runner` reports a failure, read the cited file yourself and fix it yourself.
6. **Destructive or outward-facing steps are not delegated.** Deleting more than the brief's named files, `git push`, deployments, database migrations against a remote database, and anything touching `.env*` stay with you and need the user's confirmation as usual.
7. **Report honestly.** In the final summary, say what you coded, what each agent did, and what was not verified.

## Standard loop for a feature

1. Plan the change and list the files to create or edit.
2. In one message: spawn `file-ops` for any moves/asset imports and `docs-researcher` for any uncertain API. Start coding the parts that don't depend on them.
3. Finish the code once the agents report; verify moved paths.
4. Spawn `check-runner` (`pnpm lint`, `pnpm exec tsc --noEmit`, tests). Fix what it reports, yourself. Repeat until clean.
5. Summarise and, if the user asked for it, commit.

## Brief templates

**file-ops**

```
Repo root: E:\mrgyarmati (Windows, git repo). Do exactly these operations, nothing else:
1. <absolute from> -> <absolute to>
2. ...
Use `git mv` for tracked files. Do not touch .env*, node_modules, .git.
If a destination exists, skip it and tell me.
Report: one `from -> to` line per operation, then anything skipped.
```

**check-runner**

```
Repo root: E:\mrgyarmati. Run, in order, continuing past failures:
pnpm lint
pnpm exec tsc --noEmit
Report PASS/FAIL per command and, for failures, file:line plus the verbatim error. Do not fix anything.
```

**docs-researcher**

```
Question: <one precise question>.
Installed versions: see E:\mrgyarmati\package.json.
Return the exact snippet for that version plus the source URL, under 300 words.
```

## Project facts the agents need

- Stack and scope: `docs/mrgyarmati.com — Website Development Plan.md`. `docs/mrgyarmati-website.kui.fig` is a visual reference only (palette, type, general layout) — not a pixel spec.
- Package manager: pnpm. Never npm or yarn in this repo.
- Design assets live in `public/design/`; uploaded media is managed by Payload and never moved by hand.
