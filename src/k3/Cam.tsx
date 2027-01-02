import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ss, lerp, sway, noise1, V3 } from './core';
// ===== 3D CAMERA LAW (engine v0.10, fixed file) - policy 2M "THE CAMERA & CUTTING LAW"
// 1. The camera is NEVER frozen. Every shot has a MAIN move plus a SECONDARY layer that moves on another axis (a push drifts
//    round the subject and rises a little, a truck pushes in, an orbit cranes), so every shot has real 3D parallax instead
//    of a flat zoom. On top of that a continuous breathing sway (hand-held float).
// 2. How far a move travels grows with the shot's length (a 4 s shot travels about twice as far as a 1.8 s one), so short
//    shots never whip and long shots never feel parked.
// 3. Easing is chosen per move: dread moves (creep) ACCELERATE toward the subject, reveals DECELERATE onto it, ordinary
//    moves ease in and out. The progress runs over the shot plus a margin, so the camera is still moving at every cut.
// 4. Moves: push pull orbit arc crane drop truck tilt pan vertigo follow dolly hold, and (v0.10) creep (slow low push that
//    tilts up onto the subject), reveal (slides out from behind the foreground, then settles), crash (a fast zoom-in in the
//    first quarter, then holds: for scares only), spiral (orbit + push + rise).
// 5. Angles (CamSpec.angle, or picked by direct()): eye, low (below the eyes, looking up: threat), worm (from the floor),
//    high (looking down: the victim), top (near overhead), dutch (tilted horizon: wrongness), profile (90 deg round).
// 6. box = [x0, x1, y0, y1, z0, z1]: the camera never leaves it (no camera inside a wall or through a ceiling).
// 7. shake = smooth noise shake for scary hits (never random jitter). roll = dutch angle in degrees.
export type Move = 'push' | 'pull' | 'orbit' | 'arc' | 'crane' | 'drop' | 'truck' | 'tilt' | 'pan' | 'vertigo' | 'follow' | 'dolly' | 'hold'
  | 'creep' | 'reveal' | 'crash' | 'spiral';
export type Angle = 'eye' | 'low' | 'worm' | 'high' | 'top' | 'dutch' | 'profile';
export type Box = [number, number, number, number, number, number];
export type CamSpec = { p: V3; l: V3; fov?: number; move?: Move; amt?: number; dir?: number; p2?: V3; l2?: V3; shake?: number; roll?: number; breath?: number;
  angle?: Angle; yaw?: number; layer?: number; zoom?: number; box?: Box; minD?: number };
export type CamState = { pos: V3; look: V3; fov: number; roll: number };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** turn the camera position round the look point by `a` radians (horizontal), keeping its height */
const yawAround = (p: V3, l: V3, a: number): V3 => { const dx = p[0] - l[0], dz = p[2] - l[2]; const c = Math.cos(a), s = Math.sin(a); return [l[0] + dx * c + dz * s, p[1], l[2] - dx * s + dz * c]; };
/** a camera spec seen from another angle: same subject, same distance class, different height / side / roll */
export const withAngle = (c: CamSpec, angle: Angle = 'eye', yaw = 0): CamSpec => {
  let p: V3 = [...c.p] as V3; const l = c.l; let roll = c.roll ?? 0; let fov = c.fov;
  const r = Math.hypot(p[0] - l[0], p[2] - l[2]);
  switch (angle) {
    case 'low': p = [p[0], Math.max(0.3, l[1] - (r < 1.6 ? 0.18 * r : 0.32 * r + 0.15)), p[2]]; break;  // a close-up only dips a little
    case 'worm': p = [p[0], 0.16, p[2]]; fov = (fov ?? 40) + 6; break;
    case 'high': p = [p[0], l[1] + (r < 1.6 ? 0.35 * r : 0.6 * r + 0.3), p[2]]; break;
    // overhead, but never so high the subject becomes a dot in an empty field (the Herbert Solomon Reel: a tiny figure in
    // blank snow, twice): at most 3.2 m over the look point, and a far camera comes in to keep the subject readable
    case 'top': { const k = Math.min(0.35, 2.4 / Math.max(r, 0.1)); p = [l[0] + (p[0] - l[0]) * k, l[1] + Math.min(3.2, Math.max(1.2, 1.1 * r * k / 0.35)), l[2] + (p[2] - l[2]) * k]; break; }
    case 'dutch': roll += (c.dir ?? 1) * 9; break;
    case 'profile': p = yawAround(p, l, (c.dir ?? 1) * 1.15); break;
  }
  if (yaw) p = yawAround(p, l, yaw);
  const out: CamSpec = { ...c, p, roll, fov, angle };
  if (c.p2) out.p2 = add(c.p2, sub(p, c.p));
  return out;
};
const easeFor = (m: Move, x: number) => {
  const u = clamp(x, 0, 1);
  if (m === 'creep') return u * u * (2 - u) * 0.35 + u * u * u * 0.65;                 // accelerates: dread
  if (m === 'reveal') return 1 - Math.pow(1 - u, 3);                                   // decelerates: settles on the reveal
  if (m === 'crash') return 1 - Math.pow(1 - clamp(u * 4, 0, 1), 3);                  // all in the first quarter
  return ss(u);
};
export const camAt = (c: CamSpec, t: number, len: number): CamState => {
  const m = c.move || 'push'; const dir = c.dir ?? 1;
  const p = easeFor(m, (t + 0.35) / (len + 0.7)); const pl = ss((t + 0.35) / (len + 0.7));
  const K = clamp(len / 2.6, 0.75, 1.3);                                               // travel grows with the shot's length (capped: no runaway zoom)
  let pos: V3 = [...c.p] as V3, look: V3 = [...c.l] as V3, fov = c.fov ?? 38;
  const d = sub(pos, look), dist = len3(d) || 1;
  const A = (x: number) => (c.amt ?? x) * K;
  const orbit = (a: number, k = 1): V3 => { const r = Math.hypot(d[0], d[2]) * k; const a0 = Math.atan2(d[0], d[2]) + a; return [look[0] + Math.sin(a0) * r, pos[1], look[2] + Math.cos(a0) * r]; };
  const side: V3 = [d[2] / dist, 0, -d[0] / dist];
  switch (m) {
    case 'push': pos = add(look, mul(d, 1 - Math.min(0.32, A(0.24)) * p)); break;
    case 'pull': pos = add(look, mul(d, 1 - Math.min(0.32, A(0.24)) * (1 - p))); break;
    case 'orbit': pos = orbit(dir * A(0.42) * (p - 0.5)); break;
    case 'arc': pos = orbit(dir * A(0.36) * (p - 0.5), 1 - 0.2 * p); pos[1] = lerp(c.p[1], look[1] + (c.p[1] - look[1]) * 0.85, p); break;
    case 'spiral': pos = orbit(dir * A(0.5) * (p - 0.5), 1 - 0.22 * p); pos[1] += 0.5 * K * (p - 0.4); break;
    case 'crane': pos = [pos[0], pos[1] + A(1.2) * (p - 0.35), pos[2]]; break;
    case 'drop': pos = [pos[0], pos[1] - A(1.0) * (p - 0.35), pos[2]]; break;
    case 'truck': { const k = dir * A(1.4) * (p - 0.5); pos = add(pos, mul(side, k)); look = add(look, mul(side, k * 0.85)); break; }
    case 'reveal': { const k = dir * A(1.1) * (1 - p); pos = add(add(look, mul(d, 1 - 0.12 * p)), mul(side, k)); break; }
    case 'creep': { const k = Math.min(0.3, 0.1 * dist); pos = add(look, mul(d, 1 - Math.min(0.34, A(0.3)) * p)); pos[1] -= 0.7 * k * (1 - p); look = [look[0], look[1] - k * (1 - p), look[2]]; break; }  // offsets scale with distance: a close-up stays framed
    case 'crash': { const k = 1 - Math.min(0.22, A(0.2)) * p; fov = (2 * Math.atan(Math.tan(((c.fov ?? 38) * Math.PI) / 360) * k) * 180) / Math.PI; break; }
    case 'tilt': look = [look[0], look[1] + A(1.2) * (p - 0.6), look[2]]; break;
    case 'pan': look = add(look, mul(side, dir * A(1.6) * (p - 0.5))); break;
    case 'vertigo': { const k = 1 - A(0.35) * p; pos = add(look, mul(d, k)); const f0 = c.fov ?? 38; fov = (2 * Math.atan(Math.tan((f0 * Math.PI) / 360) / k) * 180) / Math.PI; break; }
    case 'follow': look = L3(c.l, c.l2 || c.l, p); pos = add(look, d); if (c.p2) pos = L3(c.p, c.p2, p); break;
    case 'dolly': pos = L3(c.p, c.p2 || c.p, p); look = L3(c.l, c.l2 || c.l, p); break;
    case 'hold': pos = add(look, mul(d, 1 - 0.08 * K * p)); break;
  }
  // SECONDARY LAYER: a second, smaller motion on another axis - this is what gives the picture depth (parallax)
  const L = (c.layer ?? 1) * K;
  if (L > 0 && m !== 'dolly' && m !== 'follow') {
    const q = pl - 0.5;
    if (m === 'push' || m === 'pull' || m === 'hold' || m === 'creep' || m === 'vertigo' || m === 'crash') { pos = yawAround(pos, look, -dir * 0.09 * L * q); pos[1] += 0.06 * dist * L * q; }
    else if (m === 'truck' || m === 'pan' || m === 'reveal') pos = add(look, mul(sub(pos, look), 1 - 0.07 * L * pl));
    else if (m === 'orbit' || m === 'arc' || m === 'spiral') pos[1] += 0.18 * L * q;
    else if (m === 'crane' || m === 'drop' || m === 'tilt') pos = yawAround(pos, look, dir * 0.1 * L * q);
  }
  if (c.zoom) fov = fov * (1 - Math.min(0.25, c.zoom) * pl);
  // NO TOO-CLOSE CAMERA (policy 2M): never nearer the subject than its framing allows, never zoomed past 72 % of the lens
  fov = Math.max(fov, (c.fov ?? 38) * 0.72);
  { const dd = sub(pos, look), dl = len3(dd), mn = c.minD ?? 0.35; if (dl < mn && dl > 1e-4) pos = add(look, mul(dd, mn / dl)); }
  // breathing sway: never frozen. Scales with distance so close-ups float gently and wide shots still drift.
  const b = (c.breath ?? 1) * Math.min(0.09, 0.012 + dist * 0.004);
  pos = add(pos, [sway(t, 5.3, b, 1.1), sway(t, 4.2, b * 0.7, 2.3), sway(t, 6.6, b * 0.6, 3.7)]);
  look = add(look, [sway(t, 6.1, b * 0.35, 4.2), sway(t, 5.0, b * 0.3, 5.9), 0]);
  const sh = (c.shake ?? 0) + (m === 'crash' ? 0.8 * Math.max(0, 1 - Math.abs(clamp((t + 0.35) / (len + 0.7), 0, 1) * 4 - 1)) : 0);
  if (sh) { const s = sh * 0.05; pos = add(pos, [noise1(t * 9, 11) * s, noise1(t * 9, 12) * s, 0]); look = add(look, [noise1(t * 9, 13) * s * 0.6, noise1(t * 9, 14) * s * 0.6, 0]); }
  if (c.box) { const B = c.box; pos = [clamp(pos[0], B[0], B[1]), clamp(pos[1], B[2], B[3]), clamp(pos[2], B[4], B[5])]; }
  const roll = (c.roll ?? 0) + sway(t, 7.3, 0.25, 6.1);
  return { pos, look, fov, roll };
};

// ===== THE DIRECTOR (v0.10): picks the angle and the move of every shot the set did not fix itself, so that no two
// shots in a row look alike and a RE-SHOWN set is a new picture (another side, another height, another move).
// Scene-table keys it reads: ang (an Angle), yaw (radians), mv (a Move), scare (1 = a scare beat: low/dutch + crash or
// creep), raw (1 = use the set's camera exactly). Deterministic: the same shot always gets the same camera.
const pick = <T,>(xs: T[], n: number) => xs[((n % xs.length) + xs.length) % xs.length];
const OPP: Partial<Record<Move, Move>> = { push: 'pull', pull: 'push', crane: 'drop', drop: 'crane', truck: 'reveal', reveal: 'truck', orbit: 'arc', arc: 'spiral', spiral: 'orbit', hold: 'creep', creep: 'push', tilt: 'crane', pan: 'truck' };
export const direct = (c: CamSpec, v: any, len: number): CamSpec => {
  if (v?.raw) return c;
  const n = Math.round((v?.off ?? 0) * 7) + (v?.alt ? 3 : 0) + (v?.x ?? 0) * 5;
  const fr = String(v?.fr || 'wide'); const reshow = !!(v?.alt || v?.x !== undefined);
  const scare = !!v?.scare || !!v?.jump;
  // ANGLE
  const angs: Angle[] = scare ? ['low', 'dutch', 'low', 'worm'] :
    fr === 'wide' ? ['eye', 'high', 'low', 'eye', 'high', 'worm'] : fr === 'detail' ? ['high', 'eye', 'top', 'eye'] :
    fr === 'close' ? ['eye', 'low', 'eye', 'high'] : ['eye', 'low', 'high', 'eye', 'dutch'];
  const angle: Angle = v?.ang || (c.angle && c.angle !== 'eye' ? c.angle : pick(angs, n));
  const yaw = v?.yaw ?? (reshow ? (n % 2 ? 1 : -1) * 0.32 : ((n % 5) - 2) * 0.07);
  // MOVE: the set's move, or one picked for the framing; a re-shown set gets the OPPOSITE of the set's move
  const moves: Move[] = scare ? ['crash', 'creep', 'push'] : fr === 'wide' ? ['push', 'arc', 'truck', 'crane', 'spiral', 'reveal', 'pull'] :
    fr === 'close' || fr === 'detail' ? ['creep', 'push', 'arc', 'tilt'] : ['arc', 'push', 'truck', 'orbit', 'creep'];
  let move: Move = v?.mv || c.move || pick(moves, n);
  if (!v?.mv && (move === 'hold' || !c.move)) move = len > 1.2 ? pick(moves, n) : 'push';
  if (!v?.mv && reshow) move = OPP[move] || pick(moves, n + 1);
  const minD = c.minD ?? ({ wide: 1.5, waist: 0.9, bust: 0.6, close: 0.42, detail: 0.25 } as Record<string, number>)[fr] ?? 0.5;
  // a set that gave no box: only the angles that keep the camera where the set put it (no big height/side change)
  if (!c.box && !v?.ang) return { ...withAngle(c, angle === 'dutch' ? 'dutch' : 'eye', Math.max(-0.12, Math.min(0.12, yaw))), move, minD };
  return { ...withAngle(c, angle, yaw), move, minD };
};
// vertical (9:16) version of a 16:9 camera when a set gives no camR: same look point, wider vertical field, slightly further back.
export const toVertical = (c: CamSpec): CamSpec => {
  const f = c.fov ?? 38; const fr = (2 * Math.atan(Math.tan((f * Math.PI) / 360) * 1.55) * 180) / Math.PI;
  const d = sub(c.p, c.l); const k = 1.08;
  return { ...c, fov: Math.min(80, fr), p: add(c.l, mul(d, k)), p2: c.p2 ? add(c.l2 || c.l, mul(sub(c.p2, c.l2 || c.l), k)) : undefined };
};
const tmp = new THREE.PerspectiveCamera();
export const applyCam = (cam: THREE.PerspectiveCamera, s: CamState, aspect: number) => {
  cam.position.set(s.pos[0], s.pos[1], s.pos[2]); cam.up.set(0, 1, 0); cam.lookAt(s.look[0], s.look[1], s.look[2]);
  cam.rotateZ((s.roll * Math.PI) / 180); cam.fov = s.fov; cam.aspect = aspect; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
};
// world point -> screen pixel (for tags and labels drawn over the 3D picture)
export const project = (s: CamState, W: number, H: number, pt: V3): [number, number, boolean] => {
  applyCam(tmp, s, W / H); const v = new THREE.Vector3(pt[0], pt[1], pt[2]).project(tmp);
  return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z < 1];
};
export const CamRig: React.FC<{ s: CamState; W: number; H: number }> = ({ s, W, H }) => {
  const cam = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  applyCam(cam, s, W / H);
  return null;
};

// ===== THE CAMERA GUARD (v0.11, policy 2M): the camera is never inside a person, a creature, a piece of furniture or a
// wall, and never behind a wall it cannot see through. After the set is built, every frame casts a ray from what the
// camera looks at to the camera against the REAL scene meshes:
//  - a BIG surface (a wall, a floor, a ceiling, a building: bounding radius over 1.5 m) between them: the camera moves to
//    just in front of it (it was outside the room, looking at the back of a wall);
//  - a SMALL thing (a body, a bed, a chair) that the camera is inside of or within GRAZE metres of: the camera moves in
//    front of it;
//  - (2026-12, the Herbert Solomon Reel: a chair back, a pew, the well wall and a shelf filled whole frames) ANY solid
//    thing ON THE LINE between the subject and the camera hides the subject's centre: the camera moves in front of it,
//    or - when that would put it closer than the framing allows - RISES over it until the subject is seen. Foreground
//    framing (past a door frame) stays legal because it does not sit on that line; tiny props (< TINY m) may;
//  - glass, mist, dust, decals, sprites, outlines (back-face shells) and anything with userData.noCam are ignored.
// Deterministic (same frame -> same camera). Mount it after the set: <CamGuard s={cs} W={W} H={H} />.
const _ray = new THREE.Raycaster();
const GRAZE = 0.6, CLEAR = 0.22, PAD = 0.12, SUBJ = 0.45, TINY = 0.12;
const solid = (o: THREE.Object3D): boolean => {
  const m = o as THREE.Mesh;
  if (!(m as any).isMesh || (o as any).isInstancedMesh || o.userData?.noCam) return false;
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible || p.userData?.noCam) return false;
  const mats = Array.isArray(m.material) ? m.material : [m.material];
  return mats.some((x: any) => x && x.visible !== false && x.side !== THREE.BackSide && x.depthWrite !== false && !(x.transparent && (x.opacity ?? 1) < 0.95));
};
const radius = (o: THREE.Object3D) => {
  const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; if (!g) return 0;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const sc = new THREE.Vector3(); o.getWorldScale(sc);
  return (g.boundingSphere?.radius ?? 0) * Math.max(Math.abs(sc.x), Math.abs(sc.y), Math.abs(sc.z));
};
/** pure decision, exported for tests: hits = [{ distance from the look point, radius of the thing }], D = camera distance */
export const safeDistance = (hits: { d: number; r: number }[], D: number, minD = 0.15): number => {
  let safe = D;
  for (const h of hits) {
    if (h.d > D + CLEAR) continue;                       // behind the camera, with room to spare
    const big = h.r > 1.5, nearCam = D - h.d < GRAZE;    // the camera is inside it, grazing it, or just behind it
    const blocks = h.d > SUBJ && h.d < D && h.r >= TINY; // between the subject and the lens: it hides the subject
    if (big || nearCam || blocks) safe = Math.min(safe, h.d - CLEAR);
  }
  return Math.max(Math.min(safe, D), Math.min(minD, D));
};
export const CamGuard: React.FC<{ s: CamState; W: number; H: number; on?: boolean; minD?: number }> = ({ s, W, H, on = true, minD: minKeep = 0.6 }) => {
  const { camera, scene, advance } = useThree() as any;
  React.useLayoutEffect(() => {
    if (!on) return;
    scene.updateMatrixWorld(true);
    _ray.camera = camera as THREE.Camera;
    const solids: THREE.Object3D[] = [];
    scene.traverse((o: THREE.Object3D) => { if (solid(o)) solids.push(o); });
    const look = new THREE.Vector3(s.look[0], s.look[1], s.look[2]);
    const dir = new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]).sub(look); const D = dir.length(); if (D < 1e-3) return; dir.normalize();
    _ray.set(look, dir); _ray.near = 0.02; _ray.far = D + CLEAR + 0.01;
    const hits = _ray.intersectObjects(solids, false).map((h) => ({ d: h.distance, r: radius(h.object) }));
    let safe = safeDistance(hits, D);
    // PROXIMITY: a thin body (a skeleton-thin creature, a chair) can surround the camera without the ray touching it. Any
    // small solid part whose padded bounds hold the camera pushes it toward the subject until it is clear. The parts
    // that hold the look point itself (the subject being filmed) do not count.
    const near: THREE.Box3[] = []; const cp = new THREE.Vector3(); const ws = new THREE.Vector3();
    scene.traverse((o: THREE.Object3D) => {
      if (!solid(o)) return; const r = radius(o); if (r > 1.5 || r <= 0) return;
      const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry; o.getWorldPosition(ws);
      const c0 = g.boundingSphere!.center.clone().applyMatrix4(o.matrixWorld);
      if (c0.distanceTo(new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2])) > r + PAD + 0.05) return;
      const b = new THREE.Box3().setFromObject(o).expandByScalar(PAD);
      if (b.containsPoint(look)) return;
      near.push(b);
    });
    if (near.length) {
      const step = 0.04;
      for (let d = Math.min(safe, D); d > 0.15; d -= step) {
        cp.copy(look).addScaledVector(dir, d);
        if (!near.some((b) => b.containsPoint(cp))) { safe = d; break; }
        if (d - step <= 0.15) safe = 0.15;
      }
    }
    // RISE instead of crowding in: if clearing the blocker leaves the camera closer than the framing wants, lift it
    // (and keep the distance) until the line to the subject is free. Deterministic: fixed steps, first clear wins.
    const want = Math.min(D, Math.max(minKeep, 0.6));
    if (safe < want - 1e-3) {
      const base = new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]);
      for (let k = 1; k <= 10; k++) {
        const up = base.clone(); up.y += k * 0.18;
        const d2 = up.clone().sub(look); const D2 = d2.length(); d2.normalize();
        _ray.set(look, d2); _ray.near = 0.02; _ray.far = D2 + 0.01;
        const h2 = _ray.intersectObjects(scene.children, true).filter((h) => solid(h.object)).map((h) => ({ d: h.distance, r: radius(h.object) }));
        if (safeDistance(h2, D2) >= D2 - 1e-3) {
          applyCam(camera as THREE.PerspectiveCamera, { ...s, pos: [up.x, up.y, up.z] }, W / H);
          advance(performance.now());
          return;
        }
      }
    }
    if (safe < D - 1e-3) {
      const p = look.clone().add(dir.multiplyScalar(safe));
      applyCam(camera as THREE.PerspectiveCamera, { ...s, pos: [p.x, p.y, p.z] }, W / H);
      advance(performance.now());
    }
  });
  return null;
};

/** LIVING CHARACTERS LAW: when a character speaks in this shot, the camera finds them. `heads` maps a voice tag to that
 *  person's head point in the set; if v.spk (the main speaker of the shot) is one of them, the camera looks at that face,
 *  comes in closer and pushes gently. Without a speaker the camera spec is returned unchanged.
 *      const c = onSpeaker({ p: [0, 1.6, 4], l: [0, 1.4, 0], move: 'push' }, { lady: headTop(SECOND, [1, 0, 0]) }, v);
 */
export const onSpeaker = (c: CamSpec, heads: Record<string, V3>, v: any): CamSpec => {
  const h = v && v.spk ? heads[v.spk] : undefined;
  if (!h) return c;
  const look: V3 = [h[0], h[1] - 0.12, h[2]];
  const toCam = sub(c.p, look);
  const d = Math.hypot(toCam[0], toCam[1], toCam[2]) || 1;
  const want = Math.min(d, 2.4);                       // a speaker gets at least a waist-up frame
  const p = add(look, mul(toCam, want / d));
  return { ...c, p, l: look, move: c.move && c.move !== 'hold' ? c.move : 'push', amt: c.amt ?? 0.35 };
};
