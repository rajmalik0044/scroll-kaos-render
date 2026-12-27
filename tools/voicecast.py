"""THE PERMANENT VOICE CAST - the seven voices that belong to the channel, not to one story.

WHY THIS FILE EXISTS
src/Cast3D.ts fixes the channel's FACES: the same people appear in every video and their faces never
change (policy 1A). This file is the same law for the EARS. A listener recognises a channel by its
voices long before they recognise a character name, so the seven voices below are LOCKED: a story may
add voices around them, it may never recast them.

    nar      en-AU-WilliamMultilingualNeural   the NARRATOR of the stories. In every single video.
    man      en-US-AndrewNeural                the MAIN CHARACTER.
    sister   en-US-AvaNeural                   the main female character - his sister. CHARACTERS ONLY:
                                               never an elder, never the narration.
    father   en-GB-ThomasNeural                the FATHER.
    mother   en-GB-SoniaNeural                 the MOTHER, and any elder woman.
    teacher  en-GB-RyanNeural                  a TEACHER, or an elder man who is NOT the father.
    child    en-US-AnaNeural                   a CHILD.

RECAST 2026-12-11. These were chosen BY EAR by the channel owner from the full audition in
new_voices/ (play new_voices/_ALL_english.mp3). They are Microsoft Edge neural voices, spoken by
tools/tts_edge.py; the Kokoro cast that stood here before (af_nicole, af_bella, am_echo, af_nova,
am_santa, bf_lily) is retired. Kokoro still works - tools/tts.py routes per voice name - so a story
may still cast a Kokoro voice for a bit part.

THE OLD TAG NAMES STILL WORK
A script written for the old cast keeps running: ALIASES maps every retired tag onto the voice that
replaced it, so [oldman], [you] or [lady] still speak. See ALIASES for exactly who each one became.

THE FREE LAYER
Everything in OPTIONAL below is a suggestion, not a law. A story may recast those freely, because
they are parts that change shape from story to story: the creature is built new every time (policy
2D), and a voice on a radio is whoever that story needs. NEITHER OF THE TWO FREE VOICES WAS CAST BY
EAR by the owner - they were picked from the same audition to keep [creature] and [official] working.
Audition and replace them whenever you like.

HOW A STORY USES IT
story/voices.py spreads this file and then adds its own:

    from voicecast import PERMANENT, OPTIONAL
    VOICES = {**PERMANENT, **OPTIONAL, 'radio': ('en-US-EricNeural', 1.0)}

If a story overwrites one of the seven, check() says so and tools/selftest.py fails. That is
deliberate: breaking the voice cast is as visible to an audience as changing the hero's face.

WHICH VOICES ARE REAL
`python3 tools/voices_list.py --check` verifies the cast against the voices this machine can
actually reach - the Edge voice list, and the Kokoro model if one is installed. Never add a voice
from memory.
"""
from __future__ import annotations

# ---- THE SEVEN. tag -> (voice, speed). LOCKED - a story adds, never replaces.
# Speed 1.00 is the voice exactly as it was auditioned in new_voices/english/all/. The pace of a
# narration is set by the GAPS in story/voices.py, not by speeding the narrator up: these voices are
# already conversational, which the retired Kokoro cast was not.
PERMANENT = {
    'nar':     ('en-AU-WilliamMultilingualNeural', 1.00),  # THE NARRATOR. Never doubles as a character.
    'man':     ('en-US-AndrewNeural',              1.00),  # THE MAIN CHARACTER: warm, confident, believable
    'sister':  ('en-US-AvaNeural',                 1.00),  # his sister / the main female character - CHARACTERS ONLY
    'father':  ('en-GB-ThomasNeural',              1.00),  # the father
    'mother':  ('en-GB-SoniaNeural',               1.00),  # the mother, and any elder woman
    'teacher': ('en-GB-RyanNeural',                1.00),  # a teacher, or an elder man who is not the father
    'child':   ('en-US-AnaNeural',                 1.00),  # a child
}
LOCKED = tuple(PERMANENT)

# ---- THE RETIRED TAGS, kept alive. old tag -> the tag that now speaks it.
# A script written against the old six does not have to be rewritten; these are not extra voices, and
# they are not extra characters. Two aliases on one voice means those two parts SOUND THE SAME - so
# when a story really has a second adult woman next to the mother, cast her a new voice of her own
# rather than leaning on [lady].
ALIASES = {
    'you':      'sister',    # the person the story happens to, when she is the female lead
    'lady':     'mother',    # the old "second adult woman" - the only other adult woman in this cast
    'oldman':   'teacher',   # "any elderly man" - an elder who is not the father
    'oldlady':  'mother',    # "any elderly woman"
    'family':   'father',    # a parent
    'ally':     'sister',    # a friend at the protagonist's own age
    'stranger': 'teacher',   # a neighbour, a doctor, a voice on a phone
}

# ---- THE FREE LAYER. Defaults for the parts that change from story to story. Recast at will.
# NOT chosen by the owner - see the header. Samples: new_voices/english/cast/08 (creature),
# new_voices/english/all/18 (official).
OPTIONAL = {
    'creature': ('en-US-BrianMultilingualNeural', 0.95),   # the thing - calm, and too slow for what it says
    'official': ('en-US-EricNeural',              1.00),   # a radio, a recording, an answerphone - flat, no feeling
}

# ---- PITCH shifts a voice WITHOUT changing how long the line takes, so the timing that
# tools/words.py measured stays exact. This is what makes the creature wrong: a voice that is calm,
# and far too low for the body it is coming out of.
PITCH = {
    'creature': 0.88,
}

# ---- What a speaker is called on screen when a caption shows who is talking.
# The narrator and the main character are blank on purpose: a badge on every line is noise.
SPEAKER_NAMES = {
    'nar': '', 'man': '', 'sister': 'HIS SISTER',
    'father': 'HIS FATHER', 'mother': 'HIS MOTHER', 'teacher': 'THE TEACHER', 'child': 'CHILD',
    'creature': 'THE THING', 'official': 'RECORDING',
    # the retired tags, so an old script still gets a badge
    'you': '', 'lady': 'HER', 'oldman': 'THE OLD MAN', 'oldlady': 'THE OLD WOMAN',
    'ally': 'ALLY', 'family': 'FAMILY', 'stranger': 'VOICE',
}

# ---- WHICH PERMANENT FACE SPEAKS WITH WHICH PERMANENT VOICE.
# The faces are in src/Cast3D.ts. Keeping this map means a cast member sounds the same in every
# video, which is the whole point of having a permanent cast at all. A story casting CAST3.elias
# writes his lines as [teacher]; it does not pick a new voice for him.
CAST_VOICE = {
    # the present-day cast
    'noah': 'man', 'mira': 'sister', 'elias': 'teacher', 'rose': 'mother',
    'sam': 'sister', 'lily': 'child', 'dale': 'teacher',
    # the village set - the same faces in period clothes, so the same voices
    'isla': 'child', 'erik': 'child', 'tom': 'man', 'mckenzie': 'teacher',
    'agnes': 'mother', 'terence': 'father', 'lyra': 'child', 'matthew': 'child',
    # the three channel ghosts
    'gwoman': 'mother', 'ggrin': 'creature', 'gchild': 'child',
}
# There is no `you` entry: WHICH face the story happens to changes per story, and that part is cast
# as `man` or `sister` depending on who it is.


def resolve(tag: str) -> str:
    """A retired tag -> the tag that speaks it now. Any current tag comes back unchanged."""
    return ALIASES.get(tag, tag)


def voice_of(cast_id: str) -> str:
    """The tag a permanent cast member speaks with. An unknown face falls back to the narrator."""
    return CAST_VOICE.get(cast_id, 'nar')


def check(voices: dict) -> list:
    """Every way a story's VOICES table can break the permanent cast. Empty list = it is fine."""
    bad = []
    for tag in LOCKED:
        want = PERMANENT[tag]
        got = voices.get(tag)
        if got is None:
            bad.append('%s is missing - the permanent cast has no %s' % (tag, tag))
        elif tuple(got)[0] != want[0]:
            bad.append('%s is recast to %s; the permanent voice is %s (policy 1A applies to voices)'
                       % (tag, tuple(got)[0], want[0]))
    seen = {}
    for tag, val in voices.items():
        if tag in ALIASES:
            continue        # an alias is the SAME part under its old name, not a second character
        seen.setdefault(tuple(val)[0], []).append(tag)
    for name, tags in seen.items():
        if len(tags) > 1:
            bad.append('%s is cast twice (%s) - two characters with one voice are one character'
                       % (name, ', '.join(sorted(tags))))
    return bad


def table() -> str:
    """The cast, printed - for tools/voices_list.py and for a quick look."""
    rows = ['  LOCKED (never recast)']
    for t in LOCKED:
        rows.append('    %-9s %-32s %.2f  %s' % (t, PERMANENT[t][0], PERMANENT[t][1], SPEAKER_NAMES.get(t) or '-'))
    rows.append('  FREE (recast per story)')
    for t in OPTIONAL:
        rows.append('    %-9s %-32s %.2f  %s' % (t, OPTIONAL[t][0], OPTIONAL[t][1], SPEAKER_NAMES.get(t) or '-'))
    rows.append('  RETIRED TAGS (an old script still speaks; same voice as the tag on the right)')
    for t, to in ALIASES.items():
        rows.append('    %-9s -> %-9s %s' % (t, to, PERMANENT[to][0]))
    return '\n'.join(rows)


if __name__ == '__main__':
    print(table())


# ===== VOICE SELECTION POLICY (2026-12) =====
# LONG video: every speaking character has its OWN distinct voice from VOICES, chosen for role and personality, and keeps
#   it for the whole video (and the whole channel, for the seven permanent ones). One character = one voice, always.
# REEL / SHORT: at most REEL_MAX voices IN TOTAL - the narrator plus, when the story needs it, ONE most important
#   character (story/voices.py REEL_VOICES = ['tag']). Every other tag is read by the narrator. The character keeps the
#   SAME voice it has in the long video. Default REEL_VOICES = [] keeps the Reel one speaker, which is what Instagram's
#   voice translation needs ("Translations failed ... multiple speakers", 2026-11-12): a two-voice Reel may lose it.
REEL_MAX = 2


def reel_cast(reel_voices, voices: dict) -> list:
    """the character tags a Reel may voice (besides 'nar'); raises on a cast that breaks the policy"""
    tags = [resolve(t) for t in (reel_voices or []) if resolve(t) != 'nar']
    if len(set(tags)) != len(tags):
        raise ValueError('REEL_VOICES lists a tag twice')
    if 1 + len(tags) > REEL_MAX:
        raise ValueError(f'REEL_VOICES {tags}: a Reel/Short uses at most {REEL_MAX} voices in total - the narrator and '
                         f'ONE most important character. Pick one; the others are read by the narrator.')
    for t in tags:
        if t not in voices:
            raise ValueError(f'REEL_VOICES tag [{t}] has no voice in VOICES')
    return tags


def reel_who(tag: str, cast: list) -> str:
    """who speaks a Reel line tagged `tag`: the character's own voice if it is in the Reel cast, else the narrator"""
    tag = resolve(tag)
    return tag if tag in cast else 'nar'
