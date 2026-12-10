#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────
# push-preview.sh — push the ozhunga grid to the PREVIEW window (Periwinkle),
# NOT production. ozhunga.com stays on the last build you promoted.
# push freely, all day. this never touches what the public sees.
#
#   usage:  ./push-preview.sh
#
# prints a  https://preview.ozhunga.pages.dev  alias (+ a unique per-push URL).
# gate that hostname to Periwinkle once, in the dashboard:
#   Cloudflare → Zero Trust → Access → Applications → add  preview.ozhunga.pages.dev
# .assetsignore keeps drafts/.git/.DS_Store out of what Periwinkle sees.
# ─────────────────────────────────────────────────────────────────────────
set -e
cd "$(dirname "$0")"
# npx --yes wrangler@latest pages deploy . \
#   --project-name=ozhunga \
#   --branch=preview \
#   --commit-dirty=true
# ^ kept. (9 Dec 2026, the fable pass) it deployed this folder as it is, so the build notes in beta/**/*.html comments were public in
#   "view source". Now the PUBLIC COPY is deployed: stage-public.py copies the site to a temp folder and takes the HTML comments out of
#   beta/ only. The source keeps every note. wrangler.jsonc and .assetsignore ride in the copy, so the deploy is otherwise the same.
PUB=$(mktemp -d "${TMPDIR:-/tmp}/ozhunga-public.XXXXXX"); trap 'rm -rf "$PUB"' EXIT
python3 -I stage-public.py "$PUB/site"
cd "$PUB/site"
npx --yes wrangler@latest pages deploy . \
  --project-name=ozhunga \
  --branch=preview \
  --commit-dirty=true

# when a build is ready for everyone, promote it to production separately:
#   npx wrangler pages deploy . --project-name=ozhunga --branch=main
# (main = the production branch → ozhunga.com. the 30/60/90-day tier delay
#  is the place-in-line release system — a separate build, not this push.)
