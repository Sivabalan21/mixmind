#!/usr/bin/env bash
# Usage: bash setup.sh YOUR_GH_USER teammate1 teammate2 teammate3
set -e
OWNER=$1; shift
git init -q && git add . && git commit -qm "MixMind scaffold: contracts, carbon engine, stubs, Codex tasks" && git branch -M main
gh repo create "$OWNER/mixmind" --public --source=. --remote=origin --push
for b in feat/p1-engine feat/p2-vision feat/p3-agent feat/p4-ui; do git branch "$b" && git push -q origin "$b"; done
for u in "$@"; do gh api -X PUT "repos/$OWNER/mixmind/collaborators/$u" -f permission=push >/dev/null && echo "invited $u"; done
echo "Done: https://github.com/$OWNER/mixmind  — now follow docs/SETUP.md step 1"
