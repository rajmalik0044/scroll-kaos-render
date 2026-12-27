// sergiuMoraruCharacter.js — Exact 1:1 Procedural Three.js Character ("A Christmas Feast")
// Dependencies: three (r160+)
// Zero external textures or model files required — 100% procedural PBR & geometry.
//
// Features:
//   - Act I (Frail 86-year-old Eastern European Guest): tall slightly hunched frame,
//     long crooked aquiline nose, intense eyes, herringbone wool overcoat, oxblood
//     brocade waistcoat, silk cravat, antique walnut walking cane with silver pommel.
//   - Act III (Awakened Ancient Vampire): smooth transformation where hunch vanishes,
//     stature looms taller, coat collar flares, ear-to-ear crimson throat cut & bloodied
//     collar reveal, Timmy's serrated steak knife held in hand, glowing crimson eyes,
//     and two previously retracted upper fangs extend into a serrated grin.
//
// Quick Usage:
//   import * as THREE from 'three';
//   import { createSergiuMoraru } from './sergiu.js';
//
//   const sergiu = createSergiuMoraru({ maxAnisotropy: renderer.capabilities.getMaxAnisotropy() });
//   scene.add(sergiu.root);
//
//   // Inside your requestAnimationFrame loop:
//   // targetVampire: 0 = Frail 86yo Guest, 1 = Awakened Ancient Vampire
//   sergiu.update(elapsedSeconds, deltaSeconds, 'idle', 1);

import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')];
}

function finishTex(canvas, isColor, anisotropy, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = Math.max(1, anisotropy);
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

export function createSergiuTextures(maxAnisotropy = 4) {
  const all = [];
  const reg = (t) => {
    all.push(t);
    return t;
  };

  // 1. Charcoal Herringbone Wool Overcoat
  const [coatC, cc] = makeCanvas(512);
  const [coatBC, cbc] = makeCanvas(512);
  {
    const rand = mulberry32(811);
    cc.fillStyle = '#1b1d22';
    cc.fillRect(0, 0, 512, 512);
    cbc.fillStyle = '#787878';
    cbc.fillRect(0, 0, 512, 512);
    const step = 16;
    for (let y = 0; y < 512; y += 4) {
      for (let x = 0; x < 512; x += step) {
        const colIdx = Math.floor(x / step);
        const dir = colIdx % 2 === 0 ? 1 : -1;
        const shade = 24 + Math.floor(rand() * 14);
        cc.strokeStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
        cc.lineWidth = 2;
        cc.beginPath();
        cc.moveTo(x, y);
        cc.lineTo(x + step, y + dir * 6);
        cc.stroke();

        const b = colIdx % 2 === 0 ? 148 : 96;
        cbc.strokeStyle = `rgb(${b},${b},${b})`;
        cbc.lineWidth = 2;
        cbc.beginPath();
        cbc.moveTo(x, y);
        cbc.lineTo(x + step, y + dir * 6);
        cbc.stroke();
      }
    }
    for (let i = 0; i < 90; i++) {
      const x = rand() * 512, y = rand() * 512, r = 18 + rand() * 64;
      const g = cc.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(12,13,16,0.28)' : 'rgba(54,50,52,0.16)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cc.fillStyle = g;
      cc.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  const coatMap = reg(finishTex(coatC, true, maxAnisotropy, 3, 3));
  const coatBump = reg(finishTex(coatBC, false, maxAnisotropy, 3, 3));

  // 2. Oxblood Brocade Waistcoat
  const [wcC, wcc] = makeCanvas(256);
  const [wcBC, wcbc] = makeCanvas(256);
  {
    wcc.fillStyle = '#3c1519';
    wcc.fillRect(0, 0, 256, 256);
    wcbc.fillStyle = '#707070';
    wcbc.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        const ox = (y / 32) % 2 === 0 ? 0 : 16;
        wcc.strokeStyle = 'rgba(116, 46, 48, 0.55)';
        wcc.lineWidth = 2;
        wcc.beginPath();
        wcc.moveTo(x + ox, y + 4);
        wcc.lineTo(x + ox + 12, y + 16);
        wcc.lineTo(x + ox, y + 28);
        wcc.lineTo(x + ox - 12, y + 16);
        wcc.closePath();
        wcc.stroke();
        wcbc.strokeStyle = '#c8c8c8';
        wcbc.lineWidth = 2;
        wcbc.beginPath();
        wcbc.moveTo(x + ox, y + 4);
        wcbc.lineTo(x + ox + 12, y + 16);
        wcbc.lineTo(x + ox, y + 28);
        wcbc.lineTo(x + ox - 12, y + 16);
        wcbc.closePath();
        wcbc.stroke();
      }
    }
  }
  const waistcoatMap = reg(finishTex(wcC, true, maxAnisotropy, 2, 2));
  const waistcoatBump = reg(finishTex(wcBC, false, maxAnisotropy, 2, 2));

  // 3. Weathered Eastern European Skin
  const [skinC, sc] = makeCanvas(512);
  const [skinBC, sbc] = makeCanvas(512);
  {
    const rand = mulberry32(822);
    sc.fillStyle = '#c6b4a6';
    sc.fillRect(0, 0, 512, 512);
    sbc.fillStyle = '#808080';
    sbc.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 180; i++) {
      const x = rand() * 512, y = rand() * 512, r = 10 + rand() * 48;
      const g = sc.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, rand() > 0.5 ? 'rgba(116, 92, 86, 0.16)' : 'rgba(222, 212, 202, 0.14)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sc.fillStyle = g;
      sc.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 750; i++) {
      const x = rand() * 512, y = rand() * 512, len = 6 + rand() * 22, ang = (rand() - 0.5) * 0.45;
      sc.strokeStyle = 'rgba(84, 64, 58, 0.14)';
      sc.lineWidth = 0.8 + rand() * 0.9;
      sc.beginPath();
      sc.moveTo(x, y);
      sc.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      sc.stroke();
      sbc.strokeStyle = rand() > 0.5 ? 'rgba(60,60,60,0.32)' : 'rgba(165,165,165,0.24)';
      sbc.lineWidth = 0.9;
      sbc.beginPath();
      sbc.moveTo(x, y);
      sbc.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      sbc.stroke();
    }
  }
  const skinMap = reg(finishTex(skinC, true, maxAnisotropy, 1, 1));
  const skinBump = reg(finishTex(skinBC, false, maxAnisotropy, 1, 1));

  // 4. Cream Shirt (Clean & Crimson-Soaked Reveal)
  const [shCleanC, shcc] = makeCanvas(256);
  const [shBloodC, shbc] = makeCanvas(256);
  {
    const rand = mulberry32(833);
    shcc.fillStyle = '#ddd5c5';
    shcc.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 6) {
      shcc.fillStyle = 'rgba(140, 128, 114, 0.09)';
      shcc.fillRect(x, 0, 1, 256);
    }
    shbc.drawImage(shCleanC, 0, 0);
    const topSoak = shbc.createLinearGradient(0, 0, 0, 150);
    topSoak.addColorStop(0, 'rgba(92, 10, 14, 0.96)');
    topSoak.addColorStop(0.55, 'rgba(116, 16, 20, 0.72)');
    topSoak.addColorStop(1, 'rgba(116, 16, 20, 0)');
    shbc.fillStyle = topSoak;
    shbc.fillRect(0, 0, 256, 150);
    for (let i = 0; i < 36; i++) {
      const x = rand() * 256, len = 45 + rand() * 175, w = 2 + rand() * 8;
      shbc.fillStyle = `rgba(${78 + Math.floor(rand() * 38)}, 8, 12, ${0.55 + rand() * 0.4})`;
      shbc.fillRect(x, 0, w, len);
    }
  }
  const shirtCleanMap = reg(finishTex(shCleanC, true, maxAnisotropy, 1, 1));
  const shirtBloodMap = reg(finishTex(shBloodC, true, maxAnisotropy, 1, 1));

  // 5. Walnut Wood Grain
  const [woodC, wc] = makeCanvas(256);
  const [woodBC, wbc] = makeCanvas(256);
  {
    wc.fillStyle = '#2d1c13';
    wc.fillRect(0, 0, 256, 256);
    wbc.fillStyle = '#787878';
    wbc.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 2) {
      const wave = Math.sin(x * 0.14) * 18;
      wc.strokeStyle = x % 4 === 0 ? 'rgba(68, 42, 26, 0.5)' : 'rgba(20, 11, 7, 0.45)';
      wc.beginPath();
      wc.moveTo(x, 0);
      wc.quadraticCurveTo(x + wave * 0.3, 128, x, 256);
      wc.stroke();
      wbc.strokeStyle = x % 4 === 0 ? '#a0a0a0' : '#585858';
      wbc.beginPath();
      wbc.moveTo(x, 0);
      wbc.lineTo(x, 256);
      wbc.stroke();
    }
  }
  const woodMap = reg(finishTex(woodC, true, maxAnisotropy, 1, 2));
  const woodBump = reg(finishTex(woodBC, false, maxAnisotropy, 1, 2));

  return {
    coatMap, coatBump, waistcoatMap, waistcoatBump,
    skinMap, skinBump, shirtCleanMap, shirtBloodMap,
    woodMap, woodBump,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}

function createOvercoatSkirtGeometry() {
  const hSegs = 22, rSegs = 36;
  const positions = [], uvs = [], indices = [];
  const slitHalf = 0.42;
  for (let iy = 0; iy <= hSegs; iy++) {
    const v = iy / hSegs;
    const y = THREE.MathUtils.lerp(-0.56, 0.06, v);
    const rx = THREE.MathUtils.lerp(0.36, 0.23, Math.pow(v, 0.85));
    const rz = THREE.MathUtils.lerp(0.32, 0.19, Math.pow(v, 0.85));
    const slit = THREE.MathUtils.lerp(slitHalf * 1.18, slitHalf * 0.65, v);
    for (let ix = 0; ix <= rSegs; ix++) {
      const u = ix / rSegs;
      const angle = THREE.MathUtils.lerp(slit, Math.PI * 2 - slit, u);
      const fold = Math.sin(angle * 7 + v * 1.6) * 0.016 * (1 - v * 0.6);
      const backTail = Math.max(0, -Math.cos(angle)) * (1 - v) * 0.08;
      positions.push(Math.sin(angle) * (rx + fold), y, Math.cos(angle) * (rz + fold) - backTail);
      uvs.push(u * 2, v * 1.5);
    }
  }
  const stride = rSegs + 1;
  for (let iy = 0; iy < hSegs; iy++) {
    for (let ix = 0; ix < rSegs; ix++) {
      const a = iy * stride + ix, b = a + 1, c = b + stride, d = a + stride;
      indices.push(a, b, d, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createGentlemanHand(side, skinMat, nailMat, registerGeo) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.085, 0.095, 0.032, 2, 2, 2)), skinMat);
  palm.position.set(0, -0.045, 0);
  palm.castShadow = true;
  hand.add(palm);

  const phal1Geo = registerGeo(new THREE.CylinderGeometry(0.008, 0.01, 0.048, 7));
  const phal2Geo = registerGeo(new THREE.CylinderGeometry(0.006, 0.008, 0.04, 7));
  const nailGeo = registerGeo(new THREE.ConeGeometry(0.006, 0.022, 5));
  const fingers = [
    { x: -side * 0.042, y: -0.035, z: 0.014, rotZ: -side * 0.55, curl: 0.45, s: 0.85 },
    { x: -side * 0.03, y: -0.092, z: 0.005, rotZ: -side * 0.08, curl: 0.32, s: 1.04 },
    { x: -side * 0.008, y: -0.096, z: 0.005, rotZ: 0, curl: 0.36, s: 1.12 },
    { x: side * 0.015, y: -0.093, z: 0.004, rotZ: side * 0.06, curl: 0.42, s: 1.02 },
    { x: side * 0.034, y: -0.086, z: 0.002, rotZ: side * 0.14, curl: 0.48, s: 0.86 },
  ];
  for (const f of fingers) {
    const fGrp = new THREE.Group();
    fGrp.position.set(f.x, f.y, f.z);
    fGrp.rotation.z = f.rotZ;
    fGrp.rotation.x = f.curl;
    const p1 = new THREE.Mesh(phal1Geo, skinMat);
    p1.scale.setScalar(f.s);
    p1.position.y = -0.024 * f.s;
    p1.castShadow = true;
    fGrp.add(p1);
    const seg2 = new THREE.Group();
    seg2.position.y = -0.048 * f.s;
    seg2.rotation.x = f.curl * 0.85;
    const p2 = new THREE.Mesh(phal2Geo, skinMat);
    p2.scale.setScalar(f.s);
    p2.position.y = -0.02 * f.s;
    p2.castShadow = true;
    seg2.add(p2);
    const nail = new THREE.Mesh(nailGeo, nailMat);
    nail.position.set(0, -0.044 * f.s, 0.003);
    nail.rotation.x = Math.PI + 0.15;
    seg2.add(nail);
    fGrp.add(seg2);
    hand.add(fGrp);
  }
  return hand;
}

export function createSergiuMoraru(options = {}) {
  const textures = options.textures ?? createSergiuTextures(options.maxAnisotropy ?? 4);
  const geometries = [];
  const materials = [];
  const registerGeo = (g) => { geometries.push(g); return g; };
  const registerMat = (m) => { materials.push(m); return m; };

  const coatMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x262930, map: textures.coatMap, bumpMap: textures.coatBump,
    bumpScale: 0.024, roughness: 0.88, metalness: 0.04, side: THREE.DoubleSide,
  }));
  const trouserMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x1d1e22, map: textures.coatMap, roughness: 0.86, metalness: 0.03,
  }));
  const waistcoatMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x5c1f24, map: textures.waistcoatMap, bumpMap: textures.waistcoatBump,
    bumpScale: 0.022, roughness: 0.72, metalness: 0.08,
  }));
  const cravatMat = registerMat(new THREE.MeshPhysicalMaterial({
    color: 0x4b1218, roughness: 0.42, metalness: 0.05, sheen: 0.7, sheenColor: new THREE.Color(0x9a3640),
  }));
  const shirtMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0xe6dfd2, map: textures.shirtCleanMap, roughness: 0.78, metalness: 0.02,
  }));
  const skinMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0xd0bfb2, map: textures.skinMap, bumpMap: textures.skinBump,
    bumpScale: 0.022, roughness: 0.58, metalness: 0.02,
  }));
  const hairMat = registerMat(new THREE.MeshStandardMaterial({ color: 0xc8c5be, roughness: 0.82, metalness: 0.05 }));
  const shoeMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.28, metalness: 0.12 }));
  const silverMat = registerMat(new THREE.MeshStandardMaterial({ color: 0xcfd4dc, roughness: 0.24, metalness: 0.92 }));
  const brassButtonMat = registerMat(new THREE.MeshStandardMaterial({ color: 0xa48549, roughness: 0.34, metalness: 0.88 }));
  const walnutMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x452b1c, map: textures.woodMap, bumpMap: textures.woodBump,
    bumpScale: 0.018, roughness: 0.46, metalness: 0.06,
  }));
  const eyeWhiteMat = registerMat(new THREE.MeshPhysicalMaterial({ color: 0xe5dfd6, roughness: 0.12, clearcoat: 0.85 }));
  const eyeIrisMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x1e1a1b, emissive: new THREE.Color(0x8a0d16), emissiveIntensity: 0.0, roughness: 0.14, metalness: 0.1,
  }));
  const mouthDarkMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x26080c, roughness: 0.65 }));
  const fangMat = registerMat(new THREE.MeshPhysicalMaterial({ color: 0xf4efe2, roughness: 0.18, clearcoat: 0.6 }));
  const bloodMat = registerMat(new THREE.MeshPhysicalMaterial({
    color: 0x5c080e, roughness: 0.14, metalness: 0.04, clearcoat: 0.95, clearcoatRoughness: 0.08,
  }));
  const steelBladeMat = registerMat(new THREE.MeshStandardMaterial({ color: 0xc2c8d2, roughness: 0.22, metalness: 0.94 }));

  const root = new THREE.Group();
  root.name = 'SergiuMoraru';

  // 1. Leather Oxfords & Slender Legs (y = 0)
  const thighGeo = registerGeo(new THREE.CylinderGeometry(0.092, 0.074, 0.52, 12));
  const calfGeo = registerGeo(new THREE.CylinderGeometry(0.072, 0.056, 0.48, 12));
  const shoeBodyGeo = registerGeo(new THREE.BoxGeometry(0.095, 0.068, 0.25, 2, 2, 3));
  const shoeToeGeo = registerGeo(new THREE.SphereGeometry(0.048, 12, 10));
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.125, 0, side === 1 ? 0.025 : -0.02);
    const shoe = new THREE.Mesh(shoeBodyGeo, shoeMat);
    shoe.position.set(0, 0.036, 0.055);
    shoe.rotation.y = side * 0.12;
    shoe.castShadow = shoe.receiveShadow = true;
    const toe = new THREE.Mesh(shoeToeGeo, shoeMat);
    toe.scale.set(0.95, 0.66, 1.35);
    toe.position.set(side * 0.014, 0.034, 0.175);
    toe.castShadow = true;
    const calf = new THREE.Mesh(calfGeo, trouserMat);
    calf.position.set(0, 0.29, 0.005);
    calf.castShadow = calf.receiveShadow = true;
    const thigh = new THREE.Mesh(thighGeo, trouserMat);
    thigh.position.set(0, 0.77, 0);
    thigh.castShadow = thigh.receiveShadow = true;
    leg.add(shoe, toe, calf, thigh);
    root.add(leg);
  }

  // 2. Pelvis & Overcoat Skirt
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, 1.02, 0);
  root.add(pelvisGroup);
  const pelvisMesh = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.19, 0.21, 0.18, 16)), trouserMat);
  pelvisMesh.scale.set(1.06, 1, 0.78);
  const skirtMesh = new THREE.Mesh(registerGeo(createOvercoatSkirtGeometry()), coatMat);
  skirtMesh.castShadow = skirtMesh.receiveShadow = true;
  pelvisGroup.add(pelvisMesh, skirtMesh);

  // 3. Articulated Spine, Waistcoat, Cravat & Overcoat Torso
  const spinePivot = new THREE.Group();
  spinePivot.position.set(0, 0.06, 0);
  pelvisGroup.add(spinePivot);

  const waistcoat = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.225, 0.175, 0.54, 18, 4)), waistcoatMat);
  waistcoat.position.set(0, 0.28, 0.015);
  waistcoat.scale.set(1.05, 1, 0.76);
  waistcoat.castShadow = waistcoat.receiveShadow = true;
  spinePivot.add(waistcoat);

  const btnGeo = registerGeo(new THREE.SphereGeometry(0.012, 8, 8));
  for (let b = 0; b < 5; b++) {
    const btn = new THREE.Mesh(btnGeo, brassButtonMat);
    btn.position.set(0, 0.08 + b * 0.085, 0.172 + (b < 2 ? -0.005 : 0.005));
    spinePivot.add(btn);
  }

  const watchChain = new THREE.Mesh(
    registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.16, 0.178),
      new THREE.Vector3(0.08, 0.125, 0.185),
      new THREE.Vector3(0.15, 0.155, 0.145),
    ]), 12, 0.0045, 6, false)),
    brassButtonMat,
  );
  spinePivot.add(watchChain);

  const shirtFront = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.115, 0.13, 0.24, 14)), shirtMat);
  shirtFront.position.set(0, 0.49, 0.045);
  shirtFront.scale.set(1.05, 1, 0.85);
  const cravatKnot = new THREE.Mesh(registerGeo(new THREE.SphereGeometry(0.042, 10, 10)), cravatMat);
  cravatKnot.scale.set(1, 0.88, 0.72);
  cravatKnot.position.set(0, 0.51, 0.145);
  const cravatTail = new THREE.Mesh(registerGeo(new THREE.ConeGeometry(0.055, 0.19, 6)), cravatMat);
  cravatTail.position.set(0, 0.42, 0.148);
  cravatTail.rotation.x = Math.PI;
  cravatTail.scale.set(1, 1, 0.32);
  const cravatPin = new THREE.Mesh(registerGeo(new THREE.OctahedronGeometry(0.014, 0)), silverMat);
  cravatPin.position.set(0, 0.485, 0.174);
  spinePivot.add(shirtFront, cravatKnot, cravatTail, cravatPin);

  const coatBack = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.265, 0.23, 0.58, 22, 6, false, 0.42, Math.PI * 2 - 0.84)),
    coatMat,
  );
  coatBack.position.set(0, 0.29, -0.008);
  coatBack.scale.set(1.08, 1, 0.86);
  coatBack.castShadow = coatBack.receiveShadow = true;
  spinePivot.add(coatBack);

  const shoulders = new THREE.Mesh(registerGeo(new THREE.CapsuleGeometry(0.088, 0.36, 8, 12)), coatMat);
  shoulders.position.set(0, 0.54, -0.01);
  shoulders.rotation.z = Math.PI * 0.5;
  shoulders.scale.set(1, 1.08, 0.92);
  shoulders.castShadow = true;
  spinePivot.add(shoulders);

  const lapelGeo = registerGeo(new THREE.BoxGeometry(0.095, 0.36, 0.028));
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(lapelGeo, coatMat);
    lapel.position.set(side * 0.135, 0.4, 0.165);
    lapel.rotation.set(-0.08, side * 0.38, -side * 0.24);
    lapel.castShadow = true;
    spinePivot.add(lapel);
  }

  const collarWingGeo = registerGeo(new THREE.BoxGeometry(0.14, 0.19, 0.026));
  const collarLeft = new THREE.Mesh(collarWingGeo, coatMat);
  collarLeft.position.set(-0.145, 0.62, -0.02);
  collarLeft.rotation.set(0.16, 0.55, 0.24);
  const collarRight = new THREE.Mesh(collarWingGeo, coatMat);
  collarRight.position.set(0.145, 0.62, -0.02);
  collarRight.rotation.set(0.16, -0.55, -0.24);
  const collarRear = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.145, 0.135, 0.18, 16, 1, true, Math.PI * 0.55, Math.PI * 0.9)),
    coatMat,
  );
  collarRear.position.set(0, 0.61, -0.03);
  spinePivot.add(collarLeft, collarRight, collarRear);

  // 4. Neck, Throat Cut & Sculpted Head (Crooked Nose + Retractable Vampire Fangs)
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.59, 0.015);
  spinePivot.add(neckPivot);

  const neckMesh = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.064, 0.078, 0.16, 14)), skinMat);
  neckMesh.position.y = 0.065;
  neckPivot.add(neckMesh);

  const throatWoundMesh = new THREE.Mesh(
    registerGeo(new THREE.TorusGeometry(0.068, 0.013, 8, 18, Math.PI * 0.95)),
    bloodMat,
  );
  throatWoundMesh.position.set(0, 0.06, 0.008);
  throatWoundMesh.rotation.set(Math.PI * 0.5 + 0.08, 0, -Math.PI * 0.475);
  throatWoundMesh.visible = false;
  neckPivot.add(throatWoundMesh);

  const bloodDripsGroup = new THREE.Group();
  bloodDripsGroup.visible = false;
  const dripGeo = registerGeo(new THREE.CapsuleGeometry(0.009, 0.09, 4, 8));
  for (const [dx, dy, dz, ds] of [[-0.038, 0.01, 0.072, 0.9], [-0.012, -0.02, 0.078, 1.3], [0.018, -0.01, 0.076, 1.1], [0.042, 0.015, 0.07, 0.75]]) {
    const d = new THREE.Mesh(dripGeo, bloodMat);
    d.position.set(dx, dy, dz);
    d.scale.set(1, ds, 0.55);
    bloodDripsGroup.add(d);
  }
  neckPivot.add(bloodDripsGroup);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.18, 0.015);
  neckPivot.add(headGroup);

  const skullGeo = registerGeo(new THREE.SphereGeometry(0.132, 26, 22));
  const sPos = skullGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    let x = sPos.getX(i);
    let y = sPos.getY(i) * 1.24;
    let z = sPos.getZ(i);
    x *= y < 0 ? 0.8 : 0.9;
    if (z > 0.06 && y > 0.0 && y < 0.06 && Math.abs(x) > 0.018 && Math.abs(x) < 0.08) z -= 0.022;
    if (z > 0.02 && y < -0.015 && y > -0.1 && Math.abs(x) > 0.042) { x *= 0.87; z -= 0.014; }
    if (z > 0.07 && y >= 0.055 && y < 0.1) z += 0.018;
    sPos.setXYZ(i, x, y, z);
  }
  skullGeo.computeVertexNormals();
  const skullMesh = new THREE.Mesh(skullGeo, skinMat);
  skullMesh.castShadow = skullMesh.receiveShadow = true;
  headGroup.add(skullMesh);

  const cheekGeo = registerGeo(new THREE.SphereGeometry(0.036, 12, 10));
  const browGeo = registerGeo(new THREE.CapsuleGeometry(0.011, 0.052, 4, 8));
  const eyeGeo = registerGeo(new THREE.SphereGeometry(0.015, 12, 10));
  const irisGeo = registerGeo(new THREE.SphereGeometry(0.0082, 10, 10));
  const earGeo = registerGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.062, 8));

  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(cheekGeo, skinMat);
    cheek.scale.set(1.05, 0.68, 0.82);
    cheek.position.set(side * 0.066, -0.01, 0.088);
    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(side * 0.044, 0.062, 0.118);
    brow.rotation.set(0, side * 0.24, Math.PI * 0.5 - side * 0.22);
    const eye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
    eye.position.set(side * 0.042, 0.032, 0.106);
    const iris = new THREE.Mesh(irisGeo, eyeIrisMat);
    iris.position.set(side * 0.042, 0.032, 0.118);
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.118, 0.01, -0.01);
    ear.scale.set(0.45, 1, 0.85);
    ear.rotation.z = -side * 0.18;
    headGroup.add(cheek, brow, eye, iris, ear);
  }

  const noseMesh = new THREE.Mesh(
    registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.052, 0.112),
      new THREE.Vector3(0.005, 0.012, 0.158),
      new THREE.Vector3(-0.004, -0.028, 0.154),
      new THREE.Vector3(0, -0.036, 0.118),
    ]), 14, 0.0155, 8, false)),
    skinMat,
  );
  noseMesh.scale.set(0.86, 1, 1);
  noseMesh.castShadow = true;
  headGroup.add(noseMesh);

  const hairCap = new THREE.Mesh(
    registerGeo(new THREE.SphereGeometry(0.138, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat,
  );
  hairCap.scale.set(0.94, 1.12, 1.06);
  hairCap.position.set(0, 0.036, -0.018);
  hairCap.rotation.x = -0.32;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      headGroup.add(new THREE.Mesh(
        registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * (0.092 + k * 0.006), 0.075 - k * 0.014, 0.055 - k * 0.01),
          new THREE.Vector3(side * (0.122 + k * 0.004), 0.045 - k * 0.018, -0.04),
          new THREE.Vector3(side * (0.085 - k * 0.005), -0.045 - k * 0.016, -0.115),
        ]), 10, 0.014, 6, false)),
        hairMat,
      ));
    }
    const stache = new THREE.Mesh(registerGeo(new THREE.CapsuleGeometry(0.008, 0.044, 4, 8)), hairMat);
    stache.position.set(side * 0.028, -0.046, 0.118);
    stache.rotation.set(0, side * 0.35, Math.PI * 0.5 - side * 0.34);
    headGroup.add(stache);
  }

  const mouthCav = new THREE.Mesh(registerGeo(new THREE.SphereGeometry(0.055, 12, 10)), mouthDarkMat);
  mouthCav.scale.set(0.95, 0.9, 0.8);
  mouthCav.position.set(0, -0.072, 0.082);
  headGroup.add(mouthCav);

  const smallToothGeo = registerGeo(new THREE.ConeGeometry(0.0055, 0.018, 5));
  for (const tx of [-0.018, -0.006, 0.006, 0.018]) {
    const t = new THREE.Mesh(smallToothGeo, fangMat);
    t.position.set(tx, -0.062, 0.118);
    t.rotation.x = Math.PI;
    headGroup.add(t);
  }

  const fangGeo = registerGeo(new THREE.ConeGeometry(0.0078, 0.048, 7));
  const leftFang = new THREE.Mesh(fangGeo, fangMat);
  leftFang.position.set(-0.028, -0.05, 0.114);
  leftFang.rotation.x = Math.PI + 0.08;
  leftFang.scale.set(1, 0.12, 1);
  const rightFang = new THREE.Mesh(fangGeo, fangMat);
  rightFang.position.set(0.028, -0.05, 0.114);
  rightFang.rotation.x = Math.PI + 0.08;
  rightFang.scale.set(1, 0.12, 1);
  headGroup.add(leftFang, rightFang);

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.058, 0.036);
  headGroup.add(jawPivot);
  const chinMesh = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.09, 0.054, 0.095, 2, 2, 2)), skinMat);
  chinMesh.position.set(0, -0.042, 0.042);
  jawPivot.add(chinMesh);
  for (const tx of [-0.022, -0.011, 0, 0.011, 0.022]) {
    const lt = new THREE.Mesh(smallToothGeo, fangMat);
    lt.position.set(tx, -0.014, 0.08);
    jawPivot.add(lt);
  }

  // 5. Arms, Walking Cane & Timmy's Serrated Steak Knife
  const upperArmGeo = registerGeo(new THREE.CylinderGeometry(0.068, 0.056, 0.36, 12));
  const forearmGeo = registerGeo(new THREE.CylinderGeometry(0.055, 0.046, 0.34, 12));
  const cuffGeo = registerGeo(new THREE.CylinderGeometry(0.048, 0.047, 0.045, 12));
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.52, -0.005);
    const upper = new THREE.Mesh(upperArmGeo, coatMat);
    upper.position.y = -0.17;
    upper.castShadow = true;
    const elbow = new THREE.Group();
    elbow.position.y = -0.35;
    const fore = new THREE.Mesh(forearmGeo, coatMat);
    fore.position.y = -0.16;
    fore.castShadow = true;
    const shirtCuff = new THREE.Mesh(cuffGeo, shirtMat);
    shirtCuff.position.y = -0.335;
    const hand = createGentlemanHand(side, skinMat, fangMat, registerGeo);
    hand.position.set(0, -0.36, 0.008);
    elbow.add(fore, shirtCuff, hand);
    shoulder.add(upper, elbow);
    return { shoulder, elbow, hand };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  spinePivot.add(leftArm.shoulder, rightArm.shoulder);

  const caneGroup = new THREE.Group();
  caneGroup.position.set(0.01, -0.42, 0.04);
  caneGroup.rotation.x = 0.22;
  const caneShaft = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.014, 0.011, 0.96, 10)), walnutMat);
  caneShaft.position.y = -0.45;
  caneShaft.castShadow = true;
  const caneTip = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.012, 0.009, 0.055, 10)), silverMat);
  caneTip.position.y = -0.94;
  const caneHandle = new THREE.Mesh(registerGeo(new THREE.CapsuleGeometry(0.022, 0.085, 6, 10)), silverMat);
  caneHandle.rotation.x = Math.PI * 0.5;
  caneHandle.position.set(0, 0.03, 0.018);
  caneGroup.add(caneShaft, caneTip, caneHandle);
  rightArm.elbow.add(caneGroup);

  const knifeGroup = new THREE.Group();
  knifeGroup.position.set(0.0, -0.44, 0.05);
  knifeGroup.rotation.set(1.42, 0.15, -0.2);
  knifeGroup.visible = false;
  const kHandle = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.022, 0.125, 0.018)), walnutMat);
  kHandle.position.y = -0.02;
  const kBlade = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.024, 0.165, 0.004)), steelBladeMat);
  kBlade.position.y = 0.125;
  const kTip = new THREE.Mesh(registerGeo(new THREE.ConeGeometry(0.014, 0.048, 4)), steelBladeMat);
  kTip.scale.set(0.85, 1, 0.22);
  kTip.position.y = 0.23;
  const kBlood = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.025, 0.085, 0.0055)), bloodMat);
  kBlood.position.y = 0.165;
  knifeGroup.add(kHandle, kBlade, kTip, kBlood);
  rightArm.elbow.add(knifeGroup);

  const palmWound = new THREE.Mesh(registerGeo(new THREE.SphereGeometry(0.024, 8, 8)), bloodMat);
  palmWound.scale.set(1.1, 1.2, 0.45);
  palmWound.position.set(0, -0.048, 0.016);
  palmWound.visible = false;
  leftArm.hand.add(palmWound);

  let morph = 1;
  const cleanSkinCol = new THREE.Color(0xd0bfb2);
  const vampireSkinCol = new THREE.Color(0xc2c0c8);
  const cleanIrisCol = new THREE.Color(0x1e1a1b);
  const vampireIrisCol = new THREE.Color(0x9a1119);

  function update(elapsed, dt = 0.016, mode = 'idle', targetVampire = 1) {
    morph = THREE.MathUtils.damp(morph, targetVampire, 4.2, dt);
    const isVamp = morph > 0.35;
    throatWoundMesh.visible = isVamp;
    bloodDripsGroup.visible = isVamp;
    palmWound.visible = isVamp;
    caneGroup.visible = morph < 0.5;
    knifeGroup.visible = morph >= 0.5;

    const targetTex = isVamp ? textures.shirtBloodMap : textures.shirtCleanMap;
    if (shirtMat.map !== targetTex) {
      shirtMat.map = targetTex;
      shirtMat.needsUpdate = true;
    }

    skinMat.color.lerpColors(cleanSkinCol, vampireSkinCol, morph);
    eyeIrisMat.color.lerpColors(cleanIrisCol, vampireIrisCol, morph);
    eyeIrisMat.emissiveIntensity = morph * 1.65;

    root.scale.set(
      THREE.MathUtils.lerp(0.96, 1.07, morph),
      THREE.MathUtils.lerp(0.95, 1.11, morph),
      THREE.MathUtils.lerp(0.96, 1.06, morph),
    );
    collarLeft.rotation.z = THREE.MathUtils.lerp(0.24, 0.04, morph);
    collarRight.rotation.z = THREE.MathUtils.lerp(-0.24, -0.04, morph);
    collarLeft.scale.y = THREE.MathUtils.lerp(0.9, 1.28, morph);
    collarRight.scale.y = THREE.MathUtils.lerp(0.9, 1.28, morph);

    const fangScale = THREE.MathUtils.lerp(0.1, 1.25, Math.max(0, (morph - 0.15) / 0.85));
    const fangY = THREE.MathUtils.lerp(-0.048, -0.072, morph);
    leftFang.scale.set(1, fangScale, 1);
    rightFang.scale.set(1, fangScale, 1);
    leftFang.position.y = fangY;
    rightFang.position.y = fangY;

    const baseSpineX = THREE.MathUtils.lerp(0.26, -0.05, morph);
    const baseNeckX = THREE.MathUtils.lerp(-0.18, 0.06, morph);

    if (mode === 'statue') {
      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, 0, 5, dt);
      spinePivot.rotation.x = THREE.MathUtils.damp(spinePivot.rotation.x, baseSpineX, 6, dt);
      neckPivot.rotation.x = THREE.MathUtils.damp(neckPivot.rotation.x, baseNeckX, 6, dt);
      headGroup.rotation.set(0, 0, 0);
      jawPivot.rotation.x = THREE.MathUtils.damp(jawPivot.rotation.x, morph * 0.34, 6, dt);
      leftArm.shoulder.rotation.set(THREE.MathUtils.lerp(0.18, -0.14, morph), 0, THREE.MathUtils.lerp(-0.06, -0.16, morph));
      leftArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.28, -0.68, morph);
      rightArm.shoulder.rotation.set(THREE.MathUtils.lerp(-0.22, -0.32, morph), 0, THREE.MathUtils.lerp(0.06, 0.18, morph));
      rightArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.42, -0.78, morph);
      return;
    }

    const isRoar = mode === 'roar';
    if (mode === 'turntable') root.rotation.y += dt * 0.42;
    else root.rotation.y = THREE.MathUtils.damp(root.rotation.y, 0, 4, dt);

    const breath = Math.sin(elapsed * THREE.MathUtils.lerp(2.4, 1.35, morph));
    const laughPulse = isRoar ? 0.5 + 0.5 * Math.sin(elapsed * 4.2) : 0;

    spinePivot.rotation.x = THREE.MathUtils.damp(
      spinePivot.rotation.x,
      baseSpineX + breath * THREE.MathUtils.lerp(0.025, 0.012, morph) - (isRoar ? 0.08 * laughPulse : 0),
      6,
      dt,
    );
    neckPivot.rotation.x = THREE.MathUtils.damp(neckPivot.rotation.x, baseNeckX, 6, dt);
    headGroup.rotation.x = THREE.MathUtils.damp(
      headGroup.rotation.x,
      isRoar ? THREE.MathUtils.lerp(-0.06, -0.26 * laughPulse, Math.max(morph, 0.6)) : breath * 0.02,
      6,
      dt,
    );
    headGroup.rotation.y = THREE.MathUtils.damp(
      headGroup.rotation.y,
      isRoar ? Math.sin(elapsed * 1.4) * 0.16 : Math.sin(elapsed * 0.55) * 0.09,
      6,
      dt,
    );
    jawPivot.rotation.x = THREE.MathUtils.damp(
      jawPivot.rotation.x,
      isRoar ? 0.24 + laughPulse * 0.34 + Math.sin(elapsed * 14) * 0.03 : morph * 0.26 + Math.max(0, breath) * 0.04,
      8,
      dt,
    );

    const tremor = (1 - morph) * Math.sin(elapsed * 11) * 0.008;
    leftArm.shoulder.rotation.x = THREE.MathUtils.damp(leftArm.shoulder.rotation.x, THREE.MathUtils.lerp(0.18, -0.26 - (isRoar ? 0.24 * laughPulse : 0), morph), 5, dt);
    leftArm.shoulder.rotation.z = THREE.MathUtils.damp(leftArm.shoulder.rotation.z, THREE.MathUtils.lerp(-0.05, -0.18, morph), 5, dt);
    leftArm.elbow.rotation.x = THREE.MathUtils.damp(leftArm.elbow.rotation.x, THREE.MathUtils.lerp(-0.26, -0.74, morph), 5, dt);
    rightArm.shoulder.rotation.x = THREE.MathUtils.damp(rightArm.shoulder.rotation.x, THREE.MathUtils.lerp(-0.2 + tremor, -0.38 - (isRoar ? 0.28 * laughPulse : 0), morph), 5, dt);
    rightArm.shoulder.rotation.z = THREE.MathUtils.damp(rightArm.shoulder.rotation.z, THREE.MathUtils.lerp(0.05, 0.16, morph), 5, dt);
    rightArm.elbow.rotation.x = THREE.MathUtils.damp(rightArm.elbow.rotation.x, THREE.MathUtils.lerp(-0.42, -0.86, morph), 5, dt);
  }

  return {
    root, spinePivot, headGroup, jawPivot, leftFang, rightFang,
    caneGroup, knifeGroup, update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      if (!options.textures) textures.dispose();
    },
  };
}
