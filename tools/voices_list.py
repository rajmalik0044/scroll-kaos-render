"""VOICE LIST - what this machine can actually speak with, and what the story is using.

Usage (work folder):
    python3 tools/voices_list.py            # reachable voices, grouped, + the cast in story/voices.py
    python3 tools/voices_list.py --check    # only check the cast; exit 1 if a voice cannot be spoken
    python3 tools/voices_list.py --hindi    # the Hindi voices, for a Hindi dub
    python3 tools/voicecast.py              # the seven permanent voices, printed (nothing to install)

It also checks the cast against THE SEVEN PERMANENT VOICES in tools/voicecast.py - the channel's own
voices, which a story may add to but never recast. A recast one fails here and in tools/selftest.py.

Run this BEFORE choosing a cast. Picking a voice that does not exist fails in the middle of
narration, after some lines have already been spoken and paid for.

TWO ENGINES, and the voice name says which one speaks it:
    en-GB-RyanNeural    Microsoft Edge neural - locale, name, "Neural". Needs the network.
    af_nicole           Kokoro - a|b (American|British) + f|m + _name. Needs models/ on disk.
The permanent cast has been Edge since 2026-12-11; Kokoro still works for a bit part.
"""
from __future__ import annotations
import importlib
import os
import sys

sys.path[:0] = ['story', '.', os.path.dirname(os.path.abspath(__file__))]
import voicecast  # noqa: E402  - the channel's seven permanent voices
import tts_edge   # noqa: E402  - the Edge backend
MODELS = os.environ.get('KOKORO_DIR', 'models')


def edge_voices():
    """Every Edge voice this machine can reach. [] if edge-tts is missing or the network is down."""
    if not tts_edge.available():
        return []
    try:
        return [n for n, _g, _l in tts_edge.get_voices()]
    except Exception as e:                                       # noqa: BLE001
        print('could not reach the Edge voice list: %s' % e)
        return []


def kokoro_voices():
    """The voices in the local Kokoro model, or [] if no model is installed (which is now normal)."""
    try:
        from kokoro_onnx import Kokoro
        k = Kokoro(f'{MODELS}/kokoro-v1.0.onnx', f'{MODELS}/voices-v1.0.bin')
        return sorted(k.get_voices())
    except Exception:                                            # noqa: BLE001 - absent model is fine
        return []


def cast():
    try:
        v = importlib.import_module('voices')
    except ModuleNotFoundError:
        return {}, {}, {}
    return getattr(v, 'VOICES', {}), getattr(v, 'PITCH', {}), getattr(v, 'SPEAKER_NAMES', {})


def group_edge(names, only=('en-', 'hi-')):
    """Edge voices by locale, English and Hindi first - the two languages the channel publishes in."""
    out = {}
    for n in names:
        loc = '-'.join(n.split('-')[:2])
        if only and not any(n.startswith(p) for p in only):
            continue
        out.setdefault(loc, []).append(n)
    return dict(sorted(out.items()))


def group_kokoro(names):
    out = {'American female': [], 'American male': [], 'British female': [], 'British male': [], 'other': []}
    for n in names:
        if len(n) > 2 and n[2] == '_' and n[0] in 'ab' and n[1] in 'fm':
            key = ('American' if n[0] == 'a' else 'British') + (' female' if n[1] == 'f' else ' male')
            out[key].append(n)
        else:
            out['other'].append(n)
    return {k: v for k, v in out.items() if v}


def main():
    check_only = '--check' in sys.argv
    hindi = '--hindi' in sys.argv
    edge, kok = edge_voices(), kokoro_voices()
    if not edge and not kok:
        print('no voices reachable at all.')
        print('  the permanent cast needs edge-tts and the network:  pip install edge-tts')
        print('  a Kokoro voice needs models/kokoro-v1.0.onnx:       run engine/setup.sh')
        return 1
    if hindi:
        print('Hindi Edge voices (for a Hindi dub - samples in new_voices/hindi/):')
        for n in [v for v in edge if v.startswith('hi-')]:
            print('   ', n)
        print('  the multilingual voices read Devanagari too - new_voices/hindi/all/')
        return 0
    VOICES, PITCH, SPEAKERS = cast()
    if not check_only:
        print('%d Edge voices reachable (English and Hindi shown):' % len(edge))
        for k, v in group_edge(edge).items():
            print('  %-8s %s' % (k, ', '.join(v)))
        if kok:
            print('%d Kokoro voices installed in %s:' % (len(kok), MODELS))
            for k, v in group_kokoro(kok).items():
                print('  %-16s %s' % (k, ', '.join(v)))
        else:
            print('no Kokoro model installed - fine, the permanent cast does not need one.')
        print()
    if not VOICES:
        print('story/voices.py has no VOICES - the permanent cast is used as it stands:')
        print(voicecast.table())
        VOICES = {**voicecast.PERMANENT, **voicecast.OPTIONAL}
        PITCH, SPEAKERS = voicecast.PITCH, voicecast.SPEAKER_NAMES
    reachable = set(edge) | set(kok)
    print('the cast in story/voices.py  (* = one of the seven permanent voices, never recast):')
    bad = 0
    for tag, (name, speed) in VOICES.items():
        ok = name in reachable
        bad += 0 if ok else 1
        p = PITCH.get(tag)
        engine = 'edge' if tts_edge.is_edge(name) else 'kokoro'
        print('  %s%-9s %-32s %-6s speed %-5s %s%s %s'
              % ('*' if tag in voicecast.LOCKED else ' ', tag, name, engine, speed,
                 ('pitch %s  ' % p) if p else '',
                 ('as "%s"' % SPEAKERS[tag]) if SPEAKERS.get(tag) else '',
                 'OK' if ok else '** CANNOT BE SPOKEN **'))
    if 'nar' not in VOICES:
        print('  ** no "nar" tag: the narrator is what the Reel forces every line to **')
        bad += 1
    # THE PERMANENT CAST: the channel's seven voices, checked the same way the faces are
    for problem in voicecast.check(VOICES):
        print('  ** permanent cast: %s **' % problem)
        bad += 1
    if not check_only and voicecast.ALIASES:
        print('retired tags (an old script still speaks, with the voice on the right):')
        for t, to in voicecast.ALIASES.items():
            print('   [%s] -> %-9s %s' % (t, to, VOICES.get(to, ('?',))[0]))
    print('VOICE CAST:', 'FAIL' if bad else 'PASS')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
