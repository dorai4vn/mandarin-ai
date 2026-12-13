#!/usr/bin/env bash
# Reproducible Spec Kit (Specify CLI) install for ephemeral runners / cloud sessions. See docs/SPEC_KIT.md.
# Usage: scripts/speckit-bootstrap.sh install   # pinned uv + specify-cli, then smoke check
#        scripts/speckit-bootstrap.sh init [dir] # add Claude integration into dir (default: cwd), non-destructive
#        scripts/speckit-bootstrap.sh verify     # version + integration discovery in dir
# Bump pins ONLY via a reviewed PR (docs/SPEC_KIT.md "Upgrade / rollback").
set -euo pipefail

SPECKIT_VERSION="${SPECKIT_VERSION:-1.5.0}"
SPECKIT_COMMIT="${SPECKIT_COMMIT:-5e688358d1b016b4ea9ff0c06d463e0a526bdecf}"   # immutable commit of tag v1.5.0 (annotated tag object 27337cc6...)
UV_VERSION="${UV_VERSION:-0.13.15}"
INTEGRATION="claude"

install_cli() {
  command -v python3 >/dev/null || { echo "BLOCKED: python3 (>=3.11) required" >&2; exit 2; }
  python3 -c 'import sys; sys.exit(sys.version_info < (3, 11))' || { echo "BLOCKED: Python >=3.11 required" >&2; exit 2; }
  if ! command -v uv >/dev/null || [ "$(uv --version | awk '{print $2}')" != "$UV_VERSION" ]; then
    python3 -m pip install --user --quiet "uv==${UV_VERSION}"
    export PATH="$HOME/.local/bin:$PATH"
  fi
  # Pinned immutable commit from the official repo (same channel as upstream docs/installation.md).
  uv tool install --force specify-cli --from "git+https://github.com/github/spec-kit.git@${SPECKIT_COMMIT}"
  export PATH="$(uv tool dir --bin 2>/dev/null || echo "$HOME/.local/bin"):$HOME/.local/bin:$PATH"
  got="$(specify version 2>&1 | grep -Eo '[0-9]+\.[0-9]+\.[0-9]+' | head -1)"
  [ "$got" = "$SPECKIT_VERSION" ] || { echo "FAIL: specify version '$got' != $SPECKIT_VERSION" >&2; exit 1; }
  echo "OK: specify-cli $got (uv $UV_VERSION)"
}

init_project() {
  local dir="${1:-.}"
  cd "$dir"
  # --here --force merges into an existing repo; never touches CLAUDE.md/AGENTS.md content without review: inspect `git diff`.
  specify init --here --force --non-interactive --integration "$INTEGRATION" --script sh
}

verify() {
  local dir="${1:-.}"
  cd "$dir"
  specify version
  specify check || true   # reports tool env; claude CLI may be absent on plain runners
  test -d .specify || { echo "FAIL: .specify missing" >&2; exit 1; }
  ls .claude/skills 2>/dev/null | grep -i speckit | head -20 || { echo "FAIL: no speckit commands discovered in .claude" >&2; exit 1; }
}

case "${1:-}" in
  install) install_cli ;;
  init) shift; init_project "$@" ;;
  verify) shift; verify "$@" ;;
  *) echo "usage: $0 install|init [dir]|verify [dir]" >&2; exit 64 ;;
esac
