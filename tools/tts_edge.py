"""EDGE NEURAL TTS BACKEND - the engine that speaks the channel's permanent cast.

WHY THIS FILE EXISTS
The cast was recast by ear on 2026-12-11 onto Microsoft Edge neural voices (see
references/voice-cast.md and the samples in new_voices/). Those voices are not in the Kokoro model,
so tools/tts.py needs a second backend. This is it, and it has the same shape as the Kokoro one:

    samples, sr = create(text, voice, speed)        # float32 mono at 24000 Hz

so tools/tts.py picks a backend per voice name and nothing else in the pipeline changes.

HOW IT WORKS
edge-tts streams mp3 from Microsoft's neural endpoint; ffmpeg decodes it to the 24 kHz mono float32
the rest of the engine already works in. `speed` maps onto Edge's own `rate`, which changes the pace
the way the model would have said it slower - not by resampling afterwards.

IT NEEDS THE NETWORK
Kokoro runs offline from a local model; this does not. Narration is cached by text hash in
audio/<name>/units/, so a rerun only speaks what changed, but the first pass needs internet. Every
call retries 3 times before giving up, because a dropped unit two thirds of the way through a long
narration is expensive.

LICENCE - UNVERIFIED, AND IT MATTERS FOR A MONETISED CHANNEL
edge-tts reaches the Edge read-aloud endpoint, which is not a published API for third-party use. The
licensed route to these identical voices is Azure AI Speech (paid), which grants commercial use in
writing. tools/make_upload_md.py carries this as a flag on every upload sheet. Check it before
monetising - the same caveat the Kokoro voices always had.
"""
from __future__ import annotations

import asyncio
import os
import shutil
import subprocess
import tempfile

SR = 24000
RETRIES = 3

# An Edge voice name is a locale, a name and the word Neural: en-GB-RyanNeural, hi-IN-SwaraNeural.
# A Kokoro one is two letters, an underscore and a name: af_nicole. That is the whole difference, and
# it is enough to route a voice to the right engine with no configuration anywhere.


def is_edge(voice: str) -> bool:
    """Does this voice name belong to Edge rather than to the Kokoro model?"""
    return voice.endswith('Neural') and voice.count('-') >= 2


def rate_of(speed: float) -> str:
    """1.06 -> '+6%'. Edge changes the delivery; it does not resample a finished clip."""
    return '%+d%%' % round((float(speed) - 1.0) * 100)


def pitch_of(hz: float | int | None) -> str:
    return '%+dHz' % round(hz or 0)


async def _save(text: str, voice: str, path: str, rate: str, pitch: str) -> None:
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(path)


def mp3(text: str, voice: str, path: str, speed: float = 1.0, hz: float | int | None = None) -> str:
    """Speak `text` to an mp3 at `path`. Retries, because one lost unit fails a whole narration."""
    rate, pitch = rate_of(speed), pitch_of(hz)
    last = None
    for attempt in range(RETRIES):
        try:
            asyncio.run(_save(text, voice, path, rate, pitch))
            if os.path.getsize(path) > 1000:
                return path
            last = RuntimeError('empty audio')
        except Exception as e:                                   # noqa: BLE001 - any network fault retries
            last = e
        if attempt < RETRIES - 1:
            import time
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError('edge-tts could not speak %r in %s after %d tries: %s'
                       % (text[:60], voice, RETRIES, last))


def create(text: str, voice: str, speed: float = 1.0, hz: float | int | None = None):
    """(samples float32 mono @ 24000, 24000) - the same contract as Kokoro.create()."""
    import numpy as np
    import soundfile as sf
    if not shutil.which('ffmpeg'):
        raise RuntimeError('ffmpeg is missing; it decodes the mp3 Edge returns')
    tmp = tempfile.mkdtemp()
    try:
        m = os.path.join(tmp, 'u.mp3')
        w = os.path.join(tmp, 'u.wav')
        mp3(text, voice, m, speed, hz)
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', m,
                        '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_f32le', w], check=True)
        samples, sr = sf.read(w, dtype='float32')
        assert sr == SR, 'expected %d Hz, got %d' % (SR, sr)
        return np.asarray(samples, dtype=np.float32), sr
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def get_voices(prefix: str = '') -> list:
    """Every Edge voice this machine can reach, as (short name, gender, locale). Needs the network."""
    async def _list():
        import edge_tts
        return await edge_tts.list_voices()
    try:
        vs = asyncio.run(_list())
    except Exception as e:                                       # noqa: BLE001
        raise RuntimeError('could not list the Edge voices (no network?): %s' % e) from e
    rows = [(v['ShortName'], v['Gender'][:1], v['Locale']) for v in vs]
    if prefix:
        rows = [r for r in rows if r[0].startswith(prefix)]
    return sorted(rows)


def available() -> bool:
    """Is the package even installed? Checked before a narration run, not during one."""
    try:
        import edge_tts  # noqa: F401
        return True
    except ImportError:
        return False


if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == '--list':
        pre = sys.argv[2] if len(sys.argv) > 2 else ''
        for n, g, loc in get_voices(pre):
            print('%-38s %s  %s' % (n, g, loc))
    else:
        print('edge-tts installed:', available())
        print('a voice name routes here:', is_edge('en-GB-RyanNeural'), '/ kokoro:', is_edge('af_nicole'))
