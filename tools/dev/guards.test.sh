#!/bin/bash
# Tests for the two guards that keep pushes in order:
#   .claude/hooks/block-main-push.sh   (PreToolUse hook)
#   tools/dev/git-remote.sh            (one git operation at a time, retry on 429)
# A push to main goes through only with PLATFORM_ALLOW_MAIN_PUSH=1. Only two
# sessions set it, each after the user said yes: the leading session after the
# user has accepted a stage, and the design session after the user has
# approved the design (CLAUDE.md, sections 4 and 5).
# Run from the repository root:  bash tools/dev/guards.test.sh
# Uses only a temporary directory and local repositories; talks to no server.
set -u
root="$(cd "$(dirname "$0")/../.." && pwd)"
hook="$root/.claude/hooks/block-main-push.sh"
wrap="$root/tools/dev/git-remote.sh"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
pass=0; fail=0
ok()  { pass=$((pass+1)); }
bad() { fail=$((fail+1)); echo "FAIL: $1"; }

git init -q -b main "$tmp/on-main"
git init -q -b stufe-v0.1a "$tmp/on-stage"

# ---- hook -------------------------------------------------------------
h() { # expected exit code, command, working directory
  jq -n --arg c "$2" --arg d "$3" '{tool_name:"Bash",tool_input:{command:$c},cwd:$d}' | "$hook" >/dev/null 2>&1
  rc=$?; [ "$rc" = "$1" ] && ok || bad "hook rc=$rc, expected $1: $2"
}
S="$tmp/on-stage"; M="$tmp/on-main"
h 0 "pnpm test" "$S"
h 0 "git status" "$S"
h 0 "git push origin ap/v0.1a/03-kern-befehle" "$S"
h 0 "git push -u origin stufe-v0.1a" "$S"
h 0 "git -C /x push origin stufe-v0.1a:testversion" "$S"
h 0 "tools/dev/git-remote.sh push origin ap/v0.1a/03" "$S"
h 0 "PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main" "$S"
h 0 "git push" "$S"
h 0 "git commit -m 'fix: update main menu' && git push origin ap/x" "$S"
h 0 "git commit -m 'merge main into branch'; git push origin ap/x" "$S"
h 0 "git log main..HEAD" "$S"
h 0 "git checkout main && git merge --no-ff stufe-v0.1a" "$S"
h 0 "git push origin feature/main-menu" "$S"
h 0 "git push origin maintenance" "$S"
h 0 "git push -u origin ap/x" "$M"
h 2 "git push origin main" "$S"
h 2 "git push --dry-run origin main" "$S"
h 2 "git push -u origin main" "$S"
h 2 "git push origin HEAD:main" "$S"
h 2 "git push origin stufe-v0.1a:main" "$S"
h 2 "git push origin refs/heads/main" "$S"
h 2 "git -C /x push origin main" "$S"
h 2 "git -c push.negotiate=true push origin main" "$S"
h 2 "git push" "$M"
h 2 "git push origin" "$M"
h 2 "cd x && git push origin main && echo done" "$S"
h 2 "git push --force origin ap/x" "$S"
h 2 "git push -f origin ap/x" "$S"
h 2 "git push --force-with-lease origin ap/x" "$S"
h 2 "git push origin +ap/x" "$S"
echo '{}' | "$hook" >/dev/null 2>&1; [ $? = 0 ] && ok || bad "hook: empty input must pass"
echo 'not json' | "$hook" >/dev/null 2>&1; [ $? = 0 ] && ok || bad "hook: broken input must pass"

# ---- wrapper ----------------------------------------------------------
export PLATFORM_GIT_LOCK="$tmp/git.lock"
git init -q --bare "$tmp/remote.git"
git init -q -b main "$tmp/work"; cd "$tmp/work" || exit 1
git config user.email test@example.invalid; git config user.name test
echo a > a; git add a; git commit -qm init; git remote add origin "$tmp/remote.git"
w() { # expected exit code, description, then the command
  exp="$1"; desc="$2"; shift 2
  "$@" >/dev/null 2>&1; rc=$?; [ "$rc" = "$exp" ] && ok || bad "wrapper rc=$rc, expected $exp: $desc"
}
w 65 "push origin main without permission" "$wrap" push origin main
w 65 "push -u origin main without permission" "$wrap" push -u origin main
w 65 "plain push while on main" "$wrap" push
git switch -qc stufe-v0.1a; echo b > b; git add b; git commit -qm b
w 0  "push stage branch" "$wrap" push -u origin stufe-v0.1a
w 65 "push stage:main without permission" "$wrap" push origin stufe-v0.1a:main
w 65 "forced push" "$wrap" push --force origin stufe-v0.1a
w 64 "unknown operation" "$wrap" frobnicate
w 0  "fetch" "$wrap" fetch origin
git switch -q main; git merge -q --no-ff stufe-v0.1a -m "Merge stage"
w 0  "push main with permission" env PLATFORM_ALLOW_MAIN_PUSH=1 "$wrap" push origin main
w 65 "forced push even with permission" env PLATFORM_ALLOW_MAIN_PUSH=1 "$wrap" push --force origin main

# five pushes at the same time from five working directories
git switch -q stufe-v0.1a
for i in 1 2 3 4 5; do
  git worktree add -q -b "ap/$i" "$tmp/wt$i"
  ( cd "$tmp/wt$i" && echo "$i" > "f$i" && git add "f$i" && git commit -qm "ap $i" )
done
for i in 1 2 3 4 5; do ( cd "$tmp/wt$i" && "$wrap" push -u origin "ap/$i" >/dev/null 2>&1; echo $? > "$tmp/rc$i" ) & done; wait
for i in 1 2 3 4 5; do [ "$(cat "$tmp/rc$i")" = 0 ] && ok || bad "parallel push ap/$i"; done
n="$(git ls-remote origin 'refs/heads/ap/*' | wc -l)"; [ "$n" = 5 ] && ok || bad "expected 5 ap branches on the remote, found $n"

# retry after HTTP 429, with a stand-in for git
mkdir "$tmp/bin"; cat > "$tmp/bin/git" <<'FAKE'
#!/bin/bash
[ "$1" = "branch" ] && { echo "ap/x"; exit 0; }
n=$(cat "$COUNT_FILE" 2>/dev/null || echo 0); n=$((n+1)); echo "$n" > "$COUNT_FILE"
if [ "$n" -le "$FAIL_TIMES" ]; then echo "error: RPC failed; HTTP 429" >&2; exit 128; fi
exit 0
FAKE
chmod +x "$tmp/bin/git"
rm -f "$tmp/count"
w 0 "two 429 answers, then success" env COUNT_FILE="$tmp/count" FAIL_TIMES=2 PLATFORM_GIT_SLEEP_OVERRIDE=0 PATH="$tmp/bin:$PATH" "$wrap" push origin ap/x
[ "$(cat "$tmp/count")" = 3 ] && ok || bad "expected 3 attempts, saw $(cat "$tmp/count")"
rm -f "$tmp/count"
w 128 "429 every time gives up" env COUNT_FILE="$tmp/count" FAIL_TIMES=99 PLATFORM_GIT_SLEEP_OVERRIDE=0 PATH="$tmp/bin:$PATH" "$wrap" push origin ap/x
[ "$(cat "$tmp/count")" = 4 ] && ok || bad "expected 4 attempts, saw $(cat "$tmp/count")"

echo "passed: $pass, failed: $fail"
[ "$fail" = 0 ]
