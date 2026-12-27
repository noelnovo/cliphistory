#!/bin/sh
# Downloads the music and sound effects. They come from Mixkit and are free for social media and online ads.
# Licence: https://mixkit.co/license/   Music: "Deep Urban" by Eugenio Mininni
set -eu
cd "$(dirname "$0")"
A=public/audio; mkdir -p "$A"
curl -fsSo "$A/music-623.mp3" https://assets.mixkit.co/music/623/623.mp3
for s in 2542:key 946:wrong 1464:swoosh 2580:tap 2870:done; do
  curl -fsSo "$A/${s#*:}.mp3" "https://assets.mixkit.co/active_storage/sfx/${s%:*}/${s%:*}-preview.mp3"
done
