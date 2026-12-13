# Spec Kit (GitHub) — engineering standard

Proposal for issue #81. Tooling only, not a product milestone. `CLAUDE.md`, `docs/ARCHITECTURE.md`,
`docs/DECISIONS.md` and the milestone gates stay authoritative; Spec Kit never overrides them.

## Pins (reviewed 2026-12-13)

| Item | Pin | Source |
| --- | --- | --- |
| Specify CLI | `v1.5.0` (PyPI `specify-cli` 1.5.0, requires Python >= 3.11) | `github/spec-kit` tag `v1.5.0`, published 2026-12-09 |
| Claude integration | key `claude` (skills in `.claude/skills/speckit-*`, invoked as `/speckit-<name>`) | shipped inside CLI v1.5.0 |
| uv (installer) | `0.13.15` | PyPI |

Both pins live at the top of `scripts/spec-kit-bootstrap.sh` (override with `SPECKIT_VERSION` / `UV_VERSION`).
Install runs only on ephemeral runners / cloud sessions, never on production servers.

## Bootstrap

```bash
scripts/spec-kit-bootstrap.sh install        # pinned uv + specify-cli, fails if `specify version` != pin
scripts/spec-kit-bootstrap.sh init [dir]     # specify init --here --force --integration claude --script sh --no-git
scripts/spec-kit-bootstrap.sh verify [dir]   # version, `specify check`, .specify present, /speckit-* skills discovered
```

`init` is **not** run by this PR. After owner approval, run it in a separate PR and review the diff: it adds
`.specify/` and `.claude/skills/speckit-*`. Smoke test done in a scratch dir: an existing `CLAUDE.md` was left
untouched. Still review `git diff` for `CLAUDE.md`/`AGENTS.md`, `.claude/settings.json` and `.prettierignore`
(add `.specify` and `.claude/skills/speckit-*` to `.prettierignore` if `format:check` fails on generated files).
Then replace `.specify/memory/constitution.md` with `docs/SPEC_KIT_CONSTITUTION.md` (adapt, do not append).

## Flow

Feature (one module at a time, only when the owner opens it):

1. `/speckit-constitution` — once per project.
2. `/speckit-specify` → `/speckit-clarify` (when ambiguous) → `/speckit-plan` → `/speckit-tasks`
   → `/speckit-analyze` (before implement) → `/speckit-implement` → `/speckit-converge` until `Converged`.
3. Independent CI/QC (`pnpm preflight`, CI) — Spec Kit output is never a substitute for it.
4. Acceptance evidence goes in the PR: each acceptance criterion → test/command → result labelled
   `VERIFIED`/`MOCKED`/`BLOCKED`; link issue ↔ PR ↔ `specs/<id>/spec.md`.

Small bug: upstream bug flow (`/speckit-bug-assess` → `bug-fix` → `bug-test`) if installed, or a plain fix with a
regression test and issue link; no full spec required. Urgent hotfix: existing hotfix process unchanged; write
the spec/bug note after the fix.

## Upgrade / rollback

- Upgrade: change both pins in the script in a reviewed PR; run `install`, `init` on a branch,
  `specify integration upgrade claude`, review the diff, run `pnpm preflight`.
- Rollback: `git revert` the PR (pins + generated files). Local: `uv tool install --force specify-cli --from git+https://github.com/github/spec-kit.git@v<old>`.
  To remove the integration only: `specify integration uninstall claude`.

## New-project checklist

- [ ] Python >= 3.11 on the runner; copy `scripts/spec-kit-bootstrap.sh`, set the pins, run `install`.
- [ ] `init` in the new repo, review diff, keep existing `CLAUDE.md`/`AGENTS.md` authoritative.
- [ ] Adapt the constitution (from `docs/SPEC_KIT_CONSTITUTION.md`), run `verify`.
- [ ] Keep specs lightweight: `specs/<id>/spec.md` with acceptance criteria that map 1:1 to tests.

## Runner wiring — handed off (BLOCKED for this job)

Claude may not edit `.github/workflows` or permissions. Minimal patch for owner/ChatGPT in a separate PR, to be
added in `.github/workflows/claude.yml` before the Claude step (no secrets, no paid API; `contents: read` is enough
for the install itself, which only fetches public GitHub/PyPI):

```yaml
- name: Install Spec Kit (pinned)
  run: scripts/spec-kit-bootstrap.sh install
```

and, if the Claude job restricts tools via `allowedTools`, allow `Bash(scripts/spec-kit-bootstrap.sh:*)` and
`Bash(specify:*)`. Existing CI and release gates are unchanged by this proposal.

## Evidence (this PR)

- `install` on a fresh GitHub-hosted Linux runner: `specify-cli 1.5.0 (uv 0.13.15)` — VERIFIED (this job's runner).
- `init` + `verify` in a scratch git repo: 9 `speckit-*` skills discovered, existing `CLAUDE.md` unchanged — VERIFIED.
- Installed in this repository / on a second fresh cloud runner via workflow: **not yet** — BLOCKED on the runner wiring above.
