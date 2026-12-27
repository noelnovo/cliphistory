#!/bin/sh
# Renders the reel into out/. Needs Node 22 or later and FFmpeg.
# public/site.jpg is a picture of the home page. Take a new one when the page changes.
set -eu
cd "$(dirname "$0")"
npm ci
[ -d public/audio ] || ./audio.sh
npx remotion render src/index.tsx cliphistory-es out/raw.mp4 "$@"
# Two passes: measure the loudness, then bring it to -15.5 LUFS with the peaks under the limit.
i=$(ffmpeg -nostdin -hide_banner -i out/raw.mp4 -af ebur128 -f null - 2>&1 | awk '/ I: /{v=$2} END{print v}')
g=$(awk "BEGIN{print -15.5 - ($i)}")
ffmpeg -nostdin -v error -y -i out/raw.mp4 -c:v copy -af "volume=${g}dB,alimiter=limit=0.8:level=0" -c:a aac -b:a 192k -movflags +faststart out/cliphistory-es.mp4
rm out/raw.mp4
