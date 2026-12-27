import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import ENG from '../../engine.json';
// ===== SCROLL KAOS 3D CORE (engine v0.5). Fixed engine file: do not change per story.
// TIME: every 3D part works in SECONDS (t), never in frames, so motion is the same at any frame rate (60 fps native).
// EASING LAW: every camera move, dolly, pan, zoom, tilt and every pose change uses smoothstep (ss) or smootherstep (ss2).
// Never linear movement. Secondary motion (breathing, sway, flicker) uses smooth sines and smooth value noise only.
export const FPS: number = (ENG as any).fps || 60;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const ss2 = (x: number) => { const c = clamp(x); return c * c * c * (c * (c * 6 - 15) + 10); };
// progress from second a to second b with smoothstep
export const seg = (t: number, a: number, b: number) => ss((t - a) / Math.max(0.0001, b - a));
// slow organic sway (sum of two sines)
export const sway = (t: number, period = 4, amp = 1, seed = 0) => amp * (0.7 * Math.sin((t * Math.PI * 2) / period + seed) + 0.3 * Math.sin((t * Math.PI * 2) / (period * 0.37) + seed * 2.1));
export const rng = (seed: number) => { let s = (Math.floor(seed * 9301 + 49297) % 233280 + 233280) % 233280 || 1; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
// smooth value noise in [-1, 1]
export const noise1 = (x: number, seed = 1) => { const i = Math.floor(x), f = x - i; const h = (n: number) => rng(n * 7919 + seed * 104729)() * 2 - 1; const s = f * f * (3 - 2 * f); return h(i) * (1 - s) + h(i + 1) * s; };
// fire / candle flicker 0..1, smooth (no jumps)
export const flick = (t: number, seed = 1, depth = 0.3) => 1 - depth * (0.5 + 0.5 * noise1(t * 7, seed)) * (0.6 + 0.4 * (0.5 + 0.5 * noise1(t * 17, seed + 3)));
// ===== SMOOTHNESS (engine v0.5). How round a curved thing is allowed to look, in ONE place.
// The look is low-poly and flat-shaded, which means facets are wanted - but a facet should be a SMALL plane catching its
// own light, not a slab. A 6-sided arm reads as a pencil and a 4-sided nose reads as a paper dart; both were real faults.
// Raise these numbers to soften the whole cast at once, lower them if a render ever gets too heavy.
// (`head`/`ball`/`small` are icosahedron SUBDIVISIONS, not side counts: 0 = 20 faces, 1 = 80, 2 = 320, 3 = 1280.)
// Smooth shading removes the facets ON the surface; these numbers remove them from the OUTLINE, which is still a
// polygon however the faces are lit. Both are needed: smooth shading alone leaves a visibly many-sided edge.
export const SEG = {
  limb: 18,     // arms, legs - the long tapered bones
  torso: 26,    // chest and hips: the widest curves on the body, so they show faceting first
  skirt: 30,    // skirts and long coats: a wide thin cone shows every side
  neck: 20,
  finger: 10,
  band: 24,     // belts, cuffs, collars - rings seen edge-on
  cone: 12,     // hair spikes, pigtails
  head: 3,      // the skull and the hair cap: the roundest things on screen, and the most looked at
  ball: 2,      // joints, the nose, lips, brows - anything small and round
  small: 1,     // pupils, freckles, fingertips: too small on screen to pay for more
} as const;
// ===== ROUNDED PRIMITIVES (engine v0.6). The reason a model still looks sharp after the facets are gone.
// A cylinder's rim is a perfect 90 degree edge and a box's corner is three of them. Nothing in the real world has
// that: every solid object has a radius on its edges, which is why real light always puts a thin bright line along
// one. Cel shading makes it worse, not better - a hard crease becomes a hard BAND boundary drawn straight across it.
// So the fix is not more polygons and not softer light; it is to stop building bodies out of sharp-edged primitives.
//
//   RCYL  a cylinder or tapered cone with both rims FILLETED  (limbs, torso, neck, belts, cuffs, bands)
//   RBOX  a box with every edge and corner rounded             (shoes, pockets, props, slabs)
//
// Both are cached by shape, so the whole cast shares a handful of geometries however many people are on screen.
const GC = new Map<string, THREE.BufferGeometry>();
// How much of the available radius becomes fillet. This one number is the whole "how smooth is the cast" dial.
// 0.5 reads as a capsule and turns WIDE FLAT shapes - a hip block, a belt - into pillows, because for those the
// limiting dimension is the height and half of it disappears into the fillet. 0.36 softens every rim without
// changing what the shape is.
export const ROUND = 0.36;
const ARC = 5;                      // steps per fillet. Below 4 the fillet itself starts to show facets.

/** A cylinder or tapered cone whose top and bottom rims are rounded off instead of cut square. */
export const RCYL = (rTop: number, rBot: number, h: number, seg: number = SEG.limb, round?: number): THREE.BufferGeometry => {
  const key = 'c' + [rTop, rBot, h, seg, round ?? -1].map((v) => (+v).toFixed(5)).join('|');
  const hit = GC.get(key);
  if (hit) return hit;
  const half = h / 2;
  const room = Math.max(1e-5, Math.min(rTop, rBot, half));
  const f = Math.max(1e-5, Math.min(round ?? room * ROUND, room * 0.92));
  const p: THREE.Vector2[] = [new THREE.Vector2(0, -half)];
  for (let i = 0; i <= ARC; i++) {                       // bottom rim: flat face -> side
    const a = -Math.PI / 2 + (i / ARC) * (Math.PI / 2);
    p.push(new THREE.Vector2(rBot - f + Math.cos(a) * f, -half + f + Math.sin(a) * f));
  }
  for (let i = 0; i <= ARC; i++) {                       // top rim: side -> flat face
    const a = (i / ARC) * (Math.PI / 2);
    p.push(new THREE.Vector2(rTop - f + Math.cos(a) * f, half - f + Math.sin(a) * f));
  }
  p.push(new THREE.Vector2(0, half));
  const g = new THREE.LatheGeometry(p, Math.max(6, Math.round(seg)));
  GC.set(key, g);
  return g;
};

/** A box with every edge rounded. `r` defaults to a share of the shortest side. */
export const RBOX = (w: number, h: number, d: number, r?: number, seg = 2): THREE.BufferGeometry => {
  const small = Math.min(w, h, d);
  const rr = Math.max(1e-5, Math.min(r ?? small * ROUND * 0.62, small * 0.48));
  const key = 'b' + [w, h, d, rr, seg].map((v) => (+v).toFixed(5)).join('|');
  const hit = GC.get(key);
  if (hit) return hit;
  const g = new RoundedBoxGeometry(w, h, d, seg, rr) as unknown as THREE.BufferGeometry;
  GC.set(key, g);
  return g;
};

/** An OPEN garment - a skirt, a coat, a shawl, a hanging rag - with a rolled hem and a real wall.
 *
 * An open-ended cylinder or cone has the sharpest edge on any model: a hem of literally zero
 * thickness. No amount of shading hides it, because there is nothing there to shade. This walks the
 * profile DOWN the outside, rolls it half a turn under the hem, and brings it back UP the inside, so
 * the cloth has a thickness you can see and an edge light can land on.
 */
export const RSHELL = (rTop: number, rBot: number, h: number, seg: number = SEG.skirt, wall?: number): THREE.BufferGeometry => {
  const key = 's' + [rTop, rBot, h, seg, wall ?? -1].map((v) => (+v).toFixed(5)).join('|');
  const hit = GC.get(key);
  if (hit) return hit;
  const half = h / 2;
  const f = Math.max(0.002, wall ?? Math.min(h, rBot) * 0.03);     // half the cloth thickness
  // ORDER MATTERS. A lathe points its normals outward only while the profile climbs, so the walk has to
  // go DOWN the inside first and come UP the outside last. Built the other way round the whole garment
  // renders inside-out - which, with the light where it is, means solid black.
  const p: THREE.Vector2[] = [new THREE.Vector2(Math.max(0.0004, rTop - f * 2), half)];
  p.push(new THREE.Vector2(Math.max(0.0003, rBot - f * 2), -half + f));   // down the inside
  for (let i = 0; i <= ARC * 2; i++) {                                    // the roll, half a turn under the hem
    const a = -Math.PI + (i / (ARC * 2)) * Math.PI;
    p.push(new THREE.Vector2(rBot - f + Math.cos(a) * f, -half + f + Math.sin(a) * f));
  }
  p.push(new THREE.Vector2(Math.max(0.0005, rTop), half));                 // up the outside
  const g = new THREE.LatheGeometry(p, Math.max(8, Math.round(seg)));
  GC.set(key, g);
  return g;
};

export const deg = Math.PI / 180;
export type V3 = [number, number, number];

// ===== MATERIAL LAW: every model = MeshStandardMaterial with flatShading: true (low-poly faceted look). Cached by key.
const MC = new Map<string, THREE.Material>();
// `smooth: true` = interpolated vertex normals, so a curved surface reads as ONE continuous curve with no visible
// facet edges. THIS, not the segment count, is what makes an edge disappear: under flat shading every face stays a
// visible plane however many of them there are, so raising sides from 14 to 40 just gives 40 smaller visible facets.
// Bodies (people, the creature) are smooth. The world - planks, rocks, trees, houses - stays FLAT on purpose: faceted
// scenery is the channel's look, and a smooth rock looks like plastic.

// ===== CEL (TOON) SHADING - the DRAWN look. engine v0.6.
// A MeshStandardMaterial lights a curved surface with a smooth gradient, which reads as a rendered 3D model. A drawn
// character does not do that: the light on it lands in a few FLAT BANDS with a hard edge between them, and the body is
// separated from the dark by a cool rim along its silhouette. Those two things - banded light and a rim - are what make
// a 3D figure read as illustration rather than as CGI, and they are what this block adds.
//
// HOW THE BANDS ARE MADE
// three.js already has the shading model (MeshToonMaterial). What decides the look is the GRADIENT MAP: a tiny
// nearest-filtered strip of grey levels that the lighting term is quantised against. Three levels is the drawn-comic
// number - core light, mid tone, shadow. Two is a woodcut; five is back to looking smooth.
//
// HOW THE RIM IS MADE
// Not with a light. A light that grazes the edge from behind also spills onto whatever is behind the figure, and it
// moves when the camera moves. The rim here is a FRESNEL term inside the material - how edge-on this pixel is to the
// camera - biased toward one side in VIEW space, so every shot and every turnaround view carries the rim on the same
// side of frame. That is what a character sheet needs and what a drawn frame does.
//
// WHAT IS CEL-SHADED AND WHAT IS NOT
// BODIES are (people, the creature): they are what the eye reads as drawn. The WORLD is not - flat-shaded faceted
// scenery is the channel's look, and a cel-shaded rock reads as plastic. Same split as `smooth`, one line above.
export const TOON = {
  steps: 3,                     // light bands. 3 = drawn comic. 2 = woodcut. 5 = smooth again.
  rim: 1.35,                    // how strong the silhouette light is, 0 = off
  rimC: '#86e9ff',              // cool cyan: it has to be a different TEMPERATURE from the key or it reads as glare
  rimP: 1.85,                   // how tight the rim hugs the edge. Higher = thinner line.
  rimDir: [-0.84, 0.26, -0.47] as V3,  // in VIEW space: left, a little above, a little behind
};
let GRAD: THREE.DataTexture | null = null;
const gradientMap = (): THREE.DataTexture => {
  if (GRAD) return GRAD;
  const n = Math.max(2, Math.min(8, TOON.steps));
  const d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    // the darkest band is not black: a shadow with no colour in it kills the palette and the ink line vanishes into it
    const v = Math.round(255 * (0.26 + 0.74 * (i / (n - 1)) ** 0.85));
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
  }
  GRAD = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat);
  GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter;   // NEAREST is the whole point: no blending between bands
  GRAD.needsUpdate = true;
  return GRAD;
};
// One shared set of uniforms, so retuning TOON at runtime moves every body at once.
const RIM = {
  uRimC: { value: new THREE.Color(TOON.rimC) },
  uRimI: { value: TOON.rim },
  uRimP: { value: TOON.rimP },
  uRimD: { value: new THREE.Vector3(...TOON.rimDir).normalize() },
};
export const setRim = (o: { c?: string; i?: number; p?: number; dir?: V3 }) => {
  if (o.c) RIM.uRimC.value.set(o.c);
  if (o.i != null) RIM.uRimI.value = o.i;
  if (o.p != null) RIM.uRimP.value = o.p;
  if (o.dir) RIM.uRimD.value.set(...o.dir).normalize();
};
const addRim = (m: THREE.Material) => {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRimC = RIM.uRimC; sh.uniforms.uRimI = RIM.uRimI;
    sh.uniforms.uRimP = RIM.uRimP; sh.uniforms.uRimD = RIM.uRimD;
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform vec3 uRimC; uniform float uRimI; uniform float uRimP; uniform vec3 uRimD;\nvoid main() {')
      // `normal` and `vViewPosition` are both in scope here: normal_fragment_begin declares the first, the toon
      // shader declares the second. vViewPosition points from the surface TOWARD the camera.
      .replace('#include <dithering_fragment>', [
        '#include <dithering_fragment>',
        'float fres = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));',
        'float sideK = max(0.0, dot(normalize(normal), normalize(uRimD)));',
        'gl_FragColor.rgb += uRimC * (uRimI * pow(clamp(fres, 0.0, 1.0), uRimP) * sideK);',
      ].join('\n'));
  };
  // A CONSTANT key. three's default key is onBeforeCompile.toString(), and this closure is rebuilt per
  // material, so without this every colour in the cast would compile its own copy of the same shader.
  m.customProgramCacheKey = () => 'k3toonrim';
};
export type MatOpt = { e?: string; ei?: number; r?: number; m?: number; op?: number; side?: 'double'; fog?: boolean; smooth?: boolean; toon?: boolean };
export type Mat3 = THREE.MeshStandardMaterial | THREE.MeshToonMaterial;
const q50 = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 50) / 50; // opacity in 2 % steps: small material cache, invisible steps
export const M = (color: string, o: MatOpt = {}): Mat3 => {
  if (o.op != null) o = { ...o, op: q50(o.op) };
  const k = color + JSON.stringify(o);
  let m = MC.get(k) as Mat3;
  if (!m) {
    const common = { color, transparent: o.op != null && o.op < 1, opacity: o.op ?? 1, side: o.side ? THREE.DoubleSide : THREE.FrontSide, fog: o.fog ?? true, emissive: o.e || '#000000' };
    if (o.toon) {
      // A BODY: banded light + the cool silhouette rim. See the TOON block above for why both are needed.
      const tm = new THREE.MeshToonMaterial({ ...common, gradientMap: gradientMap(), emissiveIntensity: o.ei ?? 1 });
      addRim(tm); m = tm;
    } else {
      m = new THREE.MeshStandardMaterial({ ...common, flatShading: !o.smooth, roughness: o.r ?? 0.92, metalness: o.m ?? 0, emissiveIntensity: o.ei ?? 1 });
    }
    MC.set(k, m);
  }
  return m;
};
// unlit glow (flames, lit window panes, moon disc). Still part of the flat look.
const BC = new Map<string, THREE.Material>();
export const G = (color: string, op = 1, fog = true): THREE.MeshBasicMaterial => {
  op = q50(op); const k = color + op + fog; let m = BC.get(k) as THREE.MeshBasicMaterial;
  if (!m) { m = new THREE.MeshBasicMaterial({ color, transparent: op < 1, opacity: op, fog, depthWrite: op >= 1 }); BC.set(k, m); }
  return m;
};
// ===== PALETTE (night horror): cool blue moonlight, warm orange windows, ONE red accent. The channel default - a story kit
// may define its own palette beside it (one base family + exactly one red accent), but never edits this one.
export const PAL = {
  sky: '#101c30', fog: '#16283e', fogWarm: '#1a1612', moon: '#a9c0ff', moonDisc: '#e8eefc', amb: '#4a5c80', ground: '#1c2620', snow: '#9aa6b4',
  grass: '#35492f', grassTip: '#4a6140', pine: '#24402f', pineDark: '#1a3024', bark: '#3a2a1c', stone: '#5c5e58', stoneDark: '#3e403c',
  cob: '#4e4e48', thatch: '#6e5c3a', wood: '#4c3a28', woodDark: '#2e2218', plank: '#5a4430', win: '#ffb056', winGlow: '#ff9a40',
  fire: '#ff8a2a', fireCore: '#ffd27a', ember: '#ff5a1a', red: '#b3221f', blood: '#5a0a0c', ink: '#0b0713', cloth: '#8c8a80', paper: '#d8ccb0',
};
