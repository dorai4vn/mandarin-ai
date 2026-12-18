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

## Claude Code plugins

context-mode, ponytail, unslop, egm and taste-skill are commit-pinned in `.claude/settings.json` and load in cloud sessions and
GitHub `@claude` runs. Setup, runtime, security, update and rollback: `docs/CLAUDE_CLOUD_PLUGINS.md`.

- **context-mode** — send long logs, test/build output and large searches through it; print only the answer. It
  indexes output with no secret filter: never route `.env*`, keys, tokens, cookies, env dumps or personal data
  through it or any tool whose output it indexes; if that happens, run `ctx_purge` (scope `project`).
- **ponytail** — simplest working change, reuse existing code, no new dependency or abstraction unless required;
  never at the cost of security, validation, tests, error handling, backups or QC.
- **unslop** — polish existing UI (layout, typography, hierarchy, responsive); `gemini-frontend-design` for new
  screens; one implementation lead per stage; keep branding, design system and business logic.
- **taste-skill** — `taste-skill:design-taste-frontend` only for new landing pages / new frontend; existing app UI
  keeps the existing design system (unslop at most). Use complementary research/review skills as needed.
- **egm** — `/egm:egm-brainstorm`, `/egm:egm-draft`, `/egm:egm-review`, `/egm:egm-lite` for complex features,
  architecture, large refactors, PRDs and independent review; not for small changes.
- EGM artifact directory: docs/egm
- Never change this repo's Node version to make a plugin work. A plugin check passes only with real output.

## AI Design Stack

Read `DESIGN.md` before any UI/design work. The three project-local skills are curated adapters Claude may select when relevant: `/stringers`, `/apple-design`, `/liquid-glass`. Multiple complementary design skills may be used per task, with one lead per stage and no conflicting simultaneous rewrites. Existing design system remains the baseline; selective glass is allowed on an explicitly approved design scope, never automatically on routine feature work. Preserve functionality and do not install dependencies, enable MCP, merge or deploy without separate authorization. Report skill use only from actual evidence.
