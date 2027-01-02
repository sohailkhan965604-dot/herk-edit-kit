#!/usr/bin/env bash
# One-time setup: canvas engine, Python parts and the speech model (about 600 MB, kept in ~/pov-models, shared with toi-cinema).
set -euo pipefail; cd "$(dirname "$0")/.."; M="${POV_MODELS:-$HOME/pov-models}"; mkdir -p "$M"
npm install --no-audit --no-fund --silent
P="numpy scipy soundfile sherpa-onnx"; python3 -c "import numpy,scipy,soundfile,sherpa_onnx" 2>/dev/null || python3 -m pip install -q $P || python3 -m pip install -q --break-system-packages $P
command -v ffmpeg >/dev/null || { echo "!! install ffmpeg"; exit 1; }
[ -d "$M/sherpa-onnx-whisper-small" ] || curl -fL --retry 3 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2 | tar xj -C "$M"
echo ready
