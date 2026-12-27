import React from 'react';
import { AbsoluteFill } from 'remotion';
// ===== THE END SCREEN (LONG VIDEO ONLY, the last 10 seconds) - 3D. The picture behind it is a REAL 3D set of the story
// (its own place, the designed cast, the creature faint in the back, the camera moving), so the end screen is new for
// every video like every other frame (policy 2J). Only this overlay is fixed: the closing question, the channel name,
// and clean, marked spaces where YouTube's end-screen elements go (two video boxes right, one subscribe circle).
// Usage in a story's SetsL.tsx:  export const end: Set3 = (p) => <>...the story's place...</>;  end.overlay = endOverlay(QUESTION);
export const END_SCREEN_SECONDS = 10; // channel rule: 10 s (YouTube allows 5-20 s on a video 25 s or longer)
export const END_ZONES = {
  videoA: { x: 1110, y: 112, w: 704, h: 396 },
  videoB: { x: 1110, y: 572, w: 704, h: 396 },
  subscribe: { cx: 905, cy: 830, r: 112 },
  question: { x: 92, y: 96, w: 920, h: 300 },
};
const RED = '#c4141b';
const wrap = (t: string, max = 24) => {
  const out: string[] = []; let line = '';
  t.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > max) { out.push(line.trim()); line = w; } else line += ' ' + w; });
  if (line.trim()) out.push(line.trim());
  return out.slice(0, 4);
};
const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
export const EndOverlay: React.FC<{ t: number; W: number; H: number; question: string; channel?: string }> = ({ t, W, H, question, channel = 'SCROLL KAOS' }) => {
  const k = W / 1920; const a = ease(t / 1.2); const Z = END_ZONES; const o = 0.55 + 0.2 * Math.sin(t * 2);
  const box = (z: { x: number; y: number; w: number; h: number }) => (
    <div style={{ position: 'absolute', left: z.x * k, top: z.y * k, width: z.w * k, height: z.h * k, borderRadius: 10 * k, background: 'rgba(5,7,12,0.55)', border: `${2 * k}px solid rgba(232,220,196,0.35)`, opacity: o }} />
  );
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(4,6,10,0.78) 0%, rgba(4,6,10,0.35) 52%, rgba(4,6,10,0.5) 100%)' }}>
      {box(Z.videoA)}{box(Z.videoB)}
      <div style={{ position: 'absolute', left: (Z.subscribe.cx - Z.subscribe.r - 10) * k, top: (Z.subscribe.cy - Z.subscribe.r - 10) * k, width: (Z.subscribe.r + 10) * 2 * k, height: (Z.subscribe.r + 10) * 2 * k, borderRadius: '50%', border: `${5 * k}px solid ${RED}`, background: 'rgba(5,7,12,0.5)', opacity: o }} />
      <div style={{ position: 'absolute', left: Z.question.x * k, top: Z.question.y * k, width: Z.question.w * k, opacity: a, transform: `translateY(${(1 - a) * 30 * k}px)` }}>
        {wrap(question).map((l, i) => <div key={i} style={{ fontFamily: 'Lora, Georgia, serif', fontWeight: 700, fontSize: 62 * k, lineHeight: 1.22, color: '#f2e6cf', textShadow: '0 4px 18px rgba(0,0,0,0.95)' }}>{l}</div>)}
        <div style={{ width: 140 * k, height: 6 * k, background: RED, marginTop: 18 * k }} />
      </div>
      <div style={{ position: 'absolute', left: 92 * k, top: 1020 * k, fontFamily: 'Lora, Georgia, serif', fontSize: 26 * k, letterSpacing: 6 * k, color: '#e8dcc4', opacity: 0.55 * a }}>{channel}</div>
    </AbsoluteFill>
  );
};
/** the overlay for a set: `end.overlay = endOverlay(QUESTION)` */
export const endOverlay = (question: string) => {
  const O: React.FC<{ t: number; W: number; H: number; v: any }> = ({ t, W, H, v }) => <EndOverlay t={t} W={W} H={H} question={v?.q ?? question} />;
  return O;
};
