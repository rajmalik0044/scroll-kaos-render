#!/usr/bin/env python3
"""STORY OBJECT GATE (channel policy 2L): every object the story names is built as a detailed 3D model.

  python3 tools/story_objects.py check      PASS / FAIL (exit 1)
  python3 tools/story_objects.py scan       list the object words found in the script (to write story/objects.json)

story/objects.json = [ { "name": "the bedside clock", "words": ["clock", "3:00"], "file": "src/IKA.tsx",
                         "component": "Clock", "detail": "red digits, blinking colon, its own red light" }, ... ]
check fails when
  - a word from the OBJECT VOCABULARY below (or any word listed in objects.json) is in the script and no entry covers it,
  - an entry's component is not exported by its file, or is used by no set (src/SetsL.tsx, src/SetsR.tsx, the kit file),
  - an entry's component is too simple: fewer than MIN_PARTS meshes / sub-components in its source,
  - an entry has no "detail" text.
Words that are not objects in THIS story (a figure of speech) go in objects.json as { "name": "...", "words": [...],
"skip": "why it is not shown" }.
"""
import sys, os, re, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN_PARTS = 4
VOCAB = """door doors window windows curtain curtains bed blanket quilt pillow sheet sheets mattress clock alarm lamp light
lights candle candles torch flashlight phone mirror wardrobe closet cupboard drawer drawers desk table chair chairs sofa
couch shelf shelves bookcase book books toy toys doll teddy picture photo photos painting poster frame rug carpet stairs
staircase hallway hall basement attic ceiling floorboards wall walls fireplace television tv radio computer laptop camera
knife knives fork plate cup mug glass bottle kettle fridge stove oven sink bath bathtub shower toilet towel bag backpack
box boxes crate key keys lock chain rope car truck bike bicycle fence gate tree trees well barn shed church grave
gravestone cross mask hat coat shoes boots umbrella note letter paper envelope blood writing message bell piano music-box
cradle crib swing mailbox""".split()


def script_text():
    t = ''
    for f in ('story/script_long.py', 'story/script_reel.py'):
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            t += open(p, encoding='utf-8').read().lower() + '\n'
    return t


def found_words(text, extra=()):
    out = []
    for w in sorted(set(VOCAB) | {x.lower() for x in extra}):
        if re.search(r'(?<![a-z])' + re.escape(w) + r'(?![a-z])', text):
            out.append(w)
    return out


def component_src(src, name):
    m = re.search(r'export const ' + re.escape(name) + r'\b.*?(?=\n(?:export )?(?:const|function|type) |\n// |\Z)', src, re.S)
    return m.group(0) if m else None


def check():
    jp = os.path.join(ROOT, 'story/objects.json')
    if not os.path.exists(jp):
        print('FAIL: story/objects.json is missing (policy 2L). Run `scan` and write one entry per object.'); return 1
    objs = json.load(open(jp, encoding='utf-8'))
    text = script_text(); bad = 0
    covered = {w.lower() for o in objs for w in o.get('words', [])}
    for w in found_words(text, covered):
        if w not in covered:
            print(f'FAIL the script names "{w}" but no entry in story/objects.json covers it'); bad += 1
    sets = ''
    for f in ('src/SetsL.tsx', 'src/SetsR.tsx', 'src/ThumbsStory.tsx'):
        p = os.path.join(ROOT, f)
        sets += open(p, encoding='utf-8').read() if os.path.exists(p) else ''
    for o in objs:
        if o.get('skip'):
            continue
        n, f, c = o.get('name', '?'), o.get('file', ''), o.get('component', '')
        p = os.path.join(ROOT, f)
        if not os.path.exists(p):
            print(f'FAIL "{n}": file {f} not found'); bad += 1; continue
        src = open(p, encoding='utf-8').read(); body = component_src(src, c)
        if body is None:
            print(f'FAIL "{n}": {f} does not export {c}'); bad += 1; continue
        parts = len(re.findall(r'<mesh\b', body)) + len(re.findall(r'<[A-Z][A-Za-z0-9]*[\s/>]', body))
        used = re.search(r'<' + re.escape(c) + r'[\s/>]', sets + src.replace(body, ''))
        if not used:
            print(f'FAIL "{n}": <{c}> is used in no set'); bad += 1
        if parts < MIN_PARTS:
            print(f'FAIL "{n}": <{c}> has {parts} parts (needs {MIN_PARTS}+ meshes / sub-parts: model it in detail)'); bad += 1
        if not o.get('detail'):
            print(f'FAIL "{n}": no "detail" text (say what makes it detailed)'); bad += 1
        if used and parts >= MIN_PARTS and o.get('detail'):
            print(f'ok   {n}: <{c}> in {f}, {parts} parts')
    print('story objects:', 'PASS' if not bad else 'FAIL')
    return 1 if bad else 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['check']: sys.exit(check())
    if a[:1] == ['scan']:
        print('object words in the script:', ', '.join(found_words(script_text()))); sys.exit(0)
    print(__doc__); sys.exit(2)
