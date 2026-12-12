#!/usr/bin/env bash
# FinWise team guard: project-wide PreToolUse hook, registered in .claude/settings.json.
#
# Hooks in settings files run in more situations than hooks in agent frontmatter
# (also in `claude -p`/SDK sessions and when only a parent folder is trusted).
# Every hook receives `agent_type`: the subagent's name, or the `--agent` name.
# This script applies the same rules as each agent's frontmatter hooks, by agent:
#
#   - no agent_type (a plain session, e.g. the PO's own): allowed here; the
#     deny rules in .claude/settings.json still apply.
#   - a FinWise team agent (listed in team-paths.conf):
#       Bash  -> bash-guard.sh (blocked if the agent has no Bash in its definition)
#       Edit/Write/NotebookEdit -> path-guard.sh with that agent's path list
#   - any other agent type (built-in or unknown):
#       Bash  -> bash-guard.sh;  Edit/Write/NotebookEdit -> blocked
#
# It is a speed bump, not a security boundary (docs/agents/execution-modes.md §3).
# Exit 0 = allow, exit 2 = block. Fails closed when an agent is present but the
# rules can't be read.
set -u

IFS= read -r -d '' input || true
src=${BASH_SOURCE[0]}; [[ $src == */* ]] || src=./$src
dir=$(cd -- "${src%/*}" && pwd) || { echo "team-guard: can't locate hooks folder; blocked." >&2; exit 2; }
conf="$dir/team-paths.conf"

field() { # field <name>: top-level string field from the hook input
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$input" | jq -r --arg k "$1" '.[$k] // empty' 2>/dev/null
  else
    local re="\"$1\"[[:space:]]*:[[:space:]]*\"([^\"\\\\]*)\""
    if [[ $input =~ $re ]]; then printf '%s' "${BASH_REMATCH[1]}"; fi
  fi
}

agent=$(field agent_type)
tool=$(field tool_name)

[[ -z $agent ]] && exit 0

case "$tool" in
  Bash|Edit|Write|NotebookEdit) ;;
  *) exit 0 ;;
esac

if [[ ! -r $conf ]]; then
  echo "team-guard: $conf is missing; $tool blocked for agent $agent." >&2
  exit 2
fi

line=""
while IFS= read -r l || [[ -n $l ]]; do
  [[ $l == \#* || -z $l ]] && continue
  if [[ ${l%%$'\t'*} == "$agent" ]]; then line=$l; break; fi
done < "$conf"

if [[ -z $line ]]; then
  # Not a FinWise team agent.
  if [[ $tool == Bash ]]; then
    printf '%s' "$input" | "$BASH" "$dir/bash-guard.sh"; exit $?
  fi
  echo "team-guard: agent '$agent' is not a FinWise team agent and may not edit files in this project. Use the owning specialist (docs/expert-roster.md §4)." >&2
  exit 2
fi

IFS=$'\t' read -r _name bash_ok pats <<< "$line"

if [[ $tool == Bash ]]; then
  if [[ $bash_ok != bash ]]; then
    echo "team-guard: agent '$agent' has no Bash access; blocked." >&2
    exit 2
  fi
  printf '%s' "$input" | "$BASH" "$dir/bash-guard.sh"; exit $?
fi

if [[ -z ${pats// /} ]]; then
  echo "team-guard: agent '$agent' has no write paths; $tool blocked." >&2
  exit 2
fi
set -f   # keep the patterns as literal words
# shellcheck disable=SC2086
printf '%s' "$input" | "$BASH" "$dir/path-guard.sh" $pats
exit $?
