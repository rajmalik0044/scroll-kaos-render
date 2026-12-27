"""VOICE AUDITION - hear every voice before casting one, instead of picking a name off a list.

Usage (work folder):
    python3 tools/voice_audition.py                  # every English Edge voice, one sample line each
    python3 tools/voice_audition.py --hindi          # the Hindi voices, speaking Hindi
    python3 tools/voice_audition.py --cast           # just the channel's permanent cast
    python3 tools/voice_audition.py --all            # every locale Edge offers (long)
    python3 tools/voice_audition.py --line narrator  # the sample line for a role: narrator|you|creature|child|ally
    python3 tools/voice_audition.py --text "..."     # your own line
    python3 tools/voice_audition.py --only en-GB,en-IN   # only voices whose name starts with one of these
    python3 tools/voice_audition.py --kokoro         # audition the local Kokoro model instead

WHAT IT WRITES
    qa/voices/<voice>.wav        one file per voice
    qa/voices/_ALL.wav           every voice in a row, each introduced by name - play this one
    qa/voices/index.txt          the printed table, to read while listening

WHY A SINGLE FILE TOO
A folder of 30 wavs is not a thing anybody listens to. `_ALL.wav` says "en GB Ryan", then speaks the
line in that voice, then moves on - so the whole bench can be judged in one play, and the one you
want can be found again by name.

ALREADY DONE ONCE
new_voices/ holds a finished audition of this bench (new_voices/_ALL_english.mp3 and
new_voices/_ALL_hindi.mp3); the permanent cast in tools/voicecast.py was chosen from it on
2026-12-11. Rerun this when you need a part that cast does not cover.

WHICH VOICES ARE REAL
This tool asks the engine - the Edge voice list over the network, or get_voices() from the installed
Kokoro model with --kokoro. Never cast from a remembered name.
"""
from __future__ import annotations
import os
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import tts_edge      # noqa: E402
import voicecast     # noqa: E402
MODELS = os.environ.get('KOKORO_DIR', 'models')
OUT = 'qa/voices'
SR = 24000

# A line per role. They are deliberately different lengths and moods: a voice that suits a narrator
# often cannot carry a frightened line, and that only shows up when you hear it try.
LINES = {
    'narrator': 'He said the house had been empty for years. That was the first thing he got wrong.',
    'you': 'I did not move. I could hear it breathing on the other side of the door.',
    'creature': 'You left the door open. I have been waiting a very long time to be asked in.',
    'child': 'Mummy says there is nobody in the garden. But I can see him from my window.',
    'ally': 'Get out of the house. Do not stop, do not look behind you, just run.',
}
HINDI = 'आधी रात के बाद उस कमरे से आवाज़ आने लगी। मैंने दरवाज़ा खोला ही नहीं था, फिर भी वह खुला हुआ था।'

GROUPS = {'af': 'American female', 'am': 'American male', 'bf': 'British female', 'bm': 'British male'}


def pretty(v: str) -> str:
    """'en-GB-RyanNeural' -> 'en GB Ryan'   /   'af_nicole' -> 'American female, Nicole'"""
    if tts_edge.is_edge(v):
        return v.replace('Neural', '').replace('-', ' ').strip()
    if len(v) > 3 and v[2] == '_' and v[:2] in GROUPS:
        return '%s, %s' % (GROUPS[v[:2]], v[3:].capitalize())
    return v.replace('_', ' ')


def main() -> int:
    a = sys.argv[1:]
    want_all, want_hindi, want_cast, use_kokoro = '--all' in a, '--hindi' in a, '--cast' in a, '--kokoro' in a
    text = a[a.index('--text') + 1] if '--text' in a else None
    role = a[a.index('--line') + 1] if '--line' in a else 'narrator'
    if text is None:
        text = HINDI if want_hindi else LINES.get(role, LINES['narrator'])
    only = [p for p in (a[a.index('--only') + 1].split(',') if '--only' in a else []) if p]

    try:
        import numpy as np
        import soundfile as sf
    except ImportError as e:
        print('missing a package (%s). Run engine/setup.sh first.' % e)
        return 1

    k = None
    if use_kokoro:
        try:
            from kokoro_onnx import Kokoro
        except ImportError as e:
            print('missing a package (%s). Run engine/setup.sh first.' % e)
            return 1
        model = '%s/kokoro-v1.0.onnx' % MODELS
        if not os.path.exists(model):
            print('no %s - run engine/setup.sh to fetch the Kokoro model' % model)
            return 1
        k = Kokoro(model, '%s/voices-v1.0.bin' % MODELS)
        voices = sorted(k.get_voices())
        if not want_all:
            voices = [v for v in voices if v[:2] in GROUPS]      # English only: the rest speak English badly
    else:
        if not tts_edge.available():
            print('edge-tts is not installed: pip install edge-tts')
            return 1
        try:
            voices = [n for n, _g, _l in tts_edge.get_voices()]
        except Exception as e:                                   # noqa: BLE001
            print(e)
            return 1
        if want_cast:
            voices = [v for v, _s in voicecast.PERMANENT.values()] + [v for v, _s in voicecast.OPTIONAL.values()]
        elif want_hindi:
            voices = [v for v in voices if v.startswith('hi-') or 'Multilingual' in v]
        elif not want_all:
            voices = [v for v in voices if v.startswith('en-')]
    if only:
        voices = [v for v in voices if any(v.startswith(p) for p in only)]
    voices = list(dict.fromkeys(voices))
    if not voices:
        print('no voices matched')
        return 1

    os.makedirs(OUT, exist_ok=True)
    print('auditioning %d voice(s) with the %s line:' % (len(voices), 'Hindi' if want_hindi else role))
    print('  "%s"' % text)
    print()
    rows, joined = [], []
    for v in voices:
        try:
            if k is not None:
                intro, _ = k.create('%s.' % pretty(v), voice=v, speed=1.0, lang='en-us')
                line, sr = k.create(text, voice=v, speed=1.05, lang='en-us')
                line = np.asarray(line, dtype=np.float32)
            else:
                intro, _ = tts_edge.create('%s.' % pretty(v), 'en-US-AriaNeural', 1.10)
                line, sr = tts_edge.create(text, v, 1.0)
        except Exception as e:                                   # noqa: BLE001 - one bad voice must not stop the audition
            print('  %-34s SKIPPED (%s)' % (v, e))
            continue
        sf.write('%s/%s.wav' % (OUT, v), line, sr)
        gap = np.zeros(int(sr * 0.45), dtype=np.float32)
        joined.extend([np.asarray(intro, dtype=np.float32), np.zeros(int(sr * 0.2), dtype=np.float32), line, gap])
        rows.append('%-34s %-26s %5.1fs  %s/%s.wav' % (v, pretty(v), len(line) / sr, OUT, v))
        print('  ' + rows[-1])
    if not joined:
        print('nothing was spoken')
        return 1
    sf.write('%s/_ALL.wav' % OUT, np.concatenate(joined), SR)
    with open('%s/index.txt' % OUT, 'w', encoding='utf-8') as f:
        f.write('line: %s\n\n' % text)
        f.write('\n'.join(rows) + '\n')
    print()
    print('PLAY THIS: %s/_ALL.wav  (every voice, each said by name first)' % OUT)
    print('then put the ones you want in story/voices.py - see references/voice-cast.md')
    return 0


if __name__ == '__main__':
    sys.exit(main())
