#!/bin/bash
# PreToolUse hook for the Bash tool.
# Blocks two things for every session and every agent in this repository:
#   1. a plain git push to the main branch (only two sessions push to main,
#      each only after the user said yes: the leading session after the user
#      has accepted a stage, and the design session after the user has
#      approved the design; both only through tools/dev/git-remote.sh;
#      see CLAUDE.md, section 4)
#   2. forced pushes
# Exit code 2 blocks the tool call; the text on stderr is shown to the agent.
# Any other problem lets the call through (exit 0): this hook must never stop
# ordinary work.
input="$(cat)"
cmd="$(printf '%s' "$input" | jq -r '.tool_input.command // ""' 2>/dev/null)" || exit 0
[ -n "$cmd" ] || exit 0
cwd="$(printf '%s' "$input" | jq -r '.cwd // ""' 2>/dev/null)"

push_re='(^|[^[:alnum:]_.-])git([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+push([[:space:]]|$)'
force_re='[[:space:]](-f|--force|--force-with-lease(=[^[:space:]]*)?)([[:space:]]|$)|[[:space:]]\+[^[:space:]]+'
main_re='[[:space:]:/]main([[:space:]]|$)'

block() { echo "$1" >&2; exit 2; }

# Look at each part of a combined command on its own, so that the word "main"
# in a commit message does not block an unrelated push.
while IFS= read -r part; do
  printf '%s' "$part" | grep -Eq "$push_re" || continue
  # Keep only what follows the word "push".
  args="$(printf '%s' "$part" | sed -E 's/^.*[[:space:]]push([[:space:]]|$)/ /')"
  if printf '%s' "$args" | grep -Eq "$force_re"; then
    block "Blockiert: erzwungenes Hochladen (force push) ist in diesem Repository nicht erlaubt. Hol den anderen Zweig mit 'git merge' in deinen Zweig."
  fi
  if printf '%s' "$args" | grep -Eq "$main_re"; then
    block "Blockiert: In den Hauptzweig (main) laden nur die leitende Sitzung nach der Abnahme einer Stufe und die Design-Sitzung nach der Freigabe des Designs hoch, jeweils nach dem Ja des Nutzers, und nur über tools/dev/git-remote.sh (CLAUDE.md, Abschnitte 4 und 5)."
  fi
  # "git push" without naming a branch while main is checked out.
  if ! printf '%s' "$args" | grep -Eq '[^[:space:]-][^[:space:]]*[[:space:]]+[^[:space:]-]'; then
    if [ -n "$cwd" ] && [ -d "$cwd" ]; then
      current="$(git -C "$cwd" branch --show-current 2>/dev/null || true)"
      [ "$current" = "main" ] && block "Blockiert: Du stehst auf dem Hauptzweig (main). Dorthin laden nur die leitende Sitzung nach der Abnahme einer Stufe und die Design-Sitzung nach der Freigabe des Designs hoch, jeweils nach dem Ja des Nutzers, und nur über tools/dev/git-remote.sh (CLAUDE.md, Abschnitte 4 und 5)."
    fi
  fi
done < <(printf '%s\n' "$cmd" | sed -E 's/(&&|\|\||;|\|)/\n/g')
exit 0
