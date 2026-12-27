#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
tag=v0.9.4-beta.2
gh auth status
test -z "$(git status --porcelain)"
bash build.sh
account=$(gh api user --jq .login)
repo="$account/luci-theme-unified"
echo "Public repository $repo"
gh repo create "$repo" --public --source=. --remote=origin --description 'Customizable light and dark LuCI theme for OpenWrt 25.12 • EN / RU'
git push origin main
echo "Check GitHub Actions for the beta release."
