#!/bin/bash
# Shows the top part of docs/STATUS.md to the session after a start, a resume
# or a compaction of the conversation, so the leading session always sees the
# current state without having to remember it.
# Registered as a SessionStart hook in .claude/settings.json.
# Never fails: a missing file must not disturb the session.
dir="${CLAUDE_PROJECT_DIR:-$(pwd)}"
file="$dir/docs/STATUS.md"
[ -f "$file" ] || exit 0
branch="$(git -C "$dir" branch --show-current 2>/dev/null || true)"
echo "Stand aus docs/STATUS.md (Zweig: ${branch:-unbekannt}). Maßgeblich ist die Datei, nicht die Erinnerung. Lies sie ganz, bevor du etwas startest."
echo "-----"
# Print up to the marker line that ends the short part, at most 90 lines.
awk 'NR>90 {exit} /^<!-- ENDE KURZTEIL -->/ {exit} {print}' "$file"
exit 0
