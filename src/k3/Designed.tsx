import React, { useMemo } from 'react';
import { createPortal } from '@react-three/fiber';
import * as THREE from 'three';
import { M, V3 } from './core';
import { Ink } from './InkLine';
import { withInkNormal } from './ink';
import { buildCastCharacter, resolveSpec, createBlushTexture } from './designs/build-cast.js';
import { designFromP3, withP3Changes } from './designs/fromP3';
import { DESIGNS, CAST_BASE } from './designs/registry';
export { DESIGNS, designFromP3 };
import { HeldItem, blinkAt } from './Person';
import type { P3, Expr, Rig, Hold } from './Person';
// ===== THE CHARACTER LOOK (engine v0.7). EVERY human on screen is drawn by this file.
// The look is the model-sheet cast in references/cast-designs/ (Leo, the Engine 7 firefighter, Captain Reyes, Marcus,
// Ms. Hale, Lily): big round head, painted eyes with white around the iris, sculpted hair, soft cel-shaded clothes with
// seams, cuffs, drawstrings and real shoes. The figure is built by the sheets' own code (src/k3/designs/build-cast.js),
// then SKINNED to a 13-bone skeleton and posed every frame from Person's rig - so sit, walk, run, point, cower, kneel,
// lie and every other pose is the designed character, not a stand-in.
//
// A person is described by a DESIGN SPEC (the template: src/k3/designs/specs/_template.json, the rules:
// references/character-template.md). A P3 spec without one is CONVERTED (designFromP3) - so a story that writes an
// old-style P3 still gets the designed look. Only the ghosts (GHOST3) and the monsters keep their own builders.
// The channel's expressions, mapped onto the faces the sheets were drawn with. A shot can also ask for a sheet face by
// name through Person's `face` prop: counting, talking, uncanny_wide_smile, uncanny_wide_eyed_smile, eerie_smile, mimic.
const EXPR_FACE: Record<Expr, string> = {
  calm: 'neutral', smile: 'neutral', sleepy: 'worried', fear: 'scared', scream: 'scared', shock: 'scared', pain: 'scared',
  sad: 'worried', angry: 'stern', determined: 'stern',
};
export const DESIGN_FACES = ['neutral', 'scared', 'worried', 'stern', 'counting', 'talking', 'uncanny_wide_smile', 'uncanny_wide_eyed_smile', 'eerie_smile', 'mimic'];
export const designFace = (expr: Expr = 'calm', face?: string) => (face && DESIGN_FACES.includes(face) ? face : EXPR_FACE[expr] || 'neutral');

/** The design spec a person is drawn from: a sheet id, an inline spec, or the P3 converted. */
export const specOf = (s: P3): any => {
  const d: any = (s as any).design;
  if (typeof d === 'string' && DESIGNS[d]) return withP3Changes(DESIGNS[d], s, CAST_BASE[s.id]);
  if (d && typeof d === 'object') return d;
  return designFromP3(s);
};

// ------------------------------------------------------------------ building (cached)
// Some sheet parts (arm tubes, sleeve stripes, extruded badges) are wound inside-out. A cel material culls them and the
// ink shell then paints the limb solid black, so they are flipped to face outward.
const faceOutward = (geo: THREE.BufferGeometry) => {
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  const nor = geo.getAttribute('normal') as THREE.BufferAttribute;
  geo.computeBoundingBox();
  const c = new THREE.Vector3();
  geo.boundingBox!.getCenter(c);
  let d = 0;
  for (let i = 0; i < pos.count; i++) d += nor.getX(i) * (pos.getX(i) - c.x) + nor.getY(i) * (pos.getY(i) - c.y) + nor.getZ(i) * (pos.getZ(i) - c.z);
  if (d >= 0) return;
  const idx = geo.getIndex();
  if (idx) {
    const a = idx.array as any;
    for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
    idx.needsUpdate = true;
  } else {
    for (const key of Object.keys(geo.attributes)) {
      const at = geo.getAttribute(key) as THREE.BufferAttribute; const n = at.itemSize, arr = at.array as any;
      for (let i = 0; i < at.count; i += 3) for (let k = 0; k < n; k++) { const t = arr[(i + 1) * n + k]; arr[(i + 1) * n + k] = arr[(i + 2) * n + k]; arr[(i + 2) * n + k] = t; }
      at.needsUpdate = true;
    }
  }
  geo.computeVertexNormals();
};
// The sheet's clay surfaces become the channel's SMOOTH CEL look (the same M() every material goes through).
// Painted-on parts - eyes, mouths, blush, name tags - keep their picture and are kept out of the ink pass.
export const toChannelLook = (root: THREE.Object3D) => {
  root.traverse((o: any) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    const mat: any = o.material;
    if (!mat || !mat.isMeshStandardMaterial) { o.userData.noInk = true; return; }
    if (mat.map || mat.transparent) {
      o.material = new THREE.MeshToonMaterial({ color: mat.color, map: mat.map, transparent: mat.transparent, opacity: mat.opacity, side: mat.side });
      o.userData.noInk = true;
      return;
    }
    if (mat.side === THREE.FrontSide) faceOutward(o.geometry);
    o.material = M('#' + mat.color.getHexString(), { smooth: true, toon: true, side: mat.side === THREE.DoubleSide ? 'double' : undefined });
    if (o.userData.noNormalOutline) o.userData.noInk = true;
  });
};
const build = (spec: any, face: string) => {
  const blush = createBlushTexture(THREE, spec.palette.blush || '#e0806e');
  const fig: THREE.Group = buildCastCharacter(THREE, spec, face, blush, {});
  toChannelLook(fig);
  return fig;
};
type Base = { fig: THREE.Group; k: number; floor: number };
const CACHE = new Map<string, Base>();
const base = (spec: any, face: string, H: number): Base => {
  const key = JSON.stringify(spec) + '|' + face + '|' + H;
  let b = CACHE.get(key);
  if (!b) {
    const fig = build(spec, face);
    const head = fig.children.find((c) => c.userData.bone === 'head')!;
    head.name = 'designHead';
    const talk = build(spec, 'talking').children.find((c) => c.userData.bone === 'head')!;
    talk.name = 'designTalk'; talk.visible = false;
    fig.add(talk);
    // height: measured on the body only, so a helmet brim does not shrink the person
    const bb = new THREE.Box3();
    fig.children.forEach((c) => { if (c !== talk) bb.expandByObject(c); });
    const floor = Math.max(0, bb.min.y);
    b = { fig, k: H / Math.max(0.1, bb.max.y - floor), floor };
    CACHE.set(key, b);
  }
  return b;
};

// ------------------------------------------------------------------ the skeleton
// Pivots in sheet units (the figure is about 1.83 units tall, feet at 0, facing +z, LEFT = +x).
type Bone = 'hips' | 'chest' | 'head' | 'upperL' | 'foreL' | 'upperR' | 'foreR' | 'thighL' | 'shinL' | 'footL' | 'thighR' | 'shinR' | 'footR';
const BONES: Bone[] = ['hips', 'chest', 'head', 'upperL', 'foreL', 'upperR', 'foreR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const PARENT: Record<Bone, Bone | null> = {
  hips: null, chest: 'hips', head: 'chest', upperL: 'chest', foreL: 'upperL', upperR: 'chest', foreR: 'upperR',
  thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR',
};
const PIV: Record<Bone, [number, number, number]> = {
  hips: [0, 0.76, 0], chest: [0, 0.76, 0], head: [0, 1.4, 0],
  upperL: [0.15, 1.285, 0], foreL: [0.27, 0.975, 0.008], upperR: [-0.15, 1.285, 0], foreR: [-0.27, 0.975, 0.008],
  thighL: [0.086, 0.76, 0], shinL: [0.086, 0.43, 0], footL: [0.09, 0.1, 0], thighR: [-0.086, 0.76, 0], shinR: [-0.086, 0.43, 0], footR: [-0.09, 0.1, 0],
};
const WRIST: Record<'L' | 'R', [number, number, number]> = { L: [0.318, 0.79, 0.02], R: [-0.318, 0.79, 0.02] };
const BI: Record<Bone, number> = Object.fromEntries(BONES.map((b, i) => [b, i])) as any;
const RIGID: Record<string, Bone> = { head: 'head', chest: 'chest', handL: 'foreL', handR: 'foreR', footL: 'footL', footR: 'footR', hips: 'hips' };
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Up to three (bone, weight) pairs for a rest-pose vertex of a part tagged `tag`. */
const weights = (tag: string, x: number, y: number, z: number): [number, number][] => {
  if (tag === 'torso') { const c = ss(0.8, 0.98, y); return [[BI.chest, c], [BI.hips, 1 - c]]; }
  if (tag === 'armL' || tag === 'armR') {
    const L = tag === 'armL'; const S = PIV[L ? 'upperL' : 'upperR'], E = PIV[L ? 'foreL' : 'foreR'], W = WRIST[L ? 'L' : 'R'];
    const seg = (A: number[], B: number[]) => {
      const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2]; const l2 = dx * dx + dy * dy + dz * dz;
      const t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy + (z - A[2]) * dz) / l2));
      const px = A[0] + dx * t - x, py = A[1] + dy * t - y, pz = A[2] + dz * t - z; return [t, px * px + py * py + pz * pz];
    };
    const [ta, da] = seg(S, E); const [tb, db] = seg(E, W);
    const sp = da <= db ? ta * 0.5 : 0.5 + tb * 0.5;          // 0 shoulder .. 0.5 elbow .. 1 wrist
    const c = (1 - ss(0.0, 0.14, sp)) * 0.65; const f = ss(0.42, 0.58, sp);
    return [[BI.chest, c], [BI[L ? 'upperL' : 'upperR'], (1 - c) * (1 - f)], [BI[L ? 'foreL' : 'foreR'], (1 - c) * f]];
  }
  if (tag === 'legL' || tag === 'legR') {
    const L = tag === 'legL'; const h = ss(0.7, 0.8, y) * 0.65; const s = 1 - ss(0.38, 0.48, y);
    return [[BI.hips, h], [BI[L ? 'thighL' : 'thighR'], (1 - h) * (1 - s)], [BI[L ? 'shinL' : 'shinR'], (1 - h) * s]];
  }
  return [[BI.chest, 1]];
};

type Skin = { geo: THREE.BufferGeometry; rest: Float32Array; nrest: Float32Array; irest: Float32Array; bi: Uint8Array; bw: Float32Array };
type RigInst = { fig: THREE.Group; skins: Skin[]; cont: THREE.Object3D[]; wrist: { L: THREE.Group; R: THREE.Group }; k: number; floor: number };

/** A posable copy of a built figure: skinned limbs + rigid parts hung on bone containers. */
const instance = (b: Base): RigInst => {
  const fig = b.fig.clone(true);
  const cont = BONES.map((name) => { const o = new THREE.Object3D(); o.name = 'bone_' + name; o.matrixAutoUpdate = false; return o; });
  const skins: Skin[] = [];
  const kids = [...fig.children];
  for (const c of kids) {
    const tag = c.userData.bone || (c.name === 'designTalk' ? 'head' : 'chest');
    if (RIGID[tag] || !(c as any).isMesh) {
      cont[BI[RIGID[tag] || ({ torso: 'chest', armL: 'upperL', armR: 'upperR', legL: 'thighL', legR: 'thighR' } as any)[tag] || 'chest']].add(c);
      continue;
    }
    const m = c as THREE.Mesh;
    m.updateMatrix();
    const geo = (m.geometry as THREE.BufferGeometry).clone();
    geo.applyMatrix4(m.matrix);
    m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
    m.geometry = geo; m.frustumCulled = false;
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    withInkNormal(geo);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    const n = pos.count; const bi = new Uint8Array(n * 3), bw = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const w = weights(tag, pos.getX(i), pos.getY(i), pos.getZ(i));
      for (let j = 0; j < 3; j++) { bi[i * 3 + j] = w[j] ? w[j][0] : 0; bw[i * 3 + j] = w[j] ? w[j][1] : 0; }
    }
    skins.push({ geo, rest: Float32Array.from(pos.array as any), nrest: Float32Array.from((geo.getAttribute('normal') as any).array),
      irest: Float32Array.from((geo.getAttribute('aInkNormal') as any).array), bi, bw });
  }
  cont.forEach((o) => fig.add(o));
  const wrist = { L: new THREE.Group(), R: new THREE.Group() };
  (['L', 'R'] as const).forEach((s) => {
    wrist[s].position.set(...WRIST[s]); wrist[s].scale.setScalar(1 / b.k);
    cont[BI[s === 'L' ? 'foreL' : 'foreR']].add(wrist[s]);
  });
  return { fig, skins, cont, wrist, k: b.k, floor: b.floor };
};

const _m = BONES.map(() => new THREE.Matrix4());
const _t = new THREE.Matrix4(), _r = new THREE.Matrix4(), _e = new THREE.Euler();
const local = (bn: Bone, rx: number, ry: number, rz: number, out: THREE.Matrix4) => {
  const p = PIV[bn];
  _r.makeRotationFromEuler(_e.set(rx, ry, rz));
  out.makeTranslation(p[0], p[1], p[2]).multiply(_r).multiply(_t.makeTranslation(-p[0], -p[1], -p[2]));
  return out;
};
/** Pose the instance from Person's rig. Angles are taken RELATIVE to Person's resting pose, so 'idle' is the sheet. */
const pose = (I: RigInst, R: Rig) => {
  const k = I.k;
  const L = (bn: Bone, rx: number, ry: number, rz: number) => {
    const out = local(bn, rx, ry, rz, _m[BI[bn]]);
    const par = PARENT[bn];
    if (par) out.premultiply(_m[BI[par]]);
  };
  local('hips', R.rx, R.ry, R.rz, _m[0]);
  // the body turns about the hip joint (0.76 up). When it tips over (lie / sleep / faint / fall) the hips must come down
  // with it, or a sleeper floats a hip-height above the bed: drop by the pivot height x how far the body has tipped.
  const drop = PIV.hips[1] * (1 - Math.cos(R.rx) * Math.cos(R.rz));
  _m[0].premultiply(_t.makeTranslation(R.x / k, R.y / k - drop, R.z / k));
  L('chest', R.spX, R.spY, R.spZ);
  L('head', R.hdX, R.hdY, R.hdZ);
  L('upperL', -R.shLf, R.shLt, R.shLo - 0.06); L('foreL', -(R.elL - 0.12), 0, 0);
  L('upperR', -R.shRf, R.shRt, -(R.shRo - 0.06)); L('foreR', -(R.elR - 0.12), 0, 0);
  L('thighL', -R.hpLf, 0, R.hpLo - 0.02); L('shinL', R.knL - 0.04, 0, 0); L('footL', -(R.knL - 0.04) * 0.3 + R.ftL, 0, 0);
  L('thighR', -R.hpRf, 0, -(R.hpRo - 0.02)); L('shinR', R.knR - 0.04, 0, 0); L('footR', -(R.knR - 0.04) * 0.3 + R.ftR, 0, 0);
  I.cont.forEach((o, i) => { o.matrix.copy(_m[i]); o.matrixWorldNeedsUpdate = true; });
  const E = _m.map((m) => m.elements);
  for (const S of I.skins) {
    const P = (S.geo.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
    const N = (S.geo.getAttribute('normal') as THREE.BufferAttribute).array as Float32Array;
    const K = (S.geo.getAttribute('aInkNormal') as THREE.BufferAttribute).array as Float32Array;
    const n = S.rest.length / 3;
    for (let i = 0; i < n; i++) {
      const x = S.rest[i * 3], y = S.rest[i * 3 + 1], z = S.rest[i * 3 + 2];
      const nx = S.nrest[i * 3], ny = S.nrest[i * 3 + 1], nz = S.nrest[i * 3 + 2];
      const ix = S.irest[i * 3], iy = S.irest[i * 3 + 1], iz = S.irest[i * 3 + 2];
      let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0, rx = 0, ry = 0, rz = 0;
      for (let j = 0; j < 3; j++) {
        const w = S.bw[i * 3 + j]; if (w <= 0) continue;
        const e = E[S.bi[i * 3 + j]];
        px += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); py += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); pz += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
        qx += w * (e[0] * nx + e[4] * ny + e[8] * nz); qy += w * (e[1] * nx + e[5] * ny + e[9] * nz); qz += w * (e[2] * nx + e[6] * ny + e[10] * nz);
        rx += w * (e[0] * ix + e[4] * iy + e[8] * iz); ry += w * (e[1] * ix + e[5] * iy + e[9] * iz); rz += w * (e[2] * ix + e[6] * iy + e[10] * iz);
      }
      P[i * 3] = px; P[i * 3 + 1] = py; P[i * 3 + 2] = pz;
      const ql = Math.hypot(qx, qy, qz) || 1; N[i * 3] = qx / ql; N[i * 3 + 1] = qy / ql; N[i * 3 + 2] = qz / ql;
      const rl = Math.hypot(rx, ry, rz) || 1; K[i * 3] = rx / rl; K[i * 3 + 1] = ry / rl; K[i * 3 + 2] = rz / rl;
    }
    S.geo.getAttribute('position').needsUpdate = true; S.geo.getAttribute('normal').needsUpdate = true; S.geo.getAttribute('aInkNormal').needsUpdate = true;
  }
};

const EYES = new WeakMap<object, THREE.Object3D[]>();
const eyesOf = (o: THREE.Object3D) => { const r: THREE.Object3D[] = []; o.traverse((c) => { if (c.userData.part === 'eye') r.push(c); }); return r; };
export type DesignedP = { s: P3; R: Rig; at?: V3; rot?: number; t: number; expr?: Expr; face?: string; talk?: number; hold?: Hold; holdL?: Hold;
  seed?: number; scale?: number; ink?: number; far?: boolean; float?: number };
export const Designed: React.FC<DesignedP> = ({ s, R, at = [0, 0, 0], rot = 0, t, expr = 'calm', face, talk = 0, hold, holdL, seed = 1, scale = 1, ink = 3.2, far = false, float = 0 }) => {
  // keyed by content, not identity: a spread written inline in JSX is a new object every frame
  const sKey = JSON.stringify(s);
  const spec = useMemo(() => resolveSpec(specOf(s), (s as any).variant), [sKey]);
  const f = R.jaw > 0.6 && !face ? 'scared' : designFace(expr, face);
  const H = s.h ?? (s.kid ? 1.3 : s.sex === 'f' ? 1.66 : 1.78);
  const I = useMemo(() => instance(base(spec, f, H)), [spec, f, H]);
  pose(I, R);
  const head = I.fig.getObjectByName('designHead')!, talkHead = I.fig.getObjectByName('designTalk')!;
  const open = (talk > 0.18 || R.jaw > 0.6) && f !== 'talking' && f !== 'scared';
  head.visible = !open; talkHead.visible = open;
  // BLINK (v0.12, from the 3D POV plugin): the painted eyes close for ~0.13 s every 3.6-5 s, a pure function of (t, seed).
  // `blinks: false` on a person = THE COPY wearing that face: its eyes NEVER close. That is the tell the audience can catch.
  const bl = (s as any).blinks === false ? 1 : blinkAt(t, seed);
  const eyes = (EYES.get(I) ?? EYES.set(I, [...eyesOf(head), ...eyesOf(talkHead)]).get(I))!;
  for (const e of eyes) e.scale.y = Math.max(0.06, bl);
  // breathing: the chest swells a little, every frame a pure function of (t, seed) through the rig
  const br = 1 + 0.006 * R.breath;
  I.fig.scale.set(I.k * br, I.k, I.k * br);
  I.fig.position.y = -I.floor * I.k + float;
  const lr = H * 0.028 * 0.85;
  return (
    <group position={at} rotation={[0, rot, 0]} scale={scale}>
      {ink > 0 ? <Ink px={far ? ink * 0.7 : ink} minR={0.035 * scale}><primitive object={I.fig} /></Ink> : <primitive object={I.fig} />}
      {hold && hold !== 'none' && createPortal(<HeldItem k={hold} t={t} R={lr} seed={seed} />, I.wrist.R)}
      {holdL && holdL !== 'none' && createPortal(<HeldItem k={holdL} t={t} R={lr} seed={seed + 10} />, I.wrist.L)}
    </group>
  );
};
