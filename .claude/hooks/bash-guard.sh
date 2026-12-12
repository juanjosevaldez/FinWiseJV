#!/usr/bin/env bash
# FinWise command guard: PreToolUse hook for Bash in an agent's frontmatter.
#
# Blocks commands that could publish, deploy, change repository or account
# settings, reach production services, read secrets, or create costs.
# It is a speed bump, not a security boundary (see docs/security-prerequisites-guide.md §4d):
# the real controls are branch protection, missing credentials and CI.
#
# Exit 0 = allow, exit 2 = block (the message on stderr is shown to the agent).
set -u

IFS= read -r -d '' input || true

if command -v jq >/dev/null 2>&1; then
  cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)
else
  re='"command"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)"'
  if [[ $input =~ $re ]]; then cmd=${BASH_REMATCH[1]}; else cmd=""; fi
fi

if [[ -z ${cmd:-} ]]; then
  echo "bash-guard: could not read the command; blocked." >&2
  exit 2
fi

B='(^|[^[:alnum:]_.-])'   # word start
E='([^[:alnum:]_-]|$)'    # word end (consumes one character)
W='[[:space:]](.*[[:space:]])?'  # "followed later by", as a separate word

block() {
  echo "bash-guard: blocked ($1). Agents may not do this; report to Atlas, who escalates to the product owner if needed." >&2
  exit 2
}

# Publishing and merging belong to the product owner.
# git [global options] push   (e.g. "git -C . push"); a commit message that mentions "push" is fine.
GITOPTS='([[:space:]]+(-C|-c|--git-dir|--work-tree|--namespace)[[:space:]]+[^[:space:]]+|[[:space:]]+-[^[:space:]]*)*'
[[ $cmd =~ ${B}git${GITOPTS}[[:space:]]+push${E} ]] && block "git push"
[[ $cmd =~ ${B}gh${W}pr${W}merge${E} ]] && block "merging pull requests"
[[ $cmd =~ ${B}gh${W}(secret|variable|ruleset)${E} ]] && block "repository secrets, variables or rulesets"
[[ $cmd =~ ${B}gh${W}repo${W}(edit|delete|create|rename|archive)${E} ]] && block "repository settings"
[[ $cmd =~ ${B}gh${W}api[[:space:]].*(-X|--method)[[:space:]=]*([Pp][Oo][Ss][Tt]|[Pp][Uu][Tt]|[Pp][Aa][Tt][Cc][Hh]|[Dd][Ee][Ll][Ee][Tt][Ee]) ]] && block "GitHub API writes"
[[ $cmd =~ ${B}gh${W}api[[:space:]](.*[[:space:]])?(-f|-F|--field|--raw-field|--input)([[:space:]=]|$) ]] && block "GitHub API writes"
[[ $cmd =~ ${B}(npm|pnpm|yarn)[[:space:]]+publish${E} ]] && block "package publishing"

# Netlify: local development only.
if [[ $cmd =~ ${B}netlify(-cli)?[[:space:]]+([^[:space:]]+) ]]; then
  sub=${BASH_REMATCH[3]}
  case "$sub" in
    dev|build|serve|functions:serve|functions:invoke|functions:list|--version|-v|help|--help) ;;
    *) block "netlify $sub (only local dev, build and function testing are allowed)" ;;
  esac
fi

# Supabase: local stack only.
[[ $cmd =~ ${B}supabase${W}(link|login|secrets|projects|orgs|branches|sso|domains|vanity-subdomains|postgres-config|ssl-enforcement|network-restrictions)${E} || $cmd =~ ${B}supabase[[:space:]].*(--linked|--project-ref|--db-url) ]] && block "remote Supabase projects (use the local stack)"
[[ $cmd =~ ${B}supabase${W}db[[:space:]]+push${E} ]] && block "supabase db push"
[[ $cmd =~ ${B}supabase${W}functions[[:space:]]+deploy${E} ]] && block "deploying Supabase functions"

# Product-owner-controlled files: agents may not touch them through the shell
# (the path guard only sees the Edit and Write tools). Read them with the Read tool.
[[ $cmd =~ (\.claude/(settings[^[:space:]]*\.json|hooks)|\.github/CODEOWNERS|SECURITY\.md) ]] && block "product-owner-controlled files (.claude/settings*.json, .claude/hooks, CODEOWNERS, SECURITY.md)"

# Secrets: never read env files or keys.
stripped=${cmd//.env.example/}
[[ $stripped =~ ${B}\.env(\.[[:alnum:]_-]+)?${E} ]] && block "reading or writing .env files"
[[ $cmd =~ \.(pem|key|p12|pfx)${E} ]] && block "key or certificate files"
[[ $cmd =~ ${B}(printenv|env)[[:space:]]*($|[|;&]) ]] && block "dumping environment variables"
[[ $cmd =~ ${B}(ANTHROPIC_API_KEY|SUPABASE_SERVICE_ROLE_KEY|NETLIFY_AUTH_TOKEN|GITHUB_TOKEN|GH_TOKEN)${E} ]] && block "credentials in commands"

# Network: only localhost via curl/wget (use WebFetch for documentation).
if [[ $cmd =~ ${B}(curl|wget)${E} ]]; then
  rest=$cmd
  urlre='(https?://[^[:space:]"'"'"']+)'
  found=0
  while [[ $rest =~ $urlre ]]; do
    found=1
    url=${BASH_REMATCH[1]}
    host=${url#*://}; host=${host%%[/:?#]*}
    case "$host" in
      localhost|127.0.0.1|0.0.0.0|'[::1]') ;;
      *) block "network request to $host (only localhost is allowed; use WebFetch for docs)" ;;
    esac
    rest=${rest#*"$url"}
  done
  [[ $found -eq 0 ]] && block "curl/wget without an explicit localhost URL"
fi

exit 0
