import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill } from 'remotion';
import { V3, M, G, rng, ss, sway, flick, RBOX, RCYL } from './core';
import { CamSpec } from './Cam';
import { C3 } from './Creature';
import { Flakes } from './World';
import { Alive } from './Alive';
import { Thumb3, Title3 } from './Thumbs3';
// =====================================================================================================================
//  KIT3 - THE 3D REPLACEMENTS FOR EVERY PART OF THE DELETED 2D ENGINE (v0.8). Nothing here is flat paint: every piece is
//  geometry in the scene, lit by the scene's lights, seen by the moving camera, and most of them move on their own.
//    BLOOD      WallDrips Spatter HandPrint Smear Stain BloodWriting   (was kits/Blood.tsx;  BloodPool is in k3/Fx)
//    EXPLAIN    Measure Cutaway Pulse SoundTag PathArrow FileBanner    (was kits/Explain.tsx; labels: tag() in Stage3)
//    FRAMING    Whole Waist Bust  -> CamSpec helpers                    (was kits/Frame.tsx)
//    ROOM       PictureFrame Nightstand LightPool Dust NightMask       (was kits/Interior.tsx; rest is in k3/Interior)
//    CREATURE   CreatureHand CreatureFace CreatureBust                 (was kits/Monster.tsx; the body is k3/Creature)
//    AIR        Thread Snow                                            (was Room.tsx)
//    LOOK       Look (turn to face a point) Hatch (shadow-line grade)   (was Kit.tsx)
//    THUMBS     Reach ThumbY                                           (was Thumbs.tsx; see also k3/Thumbs3)
// =====================================================================================================================
export const BLOOD = { fresh: '#8a0a0e', dark: '#4a0507', dry: '#3a0a08' };
const tex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** a flat decal on a wall/floor: rot faces it (default: a wall facing +z). Slightly off the surface to avoid z-fighting. */
const Decal: React.FC<{ at: V3; rot?: V3; w: number; h: number; map: THREE.Texture; o?: number; sy?: number }> = ({ at, rot = [0, 0, 0], w, h, map, o = 1, sy = 1 }) => (
  <mesh position={at} rotation={rot} scale={[1, sy, 1]} renderOrder={2}>
    <planeGeometry args={[w, h]} /><meshStandardMaterial map={map} transparent opacity={o} depthWrite={false} roughness={0.35} polygonOffset polygonOffsetFactor={-2} />
  </mesh>
);

// ---------------------------------------------------------------- BLOOD (stains, never wounds or bodies: policy 3)
/** drips running down a wall; they keep growing (grow 0..1) and slowly creep */
export const WallDrips: React.FC<{ at: V3; rot?: V3; w?: number; n?: number; grow?: number; t: number; seed?: number }> = ({ at, rot, w = 1, n = 9, grow = 1, t, seed = 2 }) => {
  const q = rng(seed); const ds = useMemo(() => Array.from({ length: n }, () => ({ x: (q() - 0.5) * w, l: 0.15 + q() * 0.7, r: 0.008 + q() * 0.012, s: 0.6 + q() })), [n, w, seed]);
  return <group position={at} rotation={rot}>{ds.map((d, i) => { const L = d.l * ss(grow) * (1 + 0.06 * Math.sin(t * 0.4 * d.s + i)); return <group key={i}>
    <mesh position={[d.x, -L / 2, 0.006]} material={M(BLOOD.fresh, { r: 0.25 })}><boxGeometry args={[d.r * 2, L, 0.006]} /></mesh>
    <mesh position={[d.x, -L, 0.01]} material={M(BLOOD.fresh, { r: 0.2 })}><sphereGeometry args={[d.r * 1.5, 8, 6]} /></mesh></group>; })}</group>;
};
/** a burst of droplets on a surface */
export const Spatter: React.FC<{ at: V3; rot?: V3; r?: number; n?: number; seed?: number }> = ({ at, rot, r = 0.5, n = 40, seed = 3 }) => {
  const map = useMemo(() => tex(256, 256, (x, W, H) => { const q = rng(seed); x.fillStyle = BLOOD.fresh; for (let i = 0; i < n; i++) { const a = q() * 6.28, d = Math.pow(q(), 1.6) * W * 0.45, s = 2 + (1 - d / (W * 0.45)) * 12 * q(); x.beginPath(); x.ellipse(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d, s, s * (0.5 + q() * 0.5), a, 0, 6.28); x.fill(); } }), [n, seed]);
  return <Decal at={at} rot={rot} w={r * 2} h={r * 2} map={map} />;
};
/** a hand print (a person's or the creature's long-fingered one: long = finger length factor) */
export const HandPrint: React.FC<{ at: V3; rot?: V3; s?: number; long?: number; o?: number }> = ({ at, rot, s = 0.22, long = 1, o = 1 }) => {
  const map = useMemo(() => tex(256, 256, (x) => { x.fillStyle = BLOOD.fresh; x.beginPath(); x.ellipse(128, 170, 46, 54, 0, 0, 6.28); x.fill();
    [-36, -14, 8, 30].forEach((dx, i) => { x.save(); x.translate(128 + dx, 130); x.rotate(dx * 0.006); x.fillRect(-8, -(60 + (i === 1 || i === 2 ? 12 : 0)) * long, 16, (60 + (i === 1 || i === 2 ? 12 : 0)) * long); x.restore(); });
    x.save(); x.translate(80, 180); x.rotate(-0.9); x.fillRect(-8, -50, 16, 50); x.restore(); }), [long]);
  return <Decal at={at} rot={rot} w={s} h={s} map={map} o={o} />;
};
/** a long smear where something was dragged (a and b on the same surface) */
export const Smear: React.FC<{ a: V3; b: V3; w?: number; y?: number }> = ({ a, b, w = 0.25 }) => {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]); const ang = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const map = useMemo(() => tex(64, 512, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, BLOOD.dark); g.addColorStop(1, 'rgba(74,5,7,0)'); x.fillStyle = g; for (let i = 0; i < 9; i++) x.fillRect(4 + i * 6.5, 0, 4, H * (0.6 + 0.4 * Math.sin(i * 7))); }), []);
  return <Decal at={[(a[0] + b[0]) / 2, a[1] + 0.012, (a[2] + b[2]) / 2]} rot={[-Math.PI / 2, 0, ang]} w={w} h={L} map={map} />;
};
/** an old soaked-in stain (ceiling, mattress, floorboards) - spreads slowly */
export const Stain: React.FC<{ at: V3; rot?: V3; r?: number; t?: number; seed?: number }> = ({ at, rot, r = 0.4, t = 0, seed = 4 }) => {
  const map = useMemo(() => tex(256, 256, (x, W) => { const q = rng(seed); for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(W / 2 + (q() - 0.5) * 60, W / 2 + (q() - 0.5) * 60, 4, W / 2, W / 2, W * (0.3 + q() * 0.2)); g.addColorStop(0, 'rgba(58,10,8,0.55)'); g.addColorStop(1, 'rgba(58,10,8,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W); } }), [seed]);
  const k = 1 + 0.03 * t; return <Decal at={at} rot={rot} w={r * 2 * k} h={r * 2 * k} map={map} />;
};
/** any words written in blood on a surface, revealed letter by letter (reveal 0..1), drips under the letters */
export const BloodWriting: React.FC<{ text: string; at: V3; rot?: V3; w?: number; reveal?: number; t: number; font?: string }> = ({ text, at, rot, w = 2, reveal = 1, t, font = 'bold 120px Georgia, serif' }) => {
  const lines = text.toUpperCase().split('\n'); const n = Math.max(1, Math.round(ss(reveal) * text.length)); let left = n;
  const shown = lines.map((l) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; return s; }).join('\n');
  const map = useMemo(() => tex(1024, 512, (x, W, H) => { x.fillStyle = BLOOD.fresh; x.font = font; x.textAlign = 'center'; const L = shown.split('\n'); const lh = H / (L.length + 1);
    L.forEach((l, i) => { x.save(); x.translate(W / 2, lh * (i + 1) + 30); x.rotate(-0.025 + i * 0.02); x.fillText(l, 0, 0); x.restore(); });
    const q = rng(7); for (let i = 0; i < shown.replace(/\s/g, '').length * 1.4; i++) x.fillRect(120 + q() * 780, lh + q() * lh * L.length, 3 + q() * 5, 30 + q() * 120); }), [shown, font]);
  return <Decal at={at} rot={rot} w={w} h={w / 2} map={map} sy={1 + 0.03 * Math.sin(t * 0.6)} />;
};

// ---------------------------------------------------------------- EXPLAIN (3D diagrams that live in the scene)
const Label: React.FC<{ at: V3; text: string; s?: number; c?: string }> = ({ at, text, s = 0.3, c = '#f2e6cf' }) => {
  const map = useMemo(() => tex(512, 128, (x, W, H) => { x.fillStyle = 'rgba(8,8,12,0.75)'; x.fillRect(0, 12, W, H - 24); x.fillStyle = c; x.font = 'bold 64px Lora, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2); }), [text, c]);
  return <sprite position={at} scale={[s * 4, s, 1]}><spriteMaterial map={map} depthTest={false} transparent toneMapped={false} /></sprite>;
};
/** a height bar beside something (a creature's height, a window's drop): ticks every metre, grows in with `a` */
export const Measure: React.FC<{ at: V3; h: number; a?: number; text?: string; t: number }> = ({ at, h, a = 1, text, t }) => {
  const H = h * ss(a);
  return <group position={at}>
    <mesh position={[0, H / 2, 0]} material={G('#c4141b', 1.4)}><boxGeometry args={[0.025, H, 0.025]} /></mesh>
    {Array.from({ length: Math.floor(H) + 1 }, (_, i) => <mesh key={i} position={[0.06, i, 0]} material={G('#f2e6cf', 1)}><boxGeometry args={[0.12, 0.012, 0.012]} /></mesh>)}
    <mesh position={[0, H, 0]} material={G('#f2e6cf', 1)}><boxGeometry args={[0.3, 0.02, 0.02]} /></mesh>
    {a > 0.6 && <Label at={[0.55, H + 0.15 + 0.02 * Math.sin(t * 2), 0]} text={text ?? `${h.toFixed(1)} m`} s={0.22} />}
  </group>;
};
/** a glowing ring that circles a detail (eye-line to it: the camera should push toward it) */
export const Cutaway: React.FC<{ at: V3; r?: number; t: number; c?: string; face?: V3 }> = ({ at, r = 0.25, t, c = '#ffd27a', face = [0, 0, 0] }) => (
  <mesh position={at} rotation={[face[0], face[1] + t * 0.6, face[2]]} material={G(c, 1.6 + 0.4 * Math.sin(t * 4))}><torusGeometry args={[r, r * 0.04, 8, 48]} /></mesh>
);
/** rings that expand from a point (a heartbeat, a knock, a footstep) */
export const Pulse: React.FC<{ at: V3; t: number; c?: string; r?: number; rate?: number; floor?: boolean }> = ({ at, t, c = '#c4141b', r = 0.8, rate = 1.2, floor = true }) => (
  <group position={at} rotation={floor ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>{[0, 1, 2].map((i) => { const p = (t * rate + i / 3) % 1; return <mesh key={i} scale={0.05 + p * r} material={G(c, 2 * (1 - p))}><ringGeometry args={[0.92, 1, 48]} /></mesh>; })}</group>
);
/** a sound made visible: the word floats up from where the sound is and fades ("TAP", "CLICK", "SCRAPE") */
export const SoundTag: React.FC<{ at: V3; text: string; t: number; every?: number }> = ({ at, text, t, every = 1.6 }) => {
  const p = (t % every) / every;
  return <group position={[at[0] + sway(t, 3, 0.04, 1), at[1] + p * 0.4, at[2]]}><Label at={[0, 0, 0]} text={text} s={0.18 + 0.05 * (1 - p)} c={`rgba(242,230,207,${(1 - p).toFixed(2)})`} /></group>;
};
/** a glowing path along points (the route it walked, the trail to the door), drawn in with `a` */
export const PathArrow: React.FC<{ pts: V3[]; a?: number; t: number; c?: string; r?: number }> = ({ pts, a = 1, t, c = '#ffd27a', r = 0.02 }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [JSON.stringify(pts)]);
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 64, r, 8, false), [curve, r]);
  const k = Math.max(0.02, ss(a)); const tip = curve.getPointAt(Math.min(0.999, k)); const tan = curve.getTangentAt(Math.min(0.999, k));
  return <group>
    <mesh geometry={geo} material={G(c, 1.2 + 0.3 * Math.sin(t * 3))} />
    {a < 1 && <mesh position={tip} material={G(c, 2)}><sphereGeometry args={[r * 2.5, 10, 8]} /></mesh>}
    <mesh position={curve.getPointAt(0.999)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.clone().normalize())} material={G(c, 1.6)}><coneGeometry args={[r * 4, r * 9, 10]} /></mesh>
  </group>;
};
/** a case-file banner across the top (overlay): "FILE 03 - THE NEIGHBOUR" - set.overlay = fileBanner('...') */
export const FileBanner: React.FC<{ t: number; W: number; text: string; sub?: string }> = ({ t, W, text, sub }) => {
  const k = W / 1920; const a = ss(t / 0.8);
  return <AbsoluteFill style={{ pointerEvents: 'none' }}><div style={{ position: 'absolute', top: 60 * k, left: 0, transform: `translateX(${(a - 1) * 600 * k}px)`, background: 'rgba(10,8,10,0.82)', borderLeft: `${10 * k}px solid #c4141b`, padding: `${14 * k}px ${40 * k}px` }}>
    <div style={{ fontFamily: 'Lora, Georgia, serif', fontWeight: 700, fontSize: 44 * k, color: '#f2e6cf', letterSpacing: 3 * k }}>{text}</div>
    {sub && <div style={{ fontFamily: 'Lora, Georgia, serif', fontSize: 26 * k, color: '#c8bca4', marginTop: 4 * k }}>{sub}</div>}
  </div></AbsoluteFill>;
};
export const fileBanner = (text: string, sub?: string) => { const O: React.FC<{ t: number; W: number; H: number; v: any }> = ({ t, W }) => <FileBanner t={t} W={W} text={text} sub={sub} />; return O; };

// ---------------------------------------------------------------- FRAMING (camera helpers, not drawings)
/** who: where the person stands, h: their height, side: which side the camera sits (radians around them) */
type Fr = { at: V3; h?: number; side?: number; low?: number; move?: CamSpec['move']; fov?: number };
const around = (at: V3, d: number, side: number, y: number): V3 => [at[0] + Math.sin(side) * d, y, at[2] + Math.cos(side) * d];
export const Whole = ({ at, h = 1.7, side = 0, low = 0, move = 'push', fov = 40 }: Fr): CamSpec => ({ p: around(at, h * 2.2, side, at[1] + h * (0.55 - low)), l: [at[0], at[1] + h * 0.5, at[2]], fov, move, amt: 0.15, breath: 1 });
export const Waist = ({ at, h = 1.7, side = 0, low = 0, move = 'push', fov = 38 }: Fr): CamSpec => ({ p: around(at, h * 1.1, side, at[1] + h * (0.75 - low)), l: [at[0], at[1] + h * 0.72, at[2]], fov, move, amt: 0.18, breath: 1 });
export const Bust = ({ at, h = 1.7, side = 0, low = 0, move = 'push', fov = 34 }: Fr): CamSpec => ({ p: around(at, h * 0.6, side, at[1] + h * (0.9 - low)), l: [at[0], at[1] + h * 0.88, at[2]], fov, move, amt: 0.22, breath: 1 });

// ---------------------------------------------------------------- ROOM
export const PictureFrame: React.FC<{ at: V3; rot?: V3; w?: number; h?: number; c?: string; pic?: string; t?: number; crooked?: number }> = ({ at, rot = [0, 0, 0], w = 0.45, h = 0.6, c = '#3a2a1e', pic = '#6a7a6a', t = 0, crooked = 0 }) => (
  <group position={at} rotation={[rot[0], rot[1], rot[2] + crooked + sway(t, 6, 0.004 * (crooked ? 3 : 1), 2)]}>
    <mesh material={M(c)} geometry={RBOX(w, h, 0.03, 0.01)} />
    <mesh position={[0, 0, 0.016]} material={M(pic)}><planeGeometry args={[w * 0.78, h * 0.8]} /></mesh>
    <mesh position={[0, h * 0.05, 0.017]} material={M('#d8c8a8')}><circleGeometry args={[w * 0.12, 16]} /></mesh>
  </group>
);
export const Nightstand: React.FC<{ at: V3; rot?: number; c?: string; t: number; lamp?: boolean; seed?: number }> = ({ at, rot = 0, c = '#4a3828', t, lamp = true, seed = 1 }) => (
  <group position={at} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.3, 0]} material={M(c)} geometry={RBOX(0.48, 0.6, 0.42, 0.02)} />
    <mesh position={[0, 0.42, 0.212]} material={M('#3a2a1c')} geometry={RBOX(0.4, 0.14, 0.01, 0.004)} /><mesh position={[0, 0.42, 0.22]} material={M('#b8a070')}><sphereGeometry args={[0.015, 8, 6]} /></mesh>
    {lamp && <><mesh position={[0.12, 0.66, -0.05]} material={M('#2a2a2a')} geometry={RCYL(0.012, 0.05, 0.12, 10)} />
      <mesh position={[0.12, 0.8, -0.05]} material={G('#ffd9a0', 0.8 * (1 + 0.1 * flick(t, seed, 0.3)))} geometry={RCYL(0.07, 0.11, 0.14, 12)} />
      <pointLight position={[0.12, 0.85, 0.05]} intensity={1.6 * (1 + 0.1 * flick(t, seed, 0.3))} distance={3.5} decay={1.6} color="#ffb25a" /></>}
  </group>
);
/** a soft pool of light on the floor (under a lamp, a door gap, a window) */
export const LightPool: React.FC<{ at: V3; r?: number; c?: string; o?: number; t?: number; long?: number; rot?: number }> = ({ at, r = 0.8, c = '#ffb25a', o = 0.35, t = 0, long = 1, rot = 0 }) => {
  const map = useMemo(() => tex(128, 128, (x, W) => { const g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W); }), []);
  return <mesh position={[at[0], at[1] + 0.008, at[2]]} rotation={[-Math.PI / 2, 0, rot]} scale={[r * 2, r * 2 * long, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={map} color={c} transparent opacity={o * (1 + 0.08 * Math.sin(t * 1.3))} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>;
};
/** air dust around a point - the same layer Stage3 adds to every shot, for extra pockets (a lamp, a window beam) */
export const Dust = Alive;
/** a darkening of the frame's edges, stronger than the default grade (set.overlay) */
export const NightMask: React.FC<{ k?: number; c?: string }> = ({ k = 0.7, c = '2,4,10' }) => <AbsoluteFill style={{ pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 45%, rgba(${c},0) 35%, rgba(${c},${k}) 100%)` }} />;

// ---------------------------------------------------------------- CREATURE CLOSE-UPS
/** the creature's hand alone, in the scene (round a door, over the bed's edge, through a window); curl 0..1 */
export const CreatureHand: React.FC<{ c: C3; at: V3; rot?: V3; t: number; curl?: number; s?: number }> = ({ c, at, rot = [0, 0, 0], t, curl = 0.3, s = 1 }) => {
  const L = 0.14 * c.fingerL; const k = curl + 0.08 * Math.sin(t * 2.3);
  return <group position={at} rotation={rot} scale={s}>
    <mesh material={M(c.skin, { r: 0.45 })} geometry={RBOX(0.11, 0.035, 0.12, 0.015)} />
    <mesh position={[0, 0, -0.2]} material={M(c.skin, { r: 0.45 })} geometry={RCYL(0.03, 0.035, 0.3, 10)} rotation={[Math.PI / 2, 0, 0]} />
    {[-0.04, -0.013, 0.013, 0.04].map((x, i) => { const l = L * (i === 1 || i === 2 ? 1.1 : 0.95); return (
      <group key={i} position={[x, 0, 0.06]} rotation={[k * 0.6 + sway(t, 3 + i, 0.05, i), (x) * 1.2, 0]}>
        <mesh position={[0, 0, l * 0.25]} rotation={[Math.PI / 2, 0, 0]} material={M(c.skin, { r: 0.45 })} geometry={RCYL(0.008, 0.01, l * 0.5, 8)} />
        <group position={[0, 0, l * 0.5]} rotation={[k * 0.9, 0, 0]}>
          <mesh position={[0, 0, l * 0.22]} rotation={[Math.PI / 2, 0, 0]} material={M(c.skin, { r: 0.45 })} geometry={RCYL(0.006, 0.008, l * 0.44, 8)} />
          <mesh position={[0, 0, l * 0.5]} rotation={[Math.PI / 2, 0, 0]} material={M(c.claws, { r: 0.3 })}><coneGeometry args={[0.006, 0.05, 6]} /></mesh>
        </group>
      </group>); })}
    <group position={[0.06, 0, 0.0]} rotation={[0.3, -0.9, 0]}><mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={M(c.skin, { r: 0.45 })} geometry={RCYL(0.009, 0.011, 0.1, 8)} /></group>
  </group>;
};
/** camera on the creature's face / chest: give the creature's at + rot (what you passed to <Creature>) */
export const CreatureFace = (c: C3, at: V3, rot = 0, near = 0.9, move: CamSpec['move'] = 'push'): CamSpec => {
  const y = at[1] + c.height * 0.9; const fx = Math.sin(rot), fz = Math.cos(rot);
  return { p: [at[0] + fx * near, y - 0.1, at[2] + fz * near], l: [at[0], y, at[2]], fov: 34, move, amt: 0.25, breath: 1 };
};
export const CreatureBust = (c: C3, at: V3, rot = 0, move: CamSpec['move'] = 'push'): CamSpec => CreatureFace(c, at, rot, 1.8, move);

// ---------------------------------------------------------------- AIR
/** a hanging thread / cobweb strand / light-pull cord that swings in the draught */
export const Thread: React.FC<{ at: V3; len?: number; t: number; c?: string; seed?: number; bob?: boolean }> = ({ at, len = 0.8, t, c = '#c8c0b0', seed = 1, bob = false }) => (
  <group position={at} rotation={[sway(t, 4, 0.08, seed), 0, sway(t, 3.3, 0.1, seed + 1)]}>
    <mesh position={[0, -len / 2, 0]} material={M(c, { op: 0.7 })}><cylinderGeometry args={[0.002, 0.002, len, 4]} /></mesh>
    {bob && <mesh position={[0, -len, 0]} material={M('#b8a070')}><sphereGeometry args={[0.02, 8, 6]} /></mesh>}
  </group>
);
export const Snow: React.FC<{ t: number; n?: number; box?: [number, number, number, number, number, number]; seed?: number }> = (p) => <Flakes kind="snow" {...p} />;

// ---------------------------------------------------------------- LOOK
/** rotation (y) for something at `from` to face `to` - pass to rot= of a Person or Creature */
export const Look = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
/** fine diagonal shadow lines over the darkest parts of the frame (overlay; the old ink-hatch look, now a grade) */
export const Hatch: React.FC<{ o?: number }> = ({ o = 0.12 }) => <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'multiply', opacity: o, background: 'repeating-linear-gradient(135deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 1px, transparent 6px)' }} />;

// ---------------------------------------------------------------- THUMBS
/** the creature's hand reaching toward the lens out of the dark (thumbnail foreground or a jump shot) */
export const Reach: React.FC<{ c: C3; t: number; from?: V3; to?: V3; a?: number }> = ({ c, t, from = [0.3, 1.2, -1.2], to = [0, 1.35, 1.1], a = 1 }) => {
  const k = ss(a); const at: V3 = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
  return <CreatureHand c={c} at={at} rot={[-0.15, Math.atan2(to[0] - from[0], to[2] - from[2]), 0]} t={t} curl={0.15 + 0.4 * (1 - k)} s={1.6} />;
};
/** a ready 1280x720 YouTube thumbnail: any 3D scene + a 2-line title (a, b) at a chosen corner */
export const ThumbY: React.FC<{ cam: CamSpec; a: string; b: string; t?: number; x?: number; y?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ cam, a, b, t = 1.6, x = 0.04, y = 0.06, align, children }) => (
  <Thumb3 W={1280} H={720} t={t} cam={{ ...cam, move: 'hold' }} overlay={<Title3 a={a} b={b} W={1280} H={720} x={x} y={y} align={align} sa={70} sb={100} />}>{children}</Thumb3>
);
