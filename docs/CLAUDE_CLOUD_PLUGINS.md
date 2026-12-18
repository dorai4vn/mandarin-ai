# Claude Code plugins (cloud sessions + GitHub `@claude`)

Six plugins, cloud only — nothing to install on a Mac. All are commit-pinned in `.claude/settings.json`, the
single source for both cloud sessions and the GitHub workflow.

| Plugin | Marketplace (repo) | Pinned commit |
| --- | --- | --- |
| `context-mode@context-mode` | `mksglu/context-mode` (v2.2.7) | `593777aeab0e5330e4ca127a29ab5fb0fd3e5347` |
| `ponytail@ponytail` | `DietrichGebert/ponytail` (v5.3.3) | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` |
| `unslop@heydamir` | `heydamir/unslop` (UI skill — not the Anthropic Directory writing guardrail of the same name) | `8091f22aaf303843caf45528541f746b4767e3de` |
| `egm@egm` (Elephant-Goldfish) | `google/elephant-goldfish-model` (v0.2.0) | `fc9f3631c7708287358426948a11fe517d14e866` |
| `taste-skill@taste-skill` | `Leonxlnx/taste-skill` (v2.5.1) | `952435f63acece7d2fcb4b4d3c1786c1c43603e0` |
| `andrej-karpathy-skills@karpathy-skills` | `multica-ai/andrej-karpathy-skills` (v1.0.0) | `2c606141936f1eeef17fa3043a72095b4765b9c2` |

context-mode is also enabled on the claude.ai account. When the project-scope copy is installed, Claude Code
loads only that copy (one `plugin:context-mode:context-mode` MCP server; `ctx_doctor` D5b double-fire PASS), so it
is never loaded twice. The account copy can be turned off in claude.ai, but it does not need to be.

`env.PONYTAIL_SUBAGENT_MATCHER = ^(?!egm)` keeps ponytail's rules out of EGM reviewer agents so Goldfish reviews
stay independent.

## How to use them (details behind the CLAUDE.md rules)

- **context-mode**: `ctx_execute` / `ctx_batch` run code and return only what is printed; `ctx_search` finds
  indexed output; `ctx_stats`, `ctx_doctor`. Its hooks also index large Bash/Read/MCP results automatically. In
  GitHub runs only `ctx_search`, `ctx_stats` and `ctx_doctor` are allowed (see Security).
- **ponytail**: SessionStart/UserPromptSubmit hooks set "ponytail mode" (`/ponytail lite|full|ultra|off`);
  `/ponytail:ponytail-review`, `-audit`, `-debt` are on-demand. Its task ledger stays on the machine (no webhook).
- **unslop**: skill `unslop:unslop` (audit -> passes over spacing, colour, icons, copy, type, layout, motion).
  Choose a lead implementation skill per stage: unslop for existing screens, `gemini-frontend-design` for new screens,
  `frontend-design` only when neither fits.
- **taste-skill**: skill `taste-skill:design-taste-frontend` (the skill's own name is `design-taste-frontend`).
  For landing pages and new frontend only. Existing app UI (`apps/web`) follows the existing design system, so use
  unslop or no design skill there; never Taste. Complementary research and review skills may be combined; see DESIGN.md. Needs Node 22+ and Chrome/Chromium for
  its checks. Its `Stop` hook (see Security) only runs while the skill is loaded.
- **andrej-karpathy-skills**: skill `andrej-karpathy-skills:karpathy-guidelines` (think before coding, simplicity,
  surgical changes, verifiable goals). Guidance only; it adds no rules beyond CLAUDE.md and the "Operating rules".
- **egm**: slash commands only (the Skill tool refuses them); reviewers are agents `egm:egm-*`. Artifacts go to
  `docs/egm` (set in CLAUDE.md).

## Cloud sessions

Cloud sessions do not install project plugins from `.claude/settings.json` by themselves, and context-mode needs
Node >= 24.15 while the image puts Node 22 first on PATH. `.claude/cloud/setup.sh install` (run by the environment
setup script before Claude starts, about 10 s) does both:

1. **Node router**: hard-links the image's `/opt/node22/bin/node` to `node.real`, then atomically renames
   `node-router.sh` over `node`. The router runs context-mode's own scripts (`*/plugins/*/context-mode/*.mjs`,
   `*/context-mode/plugins/claude-code/*.mjs`) on `/opt/node24/bin/node`, honours `CC_NODE_MAJOR=22|24`, and
   otherwise picks the nearest `.nvmrc` (`24` -> Node 24, else the original Node 22). Mandarin AI stays on 22,
   ContentPilot AI runs 24; no engines, `.nvmrc`, `engine-strict` or CI change. A health check runs right after
   the swap and rolls back automatically if the router fails.
2. **Plugins**: `claude plugin marketplace add <repo>#<sha> --scope project` and `claude plugin install <plugin>
   --scope project` for every plugin enabled in `.claude/settings.json` (pins read from that file).

### Environment setup script

Use the same script for the **Mandarin AI** and **ContentPilot AI** cloud environments (claude.ai -> Code ->
environment menu -> the environment's settings -> Setup script). It is idempotent, needs no secrets and never
fails the session; it does nothing until the repository's `main` contains `.claude/cloud/setup.sh`.

The cloud caches the result of a setup script and reuses it while the script text is unchanged; a new pin in
`.claude/settings.json` alone does not reach new sessions. The pin line in the script is there to change it: edit
it whenever a pin changes, and the next session rebuilds the setup (verified: a session after a pin change but
before this edit reported "Restored saved setup" and had no context-mode).

```bash
#!/bin/bash
# Claude Code plugins: Node router for context-mode + pinned project plugins (docs/CLAUDE_CLOUD_PLUGINS.md)
# Plugin pins (keep in sync with .claude/settings.json; editing this line rebuilds the cached setup):
# context-mode 593777a | ponytail ebd8654 | unslop 8091f22 | egm fc9f363 | taste-skill 952435f | karpathy-skills 2c60614
for r in mandarin-ai contentpilot-ai; do
  if [ -f "$r/.claude/cloud/setup.sh" ]; then bash "$r/.claude/cloud/setup.sh" install; fi
done
exit 0
```

## GitHub `@claude` workflow (`.github/workflows/claude.yml`)

Runs on GitHub-hosted `ubuntu-latest` with `anthropics/claude-code-action` (pinned v1 SHA), from `main`, with the
owner's subscription OAuth token — no extra billing. The action's `plugin_marketplaces` input accepts only `*.git`
URLs without a commit ref, or local paths, so the step **Prepare Claude plugins** runs
`.claude/cloud/github-prepare.sh`: it clones each marketplace from `.claude/settings.json` at its pinned commit
into `$RUNNER_TEMP/cc-plugins/<repo>` (and checks `HEAD` equals the pin), passes the paths and plugin names to the
action, and — only when the job's Node is older than 24.15 (Mandarin AI) — puts the router first on PATH with
`CC_NODE22`/`CC_NODE24` pointing at the two `actions/setup-node` installs. CLAUDE.md and `.claude/settings.json`
are read from the checked-out `main`.

### Smoke test after merge

On an issue opened by the owner, comment:

```text
@claude Plugin smoke test — no code, file, branch or PR changes. 1) Call ctx_doctor and quote rows D2 and D6. 2) Call ctx_stats and quote one line. 3) Load skill unslop:unslop with the Skill tool and quote its first heading. 4) Use the Agent tool with subagent_type egm:egm-zoom-out on CLAUDE.md for one sentence. 5) State the ponytail level in your context. 6) Quote the first line of CLAUDE.md in your context. 7) Load skill taste-skill:design-taste-frontend with the Skill tool and quote its first heading (load only; no page, file or build). Label each VERIFIED or BLOCKED.
```

Pass when the job log shows, in "Prepare Claude plugins", six lines `[cc-plugins] <plugin> <- <repo>@<sha>` (and
for Mandarin AI `[cc-node-router] router on PATH: project node 22.x, context-mode node 24.x`), the action logs
`Successfully installed plugin:` six times, and Claude's comment reports D2 PASS, D6 PASS and all seven items
VERIFIED.

## Security review

- **Node router / binary swap** (cloud container only; GitHub uses a PATH entry in `$RUNNER_TEMP`, no binary
  swap). No `eval`; arguments pass through as `"$@"`; `.nvmrc` only selects between two fixed binaries. It runs
  with the caller's privileges, so `CC_NODE22`/`CC_NODE24`/`CC_NODE_MAJOR` give a process nothing it could not
  already exec. The swap is atomic (hard link, then rename), refuses to touch an unexpected `node.real`, guards
  against exec loops, and is health-checked with automatic rollback. The container is disposable; the image is
  never modified.
- **Secrets in context-mode's index**: verified — a value printed in a large output is indexed and returned by
  `ctx_search`; v2.2.7 has no secret filter. The index lives in `~/.context-mode` inside the disposable container or
  runner. Mitigations: CLAUDE.md rule (never route secrets or personal data through indexed tools) and
  `ctx_purge` scope `project`, verified to remove indexed rows. Hooks also index large MCP results (Drive, Vercel…).
- **GitHub permissions**: `--allowedTools` adds only `ctx_search`, `ctx_stats`, `ctx_doctor`. `ctx_execute` and
  `ctx_batch` stay out because they run arbitrary code and would bypass the Bash allowlist. Triggers, owner checks,
  token permissions and the appended system prompt are unchanged.
- **Taste Skill Stop hook** (reviewed at `952435f`): `skills/taste-skill/SKILL.md` frontmatter declares one `Stop`
  command hook (timeout 600 s) that runs `node <skill>/scripts/gate.mjs --hook claude` if the file exists, else
  exits 0. The hook is skill-scoped (active only after the skill is loaded). `gate.mjs` imports only Node built-ins,
  opens local pages only (localhost, 127.0.0.1, `*.test`), writes only inside the project's `.taste-skill/` folder and
  its own temp Chrome profile, and is a no-op when no `.taste-skill/build.json` is armed. It can block a stop (up
  to a few rounds) to report page issues; it never blocks on its own crash or timeout. Other scripts
  (`photos.mjs`, `icons.mjs`, `consistency.mjs`) fetch stock photos/icons/URLs, but only when the skill runs them by
  hand while building a page. No install script runs on plugin install. Re-review hook and scripts on every pin
  change.
- **Karpathy Skills** (reviewed at `2c60614`, manifest v1.0.0, equals upstream `HEAD`): the plugin ships one skill
  (`skills/karpathy-guidelines/SKILL.md`, prose only) plus README/CLAUDE.md/Cursor rule files. No `hooks`, no
  scripts, no `allowed-tools`, no install step, no network or executable code.
- **Supply chain**: third-party plugin code runs in sessions and in the GitHub job (which holds the OAuth token
  and a `contents: write` token). Every plugin is pinned to a reviewed commit and the pin is verified after fetch;
  changing a pin is a PR. ponytail's webhook is empty, so nothing leaves the machine.

## Health check

```bash
bash .claude/cloud/setup.sh status     # router + Node per project (cloud)
bash .claude/cloud/setup.sh plugins    # (re)install pinned project plugins (cloud)
```

Then in Claude: `ctx_doctor` (D2 node and D5b double-fire must be PASS) and `/plugin` shows the six plugins.

## Updating a plugin

No auto-update. Test the new commit in a session first, then change only its `ref` in `.claude/settings.json` in
a PR (GitHub follows it directly). After merge, update the pin line in both cloud environments' setup scripts
so new cloud sessions rebuild their cached setup.

## Taste Skill activation status

Prepared only. Do not merge or claim activation until V1 closeout and the smoke test above (item 7) passes in a
cloud session and in a GitHub `@claude` run. After merge, also update the pin line in both cloud environments'
setup scripts.

## Karpathy Skills: user vs project scope

The plugin was first installed at Cloud **user scope**. The project pin above adds a second declaration of the same
plugin. Claude Code loads one copy per plugin name (as for context-mode), so overlap is harmless but redundant.
Remove the user-scope install only after a project smoke test passes (`/plugin` lists
`andrej-karpathy-skills@karpathy-skills` as project scope and `Skill` loads `andrej-karpathy-skills:karpathy-guidelines`):
`claude plugin uninstall andrej-karpathy-skills@karpathy-skills --scope user`. Impact: other repositories lose the
plugin unless they pin it in their own `.claude/settings.json`. This PR does not touch user scope.

## Rollback

- Router only: `bash .claude/cloud/setup.sh rollback`, and remove the environment setup script so new containers
  stay untouched.
- One plugin: set it to `false` in `enabledPlugins` (cloud and GitHub both skip it).
- GitHub only: remove the "Prepare Claude plugins" step (and Mandarin's two Node 24 steps), the
  `plugin_marketplaces` / `plugins` inputs and the three `ctx_*` entries from `--allowedTools`.
- Everything: revert the integration commits and remove the environment setup script.

## Project-local AI Design Stack

See root `DESIGN.md` for three scoped Markdown-only project skills (`/stringers`, `/apple-design`, `/liquid-glass`). They are local adapters, not marketplace plugins; existing plugin count, pins, setup script and MCP configuration stay unchanged. Verify fresh-session availability after merge using the smoke test in DESIGN.md. Multiple complementary skills may be used with one lead per stage; no unsolicited redesign.
