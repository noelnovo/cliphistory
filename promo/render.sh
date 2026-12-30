#!/bin/sh
# Renders the reel in both languages into out/. Needs Node 22 or later and FFmpeg.
# The film has only the sound effects. Add a 128 BPM song with its drop at 7.5 seconds (beat 16).
# public/take has real recordings of the program on Sway. public/site.jpg is the home page at 540 pixels, scale 2.
# The terminal of the first desktop is drawn in reel.tsx. JetBrains Mono: public/jetbrains-mono-LICENSE.txt.
set -eu
cd "$(dirname "$0")"
npm ci
[ -d public/audio ] || ./audio.sh
for l in en es; do npx remotion render src/index.tsx "cliphistory-$l" "out/cliphistory-$l.mp4" --crf=17 "$@"; done
