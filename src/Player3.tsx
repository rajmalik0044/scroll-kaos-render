import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Stage3, Set3, Grade } from './Stage3';
import { ChapterCard, ChoiceCard, parseChoice } from './Card';
import { jawAt, speakerAt, mainSpeaker, Words } from './k3/Lips';
import ENG from '../engine.json';
// ===== SCROLL KAOS 3D PLAYER (engine v0.5) =====
// The player (3D only since v0.9). Shot table, same chapter cards, same soft dissolves, same engine.json settings, so the
// rest of the pipeline (build_shots.py, split_plan.py, ci/plan.py, the 20 cloud jobs, the quality gate) does not change at all.
// THE ONE DIFFERENCE: a 3D set is given SECONDS from the start of its shot, not frames, and brings its own moving camera
// (see src/k3/Cam.tsx). That is what makes the motion identical whether engine.json says 30 fps or 60.
// Captions are NOT drawn here: this pipeline burns the Reel captions with ffmpeg and ships .srt for the long video.
export const FPS: number = (ENG as any).fps || 30;
const DIS: number = (ENG as any).dissolve ?? 8;
// the same Shot record the 2D player reads (tools/build_shots.py writes it). z/fx/fy/close are ignored in 3D: a 3D shot
// gets its framing from the set's own cam() and from v.fr, not from a crop of a flat drawing.
export type Shot3 = { b: number; s: number; e: number; set: string; v: any; close: boolean; z?: number; fx?: number; fy?: number; dir: number; off: number; fr?: string; cm?: string; tr?: Tr };
export const find = (shots: Shot3[], fr: number) => { let lo = 0, hi = shots.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (shots[m].s <= fr) lo = m; else hi = m - 1; } return lo; };
const ss = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
export const ShotView3: React.FC<{ sh: Shot3; frame: number; W: number; H: number; SETS: Record<string, Set3>; vert?: boolean; words?: Words }> = ({ sh, frame, W, H, SETS, vert, words }) => {
  const S = SETS[sh.set];
  if (!S) throw new Error('missing set ' + sh.set);
  // seconds since the shot started, and the shot's length in seconds. `t` stays clean (0 at the cut) so the camera move
  // runs over the whole shot; the per-shot `off` is handed to the set in `v` instead, for throwing its own loops
  // (fog, fire, grass, a sway seed) out of step - a re-shown set must never look like the same clip played again.
  const t = (frame - sh.s) / FPS, len = (sh.e - sh.s) / FPS;
  // LIP SYNC: the jaw opening for this exact frame, and who is speaking, handed to the set as v.lip / v.who.
  // A set animates the talker with <Person ... talk={v.lip} /> - see src/KitTemplate.tsx.
  const tAbs = frame / FPS;
  const v = { ...sh.v, off: (sh.off ?? 0) / FPS, dir: sh.dir, fr: sh.fr, cm: sh.cm ?? sh.v?.cm,
    // v.lip is a CHARACTER's jaw only: narration is a voice-over, so it never moves a mouth on screen (the Herbert Solomon
    // Reel opened the creature's mask into a black box in time with the narrator)
    lip: speakerAt(words, tAbs) && speakerAt(words, tAbs) !== 'nar' ? jawAt(words, tAbs) : 0, who: speakerAt(words, tAbs),
    // LIVING CHARACTERS LAW: each person's OWN mouth (<Person voice="lady" v={v} />), who is talking now, and the
    // character who talks most in this shot (v.spk) so the set's camera can find them (onSpeaker in k3/Cam.tsx)
    talkOf: (tag: string) => jawAt(words, tAbs, tag), speaking: speakerAt(words, tAbs), spk: mainSpeaker(words, sh.s / FPS, sh.e / FPS) };
  return <Stage3 S={S} v={v} t={t} len={len} W={W} H={H} vert={vert} />;
};
// ===== SHOT SWITCHING (policy 2M, v0.10). Every shot carries the transition INTO it (`tr`, written by tools/build_shots.py,
// or set by hand with the scene key tr=). The player draws it - the outgoing shot keeps moving under it, so no transition
// ever shows a frozen frame:
//   cut       a straight cut (inside a beat, on the beat's rhythm)
//   dissolve  10 frames, both shots moving (a softer join inside a beat)
//   whip      8 frames: the outgoing shot rushes off sideways with motion blur, the next one rushes in (beat changes, action)
//   zoom      9 frames: the camera "pushes through" the outgoing shot into the next (beat changes, a step deeper in)
//   dip       16 frames: the outgoing shot fades to black and the next one rises out of it (a chapter / a jump in time)
// Photosensitive-safe: nothing flashes; blur and fades are smooth.
export type Tr = 'cut' | 'dissolve' | 'whip' | 'zoom' | 'dip';
export const TR_LEN: Record<Tr, number> = { cut: 0, dissolve: 10, whip: 8, zoom: 9, dip: 16 };
/** the same rule tools/build_shots.py writes, for shot files made before v0.10 */
export const trFor = (shots: Shot3[], i: number, chapterAt: (fr: number) => boolean): Tr => {
  const sh = shots[i]; const prev = shots[i - 1];
  if (sh.v?.tr) return sh.v.tr;
  if (sh.tr) return sh.tr;
  if (!prev || sh.v?.hard) return 'cut';
  if (prev.b !== sh.b) return chapterAt(sh.s) ? 'dip' : (sh.b % 2 ? 'whip' : 'zoom');
  return i % 3 === 1 ? 'dissolve' : 'cut';
};
const easeIn = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * c; };
const easeOut = (x: number) => 1 - easeIn(1 - x);
const look = (tr: Tr, k: number, dir: number, W: number): { prev: React.CSSProperties; cur: React.CSSProperties } => {
  const blur = (b: number) => (b > 0.3 ? `blur(${b.toFixed(1)}px)` : 'none');
  switch (tr) {
    case 'dissolve': return { prev: {}, cur: { opacity: ss(k) } };
    case 'whip': { const bl = 22 * Math.sin(Math.PI * k) * (W / 1920);
      return { prev: { transform: `translateX(${(-dir * easeIn(Math.min(1, k * 1.25)) * W * 0.6).toFixed(1)}px)`, filter: blur(bl) },
               cur: { transform: `translateX(${(dir * (1 - easeOut(Math.max(0, k * 1.25 - 0.25))) * W * 0.6).toFixed(1)}px)`, filter: blur(bl), opacity: ss(k * 3) } }; }
    case 'zoom': { const bl = 10 * Math.sin(Math.PI * k) * (W / 1920);
      return { prev: { transform: `scale(${(1 + 0.14 * easeIn(k)).toFixed(4)})`, filter: blur(bl) },
               cur: { transform: `scale(${(1.08 - 0.08 * easeOut(k)).toFixed(4)})`, filter: blur(bl), opacity: ss(k * 1.4) } }; }  // gentle: never a big zoom
    case 'dip': return { prev: { opacity: k < 0.5 ? 1 - ss(k * 2) : 0 }, cur: { opacity: k < 0.5 ? 0 : ss(k * 2 - 1) } };
    default: return { prev: {}, cur: {} };
  }
};
export const makeVideo3 = (data: { shots: Shot3[]; chapters: { s: number; n: number; title: string }[] }, W: number, H: number, SETS: any, vertical = false, words?: Words) => {
  const chapterAt = (fr: number) => data.chapters.some((c) => c.s > 0 && Math.abs(c.s - fr) <= 0.4 * FPS);
  const C: React.FC = () => {
    const frame = useCurrentFrame(); const i = find(data.shots, frame); const sh = data.shots[i];
    const ch = data.chapters.find((c) => frame >= c.s && frame < c.s + 3 * FPS);
    const prev = i > 0 ? data.shots[i - 1] : null;
    const into = frame - sh.s;
    const tr = trFor(data.shots, i, chapterAt); const N = TR_LEN[tr] || (tr === 'dissolve' ? DIS : 0);
    const on = !!prev && N > 0 && into < N;
    const st = on ? look(tr, (into + 1) / (N + 1), sh.dir || 1, W) : { prev: {}, cur: {} };
    return (
      <AbsoluteFill style={{ background: '#05070b', overflow: 'hidden' }}>
        {on && prev && <AbsoluteFill style={st.prev}><ShotView3 sh={prev} frame={frame} W={W} H={H} SETS={SETS} vert={vertical} words={words} /></AbsoluteFill>}
        <AbsoluteFill style={st.cur}><ShotView3 sh={sh} frame={frame} W={W} H={H} SETS={SETS} vert={vertical} words={words} /></AbsoluteFill>
        <Grade W={W} H={H} />
        {ch && (parseChoice(ch.title)
          ? <ChoiceCard W={W} H={H} t={(frame - ch.s) / FPS} n={ch.n} c={parseChoice(ch.title)!} vertical={vertical} />
          : <ChapterCard W={W} H={H} t={(frame - ch.s) / FPS} n={ch.n} title={ch.title} vertical={vertical} />)}
      </AbsoluteFill>
    );
  };
  return C;
};
// QA: one still per shot, taken at 60 % of the shot (the same contract as the 2D makeQA, so qa_sheets.sh works unchanged)
export const makeQA3 = (data: { shots: Shot3[] }, W: number, H: number, SETS: any, vertical = false, words?: Words) => {
  const C: React.FC = () => { const i = useCurrentFrame(); const sh = data.shots[Math.min(i, data.shots.length - 1)]; const at = Math.floor(sh.s + (sh.e - sh.s) * 0.6); return <AbsoluteFill><ShotView3 sh={sh} frame={at} W={W} H={H} SETS={SETS} vert={vertical} words={words} /><Grade W={W} H={H} /></AbsoluteFill>; };
  return C;
};
