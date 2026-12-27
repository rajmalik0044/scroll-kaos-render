#!/bin/bash
# Join every video's 20 chunks, encode the finished files, generate/copy subtitles, thumbnails and the upload .md,
# then run the quality gate. Runs in the cloud assemble job for either workflow (`long` or `other`/`reel`/`thumbs`).
# Usage: bash ci/assemble.sh <prefix> <all|long|other|reel|long_pN|reel_pN|thumbs>
set -e
cd "$(dirname "$0")/.."
T="${1:?give a file prefix}"; WHAT="${2:-all}"
mkdir -p final renders
STATUS=0

copy_srt_if_present() {
  if [ -f out/en.srt ]; then
    cp -f out/en.srt "final/${T}_English.srt"
  fi
  if [ -f out/hi.srt ]; then
    cp -f out/hi.srt "final/${T}_Hindi.srt"
  fi
}

generate_subs_and_captions() {
  if [ -f audio/long/timing.json ] && [ -f story/hindi_long.txt ]; then
    python3 tools/subs.py long
  fi
  if [ -f audio/reel/timing.json ]; then
    python3 tools/subs.py reel
  fi
}

if [ "$WHAT" = long ]; then
  if [ -f src/shots_long.json ]; then
    python3 tools/split_media.py long
    python3 tools/assemble.py "$T" long --no-srt
  else
    echo "no src/shots_long.json: long video assembly skipped"
  fi
  if [ -f tools/quality_gate.py ]; then
    : > final/QUALITY_GATE_long.txt
    for f in final/*_YouTube_1920x1080.mp4; do
      [ -f "$f" ] || continue
      echo "== $f" | tee -a final/QUALITY_GATE_long.txt
      python3 tools/quality_gate.py video "$f" long 2>&1 | tee -a final/QUALITY_GATE_long.txt || STATUS=1
    done
  fi
  [ -f tools/qa_final.sh ] && bash tools/qa_final.sh > final/QA_numbers_long.txt 2>&1 || true
  ls -la final
  exit $STATUS
fi

if [ "$WHAT" = other ] || [ "$WHAT" = reel ] || [ "$WHAT" = thumbs ] || [[ "$WHAT" =~ ^reel_p[0-9]+$ ]]; then
  generate_subs_and_captions
  if [ "$WHAT" != thumbs ] && [ -f src/shots_reel.json ]; then
    python3 tools/split_media.py reel
    ASM_TARGET="$WHAT"
    [ "$WHAT" = other ] && ASM_TARGET="reel"
    python3 tools/assemble.py "$T" "$ASM_TARGET"
  fi
  copy_srt_if_present
  if [ -f src/ThumbsStory.tsx ] || grep -q 'ThumbA' src/Root.tsx 2>/dev/null; then
    bash tools/thumbs.sh "$T"
  else
    echo "no ThumbA component: thumbnails skipped"
  fi
  if [ -f story/upload.json ]; then
    python3 tools/make_upload_md.py "$T"
  else
    echo "no story/upload.json: upload .md skipped"
  fi
  if [ -f tools/quality_gate.py ]; then
    : > final/QUALITY_GATE.txt
    for f in final/*_Reel*_1080x1920.mp4; do
      [ -f "$f" ] || continue
      echo "== $f" | tee -a final/QUALITY_GATE.txt
      python3 tools/quality_gate.py video "$f" reel 2>&1 | tee -a final/QUALITY_GATE.txt || STATUS=1
    done
  fi
  if [ -f "final/${T}_English.srt" ] || [ -f "final/${T}_Hindi.srt" ]; then
    python3 - "$T" <<'PY' 2>&1 | tee -a final/QUALITY_GATE.txt || STATUS=1
import os, sys
T = sys.argv[1]
counts = {}
for lang in ('English', 'Hindi'):
    p = f'final/{T}_{lang}.srt'
    if not os.path.exists(p):
        continue
    raw = open(p, 'rb').read()
    cues = raw.count(b'-->')
    bom = raw[:3] == b'\xef\xbb\xbf'
    crlf = b'\r\n' in raw
    ok = cues > 0 and not bom and crlf
    print(f'SRT {os.path.basename(p)}: {cues} cues, {"no BOM" if not bom else "BOM!"}, {"CRLF" if crlf else "no CRLF!"} -> {"PASS" if ok else "FAIL"}')
    if not ok:
        sys.exit(1)
    counts[lang] = cues
if len(counts) == 2 and counts['English'] != counts['Hindi']:
    print(f'SRT cue mismatch: English {counts["English"]} vs Hindi {counts["Hindi"]} -> FAIL')
    sys.exit(1)
PY
  fi
  for p in src/parts_long.json src/parts_reel.json; do [ -f "$p" ] && cp -f "$p" final/ || true; done
  [ -f tools/qa_final.sh ] && bash tools/qa_final.sh > final/QA_numbers.txt 2>&1 || true
  ls -la final
  exit $STATUS
fi

# Fallback combined mode (`all` or `long_pN`) for local invocation
generate_subs_and_captions
python3 tools/split_media.py all
python3 tools/assemble.py "$T" "$WHAT"
bash tools/thumbs.sh "$T"
if [ -f story/upload.json ]; then
  python3 tools/make_upload_md.py "$T"
else
  echo "no story/upload.json: upload .md skipped"
fi

if [ -f tools/quality_gate.py ]; then
  : > final/QUALITY_GATE.txt
  for f in final/*_YouTube_1920x1080.mp4 final/*_Reel*_1080x1920.mp4; do
    [ -f "$f" ] || continue
    k=long; case "$f" in *_Reel*_1080x1920*) k=reel;; esac
    echo "== $f" | tee -a final/QUALITY_GATE.txt
    python3 tools/quality_gate.py video "$f" "$k" 2>&1 | tee -a final/QUALITY_GATE.txt || STATUS=1
  done
fi

for p in src/parts_long.json src/parts_reel.json; do [ -f "$p" ] && cp -f "$p" final/ || true; done
[ -f tools/qa_final.sh ] && bash tools/qa_final.sh > final/QA_numbers.txt 2>&1 || true
ls -la final
exit $STATUS
