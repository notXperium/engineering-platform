#!/bin/bash
# Runs a git operation that talks to GitHub, one at a time for the whole machine.
#
# Why: the git access of a cloud session allows only two concurrent operations
# per repository; a third one fails with HTTP 429. Several agents work at the
# same time in separate working directories on the same machine. This script
# makes them take turns and retries after a 429.
#
# Usage:
#   tools/dev/git-remote.sh push  [arguments of git push]
#   tools/dev/git-remote.sh fetch [arguments of git fetch]
#   tools/dev/git-remote.sh pull  [arguments of git pull]
#   tools/dev/git-remote.sh ls-remote [arguments]
#
# Rules built in:
#   - no forced push
#   - no push to main, with two exceptions, each only after the user said yes:
#     the leading session merges an accepted stage into main, and the design
#     session merges its branch "design" into main after the user has approved
#     the design (CLAUDE.md, sections 4 and 5). That session then sets
#     PLATFORM_ALLOW_MAIN_PUSH=1 for that one command. Nobody else does.
#     A plain "git push" to main is blocked for everyone by
#     .claude/hooks/block-main-push.sh.
set -u

op="${1:-}"
[ $# -gt 0 ] && shift
case "$op" in
  push|fetch|pull|ls-remote) ;;
  *) echo "usage: tools/dev/git-remote.sh push|fetch|pull|ls-remote [arguments]" >&2; exit 64 ;;
esac

if [ "$op" = "push" ]; then
  for a in "$@"; do
    case "$a" in
      -f|--force|--force-with-lease|--force-with-lease=*|+*)
        echo "refused: forced push is not allowed in this repository" >&2; exit 65 ;;
      main|*:main|refs/heads/main|*:refs/heads/main)
        to_main=1 ;;
    esac
  done
  if [ "$(git branch --show-current 2>/dev/null)" = "main" ]; then
    named=0
    for a in "$@"; do case "$a" in -*) ;; *) named=$((named+1)) ;; esac; done
    [ "$named" -lt 2 ] && to_main=1
  fi
  if [ "${to_main:-0}" = "1" ] && [ "${PLATFORM_ALLOW_MAIN_PUSH:-0}" != "1" ]; then
    echo "refused: no push to main. Only the leading session (after the user has accepted the stage) and the design session (after the user has approved the design) push to main, with PLATFORM_ALLOW_MAIN_PUSH=1 (CLAUDE.md, sections 4 and 5)." >&2
    exit 65
  fi
fi

lock="${PLATFORM_GIT_LOCK:-/tmp/platform-git-remote.lock}"
exec 9>"$lock" || { echo "cannot open lock file $lock" >&2; exit 73; }
if ! flock -w "${PLATFORM_GIT_LOCK_WAIT:-900}" 9; then
  echo "could not get the git lock within the waiting time; another git operation is still running" >&2
  exit 75
fi

max_tries="${PLATFORM_GIT_TRIES:-4}"
try=0
while :; do
  try=$((try + 1))
  if [ "$op" = "push" ]; then
    out="$(git -c push.negotiate=true push "$@" 2>&1)"; rc=$?
  else
    out="$(git "$op" "$@" 2>&1)"; rc=$?
  fi
  [ -n "$out" ] && printf '%s\n' "$out"
  [ "$rc" -eq 0 ] && exit 0
  if [ "$try" -lt "$max_tries" ] && printf '%s' "$out" | grep -Eiq '(^|[^0-9])429([^0-9]|$)|too many requests'; then
    wait_s=$((5 * try))
    echo "git $op: server answered 429, waiting ${wait_s}s (attempt $try of $max_tries)" >&2
    sleep "${PLATFORM_GIT_SLEEP_OVERRIDE:-$wait_s}"
    continue
  fi
  exit "$rc"
done
