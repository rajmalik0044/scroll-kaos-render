import React from 'react';
import { M, G, V3, rng, sway, flick, RBOX, RCYL } from './core';
import { Flakes, Mist } from './World';
// ===== THE ALIVE LAYER + THE CLUTTER KIT (engine v0.8). Channel policy 2J: EVERY FRAME IS DETAILED, FULL AND MOVING.
//
// <Alive>  is added to EVERY shot by src/Stage3.tsx (a set can only switch it off with v.alive === false, and only for a
//          title card). It puts drifting dust in the air between the camera and the subject and a slow layer of haze, so
//          not one frame of a video is ever a frozen picture - even a 'hold' shot of an empty wall breathes.
// <Clutter> fills a surface or a floor area with MANY small, varied, story-neutral objects (book stacks, cups, papers,
//          boxes, bottles, frames, toys, plants), every one placed by a seed so a re-shown room is the SAME room, and a few
//          of them moving (a paper lifting in a draught, a swinging tag, a plant leaf). A room needs its big furniture
//          (6+ pieces) AND clutter: the eye must find something new every time it looks (ROOM DETAIL LAW, policy 2F/2J).
export const Alive: React.FC<{ t: number; at?: V3; r?: number; seed?: number; c?: string; n?: number; haze?: boolean }> = ({ t, at = [0, 1.2, 0], r = 3.5, seed = 4, c = '#9aa6b8', n = 140, haze = true }) => (
  <group>
    <Flakes t={t} n={n} kind="dust" seed={seed} box={[at[0] - r, at[0] + r, Math.max(0, at[1] - 1.4), at[1] + 1.6, at[2] - r, at[2] + r]} />
    {haze && <Mist t={t} n={3} area={[at[0] - r, at[0] + r, at[2] - r, at[2] + r]} y={0.3} o={0.05} c={c} size={r * 1.6} seed={seed + 3} speed={0.25} />}
  </group>
);

type Kind = 'books' | 'book' | 'cup' | 'paper' | 'box' | 'bottle' | 'frame' | 'toy' | 'plant' | 'jar' | 'shoe' | 'cloth' | 'candle';
const PALETTE = ['#6b4a3a', '#3f5a6a', '#7a6a4a', '#5a3a4a', '#4a5a3a', '#8a7a62', '#2f3a4a', '#9a8a6a', '#6a2a24', '#c8bea8'];
const Thing: React.FC<{ k: Kind; at: V3; rot: number; s: number; c: string; c2: string; t: number; seed: number }> = ({ k, at, rot, s, c, c2, t, seed }) => {
  const q = rng(seed);
  switch (k) {
    case 'books': {
      const n = 2 + Math.floor(q() * 4); let y = 0;
      return <group position={at} rotation={[0, rot, 0]} scale={s}>{Array.from({ length: n }, (_, i) => { const h = 0.03 + q() * 0.03; const w = 0.16 + q() * 0.08; const el = <mesh key={i} position={[(q() - 0.5) * 0.03, y + h / 2, 0]} rotation={[0, (q() - 0.5) * 0.4, 0]} material={M(PALETTE[Math.floor(q() * PALETTE.length)])} geometry={RBOX(w, h, w * 0.72, 0.004)} />; y += h; return el; })}</group>;
    }
    case 'book': return <group position={at} rotation={[0, rot, 0]} scale={s}><mesh position={[0, 0.09, 0]} rotation={[0, 0, 0.2]} material={M(c)} geometry={RBOX(0.03, 0.2, 0.14, 0.004)} /></group>;
    case 'cup': return <group position={at} rotation={[0, rot, 0]} scale={s}><mesh position={[0, 0.045, 0]} material={M(c2)} geometry={RCYL(0.035, 0.03, 0.09, 12)} /><mesh position={[0.042, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={M(c2)}><torusGeometry args={[0.018, 0.006, 6, 12]} /></mesh></group>;
    case 'paper': { const lift = 0.04 * Math.max(0, Math.sin(t * 1.3 + seed)) ** 3; return <mesh position={[at[0], at[1] + 0.003 + lift * 0.3, at[2]]} rotation={[-Math.PI / 2 + lift * 2, 0, rot]} scale={s} material={M('#e4ddcc', { side: 'double' })}><planeGeometry args={[0.21, 0.29]} /></mesh>; }
    case 'box': { const w = 0.18 + q() * 0.22; return <mesh position={[at[0], at[1] + w * 0.35 * s, at[2]]} rotation={[0, rot, 0]} scale={s} material={M(q() > 0.5 ? '#8a7354' : c)} geometry={RBOX(w, w * 0.7, w * 0.8, 0.01)} />; }
    case 'bottle': return <group position={at} rotation={[0, rot, 0]} scale={s}><mesh position={[0, 0.09, 0]} material={M(q() > 0.5 ? '#2a4a3a' : '#5a3a24', { op: 0.85 })} geometry={RCYL(0.03, 0.032, 0.18, 10)} /><mesh position={[0, 0.21, 0]} material={M('#2a2a24')} geometry={RCYL(0.011, 0.014, 0.06, 8)} /></group>;
    case 'frame': return <group position={at} rotation={[-0.25, rot, 0]} scale={s}><mesh position={[0, 0.11, 0]} material={M('#3a2a1e')} geometry={RBOX(0.17, 0.22, 0.02, 0.005)} /><mesh position={[0, 0.11, 0.011]} material={M(c2)}><planeGeometry args={[0.13, 0.17]} /></mesh></group>;
    case 'toy': return <group position={at} rotation={[0, rot + sway(t, 5, 0.03, seed), 0]} scale={s}><mesh position={[0, 0.06, 0]} material={M(c)}><sphereGeometry args={[0.06, 12, 10]} /></mesh><mesh position={[0, 0.14, 0]} material={M(c)}><sphereGeometry args={[0.045, 12, 10]} /></mesh>{[-1, 1].map((e) => <mesh key={e} position={[e * 0.03, 0.18, 0]} material={M(c)}><sphereGeometry args={[0.016, 8, 6]} /></mesh>)}</group>;
    case 'plant': return <group position={at} rotation={[0, rot, 0]} scale={s}><mesh position={[0, 0.06, 0]} material={M('#8a4a34')} geometry={RCYL(0.07, 0.05, 0.12, 12)} />{Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.17, 0]} rotation={[0.5 + sway(t, 3 + i, 0.08, seed + i), (i / 6) * Math.PI * 2, 0]} material={M('#3a5a34')}><coneGeometry args={[0.035, 0.22, 5]} /></mesh>)}</group>;
    case 'jar': return <group position={at} scale={s}><mesh position={[0, 0.06, 0]} material={M('#c8d4d0', { op: 0.6 })} geometry={RCYL(0.045, 0.045, 0.12, 12)} /><mesh position={[0, 0.125, 0]} material={M(c)} geometry={RCYL(0.047, 0.047, 0.02, 12)} /></group>;
    case 'shoe': return <group position={at} rotation={[0, rot, 0]} scale={s}><mesh position={[0, 0.04, 0]} material={M(c)} geometry={RBOX(0.1, 0.08, 0.26, 0.03)} /></group>;
    case 'cloth': return <mesh position={[at[0], at[1] + 0.02, at[2]]} rotation={[0, rot, 0]} scale={[s, s * (1 + 0.04 * Math.sin(t * 0.9 + seed)), s]} material={M(c)} geometry={RBOX(0.45, 0.05, 0.32, 0.03)} />;
    case 'candle': return <group position={at} scale={s}><mesh position={[0, 0.06, 0]} material={M('#e8dfca')} geometry={RCYL(0.02, 0.02, 0.12, 10)} /><mesh position={[0, 0.14 + 0.004 * Math.sin(t * 13 + seed), 0]} scale={[1, 1 + 0.25 * flick(t, seed, 0.6), 1]} material={G('#ffb54a')}><coneGeometry args={[0.011, 0.04, 6]} /></mesh></group>;
  }
  return null;
};
export type ClutterP = { t: number; area: [number, number, number, number]; y?: number; n?: number; seed?: number; kinds?: Kind[]; s?: number; c?: string };
/** n objects scattered over area [x0, x1, z0, z1] at height y (a floor, a desk, a shelf). Deterministic per seed. */
export const Clutter: React.FC<ClutterP> = ({ t, area, y = 0, n = 10, seed = 1, kinds = ['books', 'cup', 'paper', 'box', 'bottle', 'frame', 'toy', 'plant', 'jar', 'book'], s = 1, c }) => {
  const q = rng(seed * 31 + 7);
  const items = Array.from({ length: n }, (_, i) => ({
    k: kinds[Math.floor(q() * kinds.length)], at: [area[0] + q() * (area[1] - area[0]), y, area[2] + q() * (area[3] - area[2])] as V3,
    rot: q() * Math.PI * 2, s: s * (0.85 + q() * 0.3), c: c || PALETTE[Math.floor(q() * PALETTE.length)], c2: PALETTE[Math.floor(q() * PALETTE.length)], seed: seed * 100 + i,
  }));
  return <group>{items.map((it, i) => <Thing key={i} {...it} t={t} />)}</group>;
};
