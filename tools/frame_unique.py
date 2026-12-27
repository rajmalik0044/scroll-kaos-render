#!/usr/bin/env python3
"""FRAME UNIQUENESS + DETAIL + MOTION GATE (channel policy 2J and 2K).

  python3 tools/frame_unique.py check  <video.mp4> [<video2.mp4> ...]   PASS / FAIL, exit 1 on FAIL
  python3 tools/frame_unique.py record <Title> <video.mp4> [...]        add the delivered videos' frames to the ledger
  python3 tools/frame_unique.py list                                     what the ledger holds

check, for every video given:
  1. NEW FRAMES (2K): one frame per second is hashed (256-bit dHash, 17x16 grey) and compared with every frame of every
     earlier video in the ledger ($SCROLL_KAOS_HOME/frames-used.json, default ~/.scroll-kaos/). A frame within
     SAME_BITS bits of an earlier video's frame is a reused frame. FAIL when more than MAX_REUSED of the samples are reused.
     The end screen (last END_S seconds of a 16:9 video) is skipped: its overlay is fixed by design.
  2. DETAIL (2J): edge density of each sampled frame (share of pixels on an edge at 480 px wide). A frame under
     MIN_EDGES is an empty frame (a plain wall, a black void). FAIL when more than MAX_EMPTY of the samples are empty.
  4. BLOCKED / DEAD FRAME (2026-12, the Herbert Solomon Reel): the share of picture rows (caption third left out) that
     are one flat tone - a chair back, a pew, a well wall or a black ceiling filling the frame, the camera inside a shelf.
     A second over DEAD_BAND is blocked. FAIL on 2 blocked seconds in a row, or more than MAX_BLOCKED of the samples.
  3. MOTION (2J): every second, two frames 0.2 s apart are compared; a second whose mean difference is under
     MIN_MOVE grey levels is FROZEN. FAIL on any frozen second outside the first and last second.
Needs ffmpeg and numpy. The ledger is shared by every video made on this machine; send it along when changing machine.
"""
import sys, os, json, subprocess
import numpy as np

HOME = os.environ.get('SCROLL_KAOS_HOME') or os.path.expanduser('~/.scroll-kaos')
LEDGER = os.path.join(HOME, 'frames-used.json')
SAME_BITS = 18      # of 256: closer than this = the same picture
MAX_REUSED = 0.0    # no frame from an earlier video, at all
MIN_EDGES = 0.035   # share of edge pixels a detailed frame has at least
MAX_EMPTY = 0.05
MIN_MOVE = 0.35     # mean |difference| in grey levels between frames 0.2 s apart
END_S = 10   # the end screen is 10 seconds (policy)


def probe(p):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', p], capture_output=True, text=True).stdout
    j = json.loads(o or '{}'); st = (j.get('streams') or [{}])[0]
    return float(j.get('format', {}).get('duration', 0)), int(st.get('width', 0)), int(st.get('height', 0))


def grab(p, fps, w, h, start=0.0):
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-ss', f'{start:.2f}', '-i', p, '-vf', f'fps={fps},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    n = len(raw) // (w * h)
    return np.frombuffer(raw[: n * w * h], np.uint8).reshape(n, h, w).astype(np.float32)


def dhash(fr):
    # fr: 16 x 17 grey -> 256 bits as a hex string
    b = (fr[:, 1:] > fr[:, :-1]).flatten()
    return '%064x' % int(''.join('1' if x else '0' for x in b), 2)


def bits(a, b):
    return bin(int(a, 16) ^ int(b, 16)).count('1')


def samples(p):
    dur, W, H = probe(p)
    vert = H > W
    body = dur - (0 if vert else END_S) if dur > END_S + 5 else dur
    small = grab(p, 1, 17, 16)[: int(body)]
    bw = 480; bh = int(round(bw * H / max(1, W) / 2) * 2) or 270
    big = grab(p, 1, bw, bh)[: int(body)]
    a = grab(p, 1, 160, int(160 * H / max(1, W)), 0.0)[: int(body)]
    b = grab(p, 1, 160, int(160 * H / max(1, W)), 0.2)[: int(body)]
    return measure(small, big, a, b)


def measure(small, big, a, b):
    """the gate's numbers from grey frames: small = 1/s at 17x16, big = 1/s at 480 wide, a/b = pairs 0.2 s apart"""
    hashes = [dhash(f) for f in small]
    edges = []
    for f in big:
        gx = np.abs(np.diff(f, axis=1))[:-1, :]; gy = np.abs(np.diff(f, axis=0))[:, :-1]
        edges.append(float(((gx + gy) > 24).mean()))
    n = min(len(a), len(b))
    moves = [float(np.abs(a[i] - b[i]).mean()) for i in range(n)]
    return hashes, edges, moves


def verdict(hashes, edges, moves, old):
    """(reused, empty, frozen) lists for one video against the ledger's (title, hash) pairs"""
    reused = []
    for i, h in enumerate(hashes):
        for t, o in old:
            if bits(h, o) < SAME_BITS:
                reused.append((i, t)); break
    empty = [i for i, e in enumerate(edges) if e < MIN_EDGES]
    frozen = [i for i, m in enumerate(moves) if m < MIN_MOVE and 0 < i < len(moves) - 1]
    return reused, empty, frozen


DEAD_BAND = 0.30    # share of the picture that is one featureless band
MAX_BLOCKED = 0.04


def dead_share(f):
    """share of rows (top two thirds, above the captions) whose grey spread is under 4 levels"""
    top = f[: int(f.shape[0] * 0.66)]
    return float((top.std(axis=1) < 4).mean())


def blocked(big):
    """seconds whose picture is mostly one flat band, and whether that FAILS (2 in a row, or over MAX_BLOCKED)"""
    secs = [i for i, f in enumerate(big) if dead_share(f) > DEAD_BAND]
    run = any(b - a == 1 for a, b in zip(secs, secs[1:]))
    return secs, (run or len(secs) > MAX_BLOCKED * max(1, len(big)))


def load():
    try:
        return json.load(open(LEDGER, encoding='utf-8'))
    except Exception:
        return []


def check(paths):
    led = load(); bad = 0
    old = [(v['title'], h) for v in led for h in v['hashes']]
    for p in paths:
        hashes, edges, moves = samples(p)
        if not hashes:
            print(f'FAIL {p}: no frames read (ffmpeg?)'); bad += 1; continue
        reused, empty, frozen = verdict(hashes, edges, moves, old)
        r_ok = len(reused) <= MAX_REUSED * len(hashes)
        e_ok = len(empty) <= MAX_EMPTY * len(edges)
        f_ok = not frozen
        dur, W, H = probe(p); bw = 480; bh = int(round(bw * H / max(1, W) / 2) * 2) or 270
        bsecs, b_bad = blocked(grab(p, 1, bw, bh)[: len(hashes)])
        print(f'{os.path.basename(p)}: {len(hashes)} s sampled against {len(old)} earlier frames ({LEDGER})')
        print(f'  {"PASS" if r_ok else "FAIL"} new frames: {len(reused)} reused' + (f' (e.g. second {reused[0][0]} = a frame of "{reused[0][1]}")' if reused else ''))
        print(f'  {"PASS" if e_ok else "FAIL"} detail: {len(empty)} empty frames, median edge density {np.median(edges):.3f} (min {MIN_EDGES})' + (f' - seconds {empty[:8]}' if empty else ''))
        print(f'  {"PASS" if f_ok else "FAIL"} motion: {len(frozen)} frozen seconds, median change {np.median(moves) if moves else 0:.2f}' + (f' - seconds {frozen[:8]}' if frozen else ''))
        print(f'  {"FAIL" if b_bad else "PASS"} blocked/dead frames: {len(bsecs)} second(s) mostly one flat band (camera behind a prop or wall, black ceiling)' + (f' - seconds {bsecs[:10]}' if bsecs else ''))
        bad += (not r_ok) + (not e_ok) + (not f_ok) + bool(b_bad)
    print('frame gate:', 'PASS' if not bad else 'FAIL')
    return 1 if bad else 0


def record(title, paths):
    led = [v for v in load() if v['title'] != title]
    hs = []
    for p in paths:
        hs += samples(p)[0]
    led.append({'title': title, 'hashes': hs})
    os.makedirs(HOME, exist_ok=True)
    json.dump(led, open(LEDGER, 'w', encoding='utf-8'))
    print(f'recorded "{title}": {len(hs)} frames; the ledger holds {len(led)} videos ({LEDGER})')
    return 0


def show():
    led = load()
    print(f'{len(led)} videos in the frame ledger ({LEDGER})')
    for v in led:
        print(f'  {v["title"]}: {len(v["hashes"])} frames')
    return 0


if __name__ == '__main__':
    import shutil
    a = sys.argv[1:]
    if a[:1] in (['check'], ['record']) and not (shutil.which('ffmpeg') and shutil.which('ffprobe')):
        print('FAIL: ffmpeg and ffprobe are needed on PATH (the cloud render image has them; locally install ffmpeg)'); sys.exit(1)
    if a[:1] == ['check'] and len(a) > 1: sys.exit(check(a[1:]))
    if a[:1] == ['record'] and len(a) > 2: sys.exit(record(a[1], a[2:]))
    if a[:1] == ['list']: sys.exit(show())
    print(__doc__); sys.exit(2)
