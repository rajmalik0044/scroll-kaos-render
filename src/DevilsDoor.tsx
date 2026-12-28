import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, M, G, ss, sway, flick, rng, RBOX, RCYL } from './k3/core';
import { Night, Ground, Grass, Mist, Halo } from './k3/World';
import { Forest, Fence } from './k3/Nature';
import { Room, Table, Chair, Shelf, Rug, PlankWall, Floor } from './k3/Interior';
import { Person, P3 } from './k3/Person';
import { Clutter } from './k3/Alive';
import { Smear, Stain, Spatter, WallDrips } from './k3/Kit3';
import { CAST3, withOutfit } from './Cast3D';

// =============================================================================================================
//  LOOK KIT O: "The Home of the Devil" (October 2011, college theatre makeup studio -> campus road -> porch)
//  Palette: warm slate-plum dusk + copper-pumpkin porch light + single red accent (Fleet Street stage blood)
// =============================================================================================================
export const KIT = {
  night: '#18141c',
  fog: '#261e2a',
  wall: '#8c7e74',
  wall2: '#63574f',
  warm: '#ff9642',
  cold: '#74a8c4',
  red: '#c81e24',
};

export const QUESTION = 'Would you have checked the window before opening that door?';

// Permanent cast spreads (faces, hair, heights never change)
export const HERO: P3 = {
  ...CAST3.noah,
  name: 'Alex',
  design: withOutfit('noah', { top: { type: 'jacket', color: '#3b4a56', inner: '#d4cab8' }, bottom: { color: '#2b333d' } }),
};
export const HERO_BLOOD: P3 = {
  ...CAST3.noah,
  name: 'Alex (Stage Blood)',
  design: withOutfit('noah', { top: { type: 'workshirt', color: '#581216', inner: '#8a141a' }, bottom: { color: '#32181c' } }),
};
export const TEACHER: P3 = {
  ...CAST3.elias,
  name: 'Prof. Elias',
  design: withOutfit('elias', { top: { type: 'cardigan', color: '#2e2b33' }, acc: { lanyard: { color: '#c81e24' } } }),
};
export const COP: P3 = {
  ...CAST3.dale,
  name: 'Campus Officer',
};
export const DAD: P3 = {
  ...CAST3.terence,
  name: 'Dad',
  design: withOutfit('terence', { top: { type: 'cardigan', color: '#4c584a' } }),
};
export const SOLICITOR_A: P3 = {
  ...CAST3.sam,
  name: 'Solicitor One',
  design: withOutfit('sam', { top: { type: 'coat', color: '#22242c', inner: '#ece8df' }, bottom: { color: '#22242c' } }),
};
export const SOLICITOR_B: P3 = {
  ...CAST3.tom,
  name: 'Solicitor Two',
  design: withOutfit('tom', { top: { type: 'coat', color: '#2a2d36', inner: '#ece8df' }, bottom: { color: '#262830' } }),
};
export const CLASSMATE: P3 = {
  ...CAST3.mira,
  name: 'Classmate',
};
export const KID_A: P3 = {
  ...CAST3.lily,
  name: 'Niece',
};
export const KID_B: P3 = {
  ...CAST3.erik,
  name: 'Nephew',
};

export const ROOM_BOX: [number, number, number, number, number, number] = [-3.1, 3.1, 0.25, 2.45, -2.85, 4.5];
export const HALL_BOX: [number, number, number, number, number, number] = [-1.38, 1.38, 0.45, 2.05, -4.2, 3.35];
export const PORCH_BOX: [number, number, number, number, number, number] = [-5.8, 5.8, 0.85, 2.35, -1.2, 9.8];
export const ROAD_BOX: [number, number, number, number, number, number] = [-6.5, 6.5, 0.65, 3.4, -5.5, 8.8];

const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void, rx = 1, ry = 1) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
  }
  return t;
};

let SKY_TEX: THREE.Texture | null = null;
const skyTex = () =>
  (SKY_TEX ??= canvasTex(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#182238');
    g.addColorStop(0.45, '#2b344d');
    g.addColorStop(0.74, '#4c4654');
    g.addColorStop(0.92, '#7d5646');
    g.addColorStop(1, '#26242a');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    const q = rng(31);
    for (let i = 0; i < 65; i++) {
      const cx = q() * w;
      const cy = h * (0.06 + q() * 0.68);
      const cw = 50 + q() * 140;
      const ch = 10 + q() * 24;
      x.fillStyle = q() > 0.45 ? `rgba(170,130,115,${0.12 + q() * 0.14})` : `rgba(22,28,46,${0.25 + q() * 0.2})`;
      x.beginPath();
      x.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
      x.fill();
    }
    // Distant silhouetted autumn treeline along horizon
    x.fillStyle = '#1b1d24';
    for (let bx = 0; bx < w; bx += 10) {
      const bh = 28 + q() * 34;
      x.beginPath();
      x.moveTo(bx - 12, h);
      x.lineTo(bx + 5, h - bh);
      x.lineTo(bx + 22, h);
      x.fill();
    }
  }, 3, 1));

let SIDING_TEX: THREE.Texture | null = null;
const sidingTex = () =>
  (SIDING_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#928277';
    x.fillRect(0, 0, w, h);
    const q = rng(19);
    for (let y = 0; y < h; y += 22) {
      x.fillStyle = q() > 0.5 ? '#87776c' : '#9c8c80';
      x.fillRect(0, y, w, 19);
      x.fillStyle = '#53473f';
      x.fillRect(0, y + 19, w, 3);
    }
    for (let i = 0; i < 450; i++) {
      x.fillStyle = `rgba(40,30,24,${q() * 0.12})`;
      x.fillRect(q() * w, q() * h, 6 + q() * 14, 2);
    }
  }, 4, 2));

let ROOF_TEX: THREE.Texture | null = null;
const roofTex = () =>
  (ROOF_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#473934';
    x.fillRect(0, 0, w, h);
    const q = rng(42);
    for (let r = 0; r * 20 < h; r++) {
      const off = (r % 2) * 18;
      for (let c = -20; c < w; c += 36) {
        x.fillStyle = q() > 0.5 ? '#3b2e2a' : '#564741';
        x.fillRect(c + off + 2, r * 20 + 2, 32, 16);
      }
    }
  }, 5, 3));

let ASPHALT_TEX: THREE.Texture | null = null;
const asphaltTex = () =>
  (ASPHALT_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#2f323a';
    x.fillRect(0, 0, w, h);
    const q = rng(53);
    for (let i = 0; i < 1400; i++) {
      const v = Math.floor(28 + q() * 48);
      x.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      x.fillRect(q() * w, q() * h, 2 + q() * 3, 2 + q() * 3);
    }
    x.fillStyle = '#d4a63a';
    x.fillRect(0, h / 2 - 4, w * 0.65, 8);
  }, 6, 1));

let CONCRETE_TEX: THREE.Texture | null = null;
const concreteTex = () =>
  (CONCRETE_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#827b72';
    x.fillRect(0, 0, w, h);
    const q = rng(64);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = q() > 0.5 ? 'rgba(40,36,30,0.16)' : 'rgba(220,210,195,0.14)';
      x.fillRect(q() * w, q() * h, 3 + q() * 4, 3 + q() * 4);
    }
    x.fillStyle = '#4f4840';
    for (let p = 64; p < w; p += 64) x.fillRect(p, 0, 3, h);
    for (let p = 64; p < h; p += 64) x.fillRect(0, p, w, 3);
  }, 4, 2));

let DROPCLOTH_TEX: THREE.Texture | null = null;
const dropclothTex = () =>
  (DROPCLOTH_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#d8ccb6';
    x.fillRect(0, 0, w, h);
    const q = rng(78);
    x.fillStyle = '#2d2824';
    for (let r = 14; r < h; r += 16) {
      x.fillRect(14, r, 96 + (q() > 0.4 ? 120 : 40), 4);
    }
    // theatrical blood smudges on paper sheet
    for (let i = 0; i < 24; i++) {
      x.fillStyle = `rgba(155,18,22,${0.35 + q() * 0.45})`;
      x.beginPath();
      x.arc(q() * w, q() * h, 4 + q() * 14, 0, Math.PI * 2);
      x.fill();
    }
  }));

let DOOR_TEX: THREE.Texture | null = null;
const doorTex = () =>
  (DOOR_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#6c2b24';
    x.fillRect(0, 0, w, h);
    const q = rng(88);
    for (let cx = 0; cx < w; cx += 16) {
      x.fillStyle = q() > 0.5 ? '#5c231d' : '#7b322a';
      x.fillRect(cx, 0, 14, h);
      x.fillStyle = '#3a1410';
      x.fillRect(cx + 14, 0, 2, h);
    }
  }, 2, 2));

let GRASS_TEX: THREE.Texture | null = null;
const grassTex = () =>
  (GRASS_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#38462f';
    x.fillRect(0, 0, w, h);
    const q = rng(92);
    for (let i = 0; i < 1600; i++) {
      x.fillStyle = q() > 0.45 ? 'rgba(92,118,64,0.35)' : 'rgba(26,32,20,0.4)';
      x.fillRect(q() * w, q() * h, 2 + q() * 4, 2 + q() * 5);
    }
    // October fallen autumn leaves
    for (let i = 0; i < 140; i++) {
      x.fillStyle = q() > 0.5 ? '#8f4c28' : '#b27834';
      x.fillRect(q() * w, q() * h, 4 + q() * 4, 3 + q() * 3);
    }
  }, 6, 6));

let CEIL_TEX: THREE.Texture | null = null;
const ceilTex = () =>
  (CEIL_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#8b7868';
    x.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      x.fillStyle = y % 32 === 0 ? '#7c6a5b' : '#968373';
      x.fillRect(0, y, w, 13);
      x.fillStyle = '#4c3e34';
      x.fillRect(0, y + 13, w, 3);
    }
  }, 4, 6));

let CAR_TEX: THREE.Texture | null = null;
const carTex = (c: string) =>
  canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = c;
    x.fillRect(0, 0, w, h);
    const q = rng(99);
    for (let y = 0; y < h; y += 32) {
      x.fillStyle = 'rgba(255,255,255,0.12)';
      x.fillRect(0, y, w, 4);
      x.fillStyle = 'rgba(0,0,0,0.28)';
      x.fillRect(0, y + 28, w, 4);
    }
    for (let i = 0; i < 450; i++) {
      x.fillStyle = q() > 0.5 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.16)';
      x.fillRect(q() * w, q() * h, 8 + q() * 14, 2);
    }
  }, 2, 2);

let MIRROR_TEX: THREE.Texture | null = null;
const mirrorTex = () =>
  (MIRROR_TEX ??= canvasTex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#50606e');
    g.addColorStop(0.45, '#8fa2b2');
    g.addColorStop(0.52, '#c8d6e0');
    g.addColorStop(0.6, '#647684');
    g.addColorStop(1, '#3a4652');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    // diagonal reflection streaks & taped rehearsal notes at corners
    x.strokeStyle = 'rgba(255,255,255,0.28)';
    x.lineWidth = 4;
    for (let k = -h; k < w + h; k += 28) {
      x.beginPath();
      x.moveTo(k, 0);
      x.lineTo(k - h * 0.6, h);
      x.stroke();
    }
    x.fillStyle = '#efe4cf';
    x.fillRect(14, 18, 42, 54);
    x.fillRect(w - 58, 22, 44, 36);
    x.fillStyle = '#2d2420';
    for (let r = 26; r < 66; r += 8) x.fillRect(19, r, 30, 3);
    x.fillStyle = '#c81e24';
    x.fillRect(28, 12, 16, 10);
    x.fillRect(w - 42, 16, 14, 9);
  }));

let DESK_TEX: THREE.Texture | null = null;
const deskTex = () =>
  (DESK_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#564136';
    x.fillRect(0, 0, w, h);
    const q = rng(107);
    for (let y = 0; y < h; y += 14) {
      x.fillStyle = q() > 0.5 ? '#4c382e' : '#634c3f';
      x.fillRect(0, y, w, 12);
      x.fillStyle = '#2e2019';
      x.fillRect(0, y + 12, w, 2);
    }
    for (let i = 0; i < 600; i++) {
      x.fillStyle = `rgba(30,20,15,${0.12 + q() * 0.15})`;
      x.fillRect(q() * w, q() * h, 10 + q() * 18, 2);
    }
  }, 2, 2));

let BRICK_CAMPUS_TEX: THREE.Texture | null = null;
const brickCampusTex = () =>
  (BRICK_CAMPUS_TEX ??= canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#36302c';
    x.fillRect(0, 0, w, h);
    const q = rng(113);
    for (let r = 0; r * 16 < h; r++) {
      const off = (r % 2) * 16;
      for (let c = -16; c < w; c += 32) {
        x.fillStyle = q() > 0.5 ? '#754d42' : '#85594c';
        x.fillRect(c + off + 2, r * 16 + 2, 28, 12);
      }
    }
  }, 4, 2));

const TwilightDome: React.FC = () => (
  <mesh position={[0, 10, 0]} userData={{ noCam: true }}>
    <cylinderGeometry args={[34, 34, 32, 28, 1, true]} />
    <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} />
  </mesh>
);

// ---- STORY OBJECT 1: FrontDoor (panelled timber door, brass handle, knocker, peephole, frame, threshold)
export const FrontDoor: React.FC<{ at?: V3; rot?: number; open?: number; lit?: number; t: number }> = ({
  at = [0, 0, 0],
  rot = 0,
  open = 0,
  lit = 0.7,
  t,
}) => (
  <group position={at} rotation={[0, rot, 0]}>
    {/* door frame & threshold */}
    <mesh position={[-0.56, 1.12, 0]} material={M('#3e322a')} geometry={RBOX(0.12, 2.24, 0.14, 0.01)} />
    <mesh position={[0.56, 1.12, 0]} material={M('#3e322a')} geometry={RBOX(0.12, 2.24, 0.14, 0.01)} />
    <mesh position={[0, 2.26, 0]} material={M('#3e322a')} geometry={RBOX(1.24, 0.14, 0.16, 0.015)} />
    <mesh position={[0, 0.02, 0.06]} material={M('#5a4e44')} geometry={RBOX(1.16, 0.04, 0.22, 0.01)} />
    {/* swinging door leaf */}
    <group position={[-0.48, 0, 0]} rotation={[0, -open * 1.45, 0]}>
      <mesh position={[0.48, 1.08, 0]} geometry={RBOX(0.96, 2.16, 0.06, 0.01)}><meshStandardMaterial map={doorTex()} roughness={0.85} /></mesh>
      {[-0.22, 0.22].map((px, i) =>
        [0.52, 1.48].map((py, j) => (
          <mesh key={`${i}-${j}`} position={[0.48 + px, py, 0.036]} geometry={RBOX(0.28, 0.62, 0.02, 0.008)}><meshStandardMaterial map={doorTex()} color="#b88880" roughness={0.88} /></mesh>
        )),
      )}
      <mesh position={[0.48, 1.62, 0.042]} material={M('#c8a24a', { m: 0.7, r: 0.3 })}><sphereGeometry args={[0.02, 8, 6]} /></mesh>
      <mesh position={[0.48, 1.38, 0.048]} material={M('#c8a24a', { m: 0.7, r: 0.3 })} geometry={RCYL(0.03, 0.03, 0.05, 8)} />
      <mesh position={[0.84, 1.02, 0.055]} material={M('#d4aa4c', { m: 0.7, r: 0.25 })}><sphereGeometry args={[0.038, 10, 8]} /></mesh>
      <mesh position={[0.84, 1.02, -0.055]} material={M('#d4aa4c', { m: 0.7, r: 0.25 })}><sphereGeometry args={[0.038, 10, 8]} /></mesh>
    </group>
    {lit > 0 && (
      <pointLight position={[0, 1.4, -0.6]} intensity={(1.2 + 2.6 * open) * flick(t, 4, 0.1)} distance={7} decay={1.6} color={KIT.warm} />
    )}
  </group>
);

// ---- STORY OBJECT 2: HouseWindow (mullioned frame, glass pane, sill, warm glow, swaying curtains)
export const HouseWindow: React.FC<{ at?: V3; rot?: number; w?: number; h?: number; lit?: number; t: number }> = ({
  at = [0, 1.4, 0],
  rot = 0,
  w = 1.05,
  h = 1.25,
  lit = 0.8,
  t,
}) => (
  <group position={at} rotation={[0, rot, 0]}>
    <mesh material={M('#ded6ca')} geometry={RBOX(w + 0.16, h + 0.16, 0.1, 0.015)} />
    <mesh position={[0, 0, 0.04]} material={lit > 0 ? G('#ffc880', 0.85 * lit) : M('#222a38')}><boxGeometry args={[w, h, 0.02]} /></mesh>
    <mesh position={[0, 0, 0.06]} material={M('#ded6ca')} geometry={RBOX(0.05, h, 0.03)} />
    <mesh position={[0, 0, 0.06]} material={M('#ded6ca')} geometry={RBOX(w, 0.05, 0.03)} />
    <mesh position={[0, -h / 2 - 0.08, 0.08]} material={M('#c8bfb2')} geometry={RBOX(w + 0.26, 0.06, 0.16, 0.01)} />
    {[-1, 1].map((sd) => (
      <mesh
        key={sd}
        position={[sd * (w * 0.36), 0, 0.075]}
        rotation={[sway(t, 3.6 + sd, 0.04, sd), 0, 0]}
        material={M('#dcd2c4', { side: 'double', op: 0.9 })}
      >
        <planeGeometry args={[w * 0.26, h * 0.96]} />
      </mesh>
    ))}
    {lit > 0 && <pointLight position={[0, 0, 0.7]} intensity={1.8 * lit} distance={5} decay={1.6} color={KIT.warm} />}
  </group>
);

// ---- STORY OBJECT 3: StageBloodProps (Fleet Street bottle + brush cup + stains/smears; theatrical fake blood only)
export const StageBloodProps: React.FC<{ at?: V3; t: number; wet?: boolean; spread?: number }> = ({
  at = [0, 0, 0],
  t,
  wet = true,
  spread = 1,
}) => (
  <group position={at}>
    {/* Fleet Street bottle */}
    <mesh position={[0, 0.09, 0]} material={M('#6c080c', { r: 0.2 })} geometry={RCYL(0.042, 0.046, 0.18, 12)} />
    <mesh position={[0, 0.09, 0.043]} material={M('#f2eadc')} geometry={RBOX(0.062, 0.085, 0.008, 0.002)} />
    <mesh position={[0, 0.105, 0.048]} material={M(KIT.red)} geometry={RBOX(0.048, 0.022, 0.004, 0.001)} />
    <mesh position={[0, 0.205, 0]} material={M('#1c1a1e')} geometry={RCYL(0.016, 0.02, 0.05, 8)} />
    <mesh position={[0.025, 0.225, 0]} rotation={[0, 0, -0.4]} material={M('#1c1a1e')} geometry={RBOX(0.05, 0.014, 0.014, 0.004)} />
    {/* brush & palette tray */}
    <mesh position={[0.14, 0.01, 0.04]} material={M('#d6cec0')} geometry={RBOX(0.18, 0.015, 0.12, 0.005)} />
    <mesh position={[0.14, 0.02, 0.04]} material={M('#8a0a0e')}><cylinderGeometry args={[0.036, 0.036, 0.008, 10]} /></mesh>
    <mesh position={[-0.12, 0.02, 0.05]} rotation={[0, 0.4, Math.PI / 2]} material={M('#3d2b22')} geometry={RCYL(0.006, 0.008, 0.2, 6)} />
    {wet && (
      <>
        <Stain at={[0.05, 0.004, -0.06]} rot={[-Math.PI / 2, 0, 0]} r={0.11 * spread} t={t} seed={12} />
        <Spatter at={[-0.08, 0.004, -0.04]} rot={[-Math.PI / 2, 0, 0]} r={0.16 * spread} n={18} seed={15} />
      </>
    )}
  </group>
);

// ---- STORY OBJECT 4: MakeupStation (theatre dressing table, lit vanity mirror, stool, stage blood bottle)
export const MakeupStation: React.FC<{ at?: V3; rot?: number; t: number; blood?: boolean }> = ({
  at = [0, 0, 0],
  rot = 0,
  t,
  blood = true,
}) => (
  <group position={at} rotation={[0, rot, 0]}>
    <Table at={[0, 0, 0]} w={1.45} d={0.65} h={0.78} c="#4a3930" />
    <mesh position={[0, 0.816, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.42, 0.62]} /><meshStandardMaterial map={deskTex()} roughness={0.92} /></mesh>
    {/* low backless dressing stool so foreground makeup shots stay open */}
    <group position={[0, 0, 0.68]}>
      <mesh position={[0, 0.46, 0]} material={M('#2e2522')} geometry={RCYL(0.2, 0.2, 0.07, 14)} />
      {[[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.22, lz]} material={M('#3e3836')} geometry={RCYL(0.02, 0.024, 0.44, 8)} />
      ))}
    </group>
    {/* vanity mirror frame & textured mirror glass */}
    <mesh position={[0, 1.38, -0.26]} material={M('#2e2522')} geometry={RBOX(1.16, 0.96, 0.06, 0.02)} />
    <mesh position={[0, 1.38, -0.22]}><planeGeometry args={[0.96, 0.76]} /><meshStandardMaterial map={mirrorTex()} roughness={0.35} metalness={0.35} /></mesh>
    {[-0.42, -0.14, 0.14, 0.42].map((bx, i) => (
      <mesh key={i} position={[bx, 1.81, -0.21]} material={G('#ffd9a0', 0.95 + 0.05 * Math.sin(t * 2 + i))}>
        <sphereGeometry args={[0.032, 8, 6]} />
      </mesh>
    ))}
    {[-0.53, 0.53].map((bx, i) =>
      [1.1, 1.38, 1.66].map((by, j) => (
        <mesh key={`${i}-${j}`} position={[bx, by, -0.21]} material={G('#ffd9a0', 0.9)}>
          <sphereGeometry args={[0.03, 8, 6]} />
        </mesh>
      )),
    )}
    <pointLight position={[0, 1.45, 0.2]} intensity={2.4} distance={5} decay={1.6} color={KIT.warm} />
    <group position={[0.25, 0.818, 0.05]}>
      <mesh rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.88, 0.52]} /><meshStandardMaterial map={dropclothTex()} roughness={0.95} /></mesh>
    </group>
    <Clutter t={t} area={[-0.62, 0.6, -0.22, 0.22]} y={0.82} n={6} seed={31} s={0.7} kinds={['jar', 'bottle', 'cup', 'candle']} />
    {blood && <StageBloodProps at={[0.25, 0.82, 0.05]} t={t} spread={0.9} />}
  </group>
);

// ---- STORY OBJECT 5: RoadCars (student sedan + campus officer cruiser with flashing lightbar)
export const RoadCars: React.FC<{ at?: V3; t: number; cop?: boolean }> = ({ at = [0, 0, 0], t, cop = true }) => {
  const redOn = Math.sin(t * 7.5) > 0;
  const sedTex = useMemo(() => carTex('#5a6c7e'), []);
  const copTex = useMemo(() => carTex('#232c3d'), []);
  const CarBody: React.FC<{ p: V3; bodyC: string; tex: THREE.Texture; isCop?: boolean }> = ({ p, bodyC, tex, isCop }) => (
    <group position={p}>
      <mesh position={[0, 0.55, 0]} geometry={RBOX(1.85, 0.62, 4.1, 0.08)}><meshStandardMaterial map={tex} roughness={0.55} metalness={0.2} /></mesh>
      <mesh position={[0, 1.06, -0.15]} material={M(isCop ? '#ecebe6' : bodyC)} geometry={RBOX(1.62, 0.52, 2.05, 0.08)} />
      <mesh position={[0, 1.06, 0.9]} rotation={[0.35, 0, 0]} material={M('#6c88a4', { m: 0.4, r: 0.1 })} geometry={RBOX(1.48, 0.44, 0.06, 0.01)} />
      <mesh position={[0, 1.06, -1.16]} rotation={[-0.3, 0, 0]} material={M('#4a6278', { m: 0.4, r: 0.1 })} geometry={RBOX(1.44, 0.4, 0.06, 0.01)} />
      <mesh position={[0, 0.48, 2.06]} material={M('#22242a', { m: 0.5 })} geometry={RBOX(1.15, 0.22, 0.04, 0.01)} />
      <mesh position={[0, 0.25, 2.05]} material={M('#b8bec6', { m: 0.6 })} geometry={RBOX(1.75, 0.12, 0.08, 0.02)} />
      {isCop && <mesh position={[0, 0.62, 0]} material={M('#c8a24a')} geometry={RBOX(1.87, 0.08, 1.6, 0.01)} />}
      {[[-0.88, 1.3], [0.88, 1.3], [-0.88, -1.3], [0.88, -1.3]].map(([wx, wz], i) => (
        <group key={i} position={[wx, 0.34, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={M('#1c1c20')} geometry={RCYL(0.34, 0.34, 0.24, 12)} />
          <mesh position={[0, wx > 0 ? 0.13 : -0.13, 0]} material={M('#9ca2aa', { m: 0.6 })} geometry={RCYL(0.18, 0.18, 0.03, 10)} />
        </group>
      ))}
      {[-0.64, 0.64].map((lx, i) => (
        <mesh key={i} position={[lx, 0.58, 2.06]} material={G('#fff2c4', 1.2)}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
      ))}
      {isCop && (
        <group position={[0, 1.38, -0.1]}>
          <mesh position={[-0.25, 0, 0]} material={redOn ? G('#ff2828', 1.8) : M('#4a1414')} geometry={RBOX(0.46, 0.12, 0.24, 0.03)} />
          <mesh position={[0.25, 0, 0]} material={!redOn ? G('#3684ff', 1.8) : M('#14244a')} geometry={RBOX(0.46, 0.12, 0.24, 0.03)} />
          <pointLight position={[redOn ? -0.3 : 0.3, 0.4, 0.5]} intensity={3.2} distance={8} decay={1.5} color={redOn ? '#ff3030' : '#3a8cff'} />
        </group>
      )}
    </group>
  );
  return (
    <group position={at}>
      <TwilightDome />
      <mesh position={[0, 0.015, -1]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[28, 7.5]} />
        <meshStandardMaterial map={asphaltTex()} roughness={0.94} />
      </mesh>
      {/* crisp white campus road shoulder stripes & crosswalk bars */}
      {[-3.4, 2.9].map((sx, i) => (
        <mesh key={i} position={[sx, 0.022, -1]} rotation={[-Math.PI / 2, 0, 0]} material={M('#d6d2c8')}><planeGeometry args={[0.14, 26]} /></mesh>
      ))}
      {[-2.2, -1.2, -0.2, 0.8, 1.8].map((cx, i) => (
        <mesh key={i} position={[cx, 0.024, 3.6]} rotation={[-Math.PI / 2, 0, 0]} material={M('#dcd6ca')}><planeGeometry args={[0.55, 1.4]} /></mesh>
      ))}
      <mesh position={[-6.5, 0.01, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 28]} />
        <meshStandardMaterial map={grassTex()} roughness={0.95} />
      </mesh>
      <mesh position={[4.2, 0.04, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 28]} />
        <meshStandardMaterial map={concreteTex()} roughness={0.95} />
      </mesh>
      {/* campus brick low wall & illuminated academic hall facade behind road */}
      <mesh position={[-4.5, 0.75, -1]} geometry={RBOX(0.35, 1.5, 22, 0.02)}><meshStandardMaterial map={brickCampusTex()} roughness={0.92} /></mesh>
      <group position={[-8.8, 0, -2.5]}>
        <mesh position={[0, 2.4, 0]} geometry={RBOX(4.8, 4.8, 12, 0.04)}><meshStandardMaterial map={brickCampusTex()} roughness={0.92} /></mesh>
        {[-3.2, 0.2, 3.6].map((wz, k) => (
          <HouseWindow key={k} at={[2.45, 2.2, wz]} rot={Math.PI / 2} w={1.2} h={1.5} lit={0.9} t={t} />
        ))}
      </group>
      <Forest t={t} n={18} area={[-20, -11.5, -16, 10]} s={[1.1, 2.0]} seed={18} />
      <Forest t={t} n={18} area={[5.6, 18, -16, 10]} s={[1.1, 2.0]} seed={29} />
      <Grass t={t} n={60} area={[-4.2, -3.5, -8, 8]} c="#5e7244" />
      <Clutter t={t} area={[-3.8, -2.2, -5, 4]} y={0.02} n={8} seed={61} kinds={['box', 'paper', 'plant']} />
      <CarBody p={[0, 0, 1.2]} bodyC="#536372" tex={sedTex} />
      {cop && <CarBody p={[-0.35, 0, -4.4]} bodyC="#222a38" tex={copTex} isCop />}
      {/* roadside streetlamps */}
      {[-1.5, -8.5].map((lz, i) => (
        <group key={i}>
          <mesh position={[3.4, 2.4, lz]} material={M('#2c2e34')} geometry={RCYL(0.08, 0.12, 4.8, 8)} />
          <mesh position={[2.8, 4.65, lz]} material={M('#2c2e34')} geometry={RBOX(1.3, 0.08, 0.08, 0.01)} />
          <mesh position={[2.25, 4.55, lz]} material={G('#ffbe70', 1.1)}><sphereGeometry args={[0.14, 10, 8]} /></mesh>
        </group>
      ))}
      <pointLight position={[2.25, 4.2, -1.5]} intensity={3.4} distance={12} decay={1.5} color={KIT.warm} />
    </group>
  );
};

// ---- STORY OBJECT 6: WallClock (round hallway clock reading 2:45 with red minute mark)
export const WallClock: React.FC<{ at?: V3; rot?: number; t: number }> = ({ at = [0, 1.85, 0], rot = 0, t }) => {
  const tex = useMemo(
    () =>
      canvasTex(256, 256, (x, w, h) => {
        x.fillStyle = '#efe6d5';
        x.beginPath();
        x.arc(w / 2, h / 2, 118, 0, Math.PI * 2);
        x.fill();
        x.strokeStyle = '#241c18';
        x.lineWidth = 8;
        x.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          x.save();
          x.translate(w / 2, h / 2);
          x.rotate(a);
          x.fillStyle = i === 9 ? '#c81e24' : '#241c18';
          x.fillRect(-4, -104, 8, i % 3 === 0 ? 22 : 12);
          x.restore();
        }
        // Hour hand ~ 2:45, Minute hand on 9 (45)
        x.strokeStyle = '#1d1816';
        x.lineCap = 'round';
        x.lineWidth = 10;
        x.beginPath();
        x.moveTo(w / 2, h / 2);
        x.lineTo(w / 2 + 56, h / 2 - 12);
        x.stroke();
        x.lineWidth = 7;
        x.beginPath();
        x.moveTo(w / 2, h / 2);
        x.lineTo(w / 2 - 84, h / 2);
        x.stroke();
      }),
    [],
  );
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M('#3d2c22')} geometry={RCYL(0.24, 0.24, 0.06, 18)} />
      <mesh position={[0, 0, 0.032]}><circleGeometry args={[0.21, 20]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <group position={[0, 0, 0.038]} rotation={[0, 0, -t * 1.4]}>
        <mesh position={[0, 0.075, 0]} material={M(KIT.red)} geometry={RBOX(0.008, 0.16, 0.006)} />
      </group>
      <mesh position={[0, 0, 0.042]} material={M('#1c1816')}><sphereGeometry args={[0.016, 8, 6]} /></mesh>
    </group>
  );
};

// ---- STORY OBJECT 7: SolicitorBike (frame, 2 wheels, handlebars, wire basket, saddle)
export const SolicitorBike: React.FC<{ at?: V3; rot?: number; t: number; move?: boolean }> = ({
  at = [0, 0, 0],
  rot = 0,
  t,
  move = false,
}) => {
  const spin = move ? -t * 7.5 : 0;
  return (
    <group position={at} rotation={[0, rot, 0]}>
      {[-0.48, 0.48].map((wx, i) => (
        <group key={i} position={[wx, 0.34, 0]} rotation={[0, 0, spin]}>
          <mesh material={M('#22242a')}><torusGeometry args={[0.31, 0.035, 8, 18]} /></mesh>
          <mesh material={M('#b8bec6')} geometry={RBOX(0.56, 0.016, 0.016)} />
          <mesh material={M('#b8bec6')} geometry={RBOX(0.016, 0.56, 0.016)} />
        </group>
      ))}
      <mesh position={[0, 0.54, 0]} rotation={[0, 0, 0.18]} material={M('#2f4a5a')} geometry={RBOX(0.72, 0.045, 0.045, 0.01)} />
      <mesh position={[-0.22, 0.62, 0]} rotation={[0, 0, -0.3]} material={M('#2f4a5a')} geometry={RCYL(0.022, 0.022, 0.55, 8)} />
      <mesh position={[0.32, 0.65, 0]} rotation={[0, 0, 0.25]} material={M('#2f4a5a')} geometry={RCYL(0.022, 0.022, 0.64, 8)} />
      <mesh position={[-0.24, 0.9, 0]} material={M('#241c18')} geometry={RBOX(0.18, 0.06, 0.14, 0.02)} />
      <mesh position={[0.25, 0.96, 0]} material={M('#b8bec6')} geometry={RBOX(0.06, 0.04, 0.44, 0.01)} />
      <mesh position={[0.42, 0.8, 0]} material={M('#7e786c')} geometry={RBOX(0.18, 0.16, 0.26, 0.015)} />
    </group>
  );
};

// ---- STORY OBJECT 8: PamphletBag (leather shoulder satchel + white pamphlet booklets)
export const PamphletBag: React.FC<{ at?: V3; rot?: number }> = ({ at = [0, 0, 0], rot = 0 }) => (
  <group position={at} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.16, 0]} material={M('#382820')} geometry={RBOX(0.32, 0.26, 0.1, 0.02)} />
    <mesh position={[0, 0.22, 0.056]} material={M('#281c16')} geometry={RBOX(0.3, 0.14, 0.02, 0.01)} />
    <mesh position={[0, 0.17, 0.068]} material={M('#c9a24b', { m: 0.7 })} geometry={RBOX(0.05, 0.04, 0.01, 0.004)} />
    <mesh position={[0.04, 0.28, 0]} rotation={[0, 0, -0.15]} material={M('#f2ece0')} geometry={RBOX(0.16, 0.12, 0.03, 0.004)} />
    <mesh position={[-0.06, 0.29, -0.01]} rotation={[0, 0, 0.12]} material={M('#e4dccb')} geometry={RBOX(0.15, 0.11, 0.025, 0.004)} />
  </group>
);

// ---- STORY OBJECT 9: SuburbanFront + HallInterior (full outdoor porch/street + detailed hallway)
export const HallInterior: React.FC<{ t: number; doorOpen?: number; blood?: boolean }> = ({
  t,
  doorOpen = 0,
  blood = true,
}) => (
  <group>
    <Night t={t} indoor density={0.018} amb={0.95} ambC="#ffd8b4" moonI={0.85} rim={0.45} fill={0.45} disc={null} stars={false} fog={KIT.fog} />
    <Floor w={3.4} d={10} seed={8} c="#6a523e" />
    <PlankWall w={10} h={2.8} at={[-1.7, 0, 0]} rot={Math.PI / 2} seed={11} c={KIT.wall} />
    <PlankWall w={10} h={2.8} at={[1.7, 0, 0]} rot={-Math.PI / 2} seed={12} c={KIT.wall} />
    <PlankWall w={3.4} h={2.8} at={[0, 0, -5]} seed={13} c={KIT.wall2} />
    <PlankWall w={1.15} h={2.8} at={[-1.15, 0, 3.6]} rot={Math.PI} seed={15} c={KIT.wall} />
    <PlankWall w={1.15} h={2.8} at={[1.15, 0, 3.6]} rot={Math.PI} seed={16} c={KIT.wall} />
    <mesh position={[0, 2.55, 3.6]} material={M(KIT.wall2)} geometry={RBOX(1.2, 0.52, 0.08)} />
    <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.4, 10]} /><meshStandardMaterial map={ceilTex()} roughness={0.9} /></mesh>
    {[-3.2, -1.4, 0.4, 2.2].map((bz, i) => (
      <mesh key={i} position={[0, 2.7, bz]} material={M('#2e231c')} geometry={RBOX(3.4, 0.2, 0.22)} />
    ))}
    <mesh position={[0, 2.66, 0.5]} material={G('#ffd69a', 1.1)}><sphereGeometry args={[0.14, 10, 8]} /></mesh>
    <Rug at={[0, 0.015, -0.8]} w={1.15} d={5.6} c="#6b2e2a" c2="#b59460" />
    <Table at={[-1.25, 0, -1.5]} w={0.45} d={1.1} h={0.78} c="#4a382c" />
    <Shelf at={[1.45, 0, -2.8]} rot={-Math.PI / 2} w={1.1} h={1.8} rows={3} seed={9} />
    <WallClock at={[-1.64, 1.92, -1.5]} rot={Math.PI / 2} t={t} />
    <Clutter t={t} area={[-1.62, -1.58, -2.2, -0.8]} y={1.5} n={4} seed={19} s={1.1} kinds={['frame', 'paper', 'frame']} />
    <HouseWindow at={[-1.66, 1.48, 1.1]} rot={Math.PI / 2} w={0.9} h={1.15} lit={0.9} t={t} />
    <FrontDoor at={[0, 0, 3.6]} rot={Math.PI} open={doorOpen} lit={0.9} t={t} />
    <Clutter t={t} area={[-1.4, -1.05, -2.0, -1.0]} y={0.78} n={6} seed={7} kinds={['frame', 'plant', 'cup', 'book', 'bottle']} />
    <Clutter t={t} area={[0.8, 1.5, -1.5, 2.5]} y={0} n={9} seed={14} kinds={['shoe', 'box', 'book', 'cloth']} />
    {blood && (
      <>
        <Smear a={[-0.2, 0, 1.1]} b={[0.1, 0, 3.2]} w={0.2} />
        <Stain at={[0.15, 0.015, 2.4]} rot={[-Math.PI / 2, 0, 0.3]} r={0.24} t={t} seed={6} />
      </>
    )}
    <pointLight position={[0, 2.45, 0.5]} intensity={2.8} distance={8.5} decay={1.5} color={KIT.warm} />
    <Mist t={t} n={3} area={[-1.4, 1.4, -4, 3.5]} y={0.25} o={0.04} c="#3a2f36" size={4.5} />
  </group>
);

export const SuburbanFront: React.FC<{ t: number; doorOpen?: number; porch?: number; blood?: boolean; bikes?: boolean }> = ({
  t,
  doorOpen = 0,
  porch = 1,
  blood = false,
  bikes = true,
}) => (
  <group>
    <Night t={t} density={0.007} amb={1.15} ambC="#ffcfb0" hemi={1.25} moonI={1.2} moonC="#ffbf88" rim={0.55} fill={0.55} stars={true} fog="#362e3c" />
    <TwilightDome />
    <Ground flat={22} c="#3e4b36" />
    {/* textured lawn grass, asphalt street & sidewalks */}
    <mesh position={[0, 0.008, 1.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[26, 7.6]} /><meshStandardMaterial map={grassTex()} roughness={0.95} /></mesh>
    <mesh position={[0, 0.01, 7.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[28, 4.4]} /><meshStandardMaterial map={asphaltTex()} roughness={0.94} /></mesh>
    <mesh position={[0, 0.015, 4.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[28, 1.2]} /><meshStandardMaterial map={concreteTex()} roughness={0.94} /></mesh>
    <mesh position={[0, 0.018, 2.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 3.6]} /><meshStandardMaterial map={concreteTex()} roughness={0.94} /></mesh>
    {/* house body, textured clapboard siding & shingled roof */}
    <group position={[0, 0, -2.5]}>
      <mesh position={[0, 1.85, 0]} geometry={RBOX(8.2, 3.7, 5.4, 0.04)}><meshStandardMaterial map={sidingTex()} roughness={0.92} /></mesh>
      <mesh position={[0, 0.22, 2.72]} material={M('#585450')} geometry={RBOX(8.3, 0.44, 0.14)} />
      <mesh position={[0, 4.35, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[6.1, 1.8, 4]} /><meshStandardMaterial map={roofTex()} roughness={0.95} /></mesh>
      <mesh position={[2.2, 4.6, -0.5]} material={M('#6c423a')} geometry={RBOX(0.62, 1.35, 0.62, 0.02)} />
      {/* porch platform, steps & beadboard porch ceiling */}
      <mesh position={[0, 0.16, 3.35]} material={M('#63574f')} geometry={RBOX(3.6, 0.32, 1.6, 0.02)} />
      <mesh position={[0, 0.08, 4.3]} material={M('#746960')} geometry={RBOX(1.8, 0.16, 0.45, 0.02)} />
      <mesh position={[0, 0.33, 3.78]} material={M('#6a4a34')} geometry={RBOX(0.75, 0.02, 0.46)} />
      {[-1.65, 1.65].map((px, i) => (
        <mesh key={i} position={[px, 1.45, 4.02]} material={M('#ded6ca')} geometry={RBOX(0.14, 2.3, 0.14, 0.015)} />
      ))}
      <mesh position={[0, 2.68, 3.4]} rotation={[-0.2, 0, 0]} geometry={RBOX(3.8, 0.16, 1.9, 0.02)}><meshStandardMaterial map={ceilTex()} roughness={0.9} /></mesh>
      <mesh position={[0, 2.62, 4.32]} material={M('#ded6ca')} geometry={RBOX(3.85, 0.14, 0.08)} />
      <FrontDoor at={[0, 0.32, 2.72]} open={doorOpen} lit={0.9} t={t} />
      <HouseWindow at={[-2.4, 1.75, 2.72]} w={1.15} h={1.25} lit={0.85} t={t} />
      <HouseWindow at={[2.4, 1.75, 2.72]} w={1.15} h={1.25} lit={0.75} t={t} />
      {porch > 0 && (
        <>
          <mesh position={[0.92, 2.15, 2.86]} material={G(KIT.warm, 1.1)} geometry={RBOX(0.18, 0.24, 0.18, 0.02)} />
          <pointLight position={[0.92, 2.1, 3.15]} intensity={3.2 * porch} distance={9} decay={1.5} color={KIT.warm} />
          <Halo at={[0.92, 2.15, 2.9]} r={0.75} c={KIT.warm} o={0.14 * porch} t={t} />
        </>
      )}
      {blood && (
        <>
          <Stain at={[0, 0.33, 3.15]} rot={[-Math.PI / 2, 0, 0.2]} r={0.22} t={t} seed={21} />
          <WallDrips at={[-0.2, 1.2, 2.75]} w={0.4} n={4} t={t} seed={8} />
        </>
      )}
    </group>
    {/* mailbox & streetlamp */}
    <group position={[1.45, 0, 4.35]}>
      <mesh position={[0, 0.55, 0]} material={M('#4a3c32')} geometry={RBOX(0.1, 1.1, 0.1)} />
      <mesh position={[0, 1.12, 0]} material={M('#2e343c')} geometry={RBOX(0.24, 0.22, 0.42, 0.04)} />
    </group>
    <mesh position={[-4.6, 2.2, 4.6]} material={M('#2c2e34')} geometry={RCYL(0.08, 0.11, 4.4, 8)} />
    <mesh position={[-4.6, 4.4, 4.6]} material={G('#ffbe70', 1.1)}><sphereGeometry args={[0.16, 10, 8]} /></mesh>
    <pointLight position={[-4.6, 4.2, 4.8]} intensity={2.4} distance={10} decay={1.5} color={KIT.warm} />
    {/* wider front fence opening so cameras stay clear of rails */}
    <Fence from={[-10, 0, 4.2]} to={[-2.2, 0, 4.2]} n={8} h={0.85} c="#5a4e44" />
    <Fence from={[2.2, 0, 4.2]} to={[10, 0, 4.2]} n={8} h={0.85} c="#5a4e44" />
    <Forest t={t} n={26} area={[-22, 22, -16, -6]} s={[1.2, 2.2]} seed={21} />
    <Forest t={t} n={14} area={[-22, -7.8, -14, 1]} s={[1.2, 2.1]} seed={22} />
    <Forest t={t} n={14} area={[7.8, 22, -14, 1]} s={[1.2, 2.1]} seed={23} />
    <Grass t={t} n={90} area={[-9, 9, 1.5, 4.0]} c="#4c5a38" />
    <Clutter t={t} area={[-4.5, 4.5, 1.8, 5.4]} y={0.02} n={10} seed={41} s={0.8} kinds={['plant', 'box', 'paper']} />
    {bikes && (
      <>
        <SolicitorBike at={[-2.2, 0, 4.9]} rot={0.25} t={t} />
        <SolicitorBike at={[-3.1, 0, 5.1]} rot={-0.18} t={t} />
      </>
    )}
    <Mist t={t} n={4} area={[-9, 9, -2, 8]} y={0.3} o={0.05} c="#3e313d" size={8} />
  </group>
);

// ---- Theatre makeup classroom studio
export const StudioRoom: React.FC<{ t: number; blood?: boolean }> = ({ t, blood = true }) => (
  <group>
    <Night t={t} indoor density={0.012} amb={1.05} ambC="#ffe2c6" moonI={0.85} rim={0.5} fill={0.5} disc={null} stars={false} fog={KIT.fog} />
    <Room w={7.0} d={6.4} h={3.0} wall="brick" wallC="#756862" floorC="#584c42" t={t} window={null} beams={true} seed={5} />
    <HouseWindow at={[-2.0, 1.65, -3.12]} w={1.4} h={1.4} lit={0.95} t={t} />
    <Clutter t={t} area={[0.1, 2.8, -3.1, -3.05]} y={1.65} n={4} seed={51} s={1.4} kinds={['frame', 'paper', 'frame']} />
    <MakeupStation at={[-0.9, 0, -2.1]} t={t} blood={blood} />
    <MakeupStation at={[1.6, 0, -2.1]} t={t} blood={false} />
    <Shelf at={[-3.32, 0, 0.3]} rot={Math.PI / 2} w={1.6} h={2.0} rows={4} seed={17} />
    <Rug at={[0.3, 0.015, 0.6]} w={2.8} d={1.8} c="#4e3d42" c2="#7c665a" />
    <Clutter t={t} area={[-2.2, 2.4, -0.5, 1.8]} y={0} n={12} seed={22} kinds={['box', 'book', 'bottle', 'paper', 'cup', 'cloth']} />
    <pointLight position={[0, 2.75, 0]} intensity={3.2} distance={10} decay={1.4} color="#ffe0bc" />
    <Mist t={t} n={3} area={[-2.5, 2.5, -2.5, 2.5]} y={0.25} o={0.04} c="#3b2f38" size={5} />
  </group>
);
