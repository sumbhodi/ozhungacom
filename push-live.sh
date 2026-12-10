#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────
# push-live.sh — promote the current build to PRODUCTION (ozhunga.com + www).
# use when a build is ready for EVERYONE (not just the Periwinkle preview window).
#
#   ./push-preview.sh   → preview.ozhunga.pages.dev   (the working / Periwinkle window)
#   ./push-live.sh      → ozhunga.com                 (the public production site)
#
# main = the production branch → the custom domain. .assetsignore keeps junk out.
# ─────────────────────────────────────────────────────────────────────────
set -e
cd "$(dirname "$0")"
# npx --yes wrangler@latest pages deploy . \
#   --project-name=ozhunga \
#   --branch=main \
#   --commit-dirty=true
# ^ kept. (9 Dec 2026, the fable pass) it deployed this folder as it is, so the build notes in beta/**/*.html comments were public in
#   "view source". Now the PUBLIC COPY is deployed: stage-public.py copies the site to a temp folder and takes the HTML comments out of
#   beta/ only. The source keeps every note. wrangler.jsonc and .assetsignore ride in the copy, so the deploy is otherwise the same.
PUB=$(mktemp -d "${TMPDIR:-/tmp}/ozhunga-public.XXXXXX"); trap 'rm -rf "$PUB"' EXIT
python3 -I stage-public.py "$PUB/site"
cd "$PUB/site"
npx --yes wrangler@latest pages deploy . \
  --project-name=ozhunga \
  --branch=main \
  --commit-dirty=true
