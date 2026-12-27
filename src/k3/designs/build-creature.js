/* THE CREATURE, DRAWN IN THE DESIGNED CAST'S STYLE (character_designs/cast/final).
 *
 * Same language as build-cast.js: soft clay forms (smooth lathe torso, capsule limbs, rounded
 * hands and feet), faces PAINTED on the head like the cast's eyes, a thin dark ink line on every
 * solid part, and the same model-sheet look (tools/castsheet/render-creature.html). What makes
 * it a monster is the proportion and the face, never a different art style: too tall, arms too
 * long, a face that is wrong.
 *
 * Built in METRES, feet on y = 0, facing +Z, with joint groups so the engine's creature poses
 * (loom, crouch_spider, reach, ...) still work. One spec, read from story/cast.json "creature"
 * (or story/creature.json), never re-typed in a set: the ONE-CREATURE LAW.
 *
 *   face      'grin'  pale mask, hollow sockets with white pinpricks, black tear tracks, stitched grin
 *             'blank' no features at all (the reference's unknown entity)
 *             'maw'   no eyes, one tall open mouth ringed with teeth
 *             'glow'  dark hollows with burning points and a stitched mouth (scarecrow, possessed)
 *             'stare' huge round staring eyes in dark sockets, two slit nostrils, a wide grin of needle teeth
 *                     (THE COPY, the mimic of the "Tornado Drill" reference: it never blinks)
 *   skull     'long' | 'bulb' | 'round' | 'egg'      hairStyle 'locks' | 'strings' | 'none'      hat 'none' | 'straw'
 *   thin      limb thickness multiple (1 = default; the Copy is 0.62)      bare  true = no clothes, ribs showing
 *   scale     height as a multiple of an adult (1.72 m)    armLong  arm length multiple (human = 1)
 *   mask cloth clothDark hands hair glow straw pendant  colours     grin stitches tears  face details
 *   state     { wet, burnt, blood, tilt }  - the ONLY things that may differ between shots
 */
import { createClayMaterial, tagPart } from './build-character.js';
import { tubeGeo } from './build-cast.js';

export const CREATURE_POSE = {
  // [shoulderL, shoulderR, elbowL, elbowR, hipL, hipR, kneeL, kneeR, spine, headPitch, headYaw]
  loom: () => [0.35, -0.35, 0.25, 0.25, 0.05, -0.05, 0.08, 0.08, -0.1, 0.34, 0],
  stand: () => [0.1, -0.1, 0.12, 0.12, 0.03, -0.03, 0.05, 0.05, 0, 0, 0],
  // low on all fours, hands planted in front, knees splayed up past the hips, head raised to look at you
  crouch_spider: () => [-0.95, -0.95, 0.35, 0.35, -1.75, -1.75, 2.45, 2.45, -0.55, 0.45, 0],
  reach: (p) => [-1.3 - 0.2 * p, -0.25, 0.12, 0.35, 0.08, -0.08, 0.1, 0.1, 0.12, -0.08, 0],
  hold_two: () => [-0.85, -0.85, 0.3, 0.3, 0.05, -0.05, 0.08, 0.08, 0.15, 0.1, 0],
  stride: (p) => { const s = Math.sin(p * Math.PI * 2); return [-s * 0.65, s * 0.65, 0.35, 0.35, s * 0.6, -s * 0.6, 0.35, 0.35, 0.05, 0, 0]; },
  lean_lens: () => [0.5, -0.5, 0.45, 0.45, 0.1, -0.1, 0.12, 0.12, 0.4, 0.48, 0.2],
  under_bed: () => [-1.75, -1.55, 1.65, 1.55, -1.5, -1.5, 2.5, 2.5, 0.0, -1.25, 0],
  // UPSIDE DOWN out of a ceiling vent: the body is flipped so the feet are at y = 0 (the actor's `at` is the vent)
  // and the head hangs DOWN toward you, arms dangling past it, head tipped to look at whoever is below
  hang: () => [-2.75, -2.95, 0.25, 0.35, 0.04, -0.04, 0.06, 0.06, 0.08, -0.35, 0],
};

const INK = '#1d1719';
const M = (THREE, hex, rough = 0.85) => createClayMaterial(THREE, hex, rough);
const part = (THREE, geo, mat, id, noNormal = false) => tagPart(new THREE.Mesh(geo, mat), id, noNormal);
const decal = (THREE, geo, tex, extra = {}) => {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...extra }));
  m.userData.noOutline = true; m.userData.noInk = true;
  return m;
};
const canvasTex = (THREE, w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
// small deterministic hash so a creature is identical in every shot
const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------------- the painted face (same idea as the cast's painted eyes) ---------------- */
function faceTexture(THREE, c) {
  const face = c.face || 'grin';
  return canvasTex(THREE, 512, 512, (g, W, H) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w; };
    if (face === 'blank') {
      for (const sx of [-1, 1]) {
        const x = W / 2 + sx * 92, y = 228;
        const gr = g.createRadialGradient(x, y, 4, x, y, 78);
        gr.addColorStop(0, 'rgba(70,58,52,0.42)'); gr.addColorStop(0.6, 'rgba(70,58,52,0.16)'); gr.addColorStop(1, 'rgba(70,58,52,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 78, 64, 0, 0, Math.PI * 2); g.fill();
      }
    } else if (face === 'grin') {
      for (const sx of [-1, 1]) {
        const x = W / 2 + sx * 98, y = 210;
        if (c.tears !== false) {           // tear tracks start at the socket's lower edge and run past the grin
          g.fillStyle = INK;
          g.beginPath(); g.moveTo(x - 17, y + 30); g.quadraticCurveTo(x - 24 + sx * 4, y + 170, x - 8, y + 250);
          g.lineTo(x + 10, y + 250); g.quadraticCurveTo(x + 22 + sx * 4, y + 160, x + 17, y + 30); g.fill();
        }
        g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 52, 64, sx * 0.12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + sx * 6, y - 6, 9, 0, Math.PI * 2); g.fill();
      }
      const wide = 110 + 120 * (c.grin ?? 0.85), my = 372;
      g.fillStyle = '#2a1416';
      g.beginPath(); g.moveTo(W / 2 - wide, my - 28);
      g.quadraticCurveTo(W / 2, my + 92, W / 2 + wide, my - 28);
      g.quadraticCurveTo(W / 2, my + 30, W / 2 - wide, my - 28); g.fill();
      ink(7); g.stroke();
      const n = c.stitches ?? 7;
      ink(6);
      for (let i = 0; i < n; i++) {
        const t = (i + 1) / (n + 1), x = W / 2 - wide + 2 * wide * t;
        const yc = my - 28 + (1 - (2 * t - 1) ** 2) * 58;
        g.beginPath(); g.moveTo(x - 4, yc - 24); g.lineTo(x + 4, yc + 24); g.stroke();
      }
    } else if (face === 'maw') {
      const cx = W / 2, cy = 300;
      g.fillStyle = '#5a1a1e'; g.beginPath(); g.ellipse(cx, cy, 92, 150, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1a0a0c'; g.beginPath(); g.ellipse(cx, cy + 10, 62, 118, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f4ecdc';
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, x = cx + Math.sin(a) * 88, y = cy - Math.cos(a) * 146;
        g.save(); g.translate(x, y); g.rotate(-a + Math.PI);
        g.beginPath(); g.moveTo(-11, 0); g.lineTo(0, 30); g.lineTo(11, 0); g.closePath(); g.fill();
        g.restore();
      }
      ink(7); g.beginPath(); g.ellipse(cx, cy, 92, 150, 0, 0, Math.PI * 2); g.stroke();
    } else if (face === 'stare') {
      // THE COPY: two huge round eyes that never close, ringed in a bruise-dark socket
      for (const sx of [-1, 1]) {
        const x = W / 2 + sx * 104, y = 198;
        g.fillStyle = c.socket || '#4a2c2a'; g.beginPath(); g.ellipse(x, y, 74, 80, sx * 0.1, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f6f1e8'; g.beginPath(); g.arc(x, y, 50, 0, Math.PI * 2); g.fill();
        ink(5); g.beginPath(); g.arc(x, y, 50, 0, Math.PI * 2); g.stroke();
        g.fillStyle = c.iris || '#8a5a3a'; g.beginPath(); g.arc(x - sx * 2, y + 2, 25, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#140e0e'; g.beginPath(); g.arc(x - sx * 2, y + 2, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 9, y - 10, 7, 0, Math.PI * 2); g.fill();
      }
      // two slanted slits for a nose
      g.fillStyle = '#5a2e28';
      for (const sx of [-1, 1]) { g.save(); g.translate(W / 2 + sx * 22, 300); g.rotate(sx * 0.32); g.beginPath(); g.ellipse(0, 0, 7, 24, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
      // a mouth far too wide, a little open, both jaws lined with thin needle teeth
      const wide = 120 + 110 * (c.grin ?? 0.9), my = 404;
      const top = (x) => my - 10 + ((x - W / 2) / wide) ** 2 * -26, bot = (x) => my + 26 - ((x - W / 2) / wide) ** 2 * 44;
      g.fillStyle = '#5a1418';
      g.beginPath(); g.moveTo(W / 2 - wide, top(W / 2 - wide));
      for (let x = W / 2 - wide; x <= W / 2 + wide; x += 8) g.lineTo(x, top(x));
      for (let x = W / 2 + wide; x >= W / 2 - wide; x -= 8) g.lineTo(x, bot(x));
      g.closePath(); g.fill();
      g.fillStyle = '#f4ecdc';
      const n = Math.round(c.stitches ?? 22);
      for (let i = 0; i < n; i++) {
        const x = W / 2 - wide + (2 * wide * (i + 0.5)) / n, w = (wide / n) * 0.8;
        g.beginPath(); g.moveTo(x - w, top(x) - 2); g.lineTo(x, top(x) + 22 + 6 * (i % 2)); g.lineTo(x + w, top(x) - 2); g.fill();
        const xb = x + wide / n;
        if (xb < W / 2 + wide) { g.beginPath(); g.moveTo(xb - w, bot(xb) + 2); g.lineTo(xb, bot(xb) - 20 - 6 * (i % 2)); g.lineTo(xb + w, bot(xb) + 2); g.fill(); }
      }
      ink(6); g.beginPath(); g.moveTo(W / 2 - wide, top(W / 2 - wide));
      for (let x = W / 2 - wide; x <= W / 2 + wide; x += 8) g.lineTo(x, top(x));
      for (let x = W / 2 + wide; x >= W / 2 - wide; x -= 8) g.lineTo(x, bot(x));
      g.closePath(); g.stroke();
    } else if (face === 'glow') {
      const col = c.glow || '#ffa32e';
      for (const sx of [-1, 1]) {
        const x = W / 2 + sx * 96, y = 222;
        g.fillStyle = '#1a1214'; g.beginPath(); g.ellipse(x, y, 58, 50, 0, 0, Math.PI * 2); g.fill();
        const gr = g.createRadialGradient(x, y, 2, x, y, 40);
        gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.35, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 40, 0, Math.PI * 2); g.fill();
      }
      ink(8); g.beginPath(); g.moveTo(W / 2 - 120, 372); g.quadraticCurveTo(W / 2, 392, W / 2 + 120, 368); g.stroke();
      ink(6);
      for (let i = 0; i < 7; i++) { const x = W / 2 - 100 + i * 33; g.beginPath(); g.moveTo(x - 3, 356); g.lineTo(x + 3, 394); g.stroke(); }
    }
  });
}

function stainTexture(THREE, kind) {
  return canvasTex(THREE, 256, 256, (g, W, H) => {
    for (let i = 0; i < (kind === 'wet' ? 1 : 6); i++) {
      if (kind === 'wet') { g.fillStyle = 'rgba(190,205,235,0.32)'; g.beginPath(); g.ellipse(W / 2, H / 2, 90, 120, 0, 0, Math.PI * 2); g.fill(); continue; }
      g.fillStyle = kind === 'blood' ? (i % 2 ? '#7a1418' : '#4e0c10') : 'rgba(20,18,26,0.85)';
      g.beginPath(); g.ellipse(40 + h2(i, 3) * 176, 40 + h2(i, 5) * 176, 12 + h2(i, 7) * 22, 18 + h2(i, 9) * 30, h2(i, 11) * 3, 0, Math.PI * 2); g.fill();
    }
  });
}

/* ---------------- parts ---------------- */
function limb(THREE, r0, r1, len, mat, id) {
  // a tapered smooth tube with round ends, like the cast's sleeves and legs (r1 at the top joint, r0 at the bottom)
  const pts = [];
  const n = 10;
  for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.0001, r0 * Math.sin(t)), -len + r0 - r0 * Math.cos(t))); }
  for (let i = 1; i < n; i++) { const t = i / n; pts.push(new THREE.Vector2(r0 + (r1 - r0) * t, -len + r0 + (len - r0 - r1) * t)); }
  for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.0001, r1 * Math.cos(t)), -r1 + r1 * Math.sin(t))); }
  const g = new THREE.Group();
  g.add(part(THREE, new THREE.LatheGeometry(pts, 28), mat, id));
  return g;
}

function clawHand(THREE, r, skin, tipHex, id) {
  const g = new THREE.Group();
  const palmGeo = new THREE.SphereGeometry(1, 28, 20); palmGeo.scale(r * 0.95, r * 1.1, r * 0.4);
  palmGeo.translate(0, -r * 0.35, 0);
  g.add(part(THREE, palmGeo, skin, id));
  const tipMat = M(THREE, tipHex, 0.6);
  for (let i = 0; i < 4; i++) {
    const fl = r * (2.7 - Math.abs(i - 1.5) * 0.35);
    const x = -r * 0.82 + i * r * 0.55;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -r * 0.9, 0), new THREE.Vector3(x * 1.08, -r * 0.9 - fl * 0.55, r * 0.18), new THREE.Vector3(x * 1.15, -r * 0.9 - fl, r * 0.5),
    ]);
    g.add(part(THREE, tubeGeo(THREE, curve, (t) => r * (0.24 - 0.07 * t), { segT: 14, segR: 10, caps: true }), skin, id));
    const tip = part(THREE, new THREE.ConeGeometry(r * 0.17, r * 0.95, 10), tipMat, id + 1);
    tip.position.set(x * 1.15, -r * 0.9 - fl - r * 0.25, r * 0.72);
    tip.rotation.x = Math.PI + 0.75;
    g.add(tip);
  }
  const th = new THREE.CatmullRomCurve3([new THREE.Vector3(-r * 0.9, -r * 0.2, r * 0.1), new THREE.Vector3(-r * 1.55, -r * 0.9, r * 0.35), new THREE.Vector3(-r * 1.7, -r * 1.7, r * 0.6)]);
  g.add(part(THREE, tubeGeo(THREE, th, (t) => r * (0.26 - 0.08 * t), { segT: 12, segR: 10, caps: true }), skin, id));
  return g;
}

function torsoGeo(THREE, len, w, depth) {
  // the cast's torso: a smooth lathe profile, flattened front-to-back
  const prof = [[0.0, 0.0], [0.82, 0.0], [0.94, 0.08], [0.9, 0.3], [0.96, 0.62], [1.0, 0.82], [0.86, 0.95], [0.52, 1.0], [0.0, 1.0]];
  const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r * w), y * len)), 40);
  geo.scale(1, 1, depth);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build the creature in the cast style. Returns { root, body, head } with root feet on y = 0.
 * c = the creature spec; o.pose, o.phase choose the pose.
 */
export function buildCastCreature(THREE, c = {}, o = {}) {
  const st = c.state || {};
  const H = 1.72 * (c.scale ?? 1.52);
  const armMul = c.armLong ?? 1.5;
  const pose = o.pose || c.pose || 'loom';
  const a = (CREATURE_POSE[pose] || CREATURE_POSE.loom)(o.phase ?? c.phase ?? 0.3);
  const bare = c.bare ?? (c.face === 'blank' || c.face === 'maw');
  const maskHex = c.mask || '#f2ece2';
  const clothHex = st.burnt ? '#272329' : (c.cloth || '#413f4a');
  const clothDarkHex = c.clothDark || '#2c2a33';
  const skinMat = M(THREE, maskHex, 0.82);
  const clothMat = M(THREE, clothHex, 0.88);
  const darkMat = M(THREE, clothDarkHex, 0.9);
  const handMat = M(THREE, c.hands || maskHex, 0.8);
  const hairMat = M(THREE, c.hair || '#4a3b30', 0.86);

  const R = H * 0.105;
  const torsoLen = H * 0.3, hipY = H * 0.5, shoulderY = hipY + torsoLen;
  const armLen = H * 0.2 * armMul, legLen = H * 0.245;
  const thin = c.thin ?? 1;
  const armR = H * 0.034 * thin, legR = H * 0.042 * thin;
  const tw = H * (bare ? 0.078 : 0.094) * (0.55 + 0.45 * thin), tDepth = 0.62;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  if (pose === 'crouch_spider') body.position.y = -H * 0.3;
  if (pose === 'hang') {
    // the actor's `at` is the VENT in the ceiling: the legs and hips stay up inside it, only the chest, arms and the
    // head come down out of the dark square - the head hangs about one metre under the ceiling
    body.rotation.z = Math.PI;
    body.position.y = H * 0.55;
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ color: '#07060a', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }));
    hole.rotation.x = Math.PI / 2; hole.position.y = -0.012; hole.userData.noOutline = true; hole.userData.noInk = true;
    root.add(hole);
    for (const [w, d, x, z] of [[0.95, 0.05, 0, 0.45], [0.95, 0.05, 0, -0.45], [0.05, 0.85, 0.45, 0], [0.05, 0.85, -0.45, 0]]) {
      const fr = part(THREE, new THREE.BoxGeometry(w, 0.03, d), M(THREE, '#6d6a66'), 99);   // the vent's metal frame
      fr.position.set(x, -0.02, z); root.add(fr);
    }
  }
  if (pose === 'under_bed') { body.rotation.x = Math.PI / 2; body.scale.set(0.62, 0.56, 0.52); body.position.set(0, H * 0.032, -0.35); }

  /* torso */
  const torso = new THREE.Group();
  torso.position.y = hipY;
  torso.rotation.x = a[8];
  body.add(torso);
  torso.add(part(THREE, torsoGeo(THREE, torsoLen * 1.02, tw, tDepth), bare ? skinMat : clothMat, 61));
  const frontZ = tw * tDepth * 0.98;
  if (bare) {
    // a ribcage you can count: thin raised ridges that follow the torso surface, like the cast's seams
    const prof = [[0.0, 0.82], [0.08, 0.94], [0.3, 0.9], [0.62, 0.96], [0.82, 1.0], [0.95, 0.86]];
    const rAt = (y) => { const v = y / (torsoLen * 1.02); for (let k = 1; k < prof.length; k++) if (v <= prof[k][0]) { const [y0, r0] = prof[k - 1], [y1, r1] = prof[k]; return tw * (r0 + (r1 - r0) * (v - y0) / (y1 - y0)); } return tw * 0.86; };
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const th = sx * (0.12 + k * 0.17), y = torsoLen * (0.8 - i * 0.095) - k * torsoLen * 0.012, r = rAt(y) * 1.005;
        pts.push(new THREE.Vector3(Math.sin(th) * r, y, Math.cos(th) * r * tDepth));
      }
      torso.add(part(THREE, tubeGeo(THREE, new THREE.CatmullRomCurve3(pts), () => H * 0.0042, { segT: 20, segR: 8, caps: true }), darkMat, 64, true));
    }
    const ster = [];
    for (let k = 0; k <= 6; k++) { const y = torsoLen * (0.86 - k * 0.07); ster.push(new THREE.Vector3(0, y, rAt(y) * tDepth * 1.005)); }
    torso.add(part(THREE, tubeGeo(THREE, new THREE.CatmullRomCurve3(ster), () => H * 0.004, { segT: 16, segR: 8, caps: true }), darkMat, 64, true));
  } else {
    // hood rolled round the neck, drawstrings, kangaroo pocket: the cast's hoodie, on the wrong body
    const hood = part(THREE, new THREE.TorusGeometry(tw * 0.5, H * 0.022, 14, 36), darkMat, 62);
    hood.position.set(0, torsoLen * 0.99, -tw * 0.05); hood.rotation.x = Math.PI / 2 + 0.2; hood.scale.set(1, tDepth * 1.4, 1);
    torso.add(hood);
    for (const sx of [-1, 1]) {
      const s = part(THREE, new THREE.CapsuleGeometry(H * 0.0035, H * 0.07, 4, 8), M(THREE, '#e9e3da'), 63, true);
      s.position.set(sx * H * 0.02, torsoLen * 0.82, frontZ * 1.0); s.rotation.z = sx * 0.05; torso.add(s);
    }
    const pk = new THREE.CylinderGeometry(1, 1, 1, 6, 1); pk.rotateX(Math.PI / 2); pk.rotateZ(Math.PI / 6); pk.scale(tw * 0.62, torsoLen * 0.13, H * 0.008);
    const pocket = part(THREE, pk, darkMat, 63);
    pocket.position.set(0, torsoLen * 0.25, frontZ * 0.98); torso.add(pocket);
  }
  if (c.pendant) {
    const pend = part(THREE, new THREE.CylinderGeometry(H * 0.019, H * 0.019, H * 0.007, 24), M(THREE, c.pendant, 0.5), 65);
    pend.rotation.x = Math.PI / 2; pend.position.set(0, torsoLen * 0.66, frontZ * 1.06); torso.add(pend);
    const cord = part(THREE, new THREE.TorusGeometry(H * 0.05, H * 0.0025, 6, 24, Math.PI), M(THREE, '#2a2420'), 65, true);
    cord.position.set(0, torsoLen * 0.88, frontZ * 0.75); cord.rotation.set(Math.PI / 2 + 0.5, 0, Math.PI); torso.add(cord);
  }
  for (const [kind, on] of [['wet', st.wet], ['blood', st.blood && !bare], ['burnt', st.burnt]]) {
    if (!on) continue;
    const d = decal(THREE, new THREE.PlaneGeometry(tw * 1.5, torsoLen * 0.8), stainTexture(THREE, kind));
    d.position.set(0, torsoLen * 0.45, frontZ * 1.04); torso.add(d);
  }

  const hipGeo = new THREE.SphereGeometry(1, 32, 20); hipGeo.scale(H * 0.078 * (0.5 + 0.5 * thin), H * 0.05, H * 0.056 * (0.5 + 0.5 * thin));
  const hips = part(THREE, hipGeo, bare ? skinMat : darkMat, 66);
  hips.position.y = hipY + H * 0.008; body.add(hips);

  /* head */
  const head = new THREE.Group();
  const skullGeo = new THREE.SphereGeometry(R, 64, 48);
  const sk = c.skull === 'bulb' ? [1.02, 1.32, 0.98] : c.skull === 'round' ? [1, 1, 0.96] : c.skull === 'egg' ? [0.94, 1.4, 0.92] : [1, 1.1, 0.86];
  skullGeo.scale(...sk);
  head.add(part(THREE, skullGeo, skinMat, 70));
  if (c.skull === 'bulb') {
    const jg = new THREE.SphereGeometry(R * 0.66, 40, 28); jg.scale(0.86, 0.78, 0.9);
    const jaw = part(THREE, jg, skinMat, 70);
    jaw.position.set(0, -R * 0.78, R * 0.06); head.add(jaw);
  }
  const ftex = faceTexture(THREE, c);
  if (ftex) {
    // the face is a cap of the skull's own shape, so the paint sits ON the head like the cast's eyes
    const fg = new THREE.SphereGeometry(R * 1.006, 48, 36, Math.PI / 2 - 0.95, 1.9, 0.55, 1.75);
    fg.scale(...sk);
    head.add(decal(THREE, fg, ftex));
  }
  const hairless = c.hairStyle === 'none';
  if (!hairless) {
    const capG = new THREE.SphereGeometry(R * 1.05, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.3);
    capG.scale(sk[0], sk[1], sk[2] * 1.05);
    const cap = part(THREE, capG, hairMat, 72); cap.position.y = R * 0.1; head.add(cap);
    const back = new THREE.SphereGeometry(R * 1.06, 40, 28, Math.PI * 1.15, Math.PI * 0.7, 0.2, Math.PI * 0.62);
    back.scale(...sk);
    head.add(part(THREE, back, hairMat, 72));
    // long stringy locks framing the face, each a smooth tube like the cast's hair strands
    const len = R * (c.hairLen ?? 1.5) * 1.6;
    if (c.hairStyle === 'strings') {
      // THE COPY: a curtain of thin strands falling from the crown, round the sides and back, past the shoulders
      for (let k = 0; k < 30; k++) {
        const ang = Math.PI * (0.4 + 1.2 * (k / 29)), jit = h2(k, 9);   // sides and back only: the face stays clear
        const x0 = Math.sin(ang) * R * 0.7 * sk[0], z0 = Math.cos(ang) * R * 0.62 * sk[2];
        const x1 = Math.sin(ang) * R * (1.02 + 0.06 * jit) * sk[0], z1 = Math.cos(ang) * R * (0.98 + 0.06 * jit) * sk[2];
        const L = len * (0.7 + 0.55 * jit);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(x0, R * 0.92 * sk[1], z0), new THREE.Vector3(x1, R * 0.35 * sk[1], z1),
          new THREE.Vector3(x1 * 1.04, -L * 0.5, z1 * 1.04), new THREE.Vector3(x1 * (1.0 + 0.1 * jit), -L, z1 * 1.02),
        ]);
        head.add(part(THREE, tubeGeo(THREE, curve, (t) => R * (0.036 - 0.018 * t), { segT: 20, segR: 6, caps: true }), hairMat, 72));
      }
    } else for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
      const x0 = sx * R * (0.55 + i * 0.13), z0 = R * (0.62 - i * 0.38);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0 * 0.9, R * 0.75 * sk[1], z0 * 0.8),
        new THREE.Vector3(sx * R * (1.02 + i * 0.04), R * 0.05, z0 * 0.95),
        new THREE.Vector3(sx * R * (1.0 + i * 0.06), -len * 0.55, z0 * 0.9),
        new THREE.Vector3(sx * R * (0.92 + i * 0.08), -len, z0 * 0.8 + R * 0.05),
      ]);
      head.add(part(THREE, tubeGeo(THREE, curve, (t) => R * (0.15 - 0.09 * t), { segT: 24, segR: 12, caps: true }), hairMat, 72));
    }
  }
  if (c.hat === 'straw') {
    const hatMat = M(THREE, c.straw || '#b89050', 0.9);
    const crown = part(THREE, new THREE.CylinderGeometry(R * 0.8, R * 0.98, R * 0.8, 36), hatMat, 74);
    crown.position.y = R * 0.95; head.add(crown);
    const brim = part(THREE, new THREE.CylinderGeometry(R * 2.1, R * 2.15, R * 0.08, 48), hatMat, 75);
    brim.position.y = R * 0.55; brim.rotation.z = 0.07; head.add(brim);
    const band = part(THREE, new THREE.CylinderGeometry(R * 0.995, R * 0.995, R * 0.16, 36), M(THREE, '#5a4330'), 76, true);
    band.position.y = R * 0.62; head.add(band);
  }
  head.position.y = shoulderY + R * 1.0;
  head.rotation.x = a[9];
  head.rotation.y = a[10] || 0;
  head.rotation.z = ((st.tilt || 0) * Math.PI) / 180;
  body.add(head);
  const neck = part(THREE, new THREE.CylinderGeometry(R * 0.27, R * 0.32, H * 0.07, 24), skinMat, 71);
  neck.position.y = shoulderY + R * 0.1; body.add(neck);

  const sMat = c.straw ? M(THREE, c.straw, 0.9) : null;
  const tuft = (parent, x, y, z, n, len, spread, id) => {
    for (let k = 0; k < n; k++) {
      const ang = (k / n) * Math.PI * 2 + h2(k, id) * 0.4;
      const b = part(THREE, new THREE.ConeGeometry(H * 0.0045, len * (0.7 + h2(k, id + 1) * 0.5), 6), sMat, 98);
      b.position.set(x + Math.cos(ang) * spread, y, z + Math.sin(ang) * spread);
      b.rotation.set(Math.cos(ang) * 0.9, ang, Math.sin(ang) * 0.9);
      parent.add(b);
    }
  };

  /* arms: long, thin, swung clear of the ribs */
  const tipHex = st.blood ? '#6a1216' : '#1e1a24';
  for (const [i, sx] of [[0, -1], [1, 1]]) {
    const upper = limb(THREE, armR, armR * 1.05, armLen, bare ? skinMat : clothMat, 80 + i);
    upper.position.set(sx * H * 0.118, shoulderY - H * 0.01, 0);
    upper.rotation.x = a[i];
    upper.rotation.z = sx * 0.16;
    body.add(upper);
    const lower = limb(THREE, armR * 0.78, armR * 0.9, armLen, bare ? skinMat : clothMat, 82 + i);
    lower.position.y = -armLen + armR * 0.6;
    lower.rotation.x = a[2 + i];
    upper.add(lower);
    const hand = clawHand(THREE, armR * 1.05, st.blood ? M(THREE, '#8a2a26', 0.8) : handMat, tipHex, 84 + i * 2);
    hand.position.y = -armLen + armR * 0.2;
    lower.add(hand);
    if (sMat) tuft(lower, 0, -armLen + armR * 1.2, 0, 8, H * 0.08, armR * 0.9, 3 + i);
  }
  /* legs */
  for (const [i, sx] of [[0, -1], [1, 1]]) {
    const thigh = limb(THREE, legR * 0.9, legR, legLen, bare ? skinMat : darkMat, 90 + i);
    thigh.position.set(sx * H * 0.048, hipY, 0);
    thigh.rotation.x = a[4 + i];
    body.add(thigh);
    const shin = limb(THREE, legR * 0.72, legR * 0.86, legLen, bare ? skinMat : darkMat, 92 + i);
    shin.position.y = -legLen + legR * 0.5;
    shin.rotation.x = a[6 + i];
    thigh.add(shin);
    const fg = new THREE.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.55);
    fg.scale(legR * 1.15, legR * 1.3, legR * 2.1);
    const foot = part(THREE, fg, bare ? skinMat : M(THREE, '#1b1920', 0.7), 94 + i);
    foot.position.set(0, -legLen + legR * 0.05, legR * 0.7);
    shin.add(foot);
    if (sMat) tuft(shin, 0, -legLen + legR * 1.6, 0, 7, H * 0.07, legR * 0.9, 5 + i);
  }

  /* straw bursting from collar and waist (cuffs and ankles are added with the limbs): the scarecrow build */
  if (sMat) {
    tuft(torso, 0, torsoLen * 1.0, 0, 12, H * 0.1, H * 0.06, 1);
    tuft(body, 0, hipY - H * 0.01, 0, 12, H * 0.09, H * 0.07, 2);
  }

  root.userData.rig = { body, head };
  return { root, body, head, H };
}

/** Real standing height in metres. */
export function creatureHeight(c = {}) { return 1.72 * (c.scale ?? 1.52); }
