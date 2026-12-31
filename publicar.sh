#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
gh auth status
owner=$(gh api user --jq .login)
repo="$owner/portal-bolsonaro-22"
if [ ! -d .git ]; then
  git init -b main
  git add index.html retrato.jpg README.md publicar.sh .nojekyll
  git -c user.name="$owner" -c user.email="$owner@users.noreply.github.com" commit -m "Publica biografia de Jair Bolsonaro"
fi
gh repo create "$repo" --public --source=. --remote=origin --push
gh api "repos/$repo/pages" -X POST -f 'source[branch]=main' -f 'source[path]=/' --jq .html_url
