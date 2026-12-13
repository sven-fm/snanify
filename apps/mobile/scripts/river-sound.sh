#!/bin/sh
# The six river beds under the sitting, cut from public-domain and CC0 field
# recordings (assets/sounds/SOURCES.md names each one and where it came from).
# Usage: scripts/river-sound.sh <folder holding g1.mp3 s1.wav s2.wav s5.flac s6.ogg>
# Each bed is one stretch of water made seamless (its end crossfaded into its
# start), levelled to the same loudness, repeated to three and a half minutes
# so a whole sitting plays without a join, and faded at both ends.
set -e
SRC="$1"; OUT="$(cd "$(dirname "$0")/.." && pwd)/assets/sounds"; TMP="$(mktemp -d)"
LEN=210; FADE=3

# unit <name> <input> <start> <length>: a seamless stretch, mono, levelled.
unit() {
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$2" -ac 1 -ar 44100 -af "highpass=f=60,loudnorm=I=-23:TP=-3:LRA=7" "$TMP/$1-seg.wav"
  ffmpeg -v error -y -i "$TMP/$1-seg.wav" -filter_complex \
    "[0]atrim=start=$FADE,asetpts=PTS-STARTPTS[a];[0]atrim=end=$FADE,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=$FADE:c1=qsin:c2=qsin" "$TMP/$1.wav"
}
# bed <name>: the unit repeated to LEN seconds, faded in and out.
bed() {
  ffmpeg -v error -y -stream_loop -1 -i "$TMP/$1.wav" -t $LEN -af "afade=t=in:d=2,afade=t=out:st=$((LEN-3)):d=3" -c:a aac -b:a 64k "$OUT/river-$1.m4a"
}

unit ganga    "$SRC/g1.mp3"  3   60     # rapids recorded close, full of movement: the Ganga coming off the hills
unit yamuna   "$SRC/s2.wav"  4   40     # a soft, even stream: the Yamuna on the plain
unit godavari "$SRC/s6.ogg"  0.5 30     # water running into a stream
unit shipra   "$SRC/s5.flac" 300 40     # quiet fresh water
unit kaveri   "$SRC/s1.wav"  0.5 32     # a trickle through woodland: the spring at Talakaveri
# The Sangam is two waters heard together.
unit sangam-a "$SRC/s2.wav"  24  36
unit sangam-b "$SRC/s5.flac" 900 36
ffmpeg -v error -y -i "$TMP/sangam-a.wav" -i "$TMP/sangam-b.wav" -filter_complex "amix=inputs=2:normalize=0,volume=0.8" "$TMP/triveni.wav"

for n in ganga yamuna godavari shipra kaveri triveni; do bed "$n"; done
rm -rf "$TMP"
ls -la "$OUT"
