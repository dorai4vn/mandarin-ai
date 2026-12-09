# Mandarin AI — guide for Claude / coding agents

Ứng dụng web học tiếng Trung cho người Việt (pnpm monorepo: `apps/web` Next.js, `apps/api` Fastify,
`packages/*`, `supabase/`). Product and plan: `docs/MASTER_PRD.md`, `docs/ARCHITECTURE.md`,
`docs/DECISIONS.md`, `docs/MILESTONES_CLAUDE_CODE.md` (its "Operating rules for Claude Code" apply in full).

## Language & Communication

- Luôn giao tiếp và báo cáo bằng tiếng Việt; giữ tiếng Anh cho code, tên file, lệnh và thuật ngữ kỹ thuật.
- Báo cáo cuối việc: đã làm gì, kết quả kiểm tra (có bằng chứng), lỗi còn lại, bước tiếp theo.

## Runtime

- Node **22** only (`.nvmrc`, `engines: >=22.12 <23`, `.npmrc engine-strict=true`), pnpm 10.28. Do not change
  these to suit a tool or plugin.

## QC (before every commit / PR)

- `pnpm preflight` (format:check, handwriting data, lint, typecheck, test); `pnpm check:secrets` when touching config.
- DB work: `pnpm db:test` on a disposable local Supabase only — never a real project.
- Label every result `VERIFIED`, `MOCKED` or `BLOCKED`; no mock success, no silently skipped tests.
- Mocks in `packages/adapters` are always labelled MOCK. Never expose OpenAI/Azure/Supabase service-role secrets.

## Git

- Ephemeral cloud sessions: commit and push finished work to the session feature branch; never push to `main`,
  never self-merge; one feature module at a time.

## Claude Code plugins (cloud sessions + GitHub @claude)

Project plugins are declared in `.claude/settings.json` (commit-pinned marketplaces: ponytail, unslop@heydamir,
egm). In cloud sessions context-mode comes from the claude.ai account plugin sync — do not add a second copy; in the
GitHub `@claude` workflow all four are installed from the same pins by `.claude/cloud/github-prepare.sh`. Runtime,
health check and rollback: `docs/CLAUDE_CLOUD_PLUGINS.md`. Superpowers, Playwright and the existing skills stay as they are.

- **context-mode** — use `ctx_execute` / `ctx_batch` / `ctx_search` for long terminal, test, build and log output and
  for codebase searches that would print more than ~20 lines; print only the answer. It indexes output on disk with no
  secret filter, so never pass `.env*`, keys, tokens, cookies, `env`/`printenv` output or personal data through it or
  through any tool whose output it indexes; run `ctx_purge` (scope `session`) if that happens. If `ctx_doctor` fails
  on Node, run `bash .claude/cloud/setup.sh status` (cloud) — never change this repo's Node version to fix the
  plugin. In GitHub runs only `ctx_search`, `ctx_stats` and `ctx_doctor` are allowed: `ctx_execute`/`ctx_batch`
  would bypass the workflow's Bash allowlist, so use the allowed Bash commands there.
- **ponytail** — default to the simplest working change: reuse existing code, stdlib/framework first, no new
  dependency or abstraction unless required. It never overrides security, validation, tests, error handling, backups,
  migrations discipline or the QC steps in this file. It is not injected into `egm:*` reviewer agents.
- **unslop** (`unslop:unslop`, heydamir) — use for UI/UX, layout, typography, visual hierarchy and responsive polish.
  Pick one design skill per task: unslop for de-slopping/polishing existing screens, `gemini-frontend-design` for
  new screens; `frontend-design` only when neither fits. Keep branding, the design system, copy meaning and
  business logic unchanged.
- **Elephant-Goldfish (egm)** — for complex features, architecture, large refactors, PRDs and independent technical
  review: `/egm:egm-brainstorm`, `/egm:egm-draft`, `/egm:egm-review` (`/egm:egm-lite` for a quick pass). Not needed for
  small changes. EGM skills are slash commands only (not the Skill tool).
- EGM artifact directory: docs/egm
- A plugin check is PASS only with real command/tool output as evidence, never because a file or manifest exists.
