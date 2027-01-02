import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools'))
from voicecast import PERMANENT, OPTIONAL                      # noqa: E402
from voicecast import PITCH as BASE_PITCH                      # noqa: E402
from voicecast import SPEAKER_NAMES as BASE_NAMES              # noqa: E402

VOICES = {
    **PERMANENT,
    **OPTIONAL,
    'pursuer': ('en-US-GuyNeural', 1.00),
}

# One speaker only in the Reel so Instagram Voice translation works cleanly.
REEL_VOICES = []

PITCH = {
    **BASE_PITCH,
    'pursuer': 0.94,
}

SPEAKER_NAMES = {
    **BASE_NAMES,
    'man': '',
    'sister': 'MIRA',
    'pursuer': 'THE MAN',
}

SAY = []

GAP, BEAT_GAP, CHAP_GAP = 0.28, 0.38, 0.48
