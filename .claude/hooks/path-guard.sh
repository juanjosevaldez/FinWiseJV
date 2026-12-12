#!/usr/bin/env bash
# FinWise path guard: PreToolUse hook for Edit/Write in an agent's frontmatter.
#
# Usage:  path-guard.sh <pattern> [<pattern> ...]
#   A write is allowed only when the target path, relative to the project root,
#   matches at least one pattern and no pattern that starts with "!".
#   Patterns are bash glob patterns; "*" also matches "/" (so "src/lib/finance/*"
#   covers every file below that folder).
#
# Exit 0 = allow, exit 2 = block (the message on stderr is shown to the agent).
# Fails closed: if the target path can't be read or normalized, the write is blocked.
set -u

IFS= read -r -d '' input || true

if command -v jq >/dev/null 2>&1; then
  file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty' 2>/dev/null)
else
  re='"(file_path|notebook_path)"[[:space:]]*:[[:space:]]*"([^"\\]*)"'
  if [[ $input =~ $re ]]; then file=${BASH_REMATCH[2]}; else file=""; fi
fi

if [[ -z ${file:-} ]]; then
  echo "path-guard: could not read the target path; write blocked." >&2
  exit 2
fi

root=${CLAUDE_PROJECT_DIR:-$PWD}
root=${root%/}

case "$file" in
  /*) abs=$file ;;
  *)  abs="$root/$file" ;;
esac

# Reject parent-directory segments instead of resolving them (portable, fails closed).
case "/$abs/" in
  */../*|*/./*) echo "path-guard: relative segments are not allowed in $file; write blocked." >&2; exit 2 ;;
esac

case "$abs" in
  "$root"/*) rel=${abs#"$root"/} ;;
  *) echo "path-guard: $file is outside the project; write blocked." >&2; exit 2 ;;
esac

# Deny patterns first.
for pat in "$@"; do
  if [[ $pat == '!'* ]]; then
    neg=${pat#!}
    # shellcheck disable=SC2053
    if [[ $rel == $neg ]]; then
      echo "path-guard: $rel is excluded for this agent ($neg). Ask Atlas to route it to the owning agent." >&2
      exit 2
    fi
  fi
done

for pat in "$@"; do
  [[ $pat == '!'* ]] && continue
  # shellcheck disable=SC2053
  if [[ $rel == $pat ]]; then
    exit 0
  fi
done

echo "path-guard: this agent may not write $rel. Allowed paths: $*. Ask Atlas to route the change to the owning agent (see docs/expert-roster.md §4)." >&2
exit 2
