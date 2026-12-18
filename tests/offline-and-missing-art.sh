#!/bin/sh
# 1) Build with no network at all (needs util-linux unshare; run as root or with user namespaces).
# 2) Remove one cover, rebuild that page, check the title card appears and the build still passes; restore.
set -e
cd "$(dirname "$0")/.."
unshare -rn node scripts/build.js >/dev/null && unshare -rn node tests/run.js | tail -1
IMG="art/ps1/Final Fantasy VII (USA) (Disc 1).png"
mv "$IMG" /tmp/gf-test-cover.png
trap 'mv /tmp/gf-test-cover.png "$IMG"' EXIT
node scripts/build.js --only=final-fantasy-vii-ps1 2>/dev/null | tail -1
grep -q 'class="title-card big"' dist/games/final-fantasy-vii-ps1/index.html && ! grep -q 'box-art-img' dist/games/final-fantasy-vii-ps1/index.html && echo "missing cover: title card shown, page built"
