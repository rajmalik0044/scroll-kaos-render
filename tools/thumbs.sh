#!/bin/bash
# Render the thumbnails from src/ThumbsStory.tsx and save JPG quality 90 in final/:
#   ThumbA/B/C 1280x720 (the long video's A/B test set) and ONE ThumbR 1080x1920 PER REEL PART, each with its
#   PART n badge (src/PartBadge.tsx) - or a single Reel thumbnail when the Reel is one video.
# Then tools/thumb_unique.py checks that every thumbnail is different from the others AND from every thumbnail
# the channel has delivered before (channel policy 5). A failure stops here: change the art, do not skip the check.
# Usage (work folder): bash tools/thumbs.sh <File_Prefix>      (reel-only runs: bash tools/thumbs.sh <Prefix> reel)
set -e
cd "$(dirname "$0")/.."
T="${1:?give a file prefix}"; ONLY="${2:-all}"; mkdir -p qa final
BR=""; [ -f .browser ] && BR="--browser-executable=$(cat .browser)"
N=$(python3 -c "import json,os;p='src/parts_reel.json';print(json.load(open(p)).get('n',1) if os.path.exists(p) else 1)")
if [ "$ONLY" != "reel" ]; then
  for t in A B C; do npx remotion still src/index.ts Thumb$t qa/thumb$t.png --gl=swiftshader --log=error $BR > /dev/null; done
fi
for i in $(seq 1 "$N"); do
  npx remotion still src/index.ts ThumbR qa/thumbR$i.png --props="{\"part\":$i,\"of\":$N}" --gl=swiftshader --log=error $BR > /dev/null
done
python3 - "$T" "$N" "$ONLY" <<'PY'
import sys
from PIL import Image
T, N, ONLY = sys.argv[1], int(sys.argv[2]), sys.argv[3]
yt = [] if ONLY == 'reel' else ['A', 'B', 'C']
for x in yt:
    Image.open(f'qa/thumb{x}.png').convert('RGB').save(f'final/{T}_Thumb_{x}_1280x720.jpg', quality=90, optimize=True)
for i in range(1, N + 1):
    name = f'{T}_Reel_Thumb_1080x1920' if N == 1 else f'{T}_Part{i}_of_{N}_Reel_Thumb_1080x1920'
    Image.open(f'qa/thumbR{i}.png').convert('RGB').save(f'final/{name}.jpg', quality=90, optimize=True)
ims = [Image.open(f'qa/thumb{x}.png').convert('RGB') for x in yt]
rs = [Image.open(f'qa/thumbR{i}.png').convert('RGB').resize((560, 996)) for i in range(1, N + 1)]
W = (1300 * 2 if yt else 0) + 580 * len(rs) + 20
sh = Image.new('RGB', (max(W, 600), 1460), 'white')
for k, im in enumerate(ims): sh.paste(im, ((k % 2) * 1300, (k // 2) * 740))
for k, r in enumerate(rs): sh.paste(r, ((2600 if yt else 0) + k * 580, 0))
sh.resize((sh.width // 2, sh.height // 2)).save('qa/thumbs_sheet.jpg', quality=88)
print(f'thumbnails ok -> final/ ({len(yt)} YouTube + {N} Reel), review qa/thumbs_sheet.jpg')
PY
python3 tools/thumb_unique.py check "$T"
