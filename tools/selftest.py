"""SELFTEST - prove the engine's own rules agree with each other.

Run after ANY change to the split rule, the job count, the workflow, the voice cast or the targets:
    python3 tools/selftest.py

It needs no story, no audio and no render: it checks the rules against each other and the split
planner against arithmetic. Exits non-zero on the first disagreement, so it can sit in front of a
cloud compile and stop a broken engine before it spends 20 runners.
"""
from __future__ import annotations
import importlib.util
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ENG = os.path.dirname(HERE)
os.chdir(ENG)
sys.path[:0] = [HERE]

FAILS = []


def ok(cond, msg):
    print(('  ok   ' if cond else '  FAIL ') + msg)
    if not cond:
        FAILS.append(msg)


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def read(p):
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''


# ---------------------------------------------------------------- 1. the 3 minute rule
print('1. the part rule (max 3 minutes, dynamic, never hardcoded)')
sp = load('split_plan', os.path.join(HERE, 'split_plan.py'))
ok(sp.MAX_PART_S == 180.0, 'MAX_PART_S is 180 s (3 minutes)')
ok(sp.MIN_PART_S < sp.MAX_PART_S, 'MIN_PART_S is below the limit')


def units(total, breaks=(), step=3.0):
    us, t, i, beat = [], 0.0, 0, 0
    bt = sorted(breaks)
    while t < total - 0.01:
        d = min(step, total - t)
        ch = None
        if bt and abs(t - bt[0]) < 1e-6:
            ch = 'Ch%d' % int(t)
            beat += 1
            bt.pop(0)
        us.append(dict(i=i, beat=beat, chapter=ch, who='nar',
                       text='He walked across the room slowly.',
                       start=round(t, 3), end=round(t + d - 0.3, 3)))
        t += d
        i += 1
    return us


worst_over, worst_sum, worst_short, n_wrong = 0.0, 0.0, 0.0, 0
for ms in [x / 2 for x in range(6, 121)]:          # 3.0 .. 60.0 minutes, every 30 s
    total = ms * 60
    for brs in ([], [x * 150.0 for x in range(1, int(total // 150) + 1)]):
        parts = sp.plan(total, units(total, brs), [])
        want = max(1, int(math.ceil(total / sp.MAX_PART_S)))
        n_wrong += (len(parts) != want)
        worst_over = max(worst_over, max(p['secs'] for p in parts) - sp.MAX_PART_S)
        worst_sum = max(worst_sum, abs(sum(p['secs'] for p in parts) - total))
        worst_short = min(worst_short, min(p['secs'] for p in parts) - sp.MIN_PART_S) \
            if len(parts) > 1 else worst_short
ok(worst_over <= 1e-6, 'no part is ever longer than 3 minutes (worst overshoot %.4fs)' % max(0.0, worst_over))
ok(worst_sum <= 0.05, 'the parts always add up to the whole video (worst drift %.4fs)' % worst_sum)
ok(n_wrong == 0, 'the part count is always ceil(total / 180) - the formula, not a table')
# the short-video part rule (channel policy 0 item 7, v0.11): the FULL long video's length decides, EXACTLY:
# under 5 min -> 1 (no split), 5-10 -> 2, <= 15 -> 3, <= 20 -> 4, +1 per 5 min
_rule = [(m, sp.reel_parts_for(m * 60)) for m in (3, 4 + 20 / 60, 4.99, 5, 9.5, 10, 10.5, 15, 15.5, 20, 20.5, 26)]
ok([n for _, n in _rule] == [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5, 6], 'short-video part rule: ' + ', '.join('%g min -> %d' % (round(m, 2), n) for m, n in _rule))
ok(len(sp.plan(170.0, units(170.0), [], min_parts=sp.reel_parts_for(260), exact=True)) == 1, 'a 4:20 long video gets ONE Reel, not 2 parts')
_bad = []
for _long_m in (4.33, 8, 12, 18):
    _n = sp.reel_parts_for(_long_m * 60)
    for _reel_s in (150.0, 200.0, 330.0, 500.0, 700.0):
        try:
            _p = sp.plan(_reel_s, units(_reel_s), [], min_parts=_n, exact=True)
            if len(_p) > _n or max(x['secs'] for x in _p) > sp.MAX_PART_S + 1e-6:
                _bad.append((_long_m, _reel_s, len(_p)))
        except SystemExit as e:
            if _reel_s <= _n * sp.MAX_PART_S or 'Cut' not in str(e):   # may only refuse a Reel too long for its parts
                _bad.append((_long_m, _reel_s, 'refused'))
ok(not _bad, 'the Reel gets exactly the rule\'s part count, never more, and a too-long Reel is refused with what to cut %s' % (_bad or ''))
ok('def long_video_seconds' in read(os.path.join(HERE, 'split_plan.py')) and 'make the long video first' in read(os.path.join(HERE, 'split_plan.py')),
   'the full length of the long video is measured FIRST, before the split is decided')
ok(worst_short >= -1e-6, 'no part falls below the %.0fs floor' % sp.MIN_PART_S)

# the user's worked examples must come out of the formula, not out of a hardcoded list
src = read(os.path.join(HERE, 'split_plan.py'))
ok(not re.search(r'\b(420|480|600)\b', src), 'no video length is hardcoded in the splitter')
for label, total, brs, want_n in [('7 min', 420.0, [120.0, 240.0], 3),
                                  ('8 min', 480.0, [150.0, 300.0], 3),
                                  ('10 min', 600.0, [150.0, 300.0, 450.0], 4)]:
    p = sp.plan(total, units(total, brs), [])
    got = ' + '.join(sp._ts(x['secs']) for x in p)
    ok(len(p) == want_n and max(x['secs'] for x in p) <= 180.0, '%s -> %d parts: %s' % (label, len(p), got))

# a short video is never split
for s in (60.0, 164.0, 179.9):
    ok(len(sp.plan(s, units(s), [])) == 1, '%.1fs stays one whole video' % s)

# ---------------------------------------------------------------- 2. exactly 20 jobs per video
print('2. at least 20 GitHub Actions jobs per video, at most 190 frames per job')
spec = importlib.util.spec_from_file_location('ciplan', os.path.join(ENG, 'ci', 'plan.py'))
cp = importlib.util.module_from_spec(spec)
try:
    spec.loader.exec_module(cp)
except SystemExit:
    pass
ok(cp.JOBS_PER_VIDEO == 20 and cp.MAX_FRAMES_PER_JOB == 190, 'ci/plan.py: at least 20 jobs per video, at most 190 frames per job')
for a, b in [(0, 0), (0, 1), (0, 19), (0, 20), (0, 37), (100, 4321), (0, 4860), (0, 14400), (0, 48000)]:
    part = cp.partition(a, b)
    live = [x for x in part if not x[2]]
    covered = sum(x[1] - x[0] + 1 for x in live)
    gaps = all(live[i][1] + 1 == live[i + 1][0] for i in range(len(live) - 1))
    want = max(20, -(-max(0, b - a) // 190))
    ok(len(part) == want and covered == max(0, b - a) and gaps and all(x[1] - x[0] + 1 <= 190 for x in live),
       'frames %d-%d -> %d jobs, none over 190 frames, %d frames covered, no gap or overlap' % (a, b, want, covered))
ok(len(cp.partition(0, 4860)) == 26, 'the 3-hour failure case (243 frames/job) now gets 26 jobs of <= 190 frames')
ok('MAXF=190' in read(os.path.join(ENG, 'ci', 'render_part.sh')), 'render_part.sh refuses a job over 190 frames')
ok('jobs_in(seg)' in read(os.path.join(HERE, 'assemble.py')), 'assemble.py joins as many chunks as the plan made')

wf_old = os.path.join(ENG, '.github', 'workflows', 'compile.yml')
ok(not os.path.exists(wf_old), 'monolithic compile.yml is replaced by two independent workflows')
wf_long = read(os.path.join(ENG, '.github', 'workflows', 'compile-long.yml'))
wf_other = read(os.path.join(ENG, '.github', 'workflows', 'compile-other.yml'))
for wname, wf in (('compile-long.yml', wf_long), ('compile-other.yml', wf_other)):
    ok(bool(wf), '%s exists' % wname)
    ok('max-parallel: 20' in wf, '%s runs 20 jobs at a time' % wname)
    ok('matrix.parts' in wf, '%s names each job n/<jobs for that video>' % wname)
    ok(wf.count('fromJSON(needs.plan.outputs.matrix)') == 1,
       '%s uses one dynamic matrix (so the number of part videos can change per story)' % wname)
    ok(not re.search(r'matrix_reel[1-5]', wf), '%s has no hardcoded reel1..reel5 job blocks' % wname)

# ---------------------------------------------------------------- 3. cloud only
print('3. rendering happens only in the cloud')
rs = read(os.path.join(HERE, 'render.sh'))
ok('exit 2' in rs and 'DISABLED' in rs, 'tools/render.sh refuses to render locally')
ok('npx remotion render' not in rs, 'tools/render.sh contains no render command at all')
ok('npx remotion render' in read(os.path.join(ENG, 'ci', 'render_part.sh')),
   'ci/render_part.sh (the cloud job) is the only place that renders')
cc = read(os.path.join(HERE, 'cloud_compile.sh'))
ok('split_plan.py' in cc and 'split_media.py' in cc,
   'cloud_compile.sh plans the parts and cuts sound/captions before pushing')

# ---------------------------------------------------------------- 4. targets and file names
print('4. targets, part names and delivered file names')
import targets as tg  # noqa: E402
ok(tg.base_of('long_p3') == 'long' and tg.part_num('long_p3') == 3, 'long_p3 reads as long, part 3')
ok(tg.part_num('long') is None, 'a master has no part number')
ok(tg.comp_name('long_p2') == 'Long' and tg.comp_name('reel_p1') == 'Reel',
   'a part renders from its master composition (no extra composition per part)')
ok(tg.out_name('X', 'long') == 'X_YouTube_1920x1080.mp4'
   and tg.out_name('X', 'reel') == 'X_Reel_1080x1920.mp4',
   'an unsplit video keeps its plain file name')
ok('1080x1920' in tg.out_name('X', 'reel_p1') and '1920x1080' in tg.out_name('X', 'long_p1'),
   'a part file name still says its size (so the quality gate picks the right kind)')

# the sound and the captions must be cut by the same plan as the picture
sm = read(os.path.join(HERE, 'split_media.py'))
ok('-c:a' in sm and 'aac' in sm, 'the part audio is re-encoded, not stream-copied (a copy can only cut on a keyframe)')
ok("newline='\\r\\n'" in sm, 'a cut .srt keeps CRLF line endings')
asm = read(os.path.join(HERE, 'assemble.py'))
ok('split_media' in read(os.path.join(ENG, 'ci', 'assemble.sh')),
   'the assemble step cuts sound and captions before encoding')
ok('quality_gate.py' in read(os.path.join(ENG, 'ci', 'assemble.sh')),
   'the assemble step runs the quality gate on every delivered file')
ok('_part%02d.mp4' in asm, 'assemble joins the 20 numbered chunks of each video')
# the vertical video has burned-in captions and NO sidecar .srt: handing it the long video's
# subtitles was a real bug, so both sides of the split are pinned here
ok("base_of(video) != 'long'" in asm, 'only the long video gets .srt files (the Reel has burned-in captions)')
ok("base in targets.MERGED" in sm, 'split_media leaves the long video alone (it is delivered whole)')

# the 3-minute rule has to be enforced on the finished file too, not only in the planner
qg = read(os.path.join(HERE, 'quality_gate.py'))
ok('3 minute delivery limit' in qg, 'the quality gate rejects any delivered video over 3:00')
ok('180' in qg, 'the gate uses the same 180 s limit as the splitter')

# ---------------------------------------------------------------- 5. the voice cast
print('5. the voice cast')
vp = os.path.join(ENG, 'story', 'voices.py')
if os.path.exists(vp):
    v = load('voices', vp)
    V = getattr(v, 'VOICES', {})
    ok('nar' in V, 'the cast has a narrator tag (the Reel forces every line to it)')
    # THE SEVEN PERMANENT VOICES - policy 1A for the ears. A story adds; it never recasts.
    import voicecast as _vc  # noqa: E402
    _bad = _vc.check(V)
    ok(not _bad, 'the seven permanent voices are intact and nobody is cast twice%s'
       % ('' if not _bad else ': ' + '; '.join(_bad)))
    ok(set(_vc.LOCKED) == {'nar', 'man', 'sister', 'father', 'mother', 'teacher', 'child'},
       'the permanent cast is the seven the channel chose by ear')
    ok(_vc.PERMANENT['nar'][0] == 'en-AU-WilliamMultilingualNeural'
       and _vc.PERMANENT['man'][0] == 'en-US-AndrewNeural'
       and _vc.PERMANENT['sister'][0] == 'en-US-AvaNeural'
       and _vc.PERMANENT['father'][0] == 'en-GB-ThomasNeural'
       and _vc.PERMANENT['mother'][0] == 'en-GB-SoniaNeural'
       and _vc.PERMANENT['teacher'][0] == 'en-GB-RyanNeural'
       and _vc.PERMANENT['child'][0] == 'en-US-AnaNeural',
       'the permanent voices are the ones that were auditioned (new_voices/), not remembered names')
    ok(all(t in V for t in _vc.LOCKED), 'story/voices.py inherits all seven rather than listing its own')
    # A SCRIPT WRITTEN FOR THE RETIRED CAST STILL SPEAKS
    ok(all(_vc.resolve(t) in _vc.LOCKED for t in _vc.ALIASES),
       'every retired tag resolves to a voice that exists')
    ok(_vc.resolve('oldman') != 'oldman' and _vc.resolve('nar') == 'nar',
       'resolve() maps a retired tag and leaves a current one alone')
    _edge = read(os.path.join(HERE, 'tts_edge.py'))
    ok('def create(' in _edge and 'def is_edge(' in _edge,
       'the Edge backend offers the same create() contract Kokoro does')
    ok('tts_edge' in read(os.path.join(HERE, 'tts.py')) and 'is_edge' in read(os.path.join(HERE, 'tts.py')),
       'tools/tts.py picks the backend from the voice name')
    ok(all(tag in V for tag in _vc.CAST_VOICE.values()),
       'every permanent FACE has a voice tag that really exists')
    _ttsrc = read(os.path.join(HERE, 'tts.py'))
    ok('voicecast.check(VOICES)' in _ttsrc,
       'tools/tts.py refuses to narrate a story that recast a permanent voice')
    ok(all(isinstance(x, tuple) and len(x) == 2 for x in V.values()),
       'every voice is (name, speed)')
    names = getattr(v, 'SPEAKER_NAMES', {})
    missing = [t for t in V if t not in names]
    ok(not missing, 'every voice tag has an on-screen name entry%s'
       % ('' if not missing else ': missing ' + ', '.join(missing)))
    pitch = getattr(v, 'PITCH', {})
    ok(all(t in V for t in pitch), 'every pitch-shifted tag is a real voice tag')
    ok(all(hasattr(v, k) for k in ('GAP', 'BEAT_GAP', 'CHAP_GAP')), 'the pace (GAP/BEAT_GAP/CHAP_GAP) is set')
    tts = read(os.path.join(HERE, 'tts.py'))
    ok("getattr(_v, 'GAP'" in tts, 'tools/tts.py takes the pace from story/voices.py')
    ok("NAME == 'reel'" in tts and 'reel_who' in tts, 'tools/tts.py limits the Reel to the narrator + REEL_VOICES (one or two voices)')
else:
    ok(False, 'story/voices.py is missing')

# ---------------------------------------------------------------- 6. engine settings
print('6. engine settings')
if os.path.exists('engine.json'):
    e = json.load(open('engine.json', encoding='utf-8'))
    ok(int(e.get('fps', 0)) >= 30, 'fps is at least 30 (smooth motion law)')
    ok(0 < float(e.get('scale', 0)) <= 1.0, 'scale is sane')
else:
    ok(False, 'engine.json is missing')

# ---------------------------------------------------------------- 7. the one-use law
print('7. the one-use law (no picture shown twice)')
import shotsig as _sig  # noqa: E402

_base = dict(set='hall', v=dict(fr='wide', cm='push', lamp=1, pose='walk', expr='fear'), s=0)
_same = dict(_base)
ok(_sig.sameness(_base, _same) == 4, 'two identical shots score 4/4 buckets')
_one = dict(set='hall', v=dict(fr='bust', cm='push', lamp=1, pose='walk', expr='fear'), s=90)
ok(_sig.sameness(_base, _one) == 3, 'changing only the framing still counts as the same picture')
_two = dict(set='kitchen', v=dict(fr='bust', cm='push', lamp=1, pose='walk', expr='fear'), s=90)
ok(_sig.sameness(_base, _two) <= 2, 'changing TWO of place/cam/cast/state makes it a new picture')
ok(len(_sig.find_repeats([_base, _one])) == 1, 'a near-duplicate pair is reported')
ok(len(_sig.find_repeats([_base, _two])) == 0, 'a properly varied pair is not reported')
# nudging a number must NOT hide a repeat (this is the whole point of coarse buckets)
_nudge = dict(set='hall', v=dict(fr='wide', cm='push', lamp=1, pose='walk', expr='fear', off=7), s=90)
ok(_sig.sameness(_base, _nudge) == 4, 'a bookkeeping field does not make a new picture')
# the deliberate tighter re-show is exempt, and capped elsewhere
_reuse = dict(_one); _reuse['reuse'] = True
ok(len(_sig.find_repeats([_base, _reuse])) == 0, 'a marked re-show is not counted as a repeat')

gs = read(os.path.join(HERE, 'gate_shots.py'))
ok('shotsig' in gs and 'sys.exit' in gs, 'tools/gate_shots.py enforces it and can exit non-zero')
cp_src = read(os.path.join(HERE, 'checkpoint.py'))
ok("'oneuse'" in cp_src, 'the one-use gate runs as a checkpoint stage')

# ---------------------------------------------------------------- 8. the drawn look
print('8. the drawn look (the ink line and clean edges)')
ink = read(os.path.join(ENG, 'src', 'k3', 'ink.ts'))
ok('BackSide' in ink and 'uPx' in ink, 'the ink line is an inverted hull pushed out in pixels')
ok('isMeshStandardMaterial' in ink, 'glow, mist and sprites are left unlined')
for f in ('Person.tsx', 'Creature.tsx'):
    ok('InkLine' in read(os.path.join(ENG, 'src', 'k3', f)), '%s draws its ink line' % f)
for f, w in (('Stage3.tsx', 'every shot'), ('Lab3.tsx', 'the kit lab')):
    src_f = read(os.path.join(ENG, 'src', f))
    ok('antialias: true' in src_f, '%s renders with antialiasing (no jagged edges)' % w)
    ok('setInkResolution' in src_f, '%s tells the ink line how tall the frame is' % w)

# ---------------------------------------------------------------- 9. smoothness
print('9. smoothness (small facets, not slabs)')
core = read(os.path.join(ENG, 'src', 'k3', 'core.ts'))
ok('export const SEG' in core, 'how round things are allowed to look lives in ONE table (SEG)')
import re as _re
_seg = dict(_re.findall(r'(\w+):\s*(\d+),', core[core.find('export const SEG'):core.find('} as const;')]))
ok(int(_seg.get('limb', 0)) >= 12, 'limbs are at least 12-sided (6 reads as a pencil)')
ok(int(_seg.get('torso', 0)) >= 16, 'the torso is at least 16-sided')
for f in ('Person.tsx', 'Creature.tsx'):
    src_f = read(os.path.join(ENG, 'src', 'k3', f))
    ok('SEG' in src_f, '%s takes its segment counts from SEG' % f)
    # A body part built as a box is the fault this section exists to stop. Boxes are still CORRECT for flat things -
    # a strap, a shoe sole, a tooth, a button, a pocket, a lapel, a held book - so the count is capped as a canary
    # rather than banned outright. If this fails, something round was built out of a box again.
    cap = 20 if f == 'Person.tsx' else 10
    ok(src_f.count('boxGeometry') <= cap, '%s builds round things out of round shapes (%d boxes, cap %d)'
       % (f, src_f.count('boxGeometry'), cap))
person = read(os.path.join(ENG, 'src', 'k3', 'Person.tsx'))
ok('coneGeometry args={[hr * 0.11, hr * 0.3, 4]}' not in person, 'the nose is no longer a 4-sided cone')
ok('noInk: true' in person, 'parts inside the silhouette are excluded from the ink line')

# ---------------------------------------------------------------- 10. the surface is smooth
print('10. smooth surfaces (no facet edges on a body)')
core = read(os.path.join(ENG, 'src', 'k3', 'core.ts'))
ok('smooth?: boolean' in core, 'the material can be smooth-shaded')
ok('flatShading: !o.smooth' in core, 'flat shading is OFF when smooth is asked for')
for f in ('Person.tsx', 'Creature.tsx'):
    src_f = read(os.path.join(ENG, 'src', 'k3', f))
    ok('smooth: true' in src_f, '%s shades every body material smooth' % f)
# the world must NOT follow: faceted scenery is the channel's look
for f in ('World.tsx', 'Nature.tsx', 'Build.tsx'):
    src_f = read(os.path.join(ENG, 'src', 'k3', f))
    ok('smooth: true' not in src_f, '%s keeps the flat faceted look' % f)

# ---------------------------------------------------------------- 11. lip sync
print('11. lip sync (the mouth moves with the words)')
lips = read(os.path.join(ENG, 'src', 'k3', 'Lips.ts'))
ok('export const jawAt' in lips, 'word times turn into a jaw opening')
ok('export const speakerAt' in lips, 'the speaker is known, so only one person talks at a time')
pl = read(os.path.join(ENG, 'src', 'Player3.tsx'))
ok('jawAt(words' in pl and 'lip:' in pl, 'the player hands the jaw to the set as v.lip')
ok('talk?: number' in read(os.path.join(ENG, 'src', 'k3', 'Person.tsx')), 'a person can be told to talk')
for w in ('src/words_long.json', 'src/words_reel.json'):
    ok(os.path.exists(os.path.join(ENG, w)), '%s exists so the build never breaks before tools/words.py has run' % w)

# ---------------------------------------------------------------- 12. background music
print('12. background music under the narration')
mx = read(os.path.join(HERE, 'mix.py'))
ok('THE PAD' in mx and 'THE BELLS' in mx, 'the bed has a pad and bell notes, not only a drone')
ok("story/music.json" in mx, 'the bed is configurable (level, duck, key, bells, pulse)')
ok('story/music.wav' in mx, 'a track of your own replaces the synth bed')
ok('MDUCK' in mx and 'duck = (1 - MDUCK * mk)' in mx, 'the music ducks under speech')

# ---------------------------------------------------------------- 13. the cloud finishes the job
print('13. the cloud retries what breaks, and publishes what it made (two independent workflows)')
wf_long2 = read(os.path.join(ENG, '.github', 'workflows', 'compile-long.yml'))
wf_other2 = read(os.path.join(ENG, '.github', 'workflows', 'compile-other.yml'))
rp = read(os.path.join(ENG, 'ci', 'render_part.sh'))
ok('for ATTEMPT in 1 2 3' in rp, 'a render job retries itself three times before giving up')
ok('C=1' in rp, 'a retry drops concurrency, so an out-of-memory runner can still finish')
ok('--missing' in read(os.path.join(ENG, 'ci', 'plan.py')), 'ci/plan.py can list the chunks that are missing')
ok('group: compile-long-' in wf_long2 and 'group: compile-other-' in wf_other2,
   'the two workflows use separate top-level concurrency groups so neither cancels the other')
for wname, wf2 in (('compile-long.yml', wf_long2), ('compile-other.yml', wf_other2)):
    ok('push:' in wf2 and "'**'" in wf2, '%s triggers automatically on push to any branch' % wname)
    ok('workflow_dispatch:' in wf2, '%s also supports manual workflow_dispatch' % wname)
    ok('repair:' in wf2, '%s has a repair job' % wname)
    ok("needs.render.result == 'failure'" in wf2, '%s repair job runs ONLY when a render job failed' % wname)
    ok('needs: [plan, render, repair]' in wf2, '%s assemble waits for the repair job' % wname)
    ok("needs.repair.result == 'success'" in wf2, '%s assemble proceeds when the repair filled the gaps' % wname)
    ok('release:' in wf2 and 'gh release' in wf2, '%s has a release job' % wname)
    ok('contents: write' in wf2, '%s may write a release' % wname)
    ok('gh release upload "$TAG"' in wf2 and '--clobber' in wf2, '%s updates the same release safely' % wname)
    ok('TAG="$PREFIX"' in wf2, '%s tags the release with the video name' % wname)
    ok('group: release-${{ needs.plan.outputs.prefix }}' in wf2 and 'cancel-in-progress: false' in wf2,
       '%s serializes release writes per tag without cancelling the sibling workflow' % wname)
ok('final/*_YouTube_1920x1080.mp4' in wf_long2
   and 'final/*.jpg' not in wf_long2 and 'final/*.srt' not in wf_long2 and 'final/*.md' not in wf_long2,
   'Workflow 1 (long) uploads ONLY the long-form YouTube MP4')
for kind in ('final/*_Reel*_1080x1920.mp4', 'final/*.jpg', 'final/*.srt', 'final/*.md'):
    ok(kind in wf_other2, 'Workflow 2 (other) carries %s' % kind)
ok('final/*_YouTube_1920x1080.mp4' not in wf_other2 and 'final/*.mp4' not in wf_other2,
   'Workflow 2 (other) never uploads or overwrites the long-form YouTube MP4')

# ---------------------------------------------------------------- 14. the technique law
print('14. the technique law (every video leaves the plugin smarter)')
REFS = os.path.join(os.path.dirname(ENG), 'references')
tech = read(os.path.join(REFS, 'techniques.md'))
ok(bool(tech), 'references/techniques.md exists')
ok('method, never the asset' in tech.lower(), 'it says method, never the asset')
for head in ('**Problem**', '**Method**', '**Numbers**', '**Check**', '**From**'):
    ok(head in tech, 'the entry format has a %s field' % head.strip('*'))
# the seeded entries: a place, a creature, a ghost, and light. These are the four things every horror story needs.
for topic in ('Building a place', 'Making a creature frightening', 'Making a ghost read as a ghost', 'Making a dark scene readable'):
    ok(topic in tech, 'a method is written down for: %s' % topic)
pol = read(os.path.join(REFS, 'channel-policy.md'))
ok('1E. THE TECHNIQUE LAW' in pol, 'the law is in the channel policy')
ok(pol.count('## 1C.') == 1 and pol.count('## 1E.') == 1, 'no two policies share a number')
sk = read(os.path.join(os.path.dirname(ENG), 'SKILL.md'))
ok('techniques.md' in sk, 'the workflow points at the library')
ok('Harvest the method' in sk, 'the workflow has a harvest step at the end')

# ---------------------------------------------------------------- 15. what is rendered vs what is delivered
print('15. one long video, the Reel in parts')
import targets as _tg  # noqa: E402
import json as _json

_lp, _rp = 'src/parts_long.json', 'src/parts_reel.json'
_had = (os.path.exists(_lp), os.path.exists(_rp))
_bk = (open(_lp, encoding='utf-8').read() if _had[0] else None,
       open(_rp, encoding='utf-8').read() if _had[1] else None)
try:
    # a 10-minute story: 4 render segments for the picture, 3 deliverable Reel parts
    _json.dump({'n': 4, 'parts': [{'i': i + 1, 'a': i * 4500, 'b': (i + 1) * 4500, 'secs': 150.0, 'cut_reason': 'x'} for i in range(4)]}, open(_lp, 'w'))
    _json.dump({'n': 3, 'parts': [{'i': i + 1, 'a': i * 5200, 'b': (i + 1) * 5200, 'secs': 173.0, 'cut_reason': 'x'} for i in range(3)]}, open(_rp, 'w'))
    rend = _tg.render_videos('all')
    deli = _tg.deliverable_videos('all')
    ok(rend.count('long_p1') == 1 and 'long_p4' in rend, 'the long video is RENDERED in segments (parallel, short jobs)')
    ok(deli.count('long') == 1 and not any(v.startswith('long_p') for v in deli),
       'the long video is DELIVERED as exactly one file')
    ok(_tg.segments_of('long') == ['long_p1', 'long_p2', 'long_p3', 'long_p4'],
       'assemble knows which segments to join, in play order')
    ok([v for v in deli if v.startswith('reel')] == ['reel_p1', 'reel_p2', 'reel_p3'],
       'the Reel is delivered as its parts, so each clears the posting limit')
    ok(_tg.out_name('X', 'long') == 'X_YouTube_1920x1080.mp4', 'the long file name carries no part number')
    ok(_tg.out_name('X', 'reel_p2') == 'X_Part2_of_3_Reel_1080x1920.mp4', 'a Reel part says which part it is')
    ok(_tg.render_videos('long') == ['long_p1', 'long_p2', 'long_p3', 'long_p4'],
       'long target selects only long render segments')
    ok(_tg.render_videos('other') == ['reel_p1', 'reel_p2', 'reel_p3']
       and _tg.deliverable_videos('other') == ['reel_p1', 'reel_p2', 'reel_p3'],
       'other target selects all non-long videos and excludes long')
finally:
    for f, old_txt, had in ((_lp, _bk[0], _had[0]), (_rp, _bk[1], _had[1])):
        if had: open(f, 'w', encoding='utf-8').write(old_txt)
        elif os.path.exists(f): os.remove(f)

asm2 = read(os.path.join(HERE, 'assemble.py'))
ok('segments_of' in asm2, 'assemble joins a delivered video from its render segments')
qg2 = read(os.path.join(HERE, 'quality_gate.py'))
ok("kind != 'reel' or dur <= 180.0" in qg2, 'the 3-minute limit is enforced on the Reel only')

# ---------------------------------------------------------------- 16. the voice cast
print('16. voices')
va = read(os.path.join(HERE, 'voice_audition.py'))
ok('get_voices' in va, 'the audition reads the voices from the ENGINE, not from a remembered list')
ok('_ALL.wav' in va, 'it writes one file with every voice, each said by name')
vc = read(os.path.join(os.path.dirname(ENG), 'references', 'voice-cast.md'))
for role in ('Narrator', 'The creature', 'Children'):
    ok(role in vc, 'the menu covers: %s' % role)
ok('voice_audition.py' in vc, 'the cast doc tells you to listen first')

# ---------------------------------------------------------------- 17. the sound: music, ambience, scares
print('17. the sound layers (music bed, scene ambience, scares)')
import ambience as _amb  # noqa: E402

ok(set(_amb.MOODS) == {'calm', 'unease', 'dread', 'terror'}, 'the four moods exist, calm to terror')
ok(len(_amb.CUES) >= 12, 'there is a real cue library (%d cues)' % len(_amb.CUES))
for _c in ('jumpscare', 'knock', 'door', 'whisper', 'scream', 'drop', 'silence'):
    ok(_c in _amb.CUES, 'the cue library has: %s' % _c)
ok(all(_amb.CUES[c][2] >= 0 for c in _amb.CUES), 'every cue has a hush time')
ok(_amb.CUES['jumpscare'][2] >= 0.4, 'a jumpscare gets a real hush in front of it (the hush IS the scare)')
ok(_amb.CUES['silence'][2] > 0, 'silence is a cue: a hush with nothing at the end of it')
ok(_amb.MIN_BIG_GAP >= 60 and _amb.MAX_JUMPS <= 5,
   'shocks are rationed: %d per video, %.0fs apart' % (_amb.MAX_JUMPS, _amb.MIN_BIG_GAP))
ok(_amb.TAIL_QUIET >= 5, 'the last %.0fs of a video get no scare (the closing question must be heard)' % _amb.TAIL_QUIET)
ok(0 < _amb.HUSH_FLOOR < 0.25, 'the hush drops the bed to %.0f%%, not to a dropout' % (_amb.HUSH_FLOOR * 100))
_ambsrc = read(os.path.join(HERE, 'ambience.py'))
ok('np.convolve(lanes' not in _ambsrc and '_smooth(lanes[k], win)' in _ambsrc,
   'the mood curve is smoothed with a prefix sum, not a 43,000-tap convolve (minutes per video)')
# the spacing law has to be in the code, not only in the comment
_shots = [{'s': int(t * 30), 'e': int((t + 4) * 30), 'v': {'scare': 'jumpscare'}} for t in (10, 20, 30)]
_kept, _dropped = _amb._collect(_shots, 30.0, {}, 300.0)
ok(len(_kept) == 1 and len(_dropped) == 2, 'three jumpscares 10 s apart: one kept, two dropped')
_kept2, _ = _amb._collect([{'s': int(290 * 30), 'e': int(295 * 30), 'v': {'scare': 'hit'}}], 30.0, {}, 300.0)
ok(not _kept2, 'a scare in the last 10 s is dropped')
# the hush curve has to actually dip, and come back
import numpy as _np  # noqa: E402
_g = _np.ones(48000 * 4, _np.float32)
_amb._hush(_g, 48000, 2.0, 0.5, len(_g))
ok(_g.min() <= _amb.HUSH_FLOOR + 1e-6, 'the hush pulls the bed down')
ok(_g[-1] > 0.99, 'and lets it back up afterwards')
_mx = read(os.path.join(HERE, 'mix.py'))
ok("HITS = AREP['hits']" in _mx and 'HITS[a:b]' in _mx, 'the scares are added DRY: never ducked under speech')
ok("* GATE[a:b]" in _mx, 'the hush gate is applied to the music bed and to the ambience')
ok('BELLS = bool(MCFG.get(\'bells\', not REEL))' in _mx,
   "the Reel's bed carries no bells (Instagram will not translate speech buried in music)")
ok('ambience.cue_names()' in _mx, 'story/sfx.json can fire any scare cue from a line of narration')
_pol = read(os.path.join(os.path.dirname(ENG), 'references', 'channel-policy.md'))
ok('THE HUSH IS THE SCARE' in _pol, 'the hush law is written in the channel policy')
ok('voicecast.py' in _pol, 'the permanent voice cast is written in the channel policy')
_tech = read(os.path.join(os.path.dirname(ENG), 'references', 'techniques.md'))
ok('hush method' in _tech, 'the technique library carries the scare method (policy 1E)')

# ---------------------------------------------------------------- 18. the drawn look (cel shading, ink, rim)
print('18. the drawn look: cel shading + the ink line + the rim')
_core = read(os.path.join(ENG, 'src', 'k3', 'core.ts'))
_ink = read(os.path.join(ENG, 'src', 'k3', 'ink.ts'))
_per = read(os.path.join(ENG, 'src', 'k3', 'Person.tsx'))
_cre = read(os.path.join(ENG, 'src', 'k3', 'Creature.tsx'))
_sheet = read(os.path.join(ENG, 'src', 'CharSheet.tsx'))

ok('MeshToonMaterial' in _core and 'gradientMap' in _core, 'bodies are cel shaded against a gradient map')
_m = re.search(r'steps:\s*(\d+)', _core)
ok(bool(_m) and 2 <= int(_m.group(1)) <= 4,
   'the light is quantised into %s bands (3 is the drawn-comic number)' % (_m.group(1) if _m else '?'))
ok('NearestFilter' in _core, 'the gradient map is NEAREST filtered - blending between bands is the thing being avoided')
ok('0.26' in _core, 'the darkest band is not black (a black shadow swallows the ink line)')
_r = re.search(r'rim:\s*([0-9.]+)', _core)
ok(bool(_r) and float(_r.group(1)) > 0, 'the silhouette rim is on')
ok('onBeforeCompile' in _core and 'uRimD' in _core,
   'the rim is a term INSIDE the material, not a light (a light spills on the background and swings as a figure turns)')
ok('customProgramCacheKey' in _core, 'every toon body shares one compiled shader instead of one per colour')
ok('setRim' in _core, 'the rim can be retuned from a story without editing the material')
# THE REGRESSION THAT COST THE WHOLE CAST ITS OUTLINE: ink.ts used to accept only standard materials
ok('isMeshToonMaterial' in _ink, 'the ink line still finds a cel-shaded body (the toon material is in wants())')
ok("toon: true" in _per and "toon: true" in _cre, 'people AND the creature are drawn in the same hand')
ok('toon: true' not in read(os.path.join(ENG, 'src', 'k3', 'World.tsx')),
   'the WORLD is not cel shaded - faceted scenery is the channel look, and a cel-shaded rock reads as plastic')

# the face: the marks that carry an expression at thumbnail size
ok('LASH LINE' in _per, 'every eye carries a lash line (the mark a drawn eye is actually read from)')
ok("s.lip || mix(" in _per, 'only a face that asked for lips gets a coloured mouth')
_calm = re.search(r"calm: \{ bi: 0, ba: 0, eye: ([0-9.]+)", _per)
_shock = re.search(r"shock: \{ bi: [0-9.]+, ba: [0-9.]+, eye: ([0-9.]+)", _per)
ok(bool(_calm and _shock) and float(_shock.group(1)) >= float(_calm.group(1)) * 1.4,
   'a shocked eye opens at least 40 %% wider than a calm one, so the two are different AS THUMBNAILS')

# the character sheet
ok('LevelCam' in _sheet, 'the sheet camera is explicitly level (left alone it aims at the origin and the ruler lies)')
ok('pyOf' in _sheet, 'the height ruler is computed from the camera, so it cannot drift out of agreement')
ok(_sheet.count("name: 'FRONT'") == 1 and "name: 'SIDE'" in _sheet and 'THREE-QUARTER' in _sheet,
   'the sheet turns the figure through front, three-quarter and side')
for _e in ('CALM', 'TERRIFIED', 'SHOCKED'):
    ok(_e in _sheet, 'the sheet shows the face: %s' % _e)
# NO SHARP CORNERS. Smooth shading fixed the surfaces; this is about the primitives they are built from.
ok('RCYL' in _core and 'RBOX' in _core and 'RSHELL' in _core,
   'the rounded primitives exist: filleted cylinder, rounded box, rolled-hem garment')
_rd = re.search(r'export const ROUND = ([0-9.]+)', _core)
ok(bool(_rd) and 0.2 <= float(_rd.group(1)) <= 0.45,
   'the roundness dial is at %s (0.5 turns hips and belts into pillows)' % (_rd.group(1) if _rd else '?'))
ok('LatheGeometry' in _core, 'the fillets are real geometry, not a shading trick')
ok('down the inside' in _core,
   'RSHELL walks down the inside and up the outside - the other order renders every garment inside-out')
for _f, _src in (('Person.tsx', _per), ('Creature.tsx', _cre)):
    _cyl = _src.count('<cylinderGeometry')
    _box = _src.count('<boxGeometry')
    ok(_cyl + _box <= 1,
       '%s builds bodies from rounded primitives (%d raw cylinder/box left, partial arcs only)' % (_f, _cyl + _box))
ok('<coneGeometry' in _per and '<coneGeometry' in _cre,
   'the genuinely pointed things stay pointed - a rounded claw is a toy')

_tech = read(os.path.join(os.path.dirname(ENG), 'references', 'techniques.md'))
ok('round the primitives' in _tech, 'the technique library carries the rounding method (policy 1E)')
ok('read as DRAWN' in _tech and 'survives a thumbnail' in _tech,
   'the technique library carries the drawn-figure method and the thumbnail-face method (policy 1E)')
ok('2I. THE DRAWN-FIGURE LAW' in read(os.path.join(os.path.dirname(ENG), 'references', 'channel-policy.md')),
   'the drawn-figure law is in the channel policy')

# ---- THE DESIGNED CAST (engine v0.7): the model-sheet look is the only human look, in every pose
_person = read(os.path.join(ENG, 'src', 'k3', 'Person.tsx'))
_cast = read(os.path.join(ENG, 'src', 'Cast3D.ts'))
_reg = read(os.path.join(ENG, 'src', 'k3', 'designs', 'registry.ts'))
ok("if (!s.ghost) return <Designed" in _person, 'Person draws every living human with the designed cast (Designed.tsx), in every pose')
_c3 = _cast[_cast.index('export const CAST3'):_cast.index('export const CREAT3')]
_ids = re.findall(r"^  (\w+): \{ id: '", _c3, re.M)
_nod = [k for k in _ids if not re.search(r"^  " + k + r": \{.*design: '\w+'", _c3, re.M)]
ok(len(_ids) >= 21 and not _nod, f'every CAST3 person names a design ({len(_ids)} people; without: {_nod})')
_miss = [d for d in set(re.findall(r"design: '(\w+)'", _c3)) if not re.search(r"\b" + d + r"\b", _reg)]
ok(not _miss, f'every design a cast member names is registered in src/k3/designs/registry.ts (missing: {_miss})')
ok(os.path.exists(os.path.join(ENG, 'src', 'k3', 'designs', 'specs', '_template.json'))
   and os.path.exists(os.path.join(os.path.dirname(ENG), 'references', 'character-template.md')),
   'the new-character template and its guide exist')
ok(all(n in read(os.path.join(ENG, 'src', 'k3', 'designs', 'build-environment.js')) for n in ("'classroom'", "'hallway'", "'field'", "'firestation'"))
   and os.path.exists(os.path.join(ENG, 'src', 'k3', 'Places.tsx')), 'the designed places (classroom, hallway, field, firestation) are in the engine')


# ---- THE PARTS, THE COVERS AND THE UPLOAD NOTES (policy 0 item 7, 5, 6E)
_pol = read(os.path.join(os.path.dirname(ENG), 'references', 'channel-policy.md'))
ok('THE SHORT-VIDEO PART RULE' in _pol and 'under 5 minutes → ONE video, no split' in _pol and 'over 15 up to 20\n   minutes → 4 parts' in _pol or 'over 15 up to 20 minutes → 4 parts' in _pol,
   'the short-video part rule (under 5 min -> 1, 10 -> 2, 15 -> 3, 20 -> 4 parts) is in the channel policy')
ok('ALWAYS use the channel\'s designed characters for EVERY video AND EVERY thumbnail' in _pol, 'the designed-characters rule (videos and thumbnails) is in the channel policy')
ok('THE UNIQUENESS LAW' in _pol and '## 6E.' in _pol, 'the thumbnail uniqueness law and the per-part upload rule are in the channel policy')
_root = read(os.path.join(ENG, 'src', 'Root.tsx')); _ts = read(os.path.join(HERE, 'thumbs.sh'))
ok('withPartBadge(' in _root and 'PART {part}' in read(os.path.join(ENG, 'src', 'PartBadge.tsx')),
   'every Reel cover is drawn with its PART number (src/PartBadge.tsx wraps ThumbR)')
ok('"part\\":$i' in _ts and 'thumb_unique.py check' in _ts, 'thumbs.sh renders one cover per Reel part and runs the uniqueness check')
_md = read(os.path.join(HERE, 'make_upload_md.py'))
ok("reel_parts" in _md and "must say \"Part" in _md and 'every reel_parts title must be different' in _md,
   'the upload notes demand a title, description, cover and part number for every Reel part')
tu = load('thumb_unique', os.path.join(HERE, 'thumb_unique.py'))
ok(tu.same_idea('Giant face on the right, title left', 'giant face on the right, title left')
   and not tu.same_idea('flooded classroom at dusk', 'red moon graveyard'), 'the uniqueness check tells a repeated idea from a new one')
try:
    import tempfile
    from PIL import Image, ImageDraw
    _d = tempfile.mkdtemp()
    _im = Image.new('RGB', (1080, 1920), (20, 20, 30)); ImageDraw.Draw(_im).polygon([(150, 1800), (540, 600), (930, 1800)], fill=(200, 40, 40))
    _im.save(_d + '/a.jpg'); _im.transpose(Image.FLIP_TOP_BOTTOM).save(_d + '/b.jpg')
    _im2 = _im.copy(); ImageDraw.Draw(_im2).rectangle([0, 0, 420, 260], fill=(200, 0, 0)); _im2.save(_d + '/c.jpg')
    ok(tu.bits(tu.dhash(_d + '/a.jpg', True), tu.dhash(_d + '/c.jpg', True)) <= tu.SAME_BITS
       and tu.bits(tu.dhash(_d + '/a.jpg'), tu.dhash(_d + '/b.jpg')) > tu.SAME_BITS,
       'the picture check sees through a PART badge and tells different art apart')
except ImportError:
    ok(True, 'picture check skipped (Pillow not installed here)')
# ---- v0.9: 3D ONLY, 3D THUMBNAILS, EVERY FRAME NEW / DETAILED / MOVING, EVERY STORY OBJECT BUILT (policy 2, 2J, 2K, 2L, 5)
print('v0.9 3D only, detail & motion, new frames, story objects')
_src = os.path.join(ENG, 'src')
_gone = ['Body.tsx', 'Cast.tsx', 'Faces.tsx', 'Hair.tsx', 'Specs.ts', 'Rig.tsx', 'Paint.tsx', 'Thumbs.tsx', 'Room.tsx', 'Kit.tsx',
         'EndScreen.tsx', 'IH.tsx', 'util.ts', 'Post.tsx', 'Player.tsx', 'camera.ts', 'Lab.tsx', 'kits']
ok(not any(os.path.exists(os.path.join(_src, g)) for g in _gone), 'the 2D engine and the 2D character designs are deleted')
_all = ''.join(read(os.path.join(dp, fn)) for dp, _, fs in os.walk(_src) for fn in fs if fn.endswith(('.ts', '.tsx')))
ok(not re.search(r"from '\./(Body|Cast|Faces|Hair|Specs|Rig|Paint|Thumbs|Room|Kit|EndScreen|IH|util|Post|Player|camera|Lab|kits/[A-Za-z]+)'", _all),
   'nothing imports a deleted 2D file')
ok("from './Player3'" in _root and 'Lab"' not in _root, 'the videos are played by the 3D player (src/Player3.tsx)')
_ts3 = read(os.path.join(_src, 'ThumbsStory.tsx'))
ok('Thumb3' in _ts3 and 'ThumbR' in _ts3 and '<svg' not in _ts3, 'the thumbnails are 3D renders (Thumb3), the Reel cover changes per part')
_st = read(os.path.join(_src, 'Stage3.tsx'))
ok('<Alive' in _st and "v?.alive !== false" in _st, 'every shot gets the moving dust-and-haze layer (Stage3 adds <Alive>)')
ok("|| 'push'" in read(os.path.join(_src, 'k3', 'Cam.tsx')), 'the camera always moves (no move = a push)')
_k3 = read(os.path.join(_src, 'k3', 'Kit3.tsx'))
ok(all(('export const ' + n) in _k3 for n in ('WallDrips', 'BloodWriting', 'HandPrint', 'Measure', 'Cutaway', 'SoundTag', 'PathArrow',
       'Whole', 'Waist', 'Bust', 'PictureFrame', 'Nightstand', 'LightPool', 'NightMask', 'CreatureHand', 'Thread', 'Reach', 'ThumbY')),
   'every part of the deleted 2D kits has a 3D replacement in src/k3/Kit3.tsx')
ok('export const Clutter' in read(os.path.join(_src, 'k3', 'Alive.tsx')), 'the Clutter kit fills rooms with many small objects')
ok(all(k in _pol for k in ('## 2J. DETAIL & MOTION LAW', '## 2K. FRAME UNIQUENESS LAW', '## 2L. STORY OBJECT LAW', '3D THUMBNAILS (v0.9)', 'THE ENGINE IS 3D ONLY')),
   'the detail & motion, frame uniqueness, story object and 3D thumbnail laws are in the channel policy')
fu = load('frame_unique', os.path.join(HERE, 'frame_unique.py'))
import numpy as np
_r = np.random.default_rng(3)
_tex = lambda: (_r.random((270, 480)) * 255).astype(np.float32)                 # a busy, detailed frame
_sm = [(_r.random((16, 17)) * 255).astype(np.float32) for _ in range(6)]
_big = [_tex() for _ in range(6)]; _a = [_tex() for _ in range(6)]; _b = [x + 6 for x in _a]
h, e, m = fu.measure(_sm, _big, _a, _b)
ok(fu.verdict(h, e, m, []) == ([], [], []), 'the frame gate passes a detailed, moving, new video')
h2, e2, m2 = fu.measure(_sm, [np.full((270, 480), 20, np.float32)] * 6, _a, _a)
_v = fu.verdict(h2, e2, m2, [])
ok(len(_v[1]) == 6 and len(_v[2]) == 4, 'the frame gate fails empty frames and frozen seconds')
ok(len(fu.verdict(h, e, m, [('Old Story', x) for x in h])[0]) == 6, 'the frame gate fails a frame used in an earlier video')
_so = subprocess.run([sys.executable, os.path.join(HERE, 'story_objects.py'), 'check'], capture_output=True, text=True, cwd=ENG)
ok(_so.returncode == 0, 'every object the sample story names is built in detail (tools/story_objects.py check)')

# ---- v0.10: THE CAMERA & CUTTING LAW (policy 2M)
print('v0.10 camera angles, compound moves, cutting rhythm, transitions')
_cam = read(os.path.join(_src, 'k3', 'Cam.tsx'))
ok(all(k in _cam for k in ("export const direct", "export const withAngle", "'creep'", "'reveal'", "'crash'", "'spiral'", "SECONDARY LAYER", "if (c.box)")),
   'the camera has angles, compound (secondary) moves, creep/reveal/crash/spiral and a room box')
ok('direct(base, v, len)' in read(os.path.join(_src, 'Stage3.tsx')), 'every shot goes through the director (angle, side, move)')
_p3 = read(os.path.join(_src, 'Player3.tsx'))
ok(all(k in _p3 for k in ("case 'whip'", "case 'zoom'", "case 'dip'", "case 'dissolve'", 'TR_LEN', 'trFor')), 'the player draws whip, zoom, dip and dissolve transitions')
_bs = read(os.path.join(HERE, 'build_shots.py'))
ok("sh['tr'] =" in _bs and 'wts = [1 + 0.3 * math.sin' in _bs, 'build_shots.py writes a varied rhythm and a transition for every shot')
ok('## 2M. THE CAMERA & CUTTING LAW' in _pol, 'the camera & cutting law is in the channel policy')
import tempfile, shutil
def _gate(shots):
    d = tempfile.mkdtemp(); os.makedirs(os.path.join(d, 'src'))
    json.dump({'fps': 30, 'teaser': 0, 'frames': shots[-1]['e'], 'shots': shots}, open(os.path.join(d, 'src', 'shots_long.json'), 'w'))
    out = subprocess.run([sys.executable, os.path.join(HERE, 'quality_gate.py'), 'shots', 'long'], capture_output=True, text=True, cwd=d).stdout
    shutil.rmtree(d); return out
_sets = ['a', 'b', 'c', 'd', 'e', 'f']
def _mk(lens, trs):
    out, t = [], 0
    for i, (L, tr) in enumerate(zip(lens, trs)):
        out.append({'b': i // 4, 's': t, 'e': t + L, 'set': _sets[i % 6], 'v': {}, 'fr': 'wide', 'tr': tr}); t += L
    return out
_flat = _gate([dict(x, tr=None) for x in _mk([63] * 16, [None] * 16)])
_good = _gate(_mk([60, 84, 48, 72, 90, 54, 66, 78, 45, 81, 57, 69, 75, 51, 87, 63], ['cut', 'cut', 'dissolve', 'cut', 'whip', 'cut', 'dissolve', 'cut', 'zoom', 'cut', 'dissolve', 'cut', 'dip', 'cut', 'cut', 'whip']))
ok('FAIL  cutting rhythm' in _flat and 'FAIL  transitions written' in _flat, 'the gate fails an equal-length (metronome) edit with no transitions')
ok('PASS  cutting rhythm' in _good and 'PASS  transition kinds' in _good and 'PASS  plain cuts' in _good, 'the gate passes a varied rhythm with mixed transitions')

# ---- v0.11: 10 s END SCREEN, NO TOO-CLOSE / INSIDE-A-BODY CAMERA
print('v0.11 10 s end screen, camera guard')
ok("'END_SCREEN_S', 10.0" in _bs and 'END_SCREEN_S = 10.0' in read(os.path.join(ENG, 'story', 'script_long.py'))
   and 'END_SCREEN_SECONDS = 10' in read(os.path.join(_src, 'k3', 'EndScreen3.tsx')) and '10-second END SCREEN' in _pol,
   'the end screen is 10 seconds (builder, sample, engine, policy)')
ok("end = 10.0 if kind == 'long'" in read(os.path.join(HERE, 'quality_gate.py')) and 'END_S = 10' in read(os.path.join(HERE, 'frame_unique.py')),
   'the gates skip exactly the 10 s end screen')
_cam = read(os.path.join(_src, 'k3', 'Cam.tsx'))
ok('export const CamGuard' in _cam and 'intersectObjects' in _cam and '<CamGuard' in read(os.path.join(_src, 'Stage3.tsx')),
   'every shot has the camera guard (ray test against the real scene: never inside a body, a prop or behind a wall)')
ok('minD' in _cam and '* 0.72' in _cam and 'Math.min(0.32, A(0.24))' in _cam, 'the camera never zooms too far in (min distance per framing, lens floor, capped push)')
ok('0.14 * easeIn' in read(os.path.join(_src, 'Player3.tsx')), 'the zoom-through transition is gentle')
ok("if of <= 1:" in read(os.path.join(HERE, 'targets.py')) and 'one = len(RP) == 1' in read(os.path.join(HERE, 'make_upload_md.py')),
   'a one-video Reel is never labelled "Part 1 of 1" (file names, upload notes)')

print('2026-12 living characters law')
import importlib.util as _iu
_sp = _iu.spec_from_file_location('alive_sk', os.path.join(HERE, 'alive.py')); _al = _iu.module_from_spec(_sp); _sp.loader.exec_module(_al)
_f, _ = _al.act_chains([('door', {'act': 'door:approach'}), ('door', {'act': 'door:open'})])
ok(len(_f) == 1, 'an action shown in 2 steps fails (begin, middle, end needed)')
_f, _ = _al.act_chains([('a', {'act': 'door:approach'}), ('b', {'act': 'door:grip'}), ('c', {'act': 'door:through'})])
ok(not _f, 'an action shown in 3 steps passes')
_pe = read(os.path.join(ENG, 'src', 'k3', 'Person.tsx'))
ok('voice?: string' in _pe and 'v.talkOf(voice)' in _pe and "busy === 'work'" in _pe, 'Person talks with its own voice, gestures, listens and keeps busy')
ok('talkOf:' in read(os.path.join(ENG, 'src', 'Player3.tsx')) and 'spk:' in read(os.path.join(ENG, 'src', 'Player3.tsx')), 'the player hands each set talkOf / speaking / spk')
ok('export const onSpeaker' in read(os.path.join(ENG, 'src', 'k3', 'Cam.tsx')), 'onSpeaker: the camera finds whoever talks')

import numpy as _np, frame_unique as _fu
_rng = _np.random.default_rng(1)
_ok_fr = [_rng.uniform(0, 255, (96, 54)).astype(_np.float32) for _ in range(6)]
_bl = [f.copy() for f in _ok_fr]; _bl[2][:50] = 20.0; _bl[3][:50] = 20.0        # 2 seconds: a wall fills the top
ok(_fu.blocked(_bl)[1] and not _fu.blocked(_ok_fr)[1], 'the frame gate FAILS 2 blocked seconds in a row (a chair back / well wall filling the frame) and passes clean frames')
def _reel_policy_ok():
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
    import voicecast as _vc
    V = {'nar': 1, 'man': 1, 'lady': 1}
    try:
        _vc.reel_cast(['man', 'lady'], V); return False          # three voices: refused
    except ValueError:
        pass
    try:
        _vc.reel_cast(['ghost'], V); return False                # a voice nobody cast: refused
    except ValueError:
        pass
    c = _vc.reel_cast(['man'], V)
    return (c == ['man'] and _vc.reel_who('man', c) == 'man' and _vc.reel_who('lady', c) == 'nar'
            and _vc.reel_cast([], V) == [] and _vc.REEL_MAX == 2 and 'reel_who' in read(os.path.join(HERE, 'tts.py')))
import alive as _al
_b = _al.set_bodies("x\nexport const street: Set3 = () => <Street />;\nexport const mob: Set3 = ({ t }) => <><Person t={t} /></>;\n")
ok(_al.empty_beats([('a', 'Searchers dragged the water.')], [[('street', {})]], _b) and not _al.empty_beats([('a', 'An angry mob marched.')], [[('street', {}), ('mob', {})]], _b),
   'a beat that names a group of people (searchers, a mob) must show one in its sets (the Herbert Solomon empty streets)')
ok(_reel_policy_ok(), 'Reels / Shorts: one or two voices - narrator + at most ONE character (REEL_VOICES); never two voices for one character')

# v0.12: carried over from the 3D POV plugin (everything but its first-person camera)
_E = os.path.dirname(HERE)
_rd = lambda *p: open(os.path.join(_E, *p), encoding='utf-8').read()
_cc, _bc = _rd('src', 'k3', 'CastCreature.tsx'), _rd('src', 'k3', 'designs', 'build-creature.js')
ok("face === 'stare'" in _bc and "pose === 'hang'" in _bc and "c.skull === 'egg'" in _bc and "hairStyle === 'strings'" in _bc
   and "export const COPY: CC" in _cc and "face: 'stare'" in _cc and 'toChannelLook(root)' in _cc and '<Ink px={ink}' in _cc
   and "'copy', 'copy-hang', 'cast-creatures'" in _rd('src', 'Lab3.tsx'),
   'the monster in the cast style: CastCreature + THE COPY (stare face, egg skull, strings, hang from a vent), drawn in the channel look with ink, on Lab3 plates')
_dz = _rd('src', 'k3', 'Designed.tsx')
ok("eye.userData.part = 'eye'" in _rd('src', 'k3', 'designs', 'build-cast.js') and 'blinkAt(t, seed)' in _dz and "blinks === false" in _dz
   and 's.blinks === false' in _rd('src', 'k3', 'Person.tsx'),
   'the designed cast blink (out of step, by seed); blinks:false = the Copy wearing a face never blinks')
sys.path.insert(0, HERE)
_card = _rd('src', 'Card.tsx')
ok('export const ChoiceCard' in _card and 'parseChoice(ch.title)' in _rd('src', 'Player3.tsx') and '_chap_name' in _rd('tools', 'build_shots.py')
   and "t[1:].split('|')[0]" in _rd('tools', 'build_shots.py'),
   "choice cards: a beat titled '? question | A | B | pick' ends a part on a ChoiceCard and is listed in the chapters by its question")

print()
if FAILS:
    print('SELFTEST: FAIL (%d)' % len(FAILS))
    for f in FAILS:
        print('  - ' + f)
    sys.exit(1)
print('SELFTEST: PASS')
