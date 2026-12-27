import React from 'react';
import { AbsoluteFill } from 'remotion';
// ===== THE PART BADGE (fixed engine file). Channel policy 5: when the Reel / Short is delivered in parts, EVERY part has
// its own thumbnail, and each one shows its number in a corner: PART 1, PART 2, PART 3 ... It is drawn here, on top of
// the story's ThumbR art, so no thumbnail can ever go out without it or with the wrong number. The story's ThumbR gets
// the same { part, of } props and must draw DIFFERENT art for every part (policy 5, the uniqueness law).
export type PartP = { part?: number; of?: number };
export const PartBadge: React.FC<{ part: number; of: number; corner?: 'tl' | 'tr' }> = ({ part, of, corner = 'tl' }) => (
  <div style={{
    position: 'absolute', top: 70, [corner === 'tl' ? 'left' : 'right']: 60, padding: '18px 34px 14px',
    background: '#c4141b', border: '8px solid #ffffff', borderRadius: 26, boxShadow: '0 10px 40px rgba(0,0,0,0.7)',
    fontFamily: 'Lora', fontWeight: 700, color: '#ffffff', textAlign: 'center', lineHeight: 1,
  } as React.CSSProperties}>
    <div style={{ fontSize: 112, letterSpacing: 4 }}>PART {part}</div>
    <div style={{ fontSize: 40, marginTop: 8, opacity: 0.92, letterSpacing: 3 }}>OF {of}</div>
  </div>
);
/** ThumbR with its part badge: what tools/thumbs.sh renders once per Reel part. */
export const withPartBadge = (Art: React.FC<any>): React.FC<PartP> => ({ part = 1, of = 1 }) => (
  <AbsoluteFill>
    <Art part={part} of={of} />
    {of > 1 && <PartBadge part={part} of={of} />}
  </AbsoluteFill>
);
