"""THUMBNAIL UNIQUENESS LAW (channel policy 5) - every thumbnail is new.

Every thumbnail made with this plugin must be completely different from every other thumbnail in the same set AND from
every thumbnail the channel has delivered before: never the same design, layout, background or visual concept.

Two checks, both must pass:
  1. THE PICTURE. A 64-bit difference hash of each final/*.jpg thumbnail is compared with the others in this set and with
     every hash in the ledger. Hamming distance <= SAME_BITS means "the same picture" (a near-copy, a recolour, a crop).
     The Reel parts are compared WITHOUT their PART badge corner, so a badge never makes two equal pictures look different.
  2. THE IDEA. story/thumbs.json describes each thumbnail in words:
        { "A":  {"layout": "...", "background": "...", "concept": "..."},
          "B":  {...}, "C": {...},
          "R1": {...}, "R2": {...}, ...       (R1..Rn = the Reel parts; "R" when the Reel is one video) }
     layout     = where things sit (e.g. "giant face right, title left, small hero back view bottom left")
     background = the backdrop (e.g. "flooded school gym at dusk, red exit light")
     concept    = the one visual idea (e.g. "a hand rising out of the water holding the missing whistle")
     No two thumbnails (this set or any earlier one) may share a layout, a background or a concept. Equal after
     normalising, or 75 % of all their words shared (Jaccard), counts as the same.

The LEDGER is shared by every video made on this machine: $SCROLL_KAOS_HOME/thumbs-used.json
(default ~/.scroll-kaos/thumbs-used.json). It only grows.

Usage (work folder):
    python3 tools/thumb_unique.py check  <Prefix>     # tools/thumbs.sh runs this; exit 1 on any repeat
    python3 tools/thumb_unique.py record <Prefix>     # after delivery: add this set to the ledger (step 14)
    python3 tools/thumb_unique.py list                # what the channel has already used
"""
from __future__ import annotations
import glob
import json
import os
import re
import sys
import time

SAME_BITS = 10          # <= this many differing bits of 64 = the same picture
SAME_WORDS = 0.75       # word overlap at or above this = the same idea
LEDGER = os.path.join(os.environ.get('SCROLL_KAOS_HOME') or os.path.expanduser('~/.scroll-kaos'), 'thumbs-used.json')
FIELDS = ('layout', 'background', 'concept')
STOP = set('a an the and or of in on at with to from by his her its their is are big small huge giant tiny'.split())


def dhash(path: str, badge: bool = False) -> int:
    from PIL import Image
    im = Image.open(path).convert('L')
    if badge:   # blank the PART badge corner (src/PartBadge.tsx, top left) so only the art is compared
        w, h = im.size
        im.paste(0, (0, 0, int(w * 0.42), int(h * 0.14)))
    im = im.resize((9, 8))
    px = list(im.tobytes())
    v = 0
    for y in range(8):
        for x in range(8):
            v = (v << 1) | (1 if px[y * 9 + x] > px[y * 9 + x + 1] else 0)
    return v


def bits(a: int, b: int) -> int:
    return bin(a ^ b).count('1')


def words(t: str) -> set:
    return {w for w in re.findall(r'[a-z0-9]+', (t or '').lower()) if w not in STOP}


def same_idea(a: str, b: str) -> bool:
    if not a or not b:
        return False
    if ' '.join(sorted(words(a))) == ' '.join(sorted(words(b))):
        return True
    wa, wb = words(a), words(b)
    return bool(wa and wb) and len(wa & wb) / len(wa | wb) >= SAME_WORDS


def load_ledger() -> list:
    try:
        return json.load(open(LEDGER, encoding='utf-8'))
    except Exception:
        return []


def this_set(prefix: str) -> list:
    """(key, file, is_reel_part) for every thumbnail of this set in final/."""
    out = []
    for k in 'ABC':
        f = f'final/{prefix}_Thumb_{k}_1280x720.jpg'
        if os.path.exists(f):
            out.append((k, f, False))
    one = f'final/{prefix}_Reel_Thumb_1080x1920.jpg'
    if os.path.exists(one):
        out.append(('R', one, False))
    for f in sorted(glob.glob(f'final/{prefix}_Part*_of_*_Reel_Thumb_1080x1920.jpg'),
                    key=lambda x: int(re.search(r'_Part(\d+)_of_', x).group(1))):
        out.append(('R' + re.search(r'_Part(\d+)_of_', f).group(1), f, True))
    return out


def check(prefix: str) -> int:
    items = this_set(prefix)
    if not items:
        print('FAIL: no thumbnails in final/ for', prefix)
        return 1
    try:
        desc = json.load(open('story/thumbs.json', encoding='utf-8'))
    except Exception:
        print('FAIL: story/thumbs.json is missing - describe every thumbnail (layout, background, concept). See tools/thumb_unique.py.')
        return 1
    led = load_ledger()
    errs = []
    cur = []
    for key, f, part in items:
        d = desc.get(key) or {}
        miss = [x for x in FIELDS if not str(d.get(x, '')).strip()]
        if miss:
            errs.append(f'{key}: story/thumbs.json has no {", ".join(miss)}')
        cur.append(dict(key=key, file=os.path.basename(f), hash=dhash(f, part), **{x: d.get(x, '') for x in FIELDS}))
    # inside this set
    for i in range(len(cur)):
        for j in range(i + 1, len(cur)):
            a, b = cur[i], cur[j]
            if bits(a['hash'], b['hash']) <= SAME_BITS:
                errs.append(f"{a['key']} and {b['key']} are the same picture ({bits(a['hash'], b['hash'])} bits apart)")
            for x in FIELDS:
                if same_idea(a[x], b[x]):
                    errs.append(f"{a['key']} and {b['key']} share a {x}: \"{a[x]}\" / \"{b[x]}\"")
    # against everything delivered before
    for a in cur:
        for old in led:
            if old.get('prefix') == prefix:
                continue
            tag = f"{old.get('prefix')} {old.get('key')}"
            if bits(a['hash'], int(old['hash'])) <= SAME_BITS:
                errs.append(f"{a['key']} repeats the picture of {tag} ({bits(a['hash'], int(old['hash']))} bits apart)")
            for x in FIELDS:
                if same_idea(a[x], old.get(x, '')):
                    errs.append(f"{a['key']} reuses the {x} of {tag}: \"{old.get(x)}\"")
    print(f'thumbnail uniqueness: {len(cur)} thumbnails, checked against {len(led)} earlier ones ({LEDGER})')
    if errs:
        for e in errs:
            print('  FAIL', e)
        print('Every thumbnail must be new: a new layout, a new background and a new visual idea. Change the art and story/thumbs.json, then run tools/thumbs.sh again.')
        return 1
    print('  ok   every thumbnail is different from the others and from every earlier one')
    return 0


def record(prefix: str) -> int:
    if check(prefix):
        print('not recorded: fix the failures first')
        return 1
    desc = json.load(open('story/thumbs.json', encoding='utf-8'))
    led = [x for x in load_ledger() if x.get('prefix') != prefix]
    now = time.strftime('%Y-%m-%d')
    for key, f, part in this_set(prefix):
        d = desc.get(key) or {}
        led.append(dict(prefix=prefix, key=key, file=os.path.basename(f), date=now, hash=str(dhash(f, part)),
                        **{x: d.get(x, '') for x in FIELDS}))
    os.makedirs(os.path.dirname(LEDGER), exist_ok=True)
    json.dump(led, open(LEDGER, 'w', encoding='utf-8'), indent=1)
    print(f'recorded {prefix}: the ledger now holds {len(led)} thumbnails ({LEDGER})')
    return 0


def show() -> int:
    led = load_ledger()
    print(f'{len(led)} thumbnails used so far ({LEDGER})')
    for x in led:
        print(f"- {x.get('date')} {x.get('prefix')} {x.get('key')}: layout \"{x.get('layout')}\" | background \"{x.get('background')}\" | concept \"{x.get('concept')}\"")
    return 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('check', 'record', 'list') or (a[0] != 'list' and len(a) < 2):
        sys.exit(__doc__)
    sys.exit({'check': lambda: check(a[1]), 'record': lambda: record(a[1]), 'list': show}[a[0]]())
