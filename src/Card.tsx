import React from 'react';
import { AbsoluteFill } from 'remotion';

// LOOK KIT "o": Carved cedarwood house-key plaque with brass grommet, aged parchment, and knotted crimson ribbon.
// Contract: ChapterCard({ W, H, t, n, title, vertical }) where t = SECONDS since card started; visible 0..3 s.
export const ChapterCard: React.FC<{ W: number; H: number; t: number; n: number; title: string; vertical?: boolean }> = ({
  W,
  H,
  t,
  n,
  title,
  vertical = false,
}) => {
  if (t < 0 || t > 3) return null;
  const e = (x: number) => {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  };
  const a = Math.min(e(t / 0.42), 1 - e((t - 2.48) / 0.52));
  const sz = vertical ? W * 0.84 : H * 0.58;
  const w = sz * 1.32;
  const h = sz * 0.72;
  const fs = h * 0.16 * (title.length > 18 ? 0.76 : title.length > 13 ? 0.88 : 1);
  return (
    <AbsoluteFill style={{ background: `rgba(6,10,14,${0.58 * a})` }}>
      <div
        style={{
          position: 'absolute',
          left: (W - w) / 2,
          top: (H - h) / 2 + (1 - a) * 50,
          width: w,
          height: h,
          opacity: a,
          transform: `rotate(${-1.5 + (1 - a) * 2.5}deg)`,
        }}
      >
        <svg viewBox="0 0 560 300" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(12px 16px 0 rgba(0,0,0,0.65))' }}>
          {/* Cedarwood key-tag plaque with chamfered corners */}
          <path d="M46,24 H514 L538,52 V248 L514,276 H46 L22,248 V52 Z" fill="#2d2219" stroke="#150f0a" strokeWidth={5} strokeLinejoin="round" />
          {/* Brass keyhole grommet + crimson ribbon */}
          <circle cx={68} cy={150} r={18} fill="#101418" stroke="#c8a24e" strokeWidth={5} />
          <path d="M52,146 C18,128 8,92 34,74" stroke="#c82320" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M52,154 C18,172 14,212 42,226" stroke="#c82320" strokeWidth={7} fill="none" strokeLinecap="round" />
          {/* Aged parchment insert */}
          <rect x={108} y={46} width={402} height={208} rx={6} fill="#dfd4ba" stroke="#7d6443" strokeWidth={3} />
          <rect x={118} y={56} width={382} height={188} rx={3} fill="none" stroke="#a68d66" strokeWidth={1.5} />
          <path d="M140,104 H478" stroke="#b39c76" strokeWidth={1.5} />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: '22%',
            right: '11%',
            top: '20%',
            height: '14%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Lora',
            fontWeight: 700,
            fontSize: fs * 0.44,
            letterSpacing: fs * 0.14,
            color: '#c82320',
          }}
        >
          CHAPTER {String(n).padStart(2, '0')}
        </div>
        <div
          style={{
            position: 'absolute',
            left: '22%',
            right: '11%',
            top: '38%',
            height: '44%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            fontFamily: 'Lora',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: fs,
            lineHeight: 1.08,
            color: '#1b1614',
          }}
        >
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ChoiceCard contract preserved from engine
export type Choice = { q: string; a: string; b: string; pick: 'A' | 'B' };
export const parseChoice = (title: string): Choice | null => {
  if (!title.startsWith('?')) return null;
  const [q, a, b, pick] = title.slice(1).split('|').map((x) => x.trim());
  return { q: q || 'WHAT DO YOU DO?', a: a || '', b: b || '', pick: pick === 'B' ? 'B' : 'A' };
};
export const ChoiceCard: React.FC<{ W: number; H: number; t: number; n: number; c: Choice; vertical?: boolean }> = ({ W, H, t, n, c, vertical = false }) => {
  const k = Math.min(W, H) / 1080;
  const ramp = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const sm = (x: number) => x * x * (3 - 2 * x);
  const fade = sm(ramp(0, 0.25)) * (1 - sm(ramp(2.65, 3.0)));
  const pickOn = sm(ramp(1.3, 1.65));
  const opt = (label: string, txt: string, mine: boolean, enter: number) => {
    const lit = mine ? pickOn : 0;
    const dim = mine ? 1 : 1 - 0.6 * pickOn;
    return (
      <div
        style={{
          opacity: sm(enter) * dim,
          transform: `translateY(${(1 - sm(enter)) * 18 * k}px) scale(${1 + 0.04 * lit})`,
          minWidth: (vertical ? 760 : 620) * k,
          padding: `${20 * k}px ${30 * k}px`,
          borderRadius: 10 * k,
          textAlign: 'center',
          background: lit > 0 ? `rgba(150,20,26,${0.25 + 0.3 * lit})` : 'rgba(18,17,24,0.7)',
          border: `${(2 + 2 * lit) * k}px solid ${lit > 0.5 ? '#ff5a5f' : 'rgba(140,138,150,0.4)'}`,
          boxShadow: lit > 0 ? `0 0 ${30 * k * lit}px rgba(200,30,36,0.55)` : 'none',
        }}
      >
        <div style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: 24 * k, letterSpacing: 4 * k, color: '#9a98a8' }}>
          {label}
          {mine && pickOn > 0.5 ? '  \u00b7  YOU CHOSE' : ''}
        </div>
        <div style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: 40 * k, color: '#f4f0ea', marginTop: 6 * k }}>{txt}</div>
      </div>
    );
  };
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: fade,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 48%, rgba(16,10,18,0.9) 0%, rgba(4,3,6,0.97) 75%)',
      }}
    >
      <div style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: 26 * k, letterSpacing: 10 * k, color: '#8c8a98' }}>PART {n}</div>
      <div style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: 82 * k, color: '#f2ece4', marginTop: 10 * k, textAlign: 'center', textShadow: `0 0 ${20 * k}px rgba(200,30,36,0.45)` }}>
        {c.q}
      </div>
      <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 26 * k, marginTop: 50 * k }}>
        {opt('A', c.a, c.pick === 'A', ramp(0.25, 0.6))}
        {opt('B', c.b, c.pick === 'B', ramp(0.45, 0.8))}
      </div>
    </div>
  );
};
