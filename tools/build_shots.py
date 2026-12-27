"""Build the shot list (JSON for Remotion) from narration timing + the scene table.
Usage: python3 build_shots.py long|reel
n = round(beat_seconds / 2.7) shots per beat (teaser: /2.2 so the picture changes at least every 2.5 s); shot k shows scene k mod S.
A scene shown a SECOND time becomes a close-up AND a later moment (+5 s of animation, v.alt = 1 so the set can change pose/expression).
Re-shows should be rare: write at least as many scenes per beat as shots (tools/quality_gate.py shots fails above 10 % re-shows).
Every shot also gets tr = the transition into it (cut | dissolve | whip | zoom | dip, policy 2M), and shot lengths follow a
varied long/short rhythm. Camera keys (read by k3/Cam.tsx direct): ang, yaw, mv, scare, raw.
Scene keys read by the engine: 'fr' = framing class (wide | waist | bust | close | detail; default wide), 'cm' = camera move override
(push | pull | truck | rise | still | orbit), 'fc' = close-up focus [x, y, zoom], 'last' = always the final shot of its beat, 'hard' = hard cut in.
Scene keys the SOUND reads (tools/ambience.py): 'mood' = calm | unease | dread | terror (default unease - a horror video is
never truly calm), 'scare' = a cue fired at the start of this shot (jumpscare | stab | hit | drop | riser | knock | door | breath |
whisper | footstep | scream | glass | metal | bell | silence, and every recorded cue in references/sound-library.md: twist, door_slam,
roar, banshee, v_behind_you, giggle ...), 'amb' = the place the shot sounds like (house | outdoor | basement | forest; normally automatic), 'scareAt' = seconds into the shot, 'scareDb' = level against the voice,
'beat' = one of the seven monster-intro beats, which fires its own sting and lifts the mood by itself.
Frame rate comes from engine.json (30 fps)."""
import sys, json, math, importlib, os
sys.path[:0] = ['story', '.', os.path.dirname(__file__)]
from cfg import FPS
NAME = sys.argv[1]
tm = json.load(open(f'audio/{NAME}/timing.json'))
script = importlib.import_module('script_long' if NAME == 'long' else 'script_reel')
table = importlib.import_module('scenes_long' if NAME == 'long' else 'scenes_reel').SC
BEATS = script.BEATS
assert len(table) == len(BEATS), (len(table), len(BEATS))
units = tm['units']; dur = tm['duration']; nb = len(BEATS)
last = {}
for u in units: last[u['beat']] = u
bstart = [0.0] + [last[b - 1]['end'] + 0.08 for b in range(1, nb)]
if NAME == 'long': bstart[-1] = max(last[nb - 1]['start'] - 0.1, last[nb - 1]['end'] - 3.0)  # end screen starts on the closing question itself ('Now tell me.' stays on the credit card)
bend = bstart[1:] + [dur]
# story/script_*.py may set TEASER_LAST_BEAT (index of the last teaser beat; long default 2, reel default 0)
# and END_SCREEN_S (long video only, default 10 s - policy: the end screen is 10 seconds). Card sets shown as ONE still shot: CARD_SETS.
TEASER = getattr(script, 'TEASER_LAST_BEAT', 2 if NAME == 'long' else 0)
ENDS = float(getattr(script, 'END_SCREEN_S', 10.0))
CARD_SETS = ('end', 'qcard', 'rqcard')
shots, chapters, warn, specs = [], [], [], {}
def _chap_name(t):
    # a CHOICE beat ('? WHAT DO YOU DO? | A | B | A', src/Card.tsx ChoiceCard) is listed in the YouTube chapters by its question
    return t[1:].split('|')[0].strip().capitalize() if t.startswith('?') else t
chn = 0
for b in range(nb):
    t0, t1 = bstart[b], bend[b]
    if NAME == 'long' and b == nb - 1: t1 = t0 + ENDS  # end screen: last 10 s, narration ends inside its first 3 s
    d = t1 - t0
    n = max(1, round(d / (2.2 if b <= TEASER else 2.7))); Lall = table[b]
    if len(Lall) == 1 and Lall[0][0] in CARD_SETS: n = 1
    lasts = [x for x in Lall if x[1].get('last')]; L = [x for x in Lall if not x[1].get('last')]; m = len(L)
    n = max(n, len(lasts) + 1)
    n_main = n - len(lasts)
    if m + len(lasts) < n: warn.append(f'beat {b}: {m + len(lasts)} scenes for {n} shots ({d:.1f}s) -> {n - m - len(lasts)} re-show(s)')
    ustarts = [u['start'] for u in units if u['beat'] == b]
    cuts = [t0]
    # RHYTHM (policy 2M): shots in a beat are NOT equal - a deterministic long/short pattern, like an editor cuts
    wts = [1 + 0.3 * math.sin(2.39 * j + 1.7 * b) for j in range(n)]; cum = [sum(wts[:j]) for j in range(n + 1)]
    for k in range(1, n):
        ideal = t0 + d * cum[k] / cum[n]
        near = min(ustarts, key=lambda s: abs(s - 0.1 - ideal)) - 0.1 if ustarts else ideal
        c = near if b > TEASER and abs(near - ideal) < 0.7 and near - cuts[-1] > 1.4 and t1 - near > 1.4 else ideal
        cuts.append(c)
    cuts.append(t1)
    if NAME == 'reel':  # keep story order: each scene's close-up follows its wide shot
        extra = max(0, n_main - m); order = []
        for i in range(m):
            order.append((i, False))
            if i < extra: order.append((i, True))
        order = order[:n_main]
    else:
        order = [(k % m, k >= m) for k in range(n_main)]
    for k in range(n):
        if k >= n_main: st, v = lasts[k - n_main]; isc = False
        else: st, v = L[order[k][0]]; isc = order[k][1]
        v = dict(json.loads(json.dumps(v))); v.pop('last', None)
        fc = v.pop('fc', [960, 540, 1.6] if NAME == 'long' else [540, 960, 1.6])
        key = json.dumps([st, v], sort_keys=True); specs.setdefault(key, []).append(b)
        if isc: v['alt'] = 1
        fr = v.get('fr', 'wide'); fr = {'wide': 'waist', 'waist': 'bust', 'bust': 'close'}.get(fr, fr) if isc else fr
        shots.append(dict(b=b, s=int(round(cuts[k] * FPS)), e=int(round(cuts[k + 1] * FPS)), set=st, v=v, close=isc, fr=fr, reuse=isc,
                          z=fc[2], fx=fc[0], fy=fc[1], dir=1 if b % 2 == 0 else -1, off=((len(shots) * 37) % 120) * 3 + (150 if isc else 0)))
    ch = BEATS[b][0]
    if ch is not None:
        if ch != 'Intro':
            chn += 1; chapters.append(dict(s=int(round(t0 * FPS)) + int(0.2 * FPS), n=chn, title=ch, t=round(t0, 2)))
        else:
            chapters.append(dict(s=-999, n=0, title=ch, t=0.0))
for i in range(len(shots) - 1): shots[i]['e'] = shots[i + 1]['s']
# SHOT SWITCHING (policy 2M): the transition INTO every shot (src/Player3.tsx draws it; a scene may set tr= itself)
chap_beats = {b for b in range(nb) if BEATS[b][0] not in (None, 'Intro')}
for i, sh in enumerate(shots):
    pv = shots[i - 1] if i else None; b = sh['b']
    if sh['v'].get('tr'): sh['tr'] = sh['v']['tr']
    elif pv is None or sh['v'].get('hard'): sh['tr'] = 'cut'
    elif pv['b'] != b: sh['tr'] = 'dip' if b in chap_beats else ('whip' if (b <= TEASER or b % 2) else 'zoom')
    else: sh['tr'] = 'cut' if b <= TEASER else ('dissolve' if i % 3 == 1 else 'cut')
frames = int(math.ceil((bstart[-1] + ENDS if NAME == 'long' else dur) * FPS)); shots[-1]['e'] = frames
if NAME == 'long': assert last[nb - 1]['end'] - bstart[-1] <= 3.0, ('question longer than 3 s', last[nb - 1]['end'] - bstart[-1])
dups = {k: v for k, v in specs.items() if len(set(v)) > 1}
out = dict(fps=FPS, teaser=TEASER, frames=frames, end_s=(round(bstart[-1], 3) if NAME == 'long' else None), shots=shots, chapters=[c for c in chapters if c['s'] >= 0], chapter_times=[(c['t'], _chap_name(c['title'])) for c in chapters])
json.dump(out, open(f'src/shots_{NAME}.json', 'w'))
lens = [s['e'] - s['s'] for s in shots]
print(f'{NAME}: {dur:.1f}s, {len(shots)} shots, {len(specs)} unique scenes, {len(shots) / (dur / 60):.1f} screens/min, shot len min {min(lens) / FPS:.1f}s max {max(lens) / FPS:.1f}s; teaser max {max(l for s, l in zip(shots, lens) if s["b"] <= TEASER) / FPS:.1f}s')
re = sum(1 for x in shots if x['reuse']); print(f'{NAME}: re-shown scenes {re}/{len(shots)} = {re / len(shots) * 100:.0f}% (keep <= 10%: add scenes to the beats listed in WARN)')
for w in warn: print('WARN', w)
for k, v in dups.items(): print('DUP', k[:120], v)
