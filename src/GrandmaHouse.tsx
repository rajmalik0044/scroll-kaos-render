import React from 'react';
import { V3, M, G, ss, sway, flick, RBOX, RCYL } from './k3/core';
import { Box } from './k3/Cam';
import { Night, Ground, Grass, Mist, Halo } from './k3/World';
import { Forest, Fence } from './k3/Nature';
import { Room, Table, Chair, Shelf, Rug, Fireplace } from './k3/Interior';
import { Clutter } from './k3/Alive';
import { Person, P3 } from './k3/Person';
import { C3 } from './k3/Creature';
import { Ink } from './k3/InkLine';
import { PictureFrame, Nightstand, LightPool, Thread, SoundTag, Pulse } from './k3/Kit3';
import { CAST3, CREAT3, withOutfit } from './Cast3D';

// =====================================================================================================================
//  LOOK KIT "o" - MY GRANDMA'S HOUSE HAS SOMETHING TERRIFYING UPSTAIRS! (2026-12)
//  Setting: Rural two-story wooden grandmother's farmhouse at midnight & crisp autumn morning (late 1990s/2000s).
//  Palette: Deep cedar-charcoal + faded sage-slate + pale moonlight blue, with ONE crimson accent (#c82320).
// =====================================================================================================================

export const QUESTION = 'Would you sleep in this house?';

export const KIT = {
  night: '#10161b',
  fog: '#172028',
  wall: '#5d685f',
  wall2: '#464f48',
  wood: '#4b392b',
  woodDark: '#2a1f17',
  warm: '#f2a44c',
  cold: '#7fa3cc',
  red: '#c82320',
};

// ---- ROOM CAMERA BOXES (keeps CamGuard & director strictly inside the rooms)
export const UPSTAIRS_BOX: Box = [-2.85, 2.85, 0.25, 2.65, -3.25, 3.25];
export const BEDROOM_BOX: Box = [-2.85, 2.85, 0.25, 2.6, -2.75, 2.75];
export const STAIRS_BOX: Box = [-2.85, 2.85, 0.25, 3.8, -2.85, 2.95];
export const LIVING_BOX: Box = [-2.95, 2.95, 0.25, 2.6, -2.75, 2.75];
export const EXT_BOX: Box = [-7.5, 7.5, 0.8, 5.5, 4.2, 12.0];

// ---- PERMANENT DESIGNED CAST (policy 1A: face, hair, height never change; outfits via withOutfit)
export const HERO: P3 = { ...CAST3.leo, name: 'Leo' };
export const HERO_PJ: P3 = {
  ...CAST3.leo,
  name: 'Leo',
  top: 'shirt',
  topC: '#33485c',
  botC: '#27323d',
  shoeC: '#d8d4cc',
  design: withOutfit('leo', {
    top: { type: 'tee', color: '#33485c' },
    bottom: { type: 'slacks', color: '#27323d' },
    shoes: { type: 'flat', color: '#d8d4cc' },
  }),
};
export const GRANDPA: P3 = {
  ...CAST3.elias,
  name: 'Grandpa',
  top: 'cardigan',
  topC: '#6b5542',
  botC: '#362e28',
  design: withOutfit('elias', {
    top: { type: 'sweater', color: '#6b5542' },
    bottom: { type: 'slacks', color: '#362e28' },
    acc: {},
  }),
};
export const GRANDMA: P3 = {
  ...CAST3.rose,
  name: 'Grandma',
  top: 'cardigan',
  topC: '#70585e',
  design: withOutfit('rose', {
    top: { type: 'cardigan', color: '#70585e' },
    acc: {},
  }),
};
export const COUSIN: P3 = { ...CAST3.lilyPony, name: 'Cousin' };

// ---- THE UPSTAIRS SHADOW ENTITY (policy 2D: tall, thin, unblinking dark figure lurking inside the closet)
export const UPSTAIRS_THING: C3 = {
  ...CREAT3.monster,
  id: 'upstairs_thing',
  name: 'The Upstairs Shadow',
  height: 2.25,
  hunch: 0.22,
  thin: 0.80,
  armL: 1.18,
  fingerL: 1.24,
  legL: 1.12,
  skin: '#555f6b',
  eyes: 'black',
  mouth: 'none',
  teeth: 0,
  veins: false,
  ribs: false,
  dress: 'living',
  hood: '#141920',
  coatC: '#181e27',
  tears: '#07090d',
  claws: '#0d1016',
};

// =====================================================================================================================
//  DETAILED 3D STORY OBJECTS (policy 2L: every named object in story/objects.json modeled with 4+ parts & motion)
// =====================================================================================================================

/** Tall antique oak double-door closet with brass knobs, carved cornice, dark interior, and smooth swinging door */
export const OakCloset: React.FC<{ at?: V3; rot?: number; open?: number; t: number; glow?: boolean }> = ({
  at = [0, 0, 0],
  rot = 0,
  open = 0,
  t,
  glow = false,
}) => {
  const swing = open * 1.15 + (open > 0.02 ? 0.02 * Math.sin(t * 1.8) : 0);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      {/* dark interior cavity */}
      <mesh position={[0, 1.05, -0.02]} material={M('#07090c')} geometry={RBOX(1.12, 2.02, 0.56, 0.01)} />
      {/* side & back oak cabinet shell */}
      <mesh position={[-0.56, 1.05, 0]} material={M(KIT.wood)} geometry={RBOX(0.08, 2.1, 0.62, 0.01)} />
      <mesh position={[0.56, 1.05, 0]} material={M(KIT.wood)} geometry={RBOX(0.08, 2.1, 0.62, 0.01)} />
      <mesh position={[0, 2.12, 0]} material={M(KIT.woodDark)} geometry={RBOX(1.28, 0.1, 0.68, 0.015)} />
      <mesh position={[0, 0.06, 0]} material={M(KIT.woodDark)} geometry={RBOX(1.24, 0.12, 0.64, 0.01)} />
      {/* left hinged door */}
      <group position={[-0.52, 1.05, 0.29]} rotation={[0, -swing, 0]}>
        <mesh position={[0.255, 0, 0]} material={M('#5b4433')} geometry={RBOX(0.5, 1.94, 0.05, 0.008)} />
        <mesh position={[0.255, 0.35, 0.03]} material={M(KIT.woodDark)} geometry={RBOX(0.36, 0.72, 0.02, 0.005)} />
        <mesh position={[0.255, -0.45, 0.03]} material={M(KIT.woodDark)} geometry={RBOX(0.36, 0.62, 0.02, 0.005)} />
        <mesh position={[0.44, 0.0, 0.05]} material={M('#c8a656', { m: 0.7, r: 0.3 })}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
      </group>
      {/* right static/slightly ajar door */}
      <group position={[0.52, 1.05, 0.29]} rotation={[0, open * 0.22, 0]}>
        <mesh position={[-0.255, 0, 0]} material={M('#5b4433')} geometry={RBOX(0.5, 1.94, 0.05, 0.008)} />
        <mesh position={[-0.255, 0.35, 0.03]} material={M(KIT.woodDark)} geometry={RBOX(0.36, 0.72, 0.02, 0.005)} />
        <mesh position={[-0.255, -0.45, 0.03]} material={M(KIT.woodDark)} geometry={RBOX(0.36, 0.62, 0.02, 0.005)} />
        <mesh position={[-0.44, 0.0, 0.05]} material={M('#c8a656', { m: 0.7, r: 0.3 })}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
      </group>
      {glow && <pointLight position={[0, 1.5, 0.5]} intensity={0.9} distance={2.8} color={KIT.cold} />}
    </group>
  );
};

/** Grandpa's locked corner wooden gun cabinet with glass front, brass lock, interior stock silhouettes, and animated claw scratches */
export const GunCabinet: React.FC<{ at?: V3; rot?: number; scratch?: number; t: number }> = ({
  at = [0, 0, 0],
  rot = 0,
  scratch = 0,
  t,
}) => {
  const rattle = scratch > 0.1 ? 0.014 * Math.sin(t * 22) * scratch : 0;
  return (
    <group position={at} rotation={[0, rot + rattle, 0]}>
      {/* main walnut cabinet body & cornice */}
      <mesh position={[0, 1.02, 0]} material={M('#3d2b1f')} geometry={RBOX(0.92, 2.04, 0.44, 0.015)} />
      <mesh position={[0, 2.07, 0.02]} material={M(KIT.woodDark)} geometry={RBOX(1.0, 0.1, 0.5, 0.015)} />
      {/* lower locked drawer */}
      <mesh position={[0, 0.25, 0.225]} material={M('#4e3828')} geometry={RBOX(0.78, 0.36, 0.03, 0.008)} />
      <mesh position={[0, 0.25, 0.25]} material={M('#caa554', { m: 0.8 })}><sphereGeometry args={[0.022, 8, 6]} /></mesh>
      {/* upper recessed rack & 3 locked wooden rifle stock silhouettes behind glass */}
      <mesh position={[0, 1.24, 0.16]} material={M('#151210')} geometry={RBOX(0.72, 1.38, 0.14, 0.005)} />
      {[-0.2, 0, 0.2].map((x, i) => (
        <group key={i} position={[x, 1.18, 0.17]}>
          <mesh position={[0, -0.22, 0]} material={M('#5a3e28')} geometry={RBOX(0.055, 0.5, 0.04, 0.006)} />
          <mesh position={[0, 0.22, 0]} material={M('#3b4046', { m: 0.7 })} geometry={RCYL(0.014, 0.016, 0.62, 8)} />
        </group>
      ))}
      {/* glass pane & wood frame */}
      <mesh position={[0, 1.24, 0.23]} material={M('#8aa8be', { op: 0.28, r: 0.1 })}><boxGeometry args={[0.72, 1.36, 0.015]} /></mesh>
      <mesh position={[0, 1.24, 0.235]} material={M(KIT.woodDark)} geometry={RBOX(0.78, 0.04, 0.025, 0.004)} />
      <mesh position={[0.32, 1.12, 0.245]} material={M('#d6b25e', { m: 0.8 })} geometry={RBOX(0.04, 0.08, 0.02, 0.004)} />
      {/* claw scratch marks down the front glass & oak */}
      {scratch > 0 && [-0.14, -0.04, 0.06, 0.16].map((x, i) => {
        const len = (0.55 + (i % 2) * 0.18) * ss(scratch);
        return (
          <mesh key={i} position={[x, 1.5 - len / 2, 0.248]} rotation={[0, 0, 0.06]} material={G('#d8e4ef', 0.9)}>
            <boxGeometry args={[0.012, len, 0.008]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Grandma's antique bed with iron/oak posts, mattress, pillow, patchwork quilt with red stripe, and optional draped bedsheet fort */
export const QuiltBed: React.FC<{
  at?: V3;
  rot?: number;
  t: number;
  bump?: number;
  sheetFort?: boolean;
  w?: number;
}> = ({ at = [0, 0, 0], rot = 0, t, bump = 0, sheetFort = false, w = 1.32 }) => {
  const breathe = 1 + 0.025 * Math.sin(t * 1.7);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      {/* 4 carved corner posts + headboard */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <mesh key={i} position={[sx * (w / 2 - 0.05), sz < 0 ? 0.6 : 0.38, sz * 1.0]} material={M(KIT.woodDark)} geometry={RCYL(0.045, 0.05, sz < 0 ? 1.2 : 0.76, 10)} />
      ))}
      <mesh position={[0, 0.92, -1.0]} material={M(KIT.wood)} geometry={RBOX(w, 0.56, 0.06, 0.01)} />
      <mesh position={[0, 0.36, 0]} material={M(KIT.wood)} geometry={RBOX(w, 0.12, 2.08, 0.015)} />
      {/* thick mattress */}
      <mesh position={[0, 0.48, 0]} material={M('#d6ceba')} geometry={RBOX(w - 0.08, 0.16, 1.98, 0.03)} />
      {/* pillow */}
      <mesh position={[0, 0.62, -0.74]} material={M('#e8e2d2')} geometry={RBOX(w * 0.62, 0.13, 0.38, 0.04)} />
      {/* patchwork quilt + red accent border */}
      <mesh position={[0, 0.57, 0.18]} material={M('#4a5b59')} geometry={RBOX(w + 0.04, 0.07, 1.52, 0.02)} />
      <mesh position={[0, 0.608, -0.45]} material={M(KIT.red)} geometry={RBOX(w + 0.05, 0.012, 0.12, 0.004)} />
      {/* breathing sleeper bump over legs under the blanket */}
      {bump > 0 && (
        <mesh position={[0, 0.64 * breathe, 0.35]} scale={[1, breathe, 1]} material={M('#4a5b59')} geometry={RBOX(w * 0.56, 0.15 * bump, 0.92, 0.06)} />
      )}
      {/* draped side bedsheet fort hiding the boy underneath the bed */}
      {sheetFort && (
        <group>
          <mesh position={[-w / 2 - 0.02, 0.29, 0.05]} rotation={[0, 0, 0.08]} material={M('#ded8c6')} geometry={RBOX(0.03, 0.54, 1.88, 0.008)} />
          <mesh position={[w / 2 + 0.02, 0.29, 0.05]} rotation={[0, 0, -0.08]} material={M('#ded8c6')} geometry={RBOX(0.03, 0.54, 1.88, 0.008)} />
          <mesh position={[0, 0.29, 1.02]} material={M('#d4cebc')} geometry={RBOX(w + 0.04, 0.54, 0.03, 0.008)} />
        </group>
      )}
    </group>
  );
};

/** Over-ear headphones prop with cushioned earcups and red indicator light (used in Scene 6 under the bed) */
export const BoyHeadphones: React.FC<{ at?: V3; rot?: V3; t: number; s?: number }> = ({
  at = [0, 0, 0],
  rot = [0, 0, 0],
  t,
  s = 1,
}) => {
  const pulse = 0.9 + 0.5 * Math.sin(t * 6);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh position={[0, 0.06, 0]} rotation={[0, 0, 0]} material={M('#22262c')}><torusGeometry args={[0.105, 0.016, 8, 20, Math.PI]} /></mesh>
      <mesh position={[-0.108, 0.01, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#1c1f24')} geometry={RCYL(0.042, 0.042, 0.045, 14)} />
      <mesh position={[0.108, 0.01, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#1c1f24')} geometry={RCYL(0.042, 0.042, 0.045, 14)} />
      <mesh position={[0.125, 0.01, 0.015]} material={G(KIT.red, pulse)}><sphereGeometry args={[0.01, 8, 6]} /></mesh>
    </group>
  );
};

/** Tall antique grandfather hall clock with ticking pendulum, Roman face, and glass door */
export const HallClock: React.FC<{ at?: V3; rot?: number; t: number }> = ({ at = [0, 0, 0], rot = 0, t }) => {
  const swing = 0.16 * Math.sin(t * 3.14);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <mesh position={[0, 1.05, 0]} material={M(KIT.woodDark)} geometry={RBOX(0.54, 2.1, 0.36, 0.015)} />
      <mesh position={[0, 2.14, 0]} material={M(KIT.wood)} geometry={RBOX(0.62, 0.12, 0.42, 0.015)} />
      <mesh position={[0, 1.72, 0.185]} material={M('#e4d8ba')}><circleGeometry args={[0.16, 20]} /></mesh>
      <mesh position={[0, 1.72, 0.19]} rotation={[0, 0, -t * 0.6]} material={M('#141414')}><boxGeometry args={[0.014, 0.12, 0.008]} /></mesh>
      <mesh position={[0, 1.05, 0.175]} material={M('#7a94aa', { op: 0.25 })}><boxGeometry args={[0.32, 0.86, 0.01]} /></mesh>
      <group position={[0, 1.38, 0.15]} rotation={[0, 0, swing]}>
        <mesh position={[0, -0.28, 0]} material={M('#c8a24a', { m: 0.8 })}><boxGeometry args={[0.016, 0.56, 0.01]} /></mesh>
        <mesh position={[0, -0.58, 0]} material={M('#d6b25e', { m: 0.8 })}><cylinderGeometry args={[0.06, 0.06, 0.025, 14]} /></mesh>
      </group>
    </group>
  );
};

/** Two-flight dark oak staircase with mid-landing (steps 1-5 -> landing -> steps 6-10) and crimson velvet runner */
export const WoodenStaircase: React.FC<{ at?: V3; rot?: number; t: number }> = ({ at = [0, 0, 0], rot = 0 }) => (
  <group position={at} rotation={[0, rot, 0]}>
    {/* lower flight: 5 steps (6, 7, 8, 9, 10) */}
    {Array.from({ length: 5 }, (_, i) => (
      <group key={'lo' + i} position={[0, 0.12 + i * 0.22, 1.5 - i * 0.34]}>
        <mesh material={M(i % 2 ? KIT.wood : KIT.woodDark)} geometry={RBOX(1.36, 0.22, 0.36, 0.01)} />
        <mesh position={[0, 0.112, 0]} material={M(KIT.red)}><boxGeometry args={[0.56, 0.01, 0.36]} /></mesh>
      </group>
    ))}
    {/* middle landing */}
    <mesh position={[0, 1.1, -0.45]} material={M(KIT.woodDark)} geometry={RBOX(1.5, 0.24, 1.0, 0.01)} />
    <mesh position={[0, 1.225, -0.45]} material={M(KIT.red)}><boxGeometry args={[0.62, 0.012, 0.92]} /></mesh>
    {/* upper flight: 5 steps (1, 2, 3, 4, 5) */}
    {Array.from({ length: 5 }, (_, i) => (
      <group key={'up' + i} position={[0, 1.24 + i * 0.22, -1.05 - i * 0.34]}>
        <mesh material={M(i % 2 ? KIT.woodDark : KIT.wood)} geometry={RBOX(1.36, 0.22, 0.36, 0.01)} />
        <mesh position={[0, 0.112, 0]} material={M(KIT.red)}><boxGeometry args={[0.56, 0.01, 0.36]} /></mesh>
      </group>
    ))}
    {/* side handrails & posts */}
    {[-0.64, 0.64].map((x) => (
      <group key={x}>
        <mesh position={[x, 0.68, 1.65]} material={M(KIT.woodDark)} geometry={RCYL(0.04, 0.045, 1.36, 8)} />
        <mesh position={[x, 1.85, -0.55]} material={M(KIT.woodDark)} geometry={RCYL(0.04, 0.045, 1.25, 8)} />
        <mesh position={[x, 1.8, -0.4]} rotation={[-0.57, 0, 0]} material={M(KIT.wood)} geometry={RBOX(0.07, 0.06, 4.4, 0.015)} />
      </group>
    ))}
  </group>
);

/** Tall mullioned window with gently swaying lace curtains and moonlight or warm morning shaft */
export const HouseWindowCurtain: React.FC<{ at?: V3; rot?: number; w?: number; h?: number; morning?: boolean; t: number }> = ({
  at = [0, 1.5, -3.5],
  rot = 0,
  w = 1.05,
  h = 1.45,
  morning = false,
  t,
}) => {
  const sw = sway(t, 4.2, 0.04, 2);
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <mesh material={M(KIT.woodDark)} geometry={RBOX(w + 0.18, h + 0.18, 0.12, 0.01)} />
      <mesh position={[0, 0, 0.068]} material={G(morning ? '#ffe3a8' : '#6584b8', morning ? 1.2 : 0.9)}><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[0, 0, 0.082]} material={M(KIT.woodDark)}><boxGeometry args={[0.05, h, 0.025]} /></mesh>
      <mesh position={[0, 0, 0.082]} material={M(KIT.woodDark)}><boxGeometry args={[w, 0.05, 0.025]} /></mesh>
      {/* swaying curtains on both sides */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w * 0.42), 0, 0.13]} rotation={[0, 0, s * sw]} material={M(morning ? '#efe8d6' : '#8d98a8', { op: 0.9 })} geometry={RBOX(w * 0.28, h + 0.12, 0.04, 0.01)} />
      ))}
      <pointLight position={[0, -0.1, 1.1]} intensity={morning ? 3.8 : 2.6} distance={9} decay={1.4} color={morning ? '#ffdca0' : KIT.cold} />
      <mesh position={[0, -0.7, 1.5]} rotation={[0.92, 0, 0]} material={G(morning ? '#ffdca0' : '#7a98cc', 0.06)}><boxGeometry args={[w * 1.1, 3.2, 0.02]} /></mesh>
    </group>
  );
};

/** Detailed oak door with panelled moldings, brass doorknob, and smooth hinge rotation */
export const OakDoor: React.FC<{ at?: V3; rot?: number; open?: number; lit?: number; t: number }> = ({
  at = [0, 0, 0],
  rot = 0,
  open = 0,
  lit = 0.5,
  t,
}) => (
  <group position={at} rotation={[0, rot, 0]}>
    <mesh position={[0, 1.0, -0.16]} material={M('#07090d')}><boxGeometry args={[0.96, 2.0, 0.02]} /></mesh>
    <mesh position={[-0.51, 1.0, 0]} material={M(KIT.woodDark)} geometry={RBOX(0.08, 2.06, 0.14, 0.01)} />
    <mesh position={[0.51, 1.0, 0]} material={M(KIT.woodDark)} geometry={RBOX(0.08, 2.06, 0.14, 0.01)} />
    <mesh position={[0, 2.03, 0]} material={M(KIT.woodDark)} geometry={RBOX(1.12, 0.08, 0.14, 0.01)} />
    <group position={[-0.46, 0, 0.02]} rotation={[0, -open * 1.45, 0]}>
      <mesh position={[0.46, 1.0, 0]} material={M('#5a4230')} geometry={RBOX(0.92, 1.98, 0.055, 0.008)} />
      <mesh position={[0.46, 1.38, 0.032]} material={M(KIT.woodDark)} geometry={RBOX(0.62, 0.68, 0.02, 0.004)} />
      <mesh position={[0.46, 0.58, 0.032]} material={M(KIT.woodDark)} geometry={RBOX(0.62, 0.68, 0.02, 0.004)} />
      <mesh position={[0.82, 0.96, 0.06]} material={M('#d6b25e', { m: 0.7 })}><sphereGeometry args={[0.036, 10, 8]} /></mesh>
    </group>
    {lit > 0 && open > 0.05 && <pointLight position={[0, 1.3, 0.6]} intensity={2.2 * lit * open * flick(t, 4, 0.1)} distance={7} color={KIT.warm} />}
  </group>
);

/** Vintage wall portrait / framed painting with carved frame, inner mat, silhouette, and brass plaque */
export const WallPortrait: React.FC<{ at: V3; rot?: V3; t: number }> = ({ at, rot = [0, 0, 0], t }) => (
  <group position={at} rotation={[rot[0], rot[1], rot[2] + 0.04 + sway(t, 6, 0.012, 2)]}>
    <mesh material={M(KIT.woodDark)} geometry={RBOX(0.56, 0.7, 0.035, 0.01)} />
    <mesh position={[0, 0, 0.018]} material={M('#d6cbb4')}><planeGeometry args={[0.44, 0.56]} /></mesh>
    <mesh position={[0, 0, 0.02]} material={M('#3d4843')}><planeGeometry args={[0.36, 0.48]} /></mesh>
    <mesh position={[0, 0.06, 0.022]} material={M('#222624')}><circleGeometry args={[0.075, 14]} /></mesh>
    <mesh position={[0, -0.07, 0.022]} material={M('#222624')} geometry={RBOX(0.2, 0.14, 0.005, 0.01)} />
    <mesh position={[0, -0.29, 0.022]} material={M('#c8a24a', { m: 0.7 })} geometry={RBOX(0.18, 0.04, 0.01, 0.004)} />
  </group>
);

/** Antique bedside lamp + handheld flashlight beam */
export const GrandmaLampFlashlight: React.FC<{
  lampAt?: V3;
  lampOn?: number;
  flashAt?: V3;
  flashRot?: V3;
  flashOn?: boolean;
  t: number;
}> = ({ lampAt = [-2.2, 0.62, -1.6], lampOn = 1, flashAt = [0.2, 1.1, 1.2], flashRot = [0, 0, 0], flashOn = false, t }) => (
  <group>
    {lampOn > 0 && (
      <group position={lampAt}>
        <mesh position={[0, 0.1, 0]} material={M('#3d2f22')} geometry={RCYL(0.03, 0.07, 0.2, 10)} />
        <mesh position={[0, 0.26, 0]} material={G('#ffd9a0', 0.9 * lampOn)} geometry={RCYL(0.08, 0.14, 0.18, 12)} />
        <pointLight position={[0, 0.34, 0.08]} intensity={2.4 * lampOn * flick(t, 3, 0.12)} distance={5.5} decay={1.6} color={KIT.warm} />
        <Halo at={[0, 0.3, 0]} r={0.5} c={KIT.warm} o={0.14 * lampOn} t={t} />
      </group>
    )}
    {flashOn && (
      <group position={flashAt} rotation={flashRot}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={M('#2a2d33', { m: 0.7 })} geometry={RCYL(0.028, 0.024, 0.24, 10)} />
        <mesh position={[0, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]} material={G('#fff3c4', 1.6)} geometry={RCYL(0.042, 0.03, 0.05, 10)} />
        <mesh position={[0, 0, 1.3]} rotation={[Math.PI / 2, 0, 0]} material={G('#ffe8a6', 0.08)}><cylinderGeometry args={[0.06, 0.52, 2.3, 14, 1, true]} /></mesh>
        <pointLight position={[0, 0, 0.8]} intensity={4.0} distance={7.5} decay={1.4} color="#fff0c0" />
      </group>
    )}
  </group>
);

/** Morning living-room coffee table with teapot and two ceramic mugs */
export const TeaSetTable: React.FC<{ at?: V3; t: number }> = ({ at = [0, 0, 0.2], t }) => (
  <group position={at}>
    <Table at={[0, 0, 0]} w={1.25} d={0.74} h={0.52} c={KIT.wood} />
    {/* tray */}
    <mesh position={[0, 0.56, 0]} material={M('#3d2c20')} geometry={RBOX(0.56, 0.025, 0.36, 0.008)} />
    {/* teapot */}
    <mesh position={[0, 0.65, -0.02]} material={M('#d8d0c0')}><sphereGeometry args={[0.095, 12, 10]} /></mesh>
    <mesh position={[0, 0.75, -0.02]} material={M(KIT.red)} geometry={RCYL(0.035, 0.045, 0.03, 10)} />
    {/* two tea mugs */}
    {[-0.18, 0.18].map((x, i) => (
      <group key={i} position={[x, 0.62, 0.05 + 0.003 * Math.sin(t * 2 + i)]}>
        <mesh material={M('#ece6d8')} geometry={RCYL(0.042, 0.038, 0.095, 12)} />
        <mesh position={[0.045, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={M('#ece6d8')}><torusGeometry args={[0.02, 0.007, 6, 12]} /></mesh>
      </group>
    ))}
  </group>
);

/** Goofy 3D cartoon-horror Gorilla in clay + ink style for the comedic flashback legend */
export const GorillaModel: React.FC<{ at?: V3; rot?: number; t: number }> = ({ at = [0, 0, 0], rot = 0, t }) => {
  const bounce = Math.abs(Math.sin(t * 7.2)) * 0.14;
  const hip = Math.sin(t * 3.6) * 0.28;
  const armL = Math.sin(t * 7.2) * 0.85;
  const armR = -Math.sin(t * 7.2) * 0.85;
  const bodyM = M('#4c3528', { smooth: true, toon: true });
  const skinM = M('#9a7a60', { smooth: true, toon: true });
  const whiteM = M('#f4f2ec', { smooth: true, toon: true });
  const darkM = M('#121010', { smooth: true, toon: true });
  return (
    <group position={[at[0], at[1] + bounce, at[2]]} rotation={[0, rot + hip * 0.5, hip * 0.12]}>
      <Ink px={3.8} minR={0.03}>
        <group>
          {/* legs */}
          {[-0.22, 0.22].map((x, i) => (
            <mesh key={i} position={[x, 0.34, 0]} rotation={[i === 0 ? armR * 0.45 : armL * 0.45, 0, 0]} material={bodyM} geometry={RCYL(0.13, 0.11, 0.68, 14)} />
          ))}
          {/* wide barrel torso & tan belly */}
          <mesh position={[0, 1.02, 0]} material={bodyM} geometry={RCYL(0.42, 0.32, 0.88, 18)} />
          <mesh position={[0, 1.0, 0.18]} material={skinM}><sphereGeometry args={[0.28, 16, 12]} /></mesh>
          {/* rounded shoulder caps + swinging arms */}
          <group position={[-0.44, 1.32, 0]} rotation={[armL, 0, -0.32]}>
            <mesh position={[0, 0, 0]} material={bodyM} userData={{ noInk: true }}><sphereGeometry args={[0.14, 12, 10]} /></mesh>
            <mesh position={[0, -0.38, 0]} material={bodyM} geometry={RCYL(0.12, 0.1, 0.76, 14)} />
            <mesh position={[0, -0.8, 0.04]} material={skinM}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
          </group>
          <group position={[0.44, 1.32, 0]} rotation={[armR, 0, 0.32]}>
            <mesh position={[0, 0, 0]} material={bodyM} userData={{ noInk: true }}><sphereGeometry args={[0.14, 12, 10]} /></mesh>
            <mesh position={[0, -0.38, 0]} material={bodyM} geometry={RCYL(0.12, 0.1, 0.76, 14)} />
            <mesh position={[0, -0.8, 0.04]} material={skinM}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
          </group>
          {/* head + ears + brow + goofy wide eyes & grin */}
          <group position={[0, 1.62, 0.06]} rotation={[0, Math.sin(t * 4) * 0.2, 0]}>
            <mesh material={bodyM}><sphereGeometry args={[0.26, 18, 14]} /></mesh>
            {[-0.25, 0.25].map((ex, i) => <mesh key={i} position={[ex, 0.02, 0]} material={skinM}><sphereGeometry args={[0.075, 10, 8]} /></mesh>)}
            <mesh position={[0, 0.14, 0.21]} material={bodyM} geometry={RBOX(0.32, 0.07, 0.12, 0.02)} />
            <mesh position={[0, -0.05, 0.18]} material={skinM}><sphereGeometry args={[0.16, 14, 10]} /></mesh>
            <mesh position={[-0.08, 0.06, 0.22]} material={whiteM}><sphereGeometry args={[0.052, 10, 8]} /></mesh>
            <mesh position={[0.08, 0.06, 0.22]} material={whiteM}><sphereGeometry args={[0.052, 10, 8]} /></mesh>
            <mesh position={[-0.08, 0.06, 0.265]} material={darkM}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
            <mesh position={[0.08, 0.06, 0.265]} material={darkM}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
            <mesh position={[0, -0.09, 0.31]} material={whiteM} geometry={RBOX(0.16, 0.05, 0.04, 0.01)} />
          </group>
        </group>
      </Ink>
    </group>
  );
};

// =====================================================================================================================
//  FIVE STORY ENVIRONMENTS (Policy 2J: every room has 6+ detailed furniture props, Clutter, motivated lights)
// =====================================================================================================================

/** 1. Two-story old grandmother's farmhouse exterior at night */
export const HouseExterior: React.FC<{ t: number; upstairsLit?: boolean }> = ({ t, upstairsLit = true }) => (
  <group>
    <Night t={t} density={0.014} amb={0.84} moonI={1.9} hemi={1.15} rim={0.75} fill={0.65} fog="#22303c" />
    <Ground flat={24} c="#27342c" />
    <group position={[0, 0, -3.5]}>
      {/* ground floor & second story clapboard */}
      <mesh position={[0, 1.4, 0]} material={M('#5d6860')} geometry={RBOX(7.8, 2.8, 5.6, 0.04)} />
      <mesh position={[0, 3.85, 0]} material={M('#505b54')} geometry={RBOX(7.0, 2.3, 5.0, 0.04)} />
      {/* gabled roof + chimney */}
      <mesh position={[0, 5.55, 0]} rotation={[0, Math.PI / 4, 0]} material={M('#24292b')}><coneGeometry args={[5.4, 1.65, 4]} /></mesh>
      <mesh position={[2.2, 5.4, -1.0]} material={M('#3a3634')} geometry={RBOX(0.6, 1.7, 0.6, 0.02)} />
      {/* porch deck & columns */}
      <mesh position={[0, 0.2, 3.35]} material={M(KIT.woodDark)} geometry={RBOX(7.4, 0.4, 1.35, 0.02)} />
      <mesh position={[0, 2.75, 3.35]} material={M(KIT.wood)} geometry={RBOX(7.6, 0.14, 1.45, 0.02)} />
      {[-3.2, -1.3, 1.3, 3.2].map((x, i) => (
        <mesh key={i} position={[x, 1.5, 3.85]} material={M(KIT.woodDark)} geometry={RCYL(0.08, 0.09, 2.4, 8)} />
      ))}
      <OakDoor at={[0, 0.4, 2.82]} open={0} lit={0.4} t={t} />
      {/* warm porch lantern */}
      <mesh position={[1.05, 2.32, 3.05]} material={G(KIT.warm, 1.2)}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
      <pointLight position={[1.05, 2.28, 3.25]} intensity={3.2 * flick(t, 5, 0.1)} distance={9} decay={1.5} color={KIT.warm} />
      <Halo at={[1.05, 2.32, 3.05]} r={0.85} c={KIT.warm} o={0.16} t={t} />
      {/* downstairs warm windows */}
      {[-2.2, 2.2].map((x, i) => (
        <group key={i} position={[x, 1.55, 2.82]}>
          <mesh material={M(KIT.woodDark)} geometry={RBOX(1.0, 1.15, 0.08, 0.01)} />
          <mesh position={[0, 0, 0.045]} material={G('#e8a252', 0.9)}><planeGeometry args={[0.84, 0.98]} /></mesh>
        </group>
      ))}
      {/* upstairs eerie pale-blue window */}
      <group position={[0, 3.9, 2.52]}>
        <mesh material={M(KIT.woodDark)} geometry={RBOX(1.18, 1.35, 0.08, 0.01)} />
        <mesh position={[0, 0, 0.045]} material={G(upstairsLit ? '#6e94c8' : '#0e141c', 1.1)}><planeGeometry args={[0.98, 1.16]} /></mesh>
        {upstairsLit && <pointLight position={[0, 0, 0.8]} intensity={2.2} distance={7} color={KIT.cold} />}
      </group>
    </group>
    <Fence from={[-9.5, 0, 5.4]} to={[-2.6, 0, 5.4]} n={7} h={1.15} c="#332c26" />
    <Fence from={[2.6, 0, 5.4]} to={[9.5, 0, 5.4]} n={7} h={1.15} c="#332c26" />
    <Forest t={t} n={18} area={[-18, 18, -18, -9]} />
    <Grass t={t} n={90} area={[-8, 8, 1.5, 5.6]} c="#223026" />
    <Mist t={t} n={4} area={[-9, 9, -5, 6]} y={0.35} o={0.07} c="#263440" size={9} />
  </group>
);

/** 2. Long, narrow upstairs bedroom with two tall oak closets, central iron bed, and far end moonlit window */
export const UpstairsBedroom: React.FC<{
  t: number;
  leftOpen?: number;
  rightOpen?: number;
  lamp?: number;
}> = ({ t, leftOpen = 0, rightOpen = 0, lamp = 0 }) => (
  <group>
    <Night t={t} indoor density={0.022} amb={0.88} moonI={1.6} hemi={1.1} rim={0.7} fill={0.6} disc={null} stars={false} fog="#22303c" />
    <Room w={6.2} d={7.0} h={3.0} wall="plank" wallC="#68766b" floorC="#5a4738" t={t} window={null} beams />
    <HouseWindowCurtain at={[0, 1.55, -3.44]} w={1.15} h={1.55} t={t} />
    <OakCloset at={[-2.35, 0, -0.55]} rot={Math.PI / 2} open={leftOpen} t={t} glow={leftOpen > 0.08} />
    <OakCloset at={[2.35, 0, -0.55]} rot={-Math.PI / 2} open={rightOpen} t={t} glow={rightOpen > 0.08} />
    <QuiltBed at={[0, 0, -1.35]} t={t} w={1.32} />
    <Rug at={[0, 0, 1.25]} w={2.1} d={2.8} c="#3e2c2a" c2={KIT.red} />
    <WallPortrait at={[-1.55, 1.65, -3.42]} t={t} />
    <WallPortrait at={[1.55, 1.65, -3.42]} t={t} />
    <Shelf at={[-2.7, 0, 1.6]} rot={Math.PI / 2} w={1.1} h={1.5} rows={3} seed={11} />
    <Chair at={[1.85, 0, 1.55]} rot={-2.3} c={KIT.wood} />
    <Clutter t={t} area={[-2.1, 2.1, 0.3, 2.6]} y={0} n={12} seed={14} kinds={['box', 'books', 'toy', 'frame', 'cloth', 'candle']} />
    {lamp > 0 && <GrandmaLampFlashlight lampAt={[1.6, 0.55, -2.0]} lampOn={lamp} t={t} />}
    <LightPool at={[0, 0, -1.4]} r={1.5} c={KIT.cold} o={0.28} t={t} long={1.4} />
  </group>
);

/** 3. Downstairs guest bedroom directly beneath the upstairs floorboards, with Grandpa's wooden gun cabinet */
export const DownstairsBedroom: React.FC<{
  t: number;
  lamp?: number;
  doorOpen?: number;
  scratch?: number;
  bump?: number;
  sheetFort?: boolean;
  flashOn?: boolean;
}> = ({ t, lamp = 0.8, doorOpen = 0, scratch = 0, bump = 0, sheetFort = false, flashOn = false }) => {
  const safeLamp = Math.max(0.42, lamp);
  return (
  <group>
    <Night t={t} indoor density={0.02} amb={0.9} moonI={1.5} hemi={1.1} rim={0.7} fill={0.6} disc={null} stars={false} fog="#22303c" />
    <Room w={6.4} d={6.0} h={2.9} wall="plank" wallC="#637065" floorC="#5e4937" t={t} window={null} beams />
    <HouseWindowCurtain at={[-1.4, 1.5, -2.94]} w={1.0} h={1.35} t={t} />
    <QuiltBed at={[-1.15, 0, 0.15]} t={t} bump={bump} sheetFort={sheetFort} />
    <Nightstand at={[-2.35, 0, -0.55]} t={t} lamp={false} seed={5} />
    <GrandmaLampFlashlight lampAt={[-2.35, 0.62, -0.55]} lampOn={safeLamp} flashOn={flashOn} flashAt={[0.7, 1.15, 1.3]} flashRot={[0, -0.5, 0]} t={t} />
    <GunCabinet at={[2.15, 0, -2.35]} rot={-0.38} scratch={scratch} t={t} />
    <OakDoor at={[1.45, 0, 2.94]} rot={Math.PI} open={doorOpen} lit={0.7} t={t} />
    <Rug at={[0.35, 0, 0.9]} w={2.2} d={1.6} c="#3e4742" c2={KIT.red} />
    <WallPortrait at={[0.45, 1.68, -2.92]} t={t} />
    <Shelf at={[2.8, 0, 0.8]} rot={-Math.PI / 2} w={1.2} h={1.4} rows={3} seed={8} />
    <Chair at={[1.8, 0, 1.5]} rot={-2.5} c={KIT.wood} />
    <BoyHeadphones at={[-2.25, 0.62, -0.45]} t={t} s={0.95} />
    <Clutter t={t} area={[-2.4, 2.3, -2.0, 2.2]} y={0} n={11} seed={21} kinds={['books', 'cup', 'paper', 'shoe', 'box', 'frame']} />
    <Thread at={[0.2, 2.75, -0.3]} len={0.65} t={t} bob />
    {scratch > 0.1 && <SoundTag at={[1.95, 1.65, -2.1]} text="SCRATCH!" t={t} />}
    {scratch > 0.1 && <pointLight position={[1.7, 1.4, -1.7]} intensity={1.8} distance={4} color={KIT.cold} />}
  </group>
  );
};

/** 4. Dark two-flight wooden staircase & hallway with grandfather clock */
export const StaircaseHall: React.FC<{
  t: number;
  doorOpen?: number;
  stepPulse?: number;
  stepText?: string;
}> = ({ t, doorOpen = 0.25, stepPulse = 0, stepText }) => (
  <group>
    <Night t={t} indoor density={0.02} amb={0.95} moonI={1.6} hemi={1.2} rim={0.75} fill={0.65} disc={null} stars={false} fog="#22303c" />
    <Room w={6.2} d={6.4} h={4.1} wall="plank" wallC="#616e64" floorC="#5a4534" t={t} window={null} beams />
    <WoodenStaircase at={[-0.7, 0, -0.2]} t={t} />
    <pointLight position={[-0.7, 2.55, -0.1]} intensity={3.8} distance={9} color={KIT.warm} />
    <pointLight position={[0.4, 2.2, 1.8]} intensity={2.2} distance={8} color={KIT.cold} />
    <HallClock at={[2.1, 0, -2.4]} rot={-0.3} t={t} />
    <OakDoor at={[1.85, 0, 2.95]} rot={Math.PI} open={doorOpen} lit={0.6} t={t} />
    <HouseWindowCurtain at={[-2.0, 2.5, -3.14]} w={0.95} h={1.25} t={t} />
    <WallPortrait at={[1.4, 1.9, -3.12]} t={t} />
    <WallPortrait at={[-2.98, 1.8, 0.4]} rot={[0, Math.PI / 2, 0]} t={t} />
    <Rug at={[0.9, 0, 1.55]} w={1.8} d={2.2} c="#4b2926" c2={KIT.red} />
    <Table at={[2.1, 0, 0.6]} rot={-Math.PI / 2} w={1.1} d={0.55} h={0.75} c={KIT.wood} />
    <Clutter t={t} area={[1.7, 2.5, 0.2, 1.0]} y={0.79} n={6} seed={9} kinds={['candle', 'frame', 'books', 'cup']} />
    <Clutter t={t} area={[-2.2, 2.1, 0.5, 2.4]} y={0} n={9} seed={19} kinds={['shoe', 'box', 'plant', 'books']} />
    <GrandmaLampFlashlight lampAt={[2.1, 0.79, 0.6]} lampOn={1.0} t={t} />
    {stepPulse > 0 && <Pulse at={[-0.7, 1.25, -0.45]} t={t} r={1.1} c={KIT.red} />}
    {stepText && <SoundTag at={[-0.7, 1.75, -0.35]} text={stepText} t={t} />}
  </group>
);

/** 5. Warm morning living room for the final twist */
export const MorningLivingRoom: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Night t={t} indoor density={0.008} amb={1.35} ambC="#ffe6c4" hemi={1.45} moonI={1.25} moonC="#fff0cf" rim={0.5} fill={0.55} disc={null} stars={false} fog="#857c6c" />
    <Room w={6.6} d={6.0} h={2.9} wall="plank" wallC="#6b7569" floorC="#664f3b" t={t} window={null} beams />
    <HouseWindowCurtain at={[-1.4, 1.55, -2.94]} w={1.3} h={1.5} morning t={t} />
    <HouseWindowCurtain at={[1.6, 1.55, -2.94]} w={1.3} h={1.5} morning t={t} />
    <Fireplace at={[0.1, 0, -2.65]} t={t} lit={0.5} />
    <TeaSetTable at={[0, 0, 0.2]} t={t} />
    {/* sofa & armchairs */}
    <mesh position={[-1.7, 0.42, 0.2]} material={M('#596b5e')} geometry={RBOX(0.92, 0.58, 1.95, 0.05)} />
    <Chair at={[1.55, 0, 0.1]} rot={-Math.PI / 2} c={KIT.wood} />
    <Chair at={[1.25, 0, 1.15]} rot={-2.3} c={KIT.wood} />
    <Chair at={[0.1, 0, 1.25]} rot={Math.PI - 0.15} c={KIT.wood} />
    <Shelf at={[2.9, 0, -0.7]} rot={-Math.PI / 2} w={1.3} h={1.8} rows={4} seed={15} />
    <Rug at={[0, 0, 0.2]} w={3.0} d={2.2} c="#593d33" c2="#b08f5b" />
    <WallPortrait at={[0.1, 2.05, -2.9]} t={t} />
    <Clutter t={t} area={[-2.3, 2.3, -1.8, 2.0]} y={0} n={10} seed={33} kinds={['plant', 'books', 'frame', 'box', 'cup']} />
  </group>
);
