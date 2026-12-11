#!/bin/sh
# Rebuild "One Click" (S2-K1 introduces itself, L00, right after the title: story time >= INS plays OFF later; see timing.json)
# Voice: ElevenLabs eleven_v4, voice Meenakshi (generated once through the ElevenLabs connector; mp3s in voice/el_raw,
# chosen takes in voice/lines.json "take", converted to voice/final/*.wav). `sh build.sh voice` re-converts them.
set -e
LIB=${LIB:-/c/Users/Sujith/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
HEREW=$(cygpath -m "$HERE" 2>/dev/null || echo "$HERE")
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/Scripts/python.exe"; [ -x "$PY" ] || PY="$LIB/.venv/bin/python"
export PYTHONIOENCODING=utf-8
if [ "$1" = "voice" ]; then                                                                     # 1. voice: chosen takes → 24 kHz mono
  "$PY" -c "import json; [print(l['id'], l.get('take','a')) for l in json.load(open('$HEREW/voice/lines.json', encoding='utf-8'))]" | while read id tk; do
    ffmpeg -v error -y -i "$HERE/voice/el_raw/${id}_${tk}.mp3" -ac 1 -ar 24000 "$HERE/voice/final/$id.wav"; done
fi
cd "$LIB"
"$PY" core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice/final" --lang en --model small.en   # 2. every line transcribes back
(cd "$HERE" && "$PY" tools/gen_cues.py)                                                              # 3. timeline + subtitle cards
"$PY" "$HERE/tools/score.py"                                                                          # 4. score
node core/render/events.mjs "$HERE"                                                                   # 5. picture events
node core/render/readcheck.mjs "$HERE"                                                                # 6. reading time
"$PY" "$HERE/tools/mix.py"                                                                            # 7. mix
"$PY" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"                                   # 8. subtitles (also burned into the picture)
node core/render/video.mjs "$HERE" --fps 24 --workers 5 --q 'tilt=1' --out "$HERE/out/video.mp4"     # 9. frames
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/how-i-build-film.mp4" 24 0   # 10. −14 LUFS, no grain
POST=$("$PY" -c "import json; print(round(118.7 + json.load(open('$HEREW/timing.json'))['OFF'], 1))")             # story 118.7 + the intro offset
node core/render/still.mjs "$HERE" $POST --q tilt=1 --out "$HERE/out/still" --prefix poster_ && cp "$HERE/out/still/poster_$POST.jpg" "$HERE/poster.jpg"
