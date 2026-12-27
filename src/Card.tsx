import React from 'react';
import { AbsoluteFill } from 'remotion';

// Look kit o ("The Home of the Devil", October 2011): theatre backstage cue-script card with vanity bulbs and red tape.
export const ChapterCard: React.FC<{ W: number; H: number; t: number; n: number; title: string; vertical?: boolean }> = ({ W, H, t, n, title, vertical = false }) => {
  if (t < 0 || t > 3) return null;
  const e = (x: number) => {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  };
  const a = Math.min(e(t / 0.45), 1 - e((t - 2.45) / 0.55));
  const sz = vertical ? W * 0.82 : H * 0.62;
  const w = sz * 1.28;
  const h = sz * 0.78;
  const fs = h * 0.16 * (title.length > 14 ? 0.82 : 1);
  return (
    <AbsoluteFill style={{ background: `rgba(10,7,14,${0.55 * a})` }}>
      <div
        style={{
          position: 'absolute',
          left: (W - w) / 2,
          top: (H - h) / 2 + (1 - a) * 52,
          width: w,
          height: h,
          opacity: a,
          transform: `rotate(${-1.4 + (1 - a) * 2.5}deg)`,
        }}
      >
        <svg viewBox="0 0 520 320" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(12px 16px 0 rgba(0,0,0,0.6))' }}>
          <rect x={18} y={24} width={484} height={272} rx={10} fill="#261d24" stroke="#63574f" strokeWidth={4} />
          <rect x={34} y={40} width={452} height={240} rx={6} fill="#efe4d2" stroke="#8c7e74" strokeWidth={2} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={'tl' + i} cx={74 + i * 93} cy={30} r={6} fill="#ffaa55" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={'bl' + i} cx={74 + i * 93} cy={290} r={6} fill="#ffaa55" />
          ))}
          <rect x={196} y={10} width={128} height={28} rx={3} fill="#c81e24" transform="rotate(-2 260 24)" />
          <path d="M72,212 H448" stroke="#c8b8a0" strokeWidth={2} />
          <path d="M72,238 H448" stroke="#c8b8a0" strokeWidth={1.5} />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: '20%',
            right: '20%',
            top: '2%',
            height: '12%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Lora',
            fontWeight: 700,
            fontSize: fs * 0.38,
            letterSpacing: fs * 0.14,
            color: '#fff4ea',
          }}
        >
          ACT {String(n).padStart(2, '0')}
        </div>
        <div
          style={{
            position: 'absolute',
            left: '12%',
            right: '12%',
            top: '28%',
            height: '36%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            fontFamily: 'Lora',
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: fs,
            lineHeight: 1.08,
            color: '#1b141a',
          }}
        >
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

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
      <div style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: 82 * k, color: '#f2ece4', marginTop: 10 * k, textAlign: 'center', textShadow: `0 0 ${20 * k}px rgba(200,30,36,0.45)` }}>{c.q}</div>
      <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 26 * k, marginTop: 50 * k }}>
        {opt('A', c.a, c.pick === 'A', ramp(0.25, 0.6))}
        {opt('B', c.b, c.pick === 'B', ramp(0.45, 0.8))}
      </div>
    </div>
  );
};
