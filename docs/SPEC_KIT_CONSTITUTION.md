# Project constitution (proposed for Spec Kit)

Install as `.specify/memory/constitution.md` after `init`. Version 1.0.0. Lower in authority than `CLAUDE.md`.

1. **Authority.** `CLAUDE.md`, `docs/MASTER_PRD.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` and approved design
   decisions win over any spec, plan or generated task. Specs never rewrite approved decisions; propose a change
   to `docs/DECISIONS.md` instead.
2. **Scope.** One feature module at a time; never start a new milestone unless the owner asks. Specs describe
   behaviour and acceptance criteria, not speculative extras.
3. **Quality gates.** `pnpm preflight` and CI must pass. Never weaken or skip tests to get green; keep every
   `data-testid`. Results are labelled `VERIFIED`, `MOCKED` or `BLOCKED`.
4. **Security.** No secrets in specs, plans, logs or commits. No service-role keys client-side. DB tests only on a
   disposable local Supabase. No paid API use from agents.
5. **Process.** Work on a branch, open a PR, never self-merge, never deploy to Production or change
   Railway/Vercel/Supabase Cloud config. Workflow/permission edits are handed to the owner.
6. **Traceability.** Each spec links its issue and PR; each acceptance criterion maps to a test or command with
   recorded evidence.
7. **Language.** Reports to the owner in Vietnamese; code, file names and commands in English.
8. **Simplicity.** Smallest change that fully solves the task; reuse existing code before adding abstractions or dependencies.
