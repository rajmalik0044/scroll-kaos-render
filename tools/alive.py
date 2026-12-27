"""THE LIVING CHARACTERS LAW - the tool side. channel-policy.md "Living characters".

The engine side is src/k3/Person.tsx (+ Lips.ts, Cam.tsx onSpeaker): every person breathes, blinks, shifts weight,
walks for real, talks with their OWN mouth (<Person voice="lady" v={v} />), gestures, listens, keeps busy (busy=).
This file makes sure the STORY uses it:

  1. A FACE FOR EVERY CHARACTER LINE: every [tag] (not nar / you) the LONG script speaks must be drawn in
                                    src/SetsL.tsx as <Person ... voice="tag" v={v} /> - FAIL otherwise - and the
                                    sets should frame the speaker with onSpeaker(...) (WARN when missing).
  6. NO EMPTY SHOTS: a beat whose narration names a group (a mob, searchers, villagers) shows them (FAIL).
  2. VOICES (channel rule):         the LONG video uses every character's own voice; a REEL / Short is one or two
                                    voices (narrator + at most ONE character in story/voices.py REEL_VOICES);
                                    the narrator (tools/tts.py forces it). Quoted speech in the long script without a
                                    [tag] is a character line being read by the narrator: FAIL next to a speech verb.
  3. EVERY ACTION, START TO END:    scene key act='<id>:<step>' in story/scenes_*.py. An action (opening a door,
                                    picking something up, sitting down ...) is shown in at least 3 steps - begin,
                                    middle, end (door:approach -> door:grip -> door:open -> door:through). FAIL < 3.
                                    The script naming such an action with no act= chain at all = WARN.
  4. NOBODY FROZEN:                 a <Person> must get t={t} (the engine's life motion runs on it): FAIL without.

    python3 tools/alive.py check [long|reel|all]     (exit 1 on FAIL)
"""
from __future__ import annotations
import importlib
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, 'story', '.']
NOT_ON_SCREEN = ('nar', 'you')            # the narrator, and the protagonist whose eyes we are
SPEECH_VERBS = r'(said|says|asked|asks|shouted|yelled|screamed|whispered|told|replied|called|cried|muttered|hissed|begged|answered)'
ACTION_WORDS = [
    (r'\bopen(ed|s|ing)? (the |a |my |her |his )?(door|gate|window|drawer|closet|fridge|box|cupboard)', 'open'),
    (r'\bclos(e|ed|es|ing) (the |a |my |her |his )?(door|gate|window|drawer|closet|fridge|box)', 'close'),
    (r'\b(pick(ed|s|ing)? up|grab(bed|s|bing)?|lift(ed|s|ing)?)\b', 'pick up'),
    (r'\b(s[ai]t|sits|sitting) down\b', 'sit'),
    (r'\b(stood|stand(s|ing)?|got|get(s|ting)?) up\b', 'stand'),
    (r'\b(unlock(ed|s|ing)?|turn(ed|s|ing)? the (handle|knob|key))\b', 'unlock'),
    (r'\bclimb(ed|s|ing)?\b', 'climb'),
    (r'\bknock(ed|s|ing)?\b', 'knock'),
]




def script_lint(name: str) -> tuple[list, list, list]:
    """(fails, warns, actions named) for story/script_<long|reel>.py"""
    fails, warns, named = [], [], []
    base = 'script_reel' if name.startswith('reel') else 'script_long'
    try:
        mod = importlib.reload(importlib.import_module(base))
    except Exception:
        return fails, warns, named
    texts = [t for _, t in getattr(mod, 'BEATS', []) if t]
    for txt in texts:
        for m in re.finditer(r'"([^"]+)"', txt):
            q = m.group(1).strip()
            if re.match(r'^\[\w+\]', q):
                continue
            if name.startswith('reel'):
                continue                                         # a Reel: the narrator reads every line but REEL_VOICES'
            near = txt[max(0, m.start() - 40):m.end() + 40]
            if re.search(r'\b' + SPEECH_VERBS + r'\b', near, re.I):
                fails.append('%s: "%s" is a character line read by the narrator - tag it with the speaker ("[lady] %s") '
                             'so that character says it in their own voice' % (base, q[:40], q[:30]))
            else:
                warns.append('%s: quoted "%s" has no [tag] - if a character says it, tag it' % (base, q[:40]))
        for rx, label in ACTION_WORDS:
            if re.search(rx, txt, re.I):
                named.append(label)
    return fails, warns, named




def act_chains(scenes: list) -> tuple[list, list]:
    fails, chains = [], {}
    for i, sc in enumerate(scenes):
        v = sc[1] if isinstance(sc, tuple) else sc
        act = (v or {}).get('act')
        if not act:
            continue
        if not isinstance(act, str) or ':' not in act:
            fails.append("scene %d: act=%r - write act='<action id>:<step>' (e.g. act='door:grip')" % (i, act))
            continue
        aid, step = act.split(':', 1)
        chains.setdefault(aid, []).append(step)
    for aid, steps in chains.items():
        if len(set(steps)) < 3:
            fails.append("action '%s' is shown in %d step(s) (%s) - show it start to end in at least 3: begin, middle, end "
                         "(e.g. approach -> grip/turn -> push open -> walk through)" % (aid, len(set(steps)), ', '.join(steps)))
    return fails, []


def speakers(name: str) -> set:
    base = 'script_reel' if name.startswith('reel') else 'script_long'
    try:
        mod = importlib.reload(importlib.import_module(base))
    except Exception:
        return set()
    tags = set()
    for _, txt in getattr(mod, 'BEATS', []):
        tags |= set(re.findall(r'\[(\w+)\]', txt or ''))
    return tags - set(NOT_ON_SCREEN)


# EMPTY SHOTS (2026-12, the Herbert Solomon Reel: "searchers dragged the water" over empty streets, "an angry torchlit
# mob marched" over an empty cabin): a beat whose narration names a GROUP of people must show at least one of them in
# one of its scenes.
CROWD = re.compile(r"\b(mob|villagers|searchers|crowd|townsfolk|townspeople|neighbou?rs|hunters|soldiers|guards|"
                   r"congregation|posse|search party|crowds)\b", re.I)   # groups that DO something on screen; not "my parents' room"
PEOPLE_IN_SET = re.compile(r"<(Person|People|Crowd|Mob|Villagers?|Figure|Kid|Child|Man|Woman|Creature|Searchers?)\b")


def set_bodies(src: str) -> dict:
    """{set name: its source} for every `export const name: Set3 = ...` in a sets file"""
    parts = re.split(r'\nexport const (\w+)\s*:\s*Set3\b', '\n' + src)
    return {parts[i]: parts[i + 1] for i in range(1, len(parts) - 1, 2)}


def empty_beats(beats: list, sc: list, bodies: dict) -> list:
    """beats that name a group of people while none of their scenes' sets draws a person"""
    out = []
    for i, (_, txt) in enumerate(beats):
        m = CROWD.search(txt or '')
        if not m or i >= len(sc):
            continue
        names = [s[0] if isinstance(s, tuple) else s for s in sc[i]]
        if not any(PEOPLE_IN_SET.search(bodies.get(n, '')) for n in names):
            out.append('beat %d names "%s" but none of its sets (%s) shows a person - stage them doing it'
                       % (i, m.group(1), ', '.join(sorted(set(map(str, names))))[:80]))
    return out


def check(name: str) -> int:
    fails, warns = [], []
    f, w, named = script_lint(name)
    fails += f; warns += w
    scen = 'scenes_reel' if name.startswith('reel') else 'scenes_long'
    flat = []
    try:
        for beat in importlib.reload(importlib.import_module(scen)).SC:
            flat.extend(beat)
    except Exception:
        pass
    f, w = act_chains(flat)
    fails += f; warns += w
    if named and not any(((s[1] if isinstance(s, tuple) else s) or {}).get('act') for s in flat):
        warns.append('%s names %s but no scene carries act= - show each action start to end in 3+ steps'
                     % (scen, ', '.join(sorted(set(named)))))
    sets_file = 'src/SetsR.tsx' if name.startswith('reel') else 'src/SetsL.tsx'
    sets = open(sets_file, encoding='utf-8').read() if os.path.exists(sets_file) else ''
    if not name.startswith('reel'):
        for tag in sorted(speakers(name)):
            if not re.search(r'voice=["\'{]+%s["\'}]' % re.escape(tag), sets):
                fails.append('[%s] speaks in the long video but no <Person voice="%s" v={v} /> in %s - the character must '
                             'be on screen and say it with their own mouth' % (tag, tag, sets_file))
        if speakers(name) and 'onSpeaker(' not in sets:
            warns.append('%s: characters speak but no set uses onSpeaker(...) - the camera should find whoever talks' % sets_file)
    try:
        _beats = getattr(importlib.reload(importlib.import_module('script_reel' if name.startswith('reel') else 'script_long')), 'BEATS', [])
        _sc = importlib.reload(importlib.import_module(scen)).SC
        fails += empty_beats(_beats, _sc, set_bodies(sets))
    except Exception:
        pass
    for m in re.finditer(r'<Person\b[^>]*?/>', sets, re.S):
        if not re.search(r'\bt=\{', m.group(0)):
            fails.append('%s: a <Person> has no t={...} - it would stand frozen: %s' % (sets_file, m.group(0)[:70]))
    for x in fails:
        print('FAIL  ' + x)
    for x in warns:
        print('WARN  ' + x)
    print('ALIVE %s: %s (%d fail, %d warn)' % (name, 'FAIL' if fails else 'PASS', len(fails), len(warns)))
    return 1 if fails else 0


if __name__ == '__main__':
    os.chdir(os.path.dirname(HERE))
    what = sys.argv[2] if len(sys.argv) > 2 else 'all'
    names = ['long', 'reel'] if what == 'all' else [what]
    sys.exit(max(check(n) for n in names))
