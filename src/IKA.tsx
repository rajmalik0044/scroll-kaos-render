import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, M, G, PAL, ss, sway, flick, rng, RBOX, RCYL } from './k3/core';
import { Night, Halo, Mist } from './k3/World';
import { Room, Bed, Table, Chair, Shelf, Rug, Crate, Doll, PlankWall, Floor } from './k3/Interior';
import { Door } from './k3/Build';
import { Person, P3, Pose, Expr } from './k3/Person';
import { Creature, C3, CPose, MONSTER } from './k3/Creature';
import { Clutter } from './k3/Alive';
import { Smear, HandPrint, Stain, WallDrips } from './k3/Kit3';
import { CAST3 } from './Cast3D';
// =============================================================================================================
//  STORY KIT (3D): "I Know You're Awake" - the engine's WORKED EXAMPLE story (story/script_*.py, story/scenes_*.py).
//  Everything a story owns lives here: the palette, the cast in this story, the creature, the places. The sets that
//  frame them are in src/SetsL.tsx (16:9) and src/SetsR.tsx (9:16). A new story COPIES src/KitTemplate.tsx, not this
//  file - this one shows what a finished kit looks like: rooms with 6+ furniture pieces AND clutter, every light
//  motivated, and something moving in every corner (policy 2F / 2J).
// =============================================================================================================
export const KIT = { night: '#0e141b', fog: '#161d26', wall: '#5d5f63', wall2: '#45484d', warm: '#ffb25a', cold: '#8fb4d8', red: '#c4141b' };
export const QUESTION = 'Would you have kept pretending to sleep?';

// ---- the cast: Noah in sleep clothes (a spread: the face, hair and height never change)
export const BOY: P3 = { ...CAST3.noah, name: 'The boy', top: 'workshirt', topC: '#8a9aa6', inner: '#8a9aa6', botC: '#4a5560' };
// ---- the creature, built from the story's own words: almost three metres, no hair, NO EYES, waxy skin, fingers as long as an arm
export const THING: C3 = {
  ...MONSTER, id: 'awake', name: 'THE THING', height: 2.9, skin: '#e3dcc6', hunch: 0.42, thin: 0.9,
  armL: 1.36, fingerL: 1.6, eyes: 'none', mouth: 'teeth', teeth: 18, veins: false, ribs: false, dress: 'bare',
};

// ---- helpers
const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** the bedside clock: red digits, the colon blinking every second */
export const Clock: React.FC<{ at: V3; t: number; time?: string; rot?: number }> = ({ at, t, time = '3:00', rot = 0 }) => {
  const blink = Math.floor(t * 2) % 2 === 0;
  const tex = useMemo(() => canvasTex(256, 112, (x, w, h) => {
    x.fillStyle = '#0a0606'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ff2a1a'; x.shadowColor = '#ff2a1a'; x.shadowBlur = 14; x.font = 'bold 84px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(blink ? time : time.replace(':', ' '), w / 2, h / 2 + 4);
  }), [time, blink]);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.06, 0]} material={M('#1c1c20')} geometry={RBOX(0.22, 0.12, 0.09, 0.02)} />
      {[-1, 1].map((sd) => <group key={sd}><mesh position={[sd * 0.075, 0.145, -0.01]} rotation={[0, 0, sd * 0.35]} material={M('#8a8a90', { m: 0.6, r: 0.3 })}><sphereGeometry args={[0.035, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[sd * 0.08, 0.004, 0.02]} material={M('#111114')} geometry={RCYL(0.012, 0.014, 0.008, 8)} /></group>)}
      <mesh position={[0, 0.17, -0.01]} material={M('#6a6a70', { m: 0.6 })} geometry={RCYL(0.008, 0.008, 0.05, 6)} />
      <mesh position={[0.09, 0.105, 0.03]} material={M('#3a3a40')} geometry={RBOX(0.02, 0.012, 0.02, 0.004)} />
      {[0, 1, 2].map((i) => <mesh key={i} position={[0.111, 0.04 + i * 0.022, 0]} material={M('#0e0e10')} geometry={RBOX(0.002, 0.008, 0.06, 0.001)} />)}
      <mesh position={[0, 0.062, 0.046]}><planeGeometry args={[0.18, 0.08]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <pointLight position={[0, 0.08, 0.15]} intensity={0.5} distance={1.3} color="#ff3020" />
    </group>
  );
};
/** the message on the wall: four words painted in blood, revealed stroke by stroke (reveal 0..1), with running drips */
export const WallMessage: React.FC<{ at: V3; t: number; reveal?: number; w?: number }> = ({ at, t, reveal = 1, w = 2.2 }) => {
  const tex = useMemo(() => canvasTex(1024, 512, (x, W, H) => {
    x.clearRect(0, 0, W, H); x.fillStyle = '#8a0c0e'; x.font = 'bold 128px Georgia, serif'; x.textAlign = 'center';
    x.save(); x.translate(W / 2, 0); x.rotate(-0.03); x.fillText('I KNOW', 0, 190); x.fillText("YOU'RE AWAKE", 0, 340); x.restore();
    const q = rng(5);
    for (let i = 0; i < 26; i++) { const dx = 140 + q() * 740, dy = 150 + (q() > 0.5 ? 0 : 150); x.fillRect(dx, dy, 4 + q() * 5, 40 + q() * 150); }
  }), []);
  const drip = 1 + 0.05 * Math.sin(t * 0.7); const q = rng(9); const o = ss(reveal);
  return (
    <group position={at}>
      <mesh scale={[1, drip, 1]}>
        <planeGeometry args={[w, w / 2]} />
        <meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* wet beads sliding down the longest runs, catching the light */}
      {Array.from({ length: 7 }, (_, i) => { const x = (q() - 0.5) * w * 0.8, sp = 0.05 + q() * 0.06, ph = ((t * sp + q()) % 1); return <mesh key={i} position={[x, -w * 0.12 - ph * w * 0.22, 0.01]} material={M('#6a0408', { r: 0.15 })} scale={o}><sphereGeometry args={[0.014, 8, 6]} /></mesh>; })}
      {/* finger-wide smears at the end of each word, where the hand lifted off */}
      {[[-0.32, 0.18], [0.4, -0.02], [0.47, -0.04]].map(([x, y], i) => <mesh key={i} position={[x * w, y * w, 0.006]} rotation={[0, 0, -0.5]} material={M('#5a0608')} scale={o}><planeGeometry args={[0.03, 0.16]} /></mesh>)}
      {/* the plaster under the paint: a darker damp patch */}
      <mesh position={[0, -0.02, -0.004]} material={M('#3a2a28', { op: 0.35 * o })}><planeGeometry args={[w * 1.05, w * 0.55]} /></mesh>
    </group>
  );
};
const Curtain: React.FC<{ at: V3; t: number; side: number; c?: string }> = ({ at, t, side, c = '#3a4a5a' }) => (
  <group position={at}>
    {[0, 1, 2].map((i) => <mesh key={i} position={[side * i * 0.09, -0.65, 0.02 + i * 0.01]} rotation={[sway(t, 3.4 + i, 0.07, i * 3 + side), 0, sway(t, 4.2 + i, 0.03, i)]} material={M(c, { side: 'double' })}><planeGeometry args={[0.16, 1.4]} /></mesh>)}
  </group>
);
const Poster: React.FC<{ at: V3; rot?: number; c: string; c2: string; w?: number; h?: number }> = ({ at, rot = 0, c, c2, w = 0.5, h = 0.7 }) => (
  <group position={at} rotation={[0, rot, 0]}>
    <mesh material={M(c)}><planeGeometry args={[w, h]} /></mesh>
    <mesh position={[0, 0.06, 0.003]} material={M(c2)}><circleGeometry args={[w * 0.28, 20]} /></mesh>
    <mesh position={[0, -h * 0.34, 0.003]} material={M('#e8e0cc')}><planeGeometry args={[w * 0.7, h * 0.08]} /></mesh>
  </group>
);
/** a model plane hanging from the ceiling on a string - it turns slowly in the draught from the open door */
const Mobile: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at} rotation={[0, t * 0.25 + sway(t, 5, 0.3, 2), sway(t, 3.1, 0.05, 1)]}>
    <mesh position={[0, -0.3, 0]} material={M('#d8d0bc')}><cylinderGeometry args={[0.003, 0.003, 0.6, 4]} /></mesh>
    <mesh position={[0, -0.62, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#b33a2a')} geometry={RCYL(0.03, 0.02, 0.34, 10)} />
    <mesh position={[0, -0.62, 0]} material={M('#d8c8a0')} geometry={RBOX(0.06, 0.01, 0.4, 0.004)} />
  </group>
);

// ---- the STORY OBJECTS (policy 2L): each one the script names, modelled in detail here and listed in story/objects.json
/** "I pulled the quilt up to my chin": patchwork squares, a stitched border, a hump over the boy that breathes, folds at the sides */
export const Quilt: React.FC<{ t: number; w?: number; body?: boolean; fear?: number; seed?: number }> = ({ t, w = 1.3, body = true, fear = 0, seed = 2 }) => {
  const b = 1 + (0.035 + 0.03 * fear) * Math.sin(t * (1.6 + 2.2 * fear)); const q = rng(seed);
  const cols = ['#4a5a72', '#6a4a42', '#5a6a52', '#7a6a4a', '#3e4a62', '#6a5a6a'];
  const nx = 5, nz = 7, L = 1.45;
  return (
    <group position={[0, 0.6, 0.2]}>
      <mesh material={M('#3e4a62')} geometry={RBOX(w + 0.08, 0.07, L, 0.03)} />
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (w / 2 + 0.04), -0.17, 0]} rotation={[0, 0, sd * 0.06]} material={M('#3e4a62')} geometry={RBOX(0.05, 0.34, L, 0.02)} />)}
      {[-1, 1].map((sd) => [0, 1, 2, 3].map((i) => <mesh key={sd * 10 + i} position={[sd * (w / 2 + 0.07), -0.12, -L / 2 + 0.2 + i * 0.36]} rotation={[0, 0, sd * 0.2]} material={M('#34405a')} geometry={RBOX(0.03, 0.22, 0.12, 0.01)} />))}
      {body && <mesh position={[0, 0.13 * b, 0.12]} scale={[1, b, 1]} material={M('#45546c')} geometry={RBOX(w * 0.55, 0.27, 1.25, 0.1)} />}
      {Array.from({ length: nx * nz }, (_, i) => { const x = i % nx, z = Math.floor(i / nx); const px = -w / 2 + (x + 0.5) * (w / nx), pz = -L / 2 + (z + 0.5) * (L / nz);
        const onHump = body && Math.abs(px) < w * 0.25 && pz > -0.5; const y = 0.037 + (onHump ? 0.27 * b : 0);
        return <mesh key={i} position={[px, y, pz]} material={M(cols[Math.floor(q() * cols.length)])} geometry={RBOX(w / nx - 0.02, 0.012, L / nz - 0.02, 0.004)} />; })}
      <mesh position={[0, 0.045, -L / 2 + 0.05]} material={M('#d8cfba')} geometry={RBOX(w + 0.06, 0.03, 0.1, 0.012)} />
    </group>
  );
};
/** "It leaned over my bed": a wooden bed with turned posts, slats, a mattress with piping, two pillows, the quilt, a toy at its foot */
export const NoahBed: React.FC<{ at: V3; t: number; w?: number; body?: boolean; fear?: number }> = ({ at, t, w = 1.3, body = false, fear = 0 }) => (
  <group position={at}>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <group key={i} position={[x * (w / 2 - 0.04), 0, z * 1.02]}>
      <mesh position={[0, z < 0 ? 0.55 : 0.36, 0]} material={M('#3a2c22')} geometry={RCYL(0.04, 0.045, z < 0 ? 1.1 : 0.72, 10)} />
      <mesh position={[0, z < 0 ? 1.13 : 0.75, 0]} material={M('#4a3828')}><sphereGeometry args={[0.055, 10, 8]} /></mesh></group>)}
    <mesh position={[0, 0.85, -1.02]} material={M('#3a2c22')} geometry={RBOX(w, 0.42, 0.05, 0.02)} />
    {[-0.3, -0.1, 0.1, 0.3].map((x) => <mesh key={x} position={[x * w, 0.85, -0.99]} material={M('#4a3828')} geometry={RBOX(0.05, 0.32, 0.02, 0.008)} />)}
    <mesh position={[0, 0.5, 1.02]} material={M('#3a2c22')} geometry={RBOX(w, 0.22, 0.05, 0.02)} />
    <mesh position={[0, 0.3, 0]} material={M('#3a2c22')} geometry={RBOX(w, 0.1, 2.06, 0.02)} />
    <mesh position={[0, 0.45, 0]} material={M('#cfc6ae')} geometry={RBOX(w - 0.08, 0.18, 1.98, 0.05)} />
    <mesh position={[0, 0.54, 0]} material={M('#b8ae98')} geometry={RBOX(w - 0.06, 0.012, 2.0, 0.006)} />
    {[-0.22, 0.22].map((x, i) => <mesh key={x} position={[x * w, 0.61, -0.78]} rotation={[0.1, 0, i ? 0.05 : -0.04]} material={M('#e6dfcc')} geometry={RBOX(w * 0.42, 0.13, 0.32, 0.06)} />)}
    <Quilt t={t} w={w} body={body} fear={fear} />
    <group position={[0.35, 0.62, 0.85]} rotation={[0, -0.5, 0.3]}><mesh material={M('#8a6a4a')}><sphereGeometry args={[0.07, 12, 10]} /></mesh><mesh position={[0, 0.1, 0]} material={M('#8a6a4a')}><sphereGeometry args={[0.05, 12, 10]} /></mesh>{[-1, 1].map((e) => <mesh key={e} position={[e * 0.035, 0.145, 0]} material={M('#7a5a3a')}><sphereGeometry args={[0.018, 8, 6]} /></mesh>)}</group>
    {[-0.12, 0.08].map((x, i) => <mesh key={x} position={[w / 2 + 0.25 + x, 0.03, 0.4 + i * 0.05]} rotation={[0, 0.3 * i, 0]} material={M('#5a3a4a')} geometry={RBOX(0.09, 0.06, 0.24, 0.03)} />)}
  </group>
);
/** "Something bent down to fit through the frame": a thick door frame with trim, the door, its handle, a lit gap, a dressing gown on a hook */
export const BedroomDoor: React.FC<{ t: number; open: number }> = ({ t, open }) => (
  <group>
    <Door at={DOOR_AT} rot={-Math.PI / 2} w={1.0} h={2.3} open={open} lit={0.5 + open} t={t} c="#5a4632" />
    <group position={DOOR_AT} rotation={[0, -Math.PI / 2, 0]}>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.58, 1.18, 0.04]} material={M('#6a5440')} geometry={RBOX(0.14, 2.38, 0.08, 0.015)} />)}
      <mesh position={[0, 2.4, 0.04]} material={M('#6a5440')} geometry={RBOX(1.32, 0.16, 0.09, 0.015)} />
      <mesh position={[0, 2.5, 0.05]} material={M('#5a4632')} geometry={RBOX(1.42, 0.05, 0.1, 0.01)} />
      <mesh position={[0, 0.006, 0.3]} rotation={[-Math.PI / 2, 0, 0]} material={G('#ffb25a', 0.5 + 1.5 * open + 0.1 * flick(t, 4, 0.3))}><planeGeometry args={[0.95, 0.05 + 0.6 * open]} /></mesh>
      <group position={[0.82, 1.75, 0.06]}><mesh material={M('#b8a070')}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
        <mesh position={[0, -0.45, 0.05]} rotation={[0, 0, sway(t, 5, 0.03, 3)]} material={M('#6a3a3a')} geometry={RBOX(0.32, 0.9, 0.08, 0.04)} /></group>
    </group>
  </group>
);

// =============================================================================================================
//  THE BEDROOM. Open toward the camera (+z). Bed against the back wall, door on the right wall, window on the back wall.
//  light: 'night' (moonlight + the red clock + a warm line under the door) | 'dawn' (orange sunrise through the window)
// =============================================================================================================
export const BED_AT: V3 = [-1.0, 0, -1.6];
export const HEAD_AT: V3 = [-1.0, 0.82, -2.3];         // the boy's face on the pillow
export const DOOR_AT: V3 = [3.18, 0, 0.4];
/** where a camera may be: inside the bedroom (front open toward +z, so it may stand back out of it) and inside the hall */
export const ROOM_BOX: [number, number, number, number, number, number] = [-3.0, 3.0, 0.12, 2.6, -2.75, 5.0];
export const HALL_BOX: [number, number, number, number, number, number] = [-1.15, 1.15, 0.15, 2.55, -8.8, 3.0];
export const WALL_MSG_AT: V3 = [-1.0, 2.05, -2.86];
export type BedroomP = { t: number; light?: 'night' | 'dawn'; door?: number; msg?: number; blood?: boolean; seed?: number; sleeper?: boolean; fear?: number };
export const Bedroom: React.FC<BedroomP> = ({ t, light = 'night', door = 0.15, msg = 0, blood = false, seed = 1, sleeper = false, fear = 0 }) => {
  const dawn = light === 'dawn';
  return (
    <group>
      <Night t={t} indoor density={dawn ? 0.012 : 0.028} amb={dawn ? 1.0 : 0.55} ambC={dawn ? '#ffd2a8' : undefined} moonI={dawn ? 1.6 : 0.9}
        moonC={dawn ? '#ffb070' : undefined} rim={0.45} fill={0.4} disc={null} stars={false} fog={dawn ? '#3a2a24' : KIT.fog} />
      <Room w={6.4} d={6} h={2.8} wall="plank" wallC={KIT.wall} floorC="#5a4a3a" t={t} window={{ x: 1.4, moon: !dawn, w: 1.0, h: 1.2 }} beams={false} seed={seed} />
      {dawn && <><pointLight position={[1.4, 1.6, -2.4]} intensity={5} distance={7} decay={1.5} color="#ffa860" /><Halo at={[1.4, 1.55, -2.9]} r={1.3} c="#ffb070" o={0.35} t={t} /></>}
      <Curtain at={[0.82, 2.3, -2.93]} t={t} side={-1} /><Curtain at={[1.98, 2.3, -2.93]} t={t + 1.3} side={1} />
      {/* the bed and the bedside */}
      <NoahBed at={BED_AT} t={t} w={1.3} body={sleeper} fear={fear} />
      <Table at={[0.25, 0, -2.45]} w={0.5} d={0.45} h={0.6} c="#4a3828" />
      <Clock at={[0.12, 0.6, -2.4]} t={t} rot={-0.3} />
      <Clutter t={t} area={[0.3, 0.45, -2.6, -2.3]} y={0.6} n={3} seed={seed + 2} kinds={['cup', 'book', 'jar']} />
      <mesh position={[0.36, 0.78, -2.58]} material={M('#d8cfbe')} geometry={RCYL(0.09, 0.13, 0.18, 10)} />
      {/* the desk corner, the shelf wall, the wardrobe, the toy chest */}
      <Table at={[2.1, 0, -2.4]} w={1.2} d={0.6} c="#5a4632" />
      <Chair at={[2.1, 0, -1.85]} rot={Math.PI + 0.3} c="#4a3a2a" />
      <Clutter t={t} area={[1.6, 2.6, -2.6, -2.2]} y={0.78} n={8} seed={seed + 3} kinds={['books', 'paper', 'cup', 'frame', 'plant', 'paper', 'bottle']} />
      <Shelf at={[-3.05, 0, 0.3]} rot={Math.PI / 2} w={1.5} h={1.8} rows={4} seed={seed + 4} />
      <Doll at={[-2.95, 1.37, -0.1]} s={0.8} rot={[0, Math.PI / 2, 0]} />
      <mesh position={[-2.75, 1.0, 1.75]} material={M('#3a2a20')} geometry={RBOX(0.6, 2.0, 1.1, 0.03)} />
      <mesh position={[-2.44, 1.0, 1.75]} material={M('#4a3828')} geometry={RBOX(0.02, 1.8, 0.02, 0.005)} />
      <Crate at={[-2.2, 0, -2.5]} s={0.55} rot={0.3} />
      <Clutter t={t} area={[-2.9, 0.6, -0.4, 1.6]} y={0} n={9} seed={seed + 5} kinds={['toy', 'shoe', 'cloth', 'book', 'box', 'paper', 'toy']} />
      <Rug at={[-0.3, 0.01, 0.2]} w={2.4} d={1.6} c="#3d4a4a" c2="#6a5a42" />
      <Poster at={[-3.17, 1.7, -1.6]} rot={Math.PI / 2} c="#2a3a5a" c2="#d8b84a" /><Poster at={[-0.1, 1.9, -2.97]} c="#5a2a2a" c2="#e0d0b0" w={0.4} h={0.55} />
      <Poster at={[3.17, 1.6, -1.8]} rot={-Math.PI / 2} c="#2a4a3a" c2="#c8c0a0" />
      <Mobile at={[0.6, 2.78, -0.6]} t={t} />
      {/* the door to the hall: a warm line of light along the floor, brighter as it opens */}
      <BedroomDoor t={t} open={door} />
      <pointLight position={[3.6, 1.2, 0.4]} intensity={(0.8 + 3 * door) * (1 + 0.15 * flick(t, 7, 0.4))} distance={6} decay={1.6} color={KIT.warm} />
      {/* the message, the trail and the drips: only after sunrise */}
      {msg > 0 && <WallMessage at={WALL_MSG_AT} t={t} reveal={msg} w={2.5} />}
      {blood && <BloodTrail t={t} />}
      <Mist t={t} n={3} area={[-3, 3, -3, 3]} y={0.2} o={dawn ? 0.06 : 0.05} c={dawn ? '#ffcf9a' : '#4a5a6a'} size={5} />
    </group>
  );
};
/** blood drops from the bed to the door - flat dark stains, never a body or a wound */
export const BloodTrail: React.FC<{ t: number }> = ({ t }) => {
  const q = rng(11);
  return <group>
    {Array.from({ length: 16 }, (_, i) => { const k = i / 15; const x = -0.2 + k * 3.2, z = -1.0 + k * 1.4 + (q() - 0.5) * 0.25; const r = 0.05 + q() * 0.07; return <mesh key={i} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, q() * 6]} material={M('#4a0606')}><circleGeometry args={[r, 10]} /></mesh>; })}
    <Smear a={[1.6, 0, -0.2]} b={[2.9, 0, 0.35]} w={0.22} />
    <HandPrint at={[3.12, 0.95, 0.0]} rot={[0, -Math.PI / 2, 0.3]} s={0.34} long={1.8} />
    <Stain at={[-0.75, 0.68, -1.35]} rot={[-Math.PI / 2, 0, 0.4]} r={0.22} t={t} />
    <WallDrips at={[-1.0, 1.6, -2.85]} w={2.2} n={12} t={t} />
  </group>;
};
/** the boy in bed: lying (eyes half shut = pretending), or sitting up at dawn */
export const BoyInBed: React.FC<{ t: number; expr?: Expr; pose?: Pose; seed?: number }> = ({ t, expr = 'sleepy', pose = 'sleep', seed = 3 }) =>
  pose === 'sit'
    ? <Person s={BOY} at={[BED_AT[0], 0.5, BED_AT[2] - 0.55]} rot={0} t={t} pose="sit" expr={expr} seed={seed} />
    : <Person s={BOY} at={[BED_AT[0], 0.44, BED_AT[2] - 0.15]} rot={0} t={t} pose={pose} expr={expr} seed={seed} tremble={expr === 'fear' ? 0.6 : 0.2} />;
/** the thing in the room: where it stands for each moment of the story */
export const THING_AT = {
  door: { at: [2.75, 0, 0.4] as V3, rot: -Math.PI / 2 },
  room: { at: [1.2, 0, -0.4] as V3, rot: -Math.PI / 2 - 0.5 },
  bed: { at: [0.15, 0, -1.95] as V3, rot: -Math.PI / 2 },
};
export const Thing: React.FC<{ t: number; where: keyof typeof THING_AT; pose?: CPose; jaw?: number; seed?: number }> = ({ t, where, pose = 'stand', jaw, seed = 9 }) =>
  <Creature c={THING} at={THING_AT[where].at} rot={THING_AT[where].rot} t={t} pose={pose} jaw={jaw} seed={seed} travel={false} />;

// =============================================================================================================
//  THE HALL outside the bedroom: a long landing to the parents' door, a runner, frames, a side table and a lamp
//  that flickers after the scream.
// =============================================================================================================
export const Hall: React.FC<{ t: number; flicker?: number; parents?: number }> = ({ t, flicker = 1, parents = 0.2 }) => {
  const f = 1 - 0.6 * flicker * Math.max(0, flick(t * 1.7, 3, 0.9) - 0.4);
  return (
    <group>
      <Night t={t} indoor density={0.04} amb={0.35} moonI={0.5} rim={0.35} fill={0.3} disc={null} stars={false} fog={KIT.fog} />
      <Floor w={2.6} d={12} seed={4} c="#4a3a2c" />
      <PlankWall w={12} h={2.7} at={[-1.3, 0, -3]} rot={Math.PI / 2} seed={5} c={KIT.wall2} />
      <PlankWall w={12} h={2.7} at={[1.3, 0, -3]} rot={-Math.PI / 2} seed={6} c={KIT.wall2} />
      <PlankWall w={2.6} h={2.7} at={[0, 0, -9]} seed={7} c={KIT.wall} />
      <mesh position={[0, 2.7, -3]} rotation={[Math.PI / 2, 0, 0]} material={M('#14100c')}><planeGeometry args={[2.6, 12]} /></mesh>
      <Rug at={[0, 0.01, -3.5]} w={0.9} d={8} c="#5a2a24" c2="#8a6a3a" />
      {[-7, -4.6, -2.2, 0.2].map((z, i) => <group key={i}>
        <mesh position={[i % 2 ? 1.27 : -1.27, 1.6, z]} rotation={[0, i % 2 ? -Math.PI / 2 : Math.PI / 2, 0]} material={M('#3a2a1e')} geometry={RBOX(0.5, 0.6, 0.03, 0.01)} />
        <mesh position={[i % 2 ? 1.25 : -1.25, 1.6, z]} rotation={[0, i % 2 ? -Math.PI / 2 : Math.PI / 2, 0]} material={M(['#6a7a6a', '#7a6a5a', '#5a6a7a', '#8a7a6a'][i])}><planeGeometry args={[0.38, 0.48]} /></mesh>
      </group>)}
      <Table at={[-1.0, 0, -3.4]} w={0.45} d={0.4} h={0.8} c="#4a3828" />
      <Clutter t={t} area={[-1.15, -0.85, -3.55, -3.25]} y={0.8} n={3} seed={9} kinds={['frame', 'plant', 'cup']} />
      <mesh position={[-1.0, 1.0, -3.35]} material={G('#ffd9a0', 0.9 * f)} geometry={RCYL(0.1, 0.14, 0.2, 10)} />
      <pointLight position={[-0.9, 1.1, -3.3]} intensity={3.2 * f} distance={6} decay={1.5} color={KIT.warm} />
      <Halo at={[-1.0, 1.0, -3.35]} r={0.6} c={KIT.warm} o={0.2 * f} t={t} />
      <Door at={[0, 0, -8.98]} w={1.0} h={2.2} open={parents} lit={0.1} t={t} c="#4a3828" />
      <Clutter t={t} area={[0.6, 1.1, -6.5, -1]} y={0} n={5} seed={12} kinds={['shoe', 'box', 'cloth', 'shoe']} />
      <Mist t={t} n={4} area={[-1.2, 1.2, -9, 1]} y={0.3} o={0.07} c="#3a4450" size={4} />
    </group>
  );
};
