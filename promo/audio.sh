#!/bin/sh
# Downloads the sound effects from Mixkit. They are free for social media and online ads: https://mixkit.co/license/
set -eu
cd "$(dirname "$0")"
A=public/audio; mkdir -p "$A"
for s in 2542:key 2580:tap; do curl -fsSo "$A/${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"; done
