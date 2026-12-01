#!/usr/bin/env bash
# Usage: scripts/add-aerial.sh <slug> <video-url>
# Downloads a generated aerial clip, encodes it as a seamless web loop and registers it in data/media.json.
set -euo pipefail
slug="$1"; url="$2"
dir="public/media/$slug"; mkdir -p "$dir"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
curl -sSfL -o "$tmp/src.mp4" "$url"
# Forward + reverse ("boomerang") so the <video loop> has no visible jump.
ffmpeg -loglevel error -y -i "$tmp/src.mp4" -an \
  -filter_complex "[0:v]scale=1920:-2,format=yuv420p,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[out]" \
  -map "[out]" -c:v libx264 -preset slow -crf 28 -maxrate 4M -bufsize 8M -movflags +faststart "$dir/aerial.mp4"
python3 -I - "$slug" <<'PY'
import json, sys
slug = sys.argv[1]
m = json.load(open("data/media.json"))
e = m.setdefault(slug, {"source": "higgsfield"})
e["video"] = f"/media/{slug}/aerial.mp4"
json.dump(m, open("data/media.json", "w"), indent=2)
open("data/media.json", "a").write("\n")
PY
du -h "$dir/aerial.mp4"
