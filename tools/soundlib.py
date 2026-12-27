"""THE SOUND LIBRARY - real recorded music, ambiences, scares, screams and voices, chosen by the SITUATION.

tools/ambience.py and tools/mix.py used to make every sound from code. They still can (every cue keeps
its procedural version as a fallback), but when `sounds/library.json` is present the soundtrack is built
from the channel's own sound pack in `sounds/` (79 tracks, 48 kHz stereo):

    sounds/01_background_music       7 beds: theme, mystery, music box, teaser, abyss, reel, outro
    sounds/02_mystery_and_suspense   clue, reveal, twist, clock, cliffhanger, radio, shadow whoosh
    sounds/03_jumpscares_and_shocks  lunge, instant hit, door slam, mirror, roar, sub drop, violin stabs
    sounds/04_risers_and_tension     dread riser, panic riser, hush suck-in, heartbeats, reverse cymbal
    sounds/05_ambience_backgrounds   house room tone, night wind, basement drips, night forest, terror
    sounds/06_horror_sfx_cues        door creak, knocks, footsteps, breathing, whispers, glass, bell ...
    sounds/07_screaming_sounds       14 screams, from a distant corridor scream to a demonic roar
    sounds/08_horror_voices_...      16 voices: "Don't look behind you", "Let me in", giggles, humming ...

NOTHING HAS TO BE ASKED FOR. A video picks its sound like this:

  1. MUSIC BED (tools/mix.py). The whole video gets ONE score, picked from the story's own words:
     music box / lullaby / doll -> the cursed music box; clue / missing / police -> the investigation bed;
     cave / basement / ocean -> the abyss drone; anything else -> the channel theme. The Long video opens
     on the teaser-tension bed until the line "...back to the beginning", and closes on the cold piano
     outro. A Reel always gets the clean underscore (no melody: policy 3, Instagram voice translation).
     story/music.json {"track": "mystery"} forces one; a story/music.wav of your own still wins; and
     {"procedural": true} brings back the synth bed.
  2. AMBIENCE (tools/ambience.py). Every shot gets the sound of its PLACE, found from the set / kit name,
     its options, and the words spoken over it: house room tone, night wind outdoors, drips below ground,
     crickets in the woods. The MOOD of the shot layers on top: dread adds a slow heartbeat, terror adds
     the terror pressure bed. Shots that share a place share one continuous loop; changes cross-fade.
     Force a place with v={'amb': 'basement'} on a shot, or {"places": {"bedwide": "house"}} in
     story/ambience.json.
  3. SCARES. Every cue name in CUES below can be asked for exactly as before (scare='jumpscare',
     story/scares.json, story/sfx.json). Hits are placed so the IMPACT lands on the asked-for time, not
     the start of the file. Cues with several recordings rotate through them, so the third knock in a
     video is not the same knock as the first.
  4. WORDS. The narration is read for sounds it names: "three knocks", "a door creaked", "she screamed",
     "the phone buzzed", "glass shattered", "giggling" ... each becomes its cue just after the line. These
     are SMALL cues only (no jumpscares from words), rationed per cue, and they obey the spacing law in
     tools/ambience.py. Switch off with {"autoWords": false} in story/ambience.json.
  5. VOICES (v_* cues) are spoken lines. They are never laid over the narration: the cue slides to the
     next gap in the speech that is long enough for it, or is dropped and logged.

{"library": false} in story/ambience.json turns the whole library off, back to the all-procedural sound.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import zlib

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIB = os.path.join(ROOT, 'sounds')
SR = 48000

# ------------------------------------------------------------------ the cue table
# name: (recordings (rotated), dB vs the voice, hush s, counts as a SHOCK, placement, procedural fallback)
#   placement: 'start' the file starts at the time asked for
#              'hit'   the loudest moment of the file lands on the time asked for
#              'voice' a spoken line: moved into the next gap in the narration
CUES = {
    # --- the original fifteen names, now recorded
    'jumpscare': (['01_jumpscare_full_monster_lunge', '02_jumpscare_instant_shock_hit', '04_jumpscare_mirror_shatter_sting'], -6, 0.55, True, 'hit', 'jumpscare'),
    'stab':      (['07_jumpscare_violin_shriek_psycho'], -12, 0.18, True, 'hit', 'stab'),
    'hit':       (['06_jumpscare_sub_bass_bwam_drop', '03_jumpscare_door_slam_terrors'], -12, 0.12, True, 'hit', 'hit'),
    'drop':      (['06_jumpscare_sub_bass_bwam_drop'], -10, 0.0, False, 'start', 'drop'),
    'riser':     (['01_riser_dread_climb_4s'], -18, 0.0, False, 'start', 'riser'),
    'knock':     (['02_sfx_three_knocks_wood'], -16, 0.30, False, 'start', 'knock'),
    'door':      (['01_sfx_heavy_door_creak'], -20, 0.15, False, 'start', 'door'),
    'breath':    (['05_sfx_close_breathing_behind'], -20, 0.20, False, 'start', 'breath'),
    'whisper':   (['06_sfx_ghostly_whispers'], -22, 0.25, False, 'start', 'whisper'),
    'footstep':  (['03_sfx_footsteps_slow_approach'], -22, 0.0, False, 'start', 'footstep'),
    'scream':    (['01_scream_female_pure_terror', '04_scream_male_sudden_startle', '03_scream_sudden_shock_yelp'], -14, 0.35, True, 'hit', 'scream'),
    'glass':     (['08_sfx_glass_shatter'], -16, 0.10, False, 'hit', 'glass'),
    'metal':     (['09_sfx_metal_blade_scrape'], -20, 0.0, False, 'start', 'metal'),
    'bell':      (['10_sfx_church_bell_toll'], -16, 0.25, False, 'start', 'bell'),
    # --- mystery and suspense
    'clue':        (['01_mystery_clue_discovered'], -18, 0.0, False, 'start', 'bell'),
    'reveal':      (['02_mystery_strange_revelation'], -18, 0.2, False, 'start', 'bell'),
    'twist':       (['03_mystery_eerie_plot_twist_sting'], -14, 0.3, False, 'hit', 'hit'),
    'clock':       (['04_mystery_grand_clock_paranoia_loop'], -22, 0.0, False, 'start', 'knock'),
    'cliffhanger': (['05_mystery_unsolved_question_chord'], -16, 0.25, False, 'start', 'bell'),
    'radio':       (['06_mystery_phantom_radio_anomaly'], -22, 0.0, False, 'start', 'whisper'),
    'shadow':      (['07_mystery_shadow_movement_whoosh'], -16, 0.15, False, 'hit', 'breath'),
    # --- shocks (rationed by the spacing law)
    'door_slam':   (['03_jumpscare_door_slam_terrors'], -10, 0.4, True, 'hit', 'hit'),
    'mirror':      (['04_jumpscare_mirror_shatter_sting'], -8, 0.45, True, 'hit', 'jumpscare'),
    'roar':        (['05_jumpscare_monster_growl_roar'], -10, 0.4, True, 'hit', 'hit'),
    'violin':      (['07_jumpscare_violin_shriek_psycho'], -10, 0.3, True, 'hit', 'stab'),
    # --- risers and tension
    'riser_fast':  (['02_riser_panic_fast_2s'], -16, 0.0, False, 'start', 'riser'),
    'suck':        (['03_hush_silence_suck_in'], -16, 0.0, False, 'start', 'silence'),
    'heartbeat':   (['04_heartbeat_slow_dread_12s'], -18, 0.0, False, 'start', 'footstep'),
    'heartbeat_fast': (['05_heartbeat_fast_panic_12s'], -16, 0.0, False, 'start', 'footstep'),
    'transition':  (['06_reverse_cymbal_transition'], -18, 0.0, False, 'hit', 'riser'),
    # --- everyday sounds that turn wrong
    'run':         (['04_sfx_footsteps_running_chase'], -18, 0.0, False, 'start', 'footstep'),
    'distant_scream': (['07_sfx_distant_scream', '08_scream_distant_corridor_echo'], -20, 0.2, False, 'start', 'scream'),
    'static':      (['11_sfx_vinyl_vhs_static_glitch'], -20, 0.0, False, 'start', 'hit'),
    'thud':        (['12_sfx_body_thud_fall'], -14, 0.15, False, 'hit', 'hit'),
    'phone':       (['13_sfx_phone_vibrate_table'], -18, 0.0, False, 'start', 'knock'),
    'floorboard':  (['14_sfx_floorboard_groan'], -18, 0.15, False, 'start', 'door'),
    # --- screams (the loud, close ones are shocks; distant / muffled / sobbing ones are story)
    'scream_woman':   (['01_scream_female_pure_terror'], -12, 0.35, True, 'hit', 'scream'),
    'scream_man':     (['02_scream_male_agony_pain'], -12, 0.3, True, 'hit', 'scream'),
    'yelp':           (['03_scream_sudden_shock_yelp'], -12, 0.3, True, 'hit', 'scream'),
    'startle':        (['04_scream_male_sudden_startle'], -12, 0.3, True, 'hit', 'scream'),
    'child_wail':     (['05_scream_child_ghost_wail'], -16, 0.3, False, 'start', 'scream'),
    'banshee':        (['06_scream_banshee_supernatural'], -10, 0.45, True, 'hit', 'scream'),
    'demon_scream':   (['07_scream_demonic_possessed_roar'], -10, 0.45, True, 'hit', 'scream'),
    'corridor_scream': (['08_scream_distant_corridor_echo'], -18, 0.2, False, 'start', 'scream'),
    'muffled_scream': (['09_scream_behind_closed_door'], -16, 0.2, False, 'start', 'scream'),
    'fall_scream':    (['10_scream_falling_into_abyss'], -14, 0.2, False, 'start', 'scream'),
    'choke':          (['11_scream_choking_struggle_gasp'], -16, 0.1, False, 'start', 'breath'),
    'wake_gasp':      (['12_scream_nightmare_wake_gasp'], -14, 0.2, False, 'start', 'breath'),
    'crowd_panic':    (['13_scream_crowd_mass_panic'], -14, 0.2, False, 'start', 'scream'),
    'sobbing':        (['14_scream_crying_sobbing_breakdown'], -18, 0.0, False, 'start', 'breath'),
    # --- voices: spoken lines and vocal textures. 'voice' placement keeps them out of the narration.
    'v_behind_you':   (['01_voice_ghost_behind_you'], -16, 0.3, False, 'voice', 'whisper'),
    'v_let_me_in':    (['02_voice_child_let_me_in'], -16, 0.3, False, 'voice', 'whisper'),
    'v_get_out':      (['03_voice_demon_get_out'], -12, 0.4, False, 'voice', 'whisper'),
    'v_hello':        (['04_voice_whisper_hello_is_anyone_there'], -16, 0.2, False, 'voice', 'whisper'),
    'v_run':          (['05_voice_man_panicked_run'], -14, 0.1, False, 'voice', 'whisper'),
    'v_never_empty':  (['06_voice_narrator_it_was_never_empty'], -14, 0.3, False, 'voice', 'whisper'),
    'v_dont_open':    (['07_voice_oldman_dont_answer_door'], -14, 0.2, False, 'voice', 'whisper'),
    'v_saw_its_face': (['08_voice_oldlady_i_saw_its_face'], -14, 0.2, False, 'voice', 'whisper'),
    'v_distress':     (['09_voice_radio_911_distress'], -16, 0.1, False, 'voice', 'whisper'),
    'v_counting':     (['10_voice_counting_one_two_three'], -14, 0.3, False, 'voice', 'whisper'),
    'v_help_me':      (['11_voice_ghost_help_me_echo'], -16, 0.3, False, 'voice', 'whisper'),
    'v_cant_escape':  (['12_voice_demon_you_cant_escape'], -12, 0.4, False, 'voice', 'whisper'),
    'giggle':         (['13_voice_creepy_child_giggle'], -18, 0.25, False, 'voice', 'whisper'),
    'laugh':          (['14_voice_manic_sinister_laugh'], -16, 0.3, False, 'voice', 'whisper'),
    'humming':        (['15_voice_eerie_humming_lullaby'], -22, 0.0, False, 'voice', 'whisper'),
    'panic_breathing': (['16_voice_frantic_panic_breathing'], -18, 0.0, False, 'start', 'breath'),
}

# The monster-intro beats (src/k3/Intro.tsx) and the recording each one gets.
BEAT_CUE = {'dark': 'riser', 'wrong': 'floorboard', 'loom': 'riser', 'over': 'breath',
            'sockets': 'transition', 'scale': 'shadow', 'lunge': 'roar'}

# ------------------------------------------------------------------ places
# place: (loop, trim dB). Trim levels the loops against each other: room tone is quiet by nature.
PLACES = {
    'house':    ('01_amb_haunted_house_room_tone', -3.0),
    'outdoor':  ('02_amb_midnight_wind_howling', 0.0),
    'basement': ('03_amb_basement_drips_cavern', -1.5),
    'forest':   ('04_amb_forest_crickets_eerie_night', -2.0),
}
PRESSURE = ('05_amb_intense_terror_pressure', -3.0)
HEART = ('04_heartbeat_slow_dread_12s', -4.0)
# the words that name a place, most specific first (a basement in a house is a basement)
PLACE_WORDS = [
    ('basement', 'basement cellar cave caves cavern sewer sewers tunnel tunnels crypt tomb mines bunker '
                 'underground dungeon vault catacomb catacombs drain drains drip drips boiler'),
    ('forest', 'forest woods wood trees tree field fields farm farmhouse barn garden park camp campsite campfire lake '
               'swamp marsh cornfield corn meadow trail graveyard cemetery grave graves orchard hill hills river creek'),
    ('outdoor', 'street streets road roads city cityblock block rooftop roof outside outdoors alley bridge highway '
                'storm mountain cliff beach parking yard porch sidewalk town village wind rain crosswalk balcony'),
    ('house', 'house home room bedroom bed kitchen bathroom hall hallway corridor apartment attic stairs staircase '
              'door doorway wall window closet lounge nursery school classroom hospital church '
              'office store shop car interior cabin hotel motel elevator lobby library garage quilt mirror sink '
              'desk clock table chair sofa couch tv firestation locker lockers'),
]
_PLACE_INDEX = {w: p for p, ws in PLACE_WORDS for w in ws.split()}
_PRIORITY = [p for p, _ in PLACE_WORDS]
# how much of each layer a mood gets
MOOD_MIX = {
    'calm':   {'env': 0.75, 'heart': 0.0,  'pressure': 0.0},
    'unease': {'env': 1.0,  'heart': 0.0,  'pressure': 0.0},
    'dread':  {'env': 0.9,  'heart': 0.45, 'pressure': 0.25},
    'terror': {'env': 0.7,  'heart': 0.7,  'pressure': 0.85},
}

# ------------------------------------------------------------------ music
MUSIC = {
    'theme':    '01_bgm_scroll_kaos_horror_theme',
    'mystery':  '02_bgm_mystery_investigation',
    'musicbox': '03_bgm_cursed_music_box_lullaby',
    'teaser':   '04_bgm_midnight_teaser_tension',
    'abyss':    '05_bgm_deep_abyss_dread_drone',
    'reel':     '06_bgm_reel_underscore_clean',
    'outro':    '07_bgm_ending_outro_cold_reflection',
}
MUSIC_WORDS = {
    'musicbox': r'music ?box|lullab|doll|nursery|toy|cradle|baby|ballerina|carousel',
    'mystery':  r'detective|clue|missing|disappear|vanish|investigat|police|evidence|case file|suspect|mystery|secret|diary|journal',
    'abyss':    r'\bcave|abyss|ocean|\bsea\b|underwater|underground|basement|cellar|tunnel|depths',
}

# ------------------------------------------------------------------ words in the narration
# (regex, cue). Small cues only. Each cue fires at most once every WORD_EVERY seconds.
WORDS = [
    (r'\bknock(s|ed|ing)?\b', 'knock'),
    (r'\b(door|gate)s? (creak|groan|swung|swing|opened|open)', 'door'),
    (r'\bcreak(s|ed|ing)?\b', 'floorboard'),
    (r'\bfloorboards?\b', 'floorboard'),
    (r'\bslam(s|med|ming)?\b', 'thud'),
    (r'\bfootsteps?\b|\bsteps behind\b', 'footstep'),
    (r'\b(ran|running|sprint(ed|ing)?)\b', 'run'),
    (r'\bwhisper(s|ed|ing)?\b', 'whisper'),
    (r'\bbreath(ing|ed)?\b|\bbreathe[sd]?\b', 'breath'),
    (r'\bscream(s|ed|ing)?\b|\bshriek(s|ed|ing)?\b', 'distant_scream'),
    (r'\b(glass|window|mirror) (shattered|broke|smashed|cracked)|\bshatter(s|ed|ing)?\b', 'glass'),
    (r'\bbells?\b|\btoll(s|ed|ing)?\b', 'bell'),
    (r'\bphone (buzz|vibrat|rang|ring)', 'phone'),
    (r'\b(static|radio|walkie)\b', 'static'),
    (r'\bfell\b(?! asleep)|\bcollapsed\b|\bthud\b', 'thud'),
    (r'\b(scrap(e|ed|ing)|scratch(es|ed|ing)?)\b', 'metal'),
    (r'\bgiggl(e|es|ed|ing)\b', 'giggle'),
    (r'\blaugh(s|ed|ing|ter)?\b', 'laugh'),
    (r'\bhum(s|med|ming)\b|\blullaby\b', 'humming'),
    (r'\bheart(beat)? (was )?(pound|hammer|rac)', 'heartbeat_fast'),
    (r'\bheartbeat\b', 'heartbeat'),
    (r'\b(sob|sobs|sobbed|sobbing|crying|wept)\b', 'sobbing'),
    (r'\bgasp(s|ed|ing)?\b', 'wake_gasp'),
    (r'\btick(ing)?\b|\bclock\b', 'clock'),
    (r'\bclue\b|\bnoticed\b|\bfound (a|the)\b', 'clue'),
]
WORD_EVERY = 45.0     # one cue type at most once per this many seconds when it comes from the words
WORD_MIN_GAP = 12.0   # and any two word cues at least this far apart: the words decorate, they do not drive


def available(cfg: dict | None = None) -> bool:
    if cfg is not None and cfg.get('library') is False:
        return False
    if os.environ.get('SK_NO_SOUNDLIB'):
        return False
    return os.path.exists(os.path.join(LIB, 'library.json'))


_MAN = None


def manifest() -> dict:
    global _MAN
    if _MAN is None:
        _MAN = {t['name']: t for t in json.load(open(os.path.join(LIB, 'library.json'), encoding='utf-8'))['tracks']}
    return _MAN


def has(name: str) -> bool:
    try:
        return name in manifest() and os.path.exists(os.path.join(LIB, manifest()[name]['file']))
    except FileNotFoundError:
        return False


_RAW: dict = {}


def load(name: str) -> np.ndarray:
    """A track as float32 stereo at 48 kHz, as recorded (not levelled). Cached."""
    if name in _RAW:
        return _RAW[name]
    p = os.path.join(LIB, manifest()[name]['file'])
    x = None
    try:
        import soundfile as sf
        x, sr = sf.read(p, dtype='float32', always_2d=True)
        if sr != SR:
            from math import gcd
            from scipy.signal import resample_poly
            g = gcd(int(sr), SR)
            x = resample_poly(x, SR // g, int(sr) // g, axis=0).astype(np.float32)
    except Exception:
        x = None
    if x is None:   # libsndfile without MP3: ask ffmpeg
        raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '2',
                              '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    _RAW[name] = np.ascontiguousarray(x[:, :2], dtype=np.float32)
    return _RAW[name]


def _frames(x: np.ndarray, hop: int = 960) -> np.ndarray:
    m = x.mean(axis=1)
    k = len(m) // hop
    if k == 0:
        return np.array([float(np.sqrt(np.mean(m.astype(np.float64) ** 2)) + 1e-12)])
    return np.sqrt(np.mean(m[:k * hop].reshape(k, hop).astype(np.float64) ** 2, axis=1)) + 1e-12


_LVL: dict = {}


def clip(name: str) -> np.ndarray:
    """The track levelled so that its SOUNDING part has an RMS of 1 - the same scale as the procedural
    cues in tools/ambience.py, so every dB number in the cue table means the same thing either way.
    (Plain RMS would make a jumpscare with half a second of built-in silence come out too loud.)"""
    if name not in _LVL:
        x = load(name)
        f = _frames(x)
        live = f[f > f.max() * 10 ** (-30 / 20)]
        r = float(np.sqrt(np.mean(live ** 2))) if len(live) else 1.0
        _LVL[name] = (x / (r + 1e-9)).astype(np.float32)
    return _LVL[name]


def impact(name: str) -> float:
    """Seconds into the track where the hit LANDS: the first 20 ms within 6 dB of its loudest moment.
    (The loudest frame itself can sit half a second into a screech; the ear hears the hit at its onset.)"""
    f = _frames(load(name))
    return float(np.argmax(f >= f.max() * 10 ** (-6 / 20))) * 960 / SR


def duration(name: str) -> float:
    return len(load(name)) / SR


# ------------------------------------------------------------------ the event renderer
class Track:
    """A list of sounds placed in time, rendered a chunk at a time - so a 10-minute video never holds a
    full-length stereo copy of every layer in memory. tools/mix.py calls render(a, b) per chunk."""

    def __init__(self, n: int):
        self.n = n
        self.ev = []        # (a, b, name, gain, fade, loop, offset)

    def add(self, at: float, name: str, gain: float, until: float | None = None, fade: float = 0.0, loop: bool = False):
        a = int(round(at * SR))
        x = clip(name)
        b = int(round(until * SR)) if until is not None else a + len(x)
        b = min(self.n, b)
        if b <= max(0, a) or a >= self.n:
            return
        self.ev.append((a, b, name, float(gain), int(fade * SR), loop, (zlib.crc32(name.encode()) % 9973) * 97))

    def render(self, a: int, b: int) -> np.ndarray:
        out = np.zeros((b - a, 2), np.float32)
        for ea, eb, name, gain, fade, loop, off in self.ev:
            lo, hi = max(a, ea), min(b, eb)
            if hi <= lo:
                continue
            x = clip(name)
            idx = np.arange(lo, hi)
            if loop:
                # global phase: two consecutive events on the same loop stay in step, so their
                # cross-fade is seamless instead of two copies of the same room beating
                seg = x[(idx + off) % len(x)]
            else:
                loc = idx - ea
                ok = (loc >= 0) & (loc < len(x))
                if not ok.any():
                    continue
                idx, loc = idx[ok], loc[ok]
                seg = x[loc]
            g = np.full(len(idx), gain, np.float32)
            if fade > 0:
                g *= np.clip((idx - ea) / fade, 0, 1) * np.clip((eb - idx) / fade, 0, 1)
            out[idx - a] += seg * g[:, None]
        return out


# ------------------------------------------------------------------ places and moods per shot
def _tokens(s: str) -> list:
    s = re.sub(r'([a-z])([A-Z])', r'\1 \2', str(s))
    return re.findall(r'[a-z]+', s.lower())


def place_of_text(*texts, glued: bool = False) -> str | None:
    score = {}
    for t in texts:
        for w in _tokens(t):
            # set names are glued words: 'bedwide' -> 'bed', 'doorcu' -> 'door'. Spoken words are not
            # ('carried' is not a car), so only names get the prefix match.
            hits = [w] if w in _PLACE_INDEX else (
                sorted((k for k in _PLACE_INDEX if len(k) >= 3 and w.startswith(k)), key=len, reverse=True) if glued else [])
            for h in hits[:1]:
                p = _PLACE_INDEX[h]
                score[p] = score.get(p, 0) + 1
    if not score:
        return None
    return sorted(score, key=lambda p: (-score[p], _PRIORITY.index(p)))[0]


def _shot_text(sh: dict, units: list, fps: float) -> str:
    s0, s1 = sh['s'] / fps, sh['e'] / fps
    return ' '.join(u['text'] for u in units if u['end'] > s0 and u['start'] < s1)


def shot_places(shots: list, fps: float, units: list, cfg: dict) -> list:
    """The place of every shot: explicit > the set / kit name > what is being said > the shot before."""
    forced = cfg.get('places') or {}
    out, prev = [], None
    named = [place_of_text(sh.get('set', ''), sh.get('kit', ''), json.dumps(sh.get('kitOpts') or {}), glued=True) for sh in shots]
    spoken = [place_of_text(_shot_text(sh, units, fps)) for sh in shots]
    default = cfg.get('place')
    if not default:
        votes = [p for p in named + spoken if p]
        default = max(set(votes), key=votes.count) if votes else 'house'
    for sh, nm, sp in zip(shots, named, spoken):
        v = sh.get('v') or {}
        p = v.get('amb') or sh.get('amb') or forced.get(sh.get('set')) or forced.get(sh.get('kit')) or nm or sp or prev or default
        if p not in PLACES:
            p = place_of_text(p) or default
        out.append(p)
        prev = p
    return out


def bed(n: int, shots: list, fps: float, moods: list, units: list, cfg: dict, vr: float) -> tuple:
    """The place-and-mood bed as a Track, plus a report {place: seconds}."""
    trk = Track(n)
    places = shot_places(shots, fps, units, cfg)
    ref = vr * 10 ** (float(cfg.get('libDb', cfg.get('db', -20))) / 20)
    lanes = {'env': [], 'heart': [], 'pressure': []}
    for sh, p, m in zip(shots, places, moods):
        mix = MOOD_MIX.get(m, MOOD_MIX['unease'])
        t0, t1 = sh['s'] / fps, sh['e'] / fps
        lanes['env'].append((t0, t1, PLACES[p][0], mix['env'] * 10 ** (PLACES[p][1] / 20)))
        lanes['heart'].append((t0, t1, HEART[0], mix['heart'] * 10 ** (HEART[1] / 20)))
        lanes['pressure'].append((t0, t1, PRESSURE[0], mix['pressure'] * 10 ** (PRESSURE[1] / 20)))
    XF = 0.9
    for segs in lanes.values():
        merged = []
        for t0, t1, name, g in segs:
            if merged and merged[-1][2] == name and abs(merged[-1][3] - g) < 1e-6 and t0 - merged[-1][1] < 0.05:
                merged[-1][1] = t1
            else:
                merged.append([t0, t1, name, g])
        for t0, t1, name, g in merged:
            if g <= 0:
                continue
            trk.add(max(0.0, t0 - XF / 2), name, g * ref, until=t1 + XF / 2, fade=XF, loop=True)
    report = {}
    for sh, p in zip(shots, places):
        report[p] = report.get(p, 0.0) + (sh['e'] - sh['s']) / fps
    return trk, report


# ------------------------------------------------------------------ cues
def speech(units: list) -> list:
    return sorted((float(u['start']), float(u['end'])) for u in units)


def gap_after(at: float, need: float, sp: list, within: float = 6.0, pad: float = 0.15):
    """The first time >= at where `need` seconds fit between two spoken lines, or None."""
    t = at
    for s, e in sp:
        if e + pad <= t:
            continue
        if s - pad >= t + need:
            break
        t = max(t, e + pad)
    return t if t - at <= within else None


class Cues:
    """Places recorded cues onto a Track: rotation between recordings, impact alignment, voice gaps."""

    def __init__(self, n: int, vr: float, units: list):
        self.trk = Track(n)
        self.vr = vr
        self.sp = speech(units)
        self.turn: dict = {}

    def recorded(self, name: str) -> bool:
        return name in CUES and any(has(t) for t in CUES[name][0])

    def when(self, name: str, at: float):
        """Where the cue really goes (a voice slides into a gap), or None if there is no room for it."""
        recs, _db, _h, _big, place, _fb = CUES[name]
        if place != 'voice':
            return at
        rec = next(t for t in recs if has(t))
        return gap_after(at, duration(rec), self.sp)

    def add(self, name: str, at: float, db: float) -> str:
        recs = [t for t in CUES[name][0] if has(t)]
        k = self.turn.get(name, 0)
        self.turn[name] = k + 1
        rec = recs[k % len(recs)]
        start = at - impact(rec) if CUES[name][4] == 'hit' else at
        self.trk.add(max(0.0, start), rec, self.vr * 10 ** (db / 20))
        return rec


def word_cues(units: list, cfg: dict) -> list:
    """(seconds, cue) for every sound the narration names, just after its line."""
    if cfg.get('autoWords') is False:
        return []
    found, last = [], {}
    for u in units:
        txt = u.get('text', '')
        for rx, name in WORDS:
            if re.search(rx, txt, re.I):
                t = float(u['end']) + 0.05
                if t - last.get(name, -1e9) >= WORD_EVERY:
                    found.append((t, name))
                    last[name] = t
                break    # one sound per line: the first thing it names
    out, prev = [], -1e9
    for t, name in sorted(found):
        if t - prev >= WORD_MIN_GAP:
            out.append((t, name))
            prev = t
    return out


# ------------------------------------------------------------------ music
def _find_text(units: list, rx: str):
    for u in units:
        if re.search(rx, u.get('text', ''), re.I):
            return float(u['end'])
    return None


def pick_music(units: list, cfg: dict, reel: bool) -> str:
    want = cfg.get('track')
    if want:
        return MUSIC.get(want, want)
    if reel:
        return MUSIC['reel']
    text = ' '.join(u.get('text', '') for u in units).lower()
    score = {k: len(re.findall(rx, text)) for k, rx in MUSIC_WORDS.items()}
    best = max(score, key=score.get) if score else None
    return MUSIC[best] if best and score[best] >= 3 else MUSIC['theme']


def music_plan(units: list, cfg: dict, reel: bool, dur: float) -> list:
    """[(start s, end s, track)] - teaser bed, the score, the outro."""
    main = pick_music(units, cfg, reel)
    if reel or dur < 60:
        return [(0.0, dur, main)]
    plan = []
    t0 = 0.0
    tease = _find_text(units, r'back to the beginning') if cfg.get('teaser', True) else None
    if tease and 8.0 < tease < dur * 0.4 and has(MUSIC['teaser']):
        plan.append((0.0, tease, MUSIC['teaser']))
        t0 = tease
    t1 = dur
    if cfg.get('outro', True) and has(MUSIC['outro']) and dur - t0 > 60:
        t1 = dur - duration(MUSIC['outro'])
    plan.append((t0, t1, main))
    if t1 < dur:
        plan.append((t1, dur, MUSIC['outro']))
    return plan


def render_music(plan: list, n: int) -> np.ndarray:
    """The score as one (n, 2) array, each section levelled to the same loudness, cross-faded 3 s."""
    out = np.zeros((n, 2), np.float32)
    XF = 3.0
    for i, (t0, t1, name) in enumerate(plan):
        x = clip(name) * 0.1
        a = int(max(0.0, t0 - (XF / 2 if i else 0)) * SR)
        b = min(n, int((t1 + (XF / 2 if i < len(plan) - 1 else 0)) * SR))
        loop = manifest()[name].get('loopable', False)
        idx = np.arange(a, b)
        loc = idx - a
        if loop:
            seg = x[loc % len(x)]
        else:
            loc = np.minimum(loc, len(x) - 1)
            seg = x[loc] * (np.arange(a, b) - a < len(x))[:, None]
        g = np.ones(len(idx), np.float32)
        f = int(XF * SR)
        if i:
            g *= np.clip((idx - a) / f, 0, 1)
        if i < len(plan) - 1:
            g *= np.clip((b - idx) / f, 0, 1)
        out[a:b] += seg * g[:, None]
    return out


def describe() -> str:
    lines = ['sound library: %s (%s)' % (LIB, 'present' if available() else 'MISSING - procedural sound only')]
    for k, (recs, db, hush, big, place, fb) in sorted(CUES.items()):
        lines.append('  %-16s %4d dB  hush %.2fs  %-5s %-9s %s' % (k, db, hush, 'SHOCK' if big else '', place, ', '.join(recs)))
    return '\n'.join(lines)


if __name__ == '__main__':
    print(describe())
