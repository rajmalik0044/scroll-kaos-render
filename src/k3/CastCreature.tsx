import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, sway } from './core';
import { Ink } from './InkLine';
import { toChannelLook } from './Designed';
import { buildCastCreature, CREATURE_POSE, creatureHeight } from './designs/build-creature.js';
import { createKrampusCharacter } from './designs/krampus.js';
import { createSergiuMoraru } from './designs/sergiu.js';
// ===== THE MONSTER IN THE CAST'S STYLE (engine v0.12, brought over from the 3D POV plugin).
// The C3 builder in Creature.tsx draws a skeletal creature in the engine's own hand. THIS file draws a monster with the
// SAME clay forms, painted face and ink line as the designed cast (references/cast-designs/), so the people and the monster
// look like one film. The figure is built by src/k3/designs/build-creature.js, the same file the 3D POV plugin uses.
//
// A creature is ONE spec (CC below). It is written once per story, in the story kit, and never re-typed inside a set
// (the one-creature law): only a declared state (wet, burnt, blood, tilt) may differ between shots.
//
// THE COPY is the ready-made mimic learned from the "Tornado Drill: It Was Never 911" reference. Its full description and
// how to use it are in references/characters-3d.md, section "The Copy".

/** The face family. 'grin' long stitched smile | 'blank' no features | 'maw' one vertical mouth | 'glow' burning pinpoints |
 *  'stare' huge round eyes in dark sockets, slit nostrils, a needle-tooth grin (THE COPY). */
export type CCFace = 'grin' | 'blank' | 'maw' | 'glow' | 'stare';
export type CCPose = 'loom' | 'stand' | 'crouch_spider' | 'reach' | 'hold_two' | 'stride' | 'lean_lens' | 'under_bed' | 'hang';
export type KrampusMode = 'idle' | 'roar' | 'turntable' | 'statue';
export type CC = {
  id: string; name: string;
  kind?: 'krampus' | 'sergiu'; showFolkloreProps?: boolean; mode?: KrampusMode; vampire?: number;
  face?: CCFace; skull?: 'long' | 'bulb' | 'round' | 'egg'; hairStyle?: 'locks' | 'strings' | 'none'; hairLen?: number;
  /** total height as a multiple of an adult (1.72 m) */ scale?: number;
  /** arm length, 1 = human */ armLong?: number;
  /** limb thickness, 1 = default; the Copy is 0.62 */ thin?: number;
  /** true = no clothes, ribs showing */ bare?: boolean;
  mask?: string; cloth?: string; clothDark?: string; hands?: string; hair?: string; socket?: string; iris?: string; glow?: string;
  straw?: string; hat?: 'none' | 'straw'; grin?: number; stitches?: number; tears?: boolean; pendant?: string;
  /** DECLARED STATES - the only legal difference between two shots of one creature */
  state?: { wet?: boolean; burnt?: boolean; blood?: boolean; tilt?: number };
};

/** THE COPY - the mimic. Pale egg skull, huge unblinking eyes, slit nostrils, a needle-tooth grin far too wide, long thin
 *  brown strands, a stick-thin bare grey body about 2.75 m tall. It lives in the ceiling: pose 'hang' comes head first out
 *  of a vent (put `at` AT the vent, y = ceiling height). */
export const COPY: CC = { id: 'copy', name: 'THE COPY', face: 'stare', skull: 'egg', hairStyle: 'strings', hairLen: 2.2, bare: true, thin: 0.62,
  scale: 1.6, armLong: 1.75, mask: '#e4ded4', cloth: '#b7aea3', clothDark: '#968c81', hands: '#c9c0b5', hair: '#6a4a32', socket: '#4a2c2a',
  iris: '#8a5a3a', grin: 0.9, stitches: 22, tears: false };
/** two more ready faces from the same builder, so a story starts from a cast-style shape and changes it to its own words */
export const FACELESS: CC = { id: 'faceless', name: 'THE CREATURE', face: 'blank', skull: 'bulb', hairStyle: 'none', scale: 1.52, armLong: 1.62,
  mask: '#cfc7bd', cloth: '#cfc7bd', clothDark: '#b3aaa0', hands: '#dcd4c9', tears: false };
export const SCARECROW: CC = { id: 'scarecrow', name: 'THE SCARECROW', face: 'glow', skull: 'round', hairStyle: 'none', scale: 1.12, armLong: 1.2,
  glow: '#ffa32e', straw: '#b89050', hat: 'straw', mask: '#c2a271', cloth: '#6a5336', clothDark: '#4a3a26', hands: '#b89050', tears: false };
/** KRAMPUS - procedural PBR folklore demon with crimson cloak, 340 fur tufts, annulated horns, chains, bell & basket. */
export const KRAMPUS: CC = { id: 'krampus', name: 'KRAMPUS', kind: 'krampus', scale: 1.0, showFolkloreProps: true, mode: 'idle' };
/** SERGIU MORARU - procedural Eastern European guest (vampire: 0) & awakened ancient vampire (vampire: 1). */
export const SERGIU: CC = { id: 'sergiu', name: 'SERGIU MORARU', kind: 'sergiu', scale: 1.0, mode: 'idle', vampire: 1 };
export const SERGIU_GUEST: CC = { id: 'sergiu_guest', name: 'SERGIU MORARU', kind: 'sergiu', scale: 1.0, mode: 'idle', vampire: 0 };
export const CAST_CREATURES: Record<string, CC> = { copy: COPY, faceless: FACELESS, scarecrow: SCARECROW, krampus: KRAMPUS, sergiu: SERGIU, sergiu_guest: SERGIU_GUEST };
export const CC_POSES = Object.keys(CREATURE_POSE) as CCPose[];
export const ccHeight = (c: CC) => (c.kind === 'krampus' || c.id === 'krampus' ? 3.22 * (c.scale ?? 1) : c.kind === 'sergiu' || c.id === 'sergiu' || c.id === 'sergiu_guest' ? 2.02 * (c.scale ?? 1) : creatureHeight(c));

type Built = { root: THREE.Group; body: THREE.Object3D; head: THREE.Object3D; bp: THREE.Vector3; br: THREE.Euler; hr: THREE.Euler; krampus?: any; sergiu?: any };
const build = (c: CC, pose: CCPose, phase: number): Built => {
  if (c.kind === 'krampus' || c.id === 'krampus') {
    const k = createKrampusCharacter({ showFolkloreProps: c.showFolkloreProps ?? true });
    if (c.scale && c.scale !== 1) k.root.scale.setScalar(c.scale);
    return { root: k.root, body: k.bodyGroup, head: k.headGroup, bp: k.bodyGroup.position.clone(), br: k.bodyGroup.rotation.clone(), hr: k.headGroup.rotation.clone(), krampus: k };
  }
  if (c.kind === 'sergiu' || c.id === 'sergiu' || c.id === 'sergiu_guest') {
    const s = createSergiuMoraru({});
    if (c.scale && c.scale !== 1) s.root.scale.setScalar(c.scale);
    return { root: s.root, body: s.spinePivot, head: s.headGroup, bp: s.spinePivot.position.clone(), br: s.spinePivot.rotation.clone(), hr: s.headGroup.rotation.clone(), sergiu: s };
  }
  const { root, body, head } = buildCastCreature(THREE, c, { pose, phase });
  toChannelLook(root);
  return { root, body, head, bp: body.position.clone(), br: body.rotation.clone(), hr: head.rotation.clone() };
};

export type CastCreatureP = { c?: CC; pose?: CCPose; at?: V3; rot?: number; t: number; seed?: number; ink?: number; phase?: number; mode?: KrampusMode; vampire?: number };
/**
 * The creature, feet at `at` (for 'hang', `at` is the vent in the ceiling), facing +Z at rot 0.
 * SECONDARY MOTION LAW: it always breathes slow and deep, sways like something that does not need balance, and its head
 * drifts and tilts. Every frame is a pure function of (t, seed). Ink line 4.2 px: the creature is the subject.
 */
export const CastCreature: React.FC<CastCreatureP> = ({ c = COPY, pose = 'loom', at = [0, 0, 0], rot = 0, t, seed = 3, ink = 4.2, phase = 0.3, mode, vampire }) => {
  const key = JSON.stringify(c) + pose + phase;
  const B = useMemo(() => build(c, pose, phase), [key]);
  if (B.krampus) {
    const kMode: KrampusMode = mode ?? c.mode ?? (pose === 'loom' || pose === 'reach' || pose === 'lean_lens' ? 'roar' : 'idle');
    B.krampus.update(t, 10, kMode);
    if (kMode === 'turntable') B.krampus.root.rotation.y = t * 0.42;
    if (c.state?.tilt) B.head.rotation.z += (c.state.tilt * Math.PI) / 180;
    return (
      <group position={at} rotation={[0, rot, 0]}>
        <primitive object={B.root} />
      </group>
    );
  }
  if (B.sergiu) {
    const sMode: KrampusMode = mode ?? c.mode ?? (pose === 'loom' || pose === 'reach' || pose === 'lean_lens' ? 'roar' : 'idle');
    const vamp = vampire ?? c.vampire ?? (c.state?.blood === false ? 0 : 1);
    B.sergiu.update(t, 10, sMode, vamp);
    if (sMode === 'turntable') B.sergiu.root.rotation.y = t * 0.42;
    if (c.state?.tilt) B.head.rotation.z += (c.state.tilt * Math.PI) / 180;
    return (
      <group position={at} rotation={[0, rot, 0]}>
        <primitive object={B.root} />
      </group>
    );
  }
  const br = Math.sin((Math.PI * 2 * t) / 4.6 + seed);
  B.body.position.y = B.bp.y + 0.012 * br;
  B.body.rotation.x = B.br.x + 0.03 * br + sway(t, 7.3, 0.04, seed);
  B.body.rotation.z = B.br.z + 0.035 * Math.sin((Math.PI * 2 * t) / 5.3 + seed);
  B.head.rotation.y = B.hr.y + sway(t, 6.1, 0.16, seed + 3);
  B.head.rotation.z = B.hr.z + 0.1 * Math.sin(t * 0.7 + seed) + ((c.state?.tilt ?? 0) * Math.PI) / 180;
  return (
    <group position={at} rotation={[0, rot, 0]}>
      {ink > 0 ? <Ink px={ink} minR={0.03}><primitive object={B.root} /></Ink> : <primitive object={B.root} />}
    </group>
  );
};
