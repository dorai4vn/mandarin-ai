# Spec Kit (GitHub) — engineering standard

Standard for issue #81 (owner-approved, PR #82). Tooling only, not a product milestone. `CLAUDE.md`, `docs/ARCHITECTURE.md`,
`docs/DECISIONS.md` and the milestone gates stay authoritative; Spec Kit never overrides them.

## Pins (reviewed 2026-12-13)

| Item | Pin | Source |
| --- | --- | --- |
| Specify CLI | `1.5.0`, immutable commit `5e688358d1b016b4ea9ff0c06d463e0a526bdecf` (peeled tag `v1.5.0`, verified with `git ls-remote`; Python >= 3.11) | `github/spec-kit` |
| Claude integration | key `claude` (skills in `.claude/skills/speckit-*`, invoked as `/speckit-<name>`) | shipped inside CLI v1.5.0 |
| uv (installer) | `0.13.15` | PyPI |

Both pins live at the top of `scripts/speckit-bootstrap.sh` (override with `SPECKIT_VERSION` / `SPECKIT_COMMIT` / `UV_VERSION`).
Install runs only on ephemeral runners / cloud sessions, never on production servers.

## Bootstrap

```bash
scripts/speckit-bootstrap.sh install        # pinned uv + specify-cli, fails if `specify version` != pin
scripts/speckit-bootstrap.sh init [dir]     # specify init --here --force --integration claude --script sh
scripts/speckit-bootstrap.sh verify [dir]   # version, `specify check`, .specify present, /speckit-* skills discovered
```

`init` has been run: `.specify/` and `.claude/skills/speckit-*` (9 skills: constitution, specify, clarify, plan, tasks,
analyze, checklist, implement, converge) are committed; both are in `.prettierignore`. `CLAUDE.md` and
`.claude/settings.json` were left untouched. The constitution lives in `.specify/memory/constitution.md`
(project-specific, v1.0.0, lower than `CLAUDE.md`).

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

- Upgrade: change the pins (version, commit, uv) in the script in a reviewed PR; run `install`, `init` on a branch,
  `specify integration upgrade claude`, review the diff, run `pnpm preflight`.
- Rollback: `git revert` the PR (pins + generated files). Local: `uv tool install --force specify-cli --from git+https://github.com/github/spec-kit.git@<old-commit>`.
  To remove the integration only: `specify integration uninstall claude`.

## New-project checklist

- [ ] Python >= 3.11 on the runner; copy `scripts/speckit-bootstrap.sh`, set the pins, run `install`.
- [ ] `init` in the new repo, review diff, keep existing `CLAUDE.md`/`AGENTS.md` authoritative.
- [ ] Adapt `.specify/memory/constitution.md` from this repo's version, run `verify`.
- [ ] Keep specs lightweight: `specs/<id>/spec.md` with acceptance criteria that map 1:1 to tests.

## Runner wiring — handed off (BLOCKED for this job)

Claude may not edit `.github/workflows` or permissions. Minimal patch for owner/ChatGPT in a separate PR, to be
added in `.github/workflows/claude.yml` before the Claude step (no secrets, no paid API; `contents: read` is enough
for the install itself, which only fetches public GitHub/PyPI):

```yaml
- name: Install Spec Kit (pinned)
  run: scripts/speckit-bootstrap.sh install
```

and, if the Claude job restricts tools via `allowedTools`, allow `Bash(scripts/speckit-bootstrap.sh:*)` and
`Bash(specify:*)`. Existing CI and release gates are unchanged by this proposal.

## Evidence

See the PR description / final report for actual QC output. Workflow wiring remains with the owner/ChatGPT.
