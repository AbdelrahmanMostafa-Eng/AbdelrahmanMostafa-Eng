#!/usr/bin/env bash
# Puts github.json on the branch "live", as one commit that is replaced every time.
#   publish-live.sh FOLDER REMOTE
set -euo pipefail
cd "$1"
# Vercel reads this file from the branch itself and then leaves the branch alone.
echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
echo "The numbers on my website, written by .github/workflows/update-readme.yml on main." > README.md
rm -rf .git
git init --quiet --initial-branch=live
git add github.json vercel.json README.md
git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit --quiet --message "Live GitHub data"
git push --quiet --force "$2" live
