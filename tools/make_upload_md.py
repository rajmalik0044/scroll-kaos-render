"""Build the upload-details .md in the channel's fixed format (references/upload-details-gold.md, the
"It's Inside Your House" file the user approved as perfect). Only story-specific text comes from story/upload.json;
every fixed block (A/B steps and rules, pin steps, AI note, Instagram steps, community table, upload order, standard flags)
is written word for word the same every time. Chapters come from src/shots_long.json; lengths from the final MP4s.
Usage (work folder): python3 tools/make_upload_md.py <File_Prefix>   ->  final/<File_Prefix>_Upload_Details.md
Add --gold to reproduce the gold file exactly (no end-screen block, gold upload order, gold voice note) for testing."""
import sys, os, re, json, subprocess, importlib
sys.path[:0] = ['story', '.']
T = sys.argv[1]; GOLD = '--gold' in sys.argv
U = json.load(open('story/upload.json', encoding='utf-8'))
NEED = ['title', 'question', 'titles', 'hindi_title', 'thumbs', 'description', 'credit_long', 'hashtags_long', 'tags_story', 'short_title', 'short_hook',
        'short_credit', 'short_hashtags', 'ig_caption', 'ig_credit', 'ig_hashtags', 'hindi_caption', 'facebook', 'facebook_credit', 'threads',
        'pinterest_title', 'pinterest_description', 'community', 'flags']
miss = [k for k in NEED if k not in U] + [f'titles.{k}' for k in 'ABC' if k not in U.get('titles', {})] + [f'thumbs.{k}' for k in 'ABC' if k not in U.get('thumbs', {})]
miss += [f'community.{k}' for k in ('teaser', 'long_first_line', 'long_second_line', 'short_line', 'poll_options') if k not in U.get('community', {})]
miss += [f'flags.{k}' for k in ('top', 'age_restriction', 'bottom') if k not in U.get('flags', {})]
if GOLD and 'voice_note_gold' not in U: miss.append('voice_note_gold')
if miss: sys.exit('story/upload.json is missing: ' + ', '.join(miss) + '  (see references/upload-md-guide.md)')
Q = U['question']
assert U['hindi_caption'] and U['ig_caption'], 'captions must not be empty'
DEFAULT_TAGS = 'scary stories, horror stories, creepypasta, creepy stories, mystery stories, unsolved mysteries, horror shorts, scary shorts, short horror story, nightmare stories, paranormal, spooky stories, late night stories, dark stories, story time, Scroll Kaos'

def _reel_char():
    """the ONE character the Reel also voices (story/voices.py REEL_VOICES), or None = narrator only"""
    try:
        import importlib
        rv = [t for t in getattr(importlib.import_module('voices'), 'REEL_VOICES', []) or [] if t != 'nar']
        return rv[0] if rv else None
    except Exception:
        return None


def mmss(sec, floor=False): sec = int(sec) if floor else int(round(sec)); return f'{sec // 60}:{sec % 60:02d}'
def parts_of(kind):
    """The delivered part videos for 'long' or 'reel' - empty when the video was short enough to stay whole.
    A story over 3 minutes is delivered as parts (tools/split_plan.py), so the upload notes must list them."""
    p = f'src/parts_{kind}.json'
    if not os.path.exists(p): return []
    d = json.load(open(p, encoding='utf-8'))
    return d['parts'] if int(d.get('n', 1)) > 1 else []
def file_of(kind, part=None):
    sfx = 'YouTube_1920x1080' if kind == 'long' else 'Reel_1080x1920'
    lab = '' if part is None else f'_Part{part["i"]}_of_{part["of"]}'
    return f'final/{T}{lab}_{sfx}.mp4'
def dur(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True)
    try: return float(r.stdout.strip())
    except ValueError: return 0.0
def length(kind):
    """Total length of the kind, whether it was delivered whole or as parts."""
    if U.get(f'{kind}_length'): return U[f'{kind}_length']
    ps = parts_of(kind)
    if ps:
        tot = sum(dur(file_of(kind, p)) if os.path.exists(file_of(kind, p)) else float(p['secs']) for p in ps)
        return mmss(tot)
    f = file_of(kind)
    if os.path.exists(f): return mmss(dur(f))
    J = json.load(open(f'src/shots_{kind}.json')); return mmss(J['frames'] / J.get('fps', 30))
def part_lines(kind, label):
    """One '- <file> (Part n of N, about m:ss, ends on ...)' line per delivered part."""
    out = []
    for p in parts_of(kind):
        f = file_of(kind, p)
        secs = dur(f) if os.path.exists(f) else float(p['secs'])
        why = p.get('cut_reason', '')
        tail = f' - ends where {why}' if why and p['i'] < p['of'] and why not in ('start', 'end') else ''
        what = f'{label}, one video' if p['of'] == 1 else f'{label} Part {p["i"]} of {p["of"]}'
        out.append(f'- {os.path.basename(f)} ({what}, about {mmss(secs)}{tail})')
    return out
def chapters():
    if U.get('chapters'): return U['chapters']
    return [f'{mmss(t, floor=True)} {c}' for t, c in json.load(open('src/shots_long.json'))['chapter_times']]
def block(lines): return '```\n' + ('\n'.join(lines) if isinstance(lines, list) else lines) + '\n```'
def tags():
    story = [t.strip() for t in U['tags_story'].split(',') if t.strip()]
    seen, out = set(), []
    for t in story + [t.strip() for t in DEFAULT_TAGS.split(',')]:
        if t.lower() not in seen: seen.add(t.lower()); out.append(t)
    return ', '.join(out)
def voices_line():
    if U.get('voice_licence_flag'): return U['voice_licence_flag']
    try:
        v = importlib.import_module('voices'); names = []
        for k, (n, _) in v.VOICES.items():
            if n not in names: names.append(n)
    except Exception:
        names = ['en-AU-WilliamMultilingualNeural']
    vs = ', '.join(names[:-1]) + ' and ' + names[-1] if len(names) > 1 else names[0]
    edge = [n for n in names if n.endswith('Neural') and n.count('-') >= 2]
    src = ('Microsoft Edge neural TTS (reached through edge-tts, NOT a published third-party API; '
           'the licensed route to the same voices is Azure AI Speech)' if edge else 'Kokoro-82M (Apache-2.0)')
    return f'- AI voice licences: {src}; the terms for the {vs} voice{"s" if len(names) > 1 else ""} are UNVERIFIED. Check before monetising.'

# ---- THE REEL / SHORT PARTS (channel policy 6E). Every part is its own upload: its own title, description, caption,
# thumbnail and part number, and each one points to the part before and the part after it.
RP = parts_of('reel')
RPU = U.get('reel_parts') or []
if RP:
    _e = []
    if len(RPU) != len(RP):
        _e.append(f'reel_parts has {len(RPU)} entries but the Reel is delivered in {len(RP)} parts')
    for _i, _u in enumerate(RPU[:len(RP)], 1):
        for _k in ('title', 'description', 'ig_caption', 'thumb'):
            if not _u.get(_k): _e.append(f'reel_parts[{_i}].{_k} is empty')
        if len(RP) > 1 and f'Part {_i}' not in _u.get('title', ''): _e.append(f'reel_parts[{_i}].title must say "Part {_i}"')
        if len(RP) == 1 and re.search(r'\bPart\s*\d', _u.get('title', '')): _e.append('the Reel is ONE video (long video under 5 min): its title must not say "Part"')
        if _i > 1 and not _u.get('recap'): _e.append(f'reel_parts[{_i}].recap (what happened before) is empty')
        if _i < len(RP) and not _u.get('next_hook'): _e.append(f'reel_parts[{_i}].next_hook (why to watch the next part) is empty')
    _t = [_u.get('title', '').lower() for _u in RPU]
    if len(set(_t)) != len(_t): _e.append('every reel_parts title must be different')
    if _e: sys.exit('story/upload.json reel_parts: ' + '; '.join(_e) + '  (see references/upload-md-guide.md)')
def reel_thumb(p=None):
    return f'{T}_Reel_Thumb_1080x1920.jpg' if p is None else f'{T}_Part{p["i"]}_of_{p["of"]}_Reel_Thumb_1080x1920.jpg'

L_LEN, R_LEN = length('long'), length('reel')
CH = chapters()
reel_min = int(R_LEN.split(':')[0])
out = []
W = out.append
W(f"# {U['title']} — Upload Details (Scroll Kaos)\n")
W('Files in this set:')
_lp, _rp = part_lines('long', 'long video'), part_lines('reel', 'Reel')
if _lp:
    W(f'- the long video, about {L_LEN} in total, delivered in {len(_lp)} parts (none longer than 3:00):')
    for _l in _lp: W('  ' + _l)
else:
    W(f'- {T}_YouTube_1920x1080.mp4 (long video, about {L_LEN})')
if _rp:
    W(f'- the Reel, about {R_LEN} in total, delivered in {len(_rp)} parts (none longer than 3:00), English captions burned in:')
    for _l in _rp: W('  ' + _l)
else:
    W(f'- {T}_Reel_1080x1920.mp4 (Reel / Short, about {R_LEN}, English captions burned in)')
W(f'- {T}_Thumb_A_1280x720.jpg, _Thumb_B_, _Thumb_C_ (YouTube A/B test set)')
if RP:
    W(f'- one Reel / Short cover PER PART, each with its PART number in the corner: ' + ', '.join(reel_thumb(p) for p in RP))
else:
    W(f'- {reel_thumb()} (Reel / Short cover)')
if _lp:
    W(f'- one English and one Hindi .srt per part ({T}_Part1_of_{len(_lp)}_English.srt, _Hindi.srt, ... ) — each one starts at 0:00 for its own part\n')
else:
    W(f'- {T}_English.srt, {T}_Hindi.srt\n')
W('---\n')
W('## YouTube (long video)\n')
W('**Closing question (the same exact words are used in 4 places: the last spoken line, the last on-screen text, the end of the Reel caption, and both pinned comments):**\n')
W(block(Q) + '\n')
W('### Title options\n')
for k in 'ABC':
    W(f"Title {k} ({U['titles'][k]['angle']}):")
    W(block(U['titles'][k]['text']) + '\n')
W('Hindi title (optional, for a Hindi title track):')
W(block(U['hindi_title']) + '\n')
W('### A/B test (long video only)\n')
W('| File | How it differs |')
W('|---|---|')
for k in 'ABC': W(f"| {T}_Thumb_{k}_1280x720.jpg | {U['thumbs'][k]} |")
W('')
W('Titles for the title test: use Title A, Title B and Title C above.\n')
W('Steps (YouTube Studio menu names are UNVERIFIED):')
W(block(['1. YouTube Studio > Content > open the video > click the thumbnail.',
         '2. Choose "Test & compare" and upload Thumbnail A, B and C.',
         '3. If Studio also offers a title test, add Title A, B and C.',
         '4. Start the test.',
         '5. If Studio only allows one test type at a time: run the THUMBNAIL test first, then test the titles on a later video or after the first test ends.']) + '\n')
W('Rules while the test runs:')
W(block(['- Do not change the title or thumbnail by hand while a test is running.',
         '- Let YouTube pick the winner. It can take days (UNVERIFIED). Do not judge it by the first few hours.',
         '- Do not share the link in family or friends groups to "help" the test. Weak early watching can confuse the result (creator advice, UNVERIFIED).',
         '- Keep the winning title and thumbnail. Tell me the winner and I will note it.']) + '\n')
W('### Description\n')
desc = []
for p in U['description']: desc += [p, '']
desc += [Q, '', 'Chapters:'] + CH + ['', U['credit_long'], '', 'The narration voices are AI generated (text-to-speech). The story is fiction.', '', U['hashtags_long']]
W(block(desc) + '\n')
W('### Chapters only (if you need them on their own)\n')
W(block(CH) + '\n')
W('### Tags\n')
W(block(tags()) + '\n')
W('### Pinned comment (one text for BOTH the long video and the Short)\n')
W(block([U.get('pinned_first_line', 'Thank you for watching this one in the dark 🖤'), Q, 'Watch the full story on the channel. New short stories every week.']) + '\n')
W('How to pin it:')
W(block(['1. Right after you publish, post the comment above from your channel account.',
         '2. Tap the three dots next to the comment > Pin.',
         '3. Only one comment can be pinned at a time (UNVERIFIED if this changes).']) + '\n')
if not GOLD:
    W('### End screen (last 10 seconds of the long video)\n')
    W('The last 10 seconds are drawn with two empty video boxes on the right and an empty circle in the lower middle. Put YouTube\'s end-screen elements on them:')
    W(block(['1. YouTube Studio > Content > open the video > Editor > End screen (menu names UNVERIFIED).',
             '2. Add 2 video elements (for example "Most recent upload" and "Best for viewer") on the two boxes on the right.',
             '3. Add a Subscribe element on the circle in the lower middle.',
             '4. Start all elements at the start of the last 10 seconds and save.']) + '\n')
W('### AI-content disclosure note\n')
W(block('When you upload, YouTube Studio may ask if the video has "altered or synthetic content". The narration voices are AI text-to-speech; the pictures are drawn animation, not realistic people. Answer the question honestly for your channel (whether a label is required for this kind of video is UNVERIFIED).') + '\n')
if RP:
    W('---\n')
    one = len(RP) == 1   # the long video is under 5 min: the Reel is ONE video, never called a part
    W('## Reel / Short (one video: the long video is under 5 minutes)\n' if one else f'## Reel / Short parts ({len(RP)} parts; upload them IN ORDER, each with its own title, description and cover)\n')
    for p, u in zip(RP, RPU):
        i, n = p['i'], p['of']
        prev_t = RPU[i - 2]['title'] if i > 1 else None
        next_t = RPU[i]['title'] if i < n else None
        W(f'### {u["title"]}\n' if one else f'### Part {i} of {n} — {u["title"]}\n')
        W(f'- Video: {os.path.basename(file_of("reel", p))}')
        W(f'- Cover (thumbnail): {reel_thumb(p)}  ({"no part badge" if one else f"shows PART {i} in the corner"}; its idea: {u["thumb"]})\n')
        W('YouTube Shorts title:')
        W(block(u['title'] if u['title'].endswith('#shorts') else u['title'] + ' #shorts') + '\n')
        d = []
        if i > 1: d += [f'Part {i} of {n}. Previously (Part {i - 1}: {prev_t}): {u["recap"]}', '']
        elif not one: d += [f'Part 1 of {n}.', '']
        d += (u['description'] if isinstance(u['description'], list) else [u['description']]) + ['']
        if next_t: d += [f'Next: Part {i + 1} — {next_t}. {u["next_hook"]}', '']
        else: d += [Q, '']
        d += [U['short_credit'], 'Watch the full story on the channel.', u.get('hashtags') or U['short_hashtags']]
        W('YouTube Shorts description:')
        W(block(d) + '\n')
        cap = (u['ig_caption'] if isinstance(u['ig_caption'], list) else [u['ig_caption']])
        cap = ([] if one else [f'PART {i} of {n}']) + cap + ([f'Part {i + 1} is next on the profile ➡️'] if next_t else ['', U['ig_credit'], '', Q])
        W('Instagram Reel caption:')
        W(block(cap) + '\n')
    W('Pinned comment for every part: the same pinned comment from the YouTube section above.\n')

W('---\n')
W('## YouTube Shorts (use the Reel file; ONE title, no A/B test)\n' if not RP else '## YouTube Shorts (the whole story in one line, for a playlist or a channel post)\n')
W('Title:')
W(block(U['short_title']) + '\n')
W('Description:')
W(block([U['short_hook'], U['short_credit'], 'Watch the full story on the channel.', Q, U['short_hashtags']]) + '\n')
W('Pinned comment: use the same pinned comment from the YouTube section above.\n')
W('---\n')
W('## Instagram Reel\n')
W('Caption (ends with the closing question)' + (' — for a single post; each PART has its own caption above:' if RP else ':'))
W(block(U['ig_caption'] + ['', U['ig_credit'], '', Q]) + '\n')
W('Hashtags:')
W(block(U['ig_hashtags']) + '\n')
W('Hindi caption (optional):')
W(block(U['hindi_caption']) + '\n')
W('Voice translation steps (menu names UNVERIFIED):')
note = U['voice_note_gold'] if GOLD else ('Note: this Reel has exactly ONE speaker (the narrator), so the "multiple speakers" error should not happen. Whether Instagram translates AI voices is UNVERIFIED. If it still fails, tell me.'
        if not _reel_char() else f'Note: this Reel has TWO speakers (the narrator + {_reel_char()}, story/voices.py REEL_VOICES). Instagram refused translation for a multi-speaker Reel on 2026-11-12, so "Translations failed ... multiple speakers" is likely; set REEL_VOICES = [] and re-voice the Reel if translation matters.')
W(block(['1. Upload the Reel and go to the last screen before sharing.',
         '2. Open "Advanced settings" (or "More options").',
         '3. Turn on "Translate your voice with Meta AI" (or a similar voice translation switch).',
         '4. Pick the languages if it asks, then share.', note]) + '\n')
W('AI label note:')
W(block('In "Advanced settings", turn on the AI label ("AI info" or "Made with AI") if Instagram offers it, because the narration voices are AI generated (menu name UNVERIFIED).') + '\n')
W('Best posting time (do not guess times):')
W(block(['1. Professional dashboard > Insights > Total followers > Most active times (menu names UNVERIFIED).',
         '2. Look at the days and hours when your followers are most active.',
         '3. Post Reels inside those hours, on a steady schedule (for example the same days each week).']) + '\n')
W('Collab invite (you do this yourself; I never contact anyone):')
W(block(['1. On the last screen before sharing: Tag people > Invite collaborator (menu names UNVERIFIED).',
         '2. Choose the account. They must accept. The Reel then shows to both audiences.',
         'Types of accounts to invite:',
         '- Horror story or creepypasta pages',
         '- 3D animation and animated horror pages',
         '- Horror narrators or voice storytellers']) + '\n')
W('---\n')
W('## Facebook (post)\n')
W(block(U['facebook'] + ['', U['facebook_credit'], '', Q]) + '\n')
W('## Threads (post)\n')
W(block(U['threads'] + [Q]) + '\n')
W('## Pinterest\n')
W('Title:')
W(block(U['pinterest_title']) + '\n')
W('Description:')
W(block(U['pinterest_description']) + '\n')
W('---\n')
W('## Community post schedule (YouTube Studio > Create > Create post; scheduling in the post box is UNVERIFIED)\n')
W('Use the best times from YouTube Studio > Analytics > Audience > "When your viewers are on YouTube" (menu names UNVERIFIED). No clock times are given here on purpose.\n')
W('| # | Post | When (offset) | Image |')
W('|---|---|---|---|')
W('| 1 | Teaser | About 1 day before the long video goes public | Reel thumbnail or Thumbnail A |')
W('| 2 | Long video post | At the same time the long video is published | The winning (or first) thumbnail |')
W('| 3 | Short post | Same day as the Short, at its publish time | Reel thumbnail |')
W('| 4 | Follow-up poll (optional) | A day or more after the long video | No image needed |\n')
C = U['community']
W('1. Teaser:')
W(block(C['teaser']) + '\n')
W('2. Long video post:')
W(block([C['long_first_line'], C['long_second_line'], Q, '[paste the video link here]']) + '\n')
W('3. Short post:')
W(block([f'The {reel_min}-minute version is up as a Short. {C["short_line"]}', 'Watch the full story on the channel.', '[paste the Short link here]']) + '\n')
W('4. Follow-up poll — question:')
W(block('Which moment scared you the most?'))
W('Poll options (one per line):')
W(block(C['poll_options']) + '\n')
W('Possible extra (creator advice from a video you watched, UNVERIFIED, not confirmed by YouTube): a Community post made when the video is published may give viewers a second notification. It is only a possible extra; no result is promised.\n')
W('### Upload order\n')
step2 = '2. Long video (+ pinned comment, start the A/B test)' if GOLD else '2. Long video (+ English and Hindi .srt, end screen, pinned comment, start the A/B test)'
W(block(['1. Teaser community post (about 1 day before)', step2, '3. Long video community post', '4. Short (+ pinned comment)', '5. Short community post', '6. Follow-up poll (a day or more later)']) + '\n')
W('---\n')
W('## Flags (please read)\n')
F = U['flags']
flags = list(F['top'])
flags += ['- Thumbnail size limit (2 MB) is UNVERIFIED. Our files are about 100-250 KB.',
          f'- Reel length: Reels over about 3 minutes may be rejected (UNVERIFIED). This Reel is about {R_LEN}.',
          F.get('voice_translation', '- Instagram Voice translation with AI voices is UNVERIFIED. ' + ('This Reel has one speaker only.' if not _reel_char() else f'This Reel has two speakers (narrator + {_reel_char()}): Instagram may refuse to translate it.')),
          voices_line(),
          '- Remotion (the animation tool) is free for individuals and teams of up to 3 people; a company licence is needed for 4 or more.',
          F['age_restriction'],
          '- A/B test availability (thumbnail test, title test, 3 variants) on your channel is UNVERIFIED.',
          '- Community post scheduling is UNVERIFIED.',
          '- Reach note: reach changes from post to post. Judge after several Reels (for example 4-5), not one. Follower count can dip for a while. These reach notes are for Instagram only; nothing here is promised for YouTube or other platforms.']
flags += F['bottom']
W('\n'.join(flags))
os.makedirs('final', exist_ok=True)
dst = f'final/{T}_Upload_Details.md'
open(dst, 'w', encoding='utf-8').write('\n'.join(out))
print('written', dst, '| long', L_LEN, '| reel', R_LEN, '| chapters', len(CH))
