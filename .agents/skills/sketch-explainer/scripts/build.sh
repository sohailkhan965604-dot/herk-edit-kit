#!/usr/bin/env bash
# build.sh <project> : check, render, mix, and a strip of the finished film to look at
set -euo pipefail; cd "$(dirname "$0")/.."; P="${1%/}"
node engine/render.js "$P" check; node engine/render.js "$P" video; python3 scripts/mix.py "$P"
N=$(basename "$P"); rm -f "$P"/out/strip*.jpg; ffmpeg -v error -y -i "$P/$N.mp4" -vf "fps=1,scale=384:-1,tile=6x8" -q:v 4 "$P/out/strip%02d.jpg"; ls "$P"/out/strip*.jpg
