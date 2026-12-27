// krampusCharacter.js — Exact 1:1 Procedural Three.js Krampus 3D Character
// Dependencies: three (r160+)
// Zero external textures or model files required — 100% procedural PBR & geometry.
//
// Quick Usage:
//   import * as THREE from 'three';
//   import { createKrampusCharacter } from './krampus.js';
//
//   const krampus = createKrampusCharacter({ maxAnisotropy: renderer.capabilities.getMaxAnisotropy() });
//   scene.add(krampus.root);
//
//   // Inside your requestAnimationFrame loop:
//   krampus.update(elapsedSeconds, deltaSeconds, 'idle'); // 'idle' | 'roar' | 'turntable' | 'statue'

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
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

function finalizeTexture(canvas, isColor, anisotropy, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, anisotropy);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createKrampusTextures(maxAnisotropy = 4) {
  const created = [];
  const register = (tex) => {
    created.push(tex);
    return tex;
  };

  // 1. Weathered Crimson Cloak Fabric (Albedo + Bump)
  const [cloakC, cloakCtx] = makeCanvas(512);
  const [cloakBC, cloakBCtx] = makeCanvas(512);
  {
    const rand = mulberry32(101);
    cloakCtx.fillStyle = '#4e1a1c';
    cloakCtx.fillRect(0, 0, 512, 512);
    cloakBCtx.fillStyle = '#787878';
    cloakBCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 140; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 24 + rand() * 88;
      const grad = cloakCtx.createRadialGradient(x, y, 2, x, y, r);
      const dark = rand() > 0.42;
      grad.addColorStop(
        0,
        dark
          ? `rgba(26, 12, 12, ${0.18 + rand() * 0.28})`
          : `rgba(116, 40, 42, ${0.14 + rand() * 0.2})`,
      );
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      cloakCtx.fillStyle = grad;
      cloakCtx.fillRect(x - r, y - r, r * 2, r * 2);

      const bGrad = cloakBCtx.createRadialGradient(x, y, 2, x, y, r);
      const shade = dark ? 95 : 155;
      bGrad.addColorStop(0, `rgba(${shade},${shade},${shade},0.22)`);
      bGrad.addColorStop(1, 'rgba(120,120,120,0)');
      cloakBCtx.fillStyle = bGrad;
      cloakBCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    for (let y = 0; y < 512; y += 3) {
      const a = 0.05 + rand() * 0.06;
      cloakCtx.fillStyle = rand() > 0.5 ? `rgba(255,215,205,${a * 0.45})` : `rgba(12,4,4,${a})`;
      cloakCtx.fillRect(0, y, 512, 1.5);
      cloakBCtx.fillStyle = y % 6 === 0 ? 'rgba(180,180,180,0.18)' : 'rgba(65,65,65,0.18)';
      cloakBCtx.fillRect(0, y, 512, 1.5);
    }
    for (let x = 0; x < 512; x += 3) {
      const a = 0.05 + rand() * 0.05;
      cloakCtx.fillStyle = rand() > 0.5 ? `rgba(255,210,200,${a * 0.35})` : `rgba(10,3,3,${a})`;
      cloakCtx.fillRect(x, 0, 1.5, 512);
      cloakBCtx.fillStyle = x % 6 === 0 ? 'rgba(170,170,170,0.15)' : 'rgba(70,70,70,0.15)';
      cloakBCtx.fillRect(x, 0, 1.5, 512);
    }

    cloakCtx.strokeStyle = 'rgba(22, 10, 10, 0.55)';
    cloakCtx.lineWidth = 2;
    cloakBCtx.strokeStyle = 'rgba(40, 40, 40, 0.65)';
    cloakBCtx.lineWidth = 2.5;
    for (let s = 0; s < 5; s++) {
      const sx = 64 + s * 96;
      const dx = (rand() - 0.5) * 28;
      cloakCtx.beginPath();
      cloakCtx.moveTo(sx, 0);
      cloakCtx.lineTo(sx + dx, 512);
      cloakCtx.stroke();
      cloakBCtx.beginPath();
      cloakBCtx.moveTo(sx, 0);
      cloakBCtx.lineTo(sx + dx, 512);
      cloakBCtx.stroke();
    }

    const grime = cloakCtx.createLinearGradient(0, 340, 0, 512);
    grime.addColorStop(0, 'rgba(30, 22, 18, 0)');
    grime.addColorStop(1, 'rgba(24, 18, 16, 0.55)');
    cloakCtx.fillStyle = grime;
    cloakCtx.fillRect(0, 340, 512, 172);
  }
  const cloakMap = register(finalizeTexture(cloakC, true, maxAnisotropy, 2, 2));
  const cloakBump = register(finalizeTexture(cloakBC, false, maxAnisotropy, 2, 2));

  // 2. Shaggy Ash-Cream Fur & Beard Strands (Albedo + Bump)
  const [furC, furCtx] = makeCanvas(512);
  const [furBC, furBCtx] = makeCanvas(512);
  {
    const rand = mulberry32(202);
    furCtx.fillStyle = '#5c554c';
    furCtx.fillRect(0, 0, 512, 512);
    furBCtx.fillStyle = '#383838';
    furBCtx.fillRect(0, 0, 512, 512);

    const tones = ['#cec6b8', '#b8afa0', '#8f8679', '#ddd6c8', '#70685d', '#e4dfd3'];
    for (let i = 0; i < 2400; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const len = 26 + rand() * 72;
      const drift = (rand() - 0.5) * 18;
      const w = 1.2 + rand() * 3.4;
      const col = tones[Math.floor(rand() * tones.length)];

      furCtx.strokeStyle = col;
      furCtx.lineWidth = w;
      furCtx.lineCap = 'round';
      furCtx.beginPath();
      furCtx.moveTo(x, y);
      furCtx.quadraticCurveTo(x + drift * 0.5, y + len * 0.5, x + drift, y + len);
      furCtx.stroke();

      const lum = Math.floor(110 + rand() * 140);
      furBCtx.strokeStyle = `rgb(${lum},${lum},${lum})`;
      furBCtx.lineWidth = w * 0.9;
      furBCtx.lineCap = 'round';
      furBCtx.beginPath();
      furBCtx.moveTo(x, y);
      furBCtx.quadraticCurveTo(x + drift * 0.5, y + len * 0.5, x + drift, y + len);
      furBCtx.stroke();
    }
  }
  const furMap = register(finalizeTexture(furC, true, maxAnisotropy, 2, 2));
  const furBump = register(finalizeTexture(furBC, false, maxAnisotropy, 2, 2));

  // 3. Annulated Goat/Ram Horn Texture (Albedo + Bump)
  const [hornC, hornCtx] = makeCanvas(512);
  const [hornBC, hornBCtx] = makeCanvas(512);
  {
    const rand = mulberry32(303);
    const baseGrad = hornCtx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0, '#2a211a');
    baseGrad.addColorStop(0.55, '#594838');
    baseGrad.addColorStop(0.9, '#7a6854');
    baseGrad.addColorStop(1, '#342920');
    hornCtx.fillStyle = baseGrad;
    hornCtx.fillRect(0, 0, 512, 512);
    hornBCtx.fillStyle = '#808080';
    hornBCtx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 14) {
      const bandGrad = hornCtx.createLinearGradient(0, y, 0, y + 14);
      bandGrad.addColorStop(0, 'rgba(20,14,10,0.65)');
      bandGrad.addColorStop(0.45, 'rgba(175,152,126,0.34)');
      bandGrad.addColorStop(1, 'rgba(20,14,10,0.55)');
      hornCtx.fillStyle = bandGrad;
      hornCtx.fillRect(0, y, 512, 14);

      const bGrad = hornBCtx.createLinearGradient(0, y, 0, y + 14);
      bGrad.addColorStop(0, '#202020');
      bGrad.addColorStop(0.5, '#f0f0f0');
      bGrad.addColorStop(1, '#282828');
      hornBCtx.fillStyle = bGrad;
      hornBCtx.fillRect(0, y, 512, 14);
    }

    for (let i = 0; i < 220; i++) {
      const x = rand() * 512;
      hornCtx.strokeStyle = rand() > 0.5 ? 'rgba(18,12,8,0.28)' : 'rgba(190,170,145,0.16)';
      hornCtx.lineWidth = 1 + rand() * 1.5;
      hornCtx.beginPath();
      hornCtx.moveTo(x, 0);
      hornCtx.lineTo(x + (rand() - 0.5) * 14, 512);
      hornCtx.stroke();
    }
  }
  const hornMap = register(finalizeTexture(hornC, true, maxAnisotropy, 1, 2));
  const hornBump = register(finalizeTexture(hornBC, false, maxAnisotropy, 1, 2));

  // 4. Gaunt Pale Demon Skin (Albedo + Bump)
  const [skinC, skinCtx] = makeCanvas(512);
  const [skinBC, skinBCtx] = makeCanvas(512);
  {
    const rand = mulberry32(404);
    skinCtx.fillStyle = '#978786';
    skinCtx.fillRect(0, 0, 512, 512);
    skinBCtx.fillStyle = '#808080';
    skinBCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 160; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 12 + rand() * 54;
      const g = skinCtx.createRadialGradient(x, y, 1, x, y, r);
      const isPlum = rand() > 0.55;
      g.addColorStop(0, isPlum ? 'rgba(84, 52, 58, 0.22)' : 'rgba(180, 168, 162, 0.16)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      skinCtx.fillStyle = g;
      skinCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    for (let i = 0; i < 900; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const len = 8 + rand() * 26;
      const ang = (rand() - 0.5) * 0.7;
      skinCtx.strokeStyle = 'rgba(42, 28, 30, 0.16)';
      skinCtx.lineWidth = 0.8 + rand() * 1.1;
      skinCtx.beginPath();
      skinCtx.moveTo(x, y);
      skinCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      skinCtx.stroke();

      skinBCtx.strokeStyle = rand() > 0.5 ? 'rgba(55,55,55,0.35)' : 'rgba(175,175,175,0.28)';
      skinBCtx.lineWidth = 1;
      skinBCtx.beginPath();
      skinBCtx.moveTo(x, y);
      skinBCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      skinBCtx.stroke();
    }
  }
  const skinMap = register(finalizeTexture(skinC, true, maxAnisotropy, 1, 1));
  const skinBump = register(finalizeTexture(skinBC, false, maxAnisotropy, 1, 1));

  // 5. Pitted Rusted Iron (Albedo + Bump)
  const [ironC, ironCtx] = makeCanvas(256);
  const [ironBC, ironBCtx] = makeCanvas(256);
  {
    const rand = mulberry32(505);
    ironCtx.fillStyle = '#33363b';
    ironCtx.fillRect(0, 0, 256, 256);
    ironBCtx.fillStyle = '#888888';
    ironBCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 180; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 6 + rand() * 26;
      const g = ironCtx.createRadialGradient(x, y, 1, x, y, r);
      const rust = rand() > 0.45;
      g.addColorStop(0, rust ? 'rgba(110, 56, 30, 0.42)' : 'rgba(22, 24, 28, 0.45)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ironCtx.fillStyle = g;
      ironCtx.fillRect(x - r, y - r, r * 2, r * 2);

      ironBCtx.fillStyle = rust ? 'rgba(50,50,50,0.45)' : 'rgba(165,165,165,0.35)';
      ironBCtx.beginPath();
      ironBCtx.arc(x, y, r * 0.35, 0, Math.PI * 2);
      ironBCtx.fill();
    }
  }
  const ironMap = register(finalizeTexture(ironC, true, maxAnisotropy, 2, 2));
  const ironBump = register(finalizeTexture(ironBC, false, maxAnisotropy, 2, 2));

  // 6. Woven Wicker Basket (Albedo + Bump)
  const [wickerC, wickerCtx] = makeCanvas(256);
  const [wickerBC, wickerBCtx] = makeCanvas(256);
  {
    const rand = mulberry32(606);
    wickerCtx.fillStyle = '#3a2a1c';
    wickerCtx.fillRect(0, 0, 256, 256);
    wickerBCtx.fillStyle = '#242424';
    wickerBCtx.fillRect(0, 0, 256, 256);

    const step = 16;
    for (let row = 0; row < 256 / step; row++) {
      for (let col = 0; col < 256 / step; col++) {
        const x = col * step;
        const y = row * step;
        const horiz = (row + col) % 2 === 0;
        const shade = Math.floor(110 + rand() * 35);
        wickerCtx.fillStyle = horiz
          ? `rgb(${shade}, ${Math.floor(shade * 0.78)}, ${Math.floor(shade * 0.54)})`
          : `rgb(${Math.floor(shade * 0.82)}, ${Math.floor(shade * 0.64)}, ${Math.floor(shade * 0.44)})`;
        if (horiz) {
          wickerCtx.fillRect(x + 1, y + 2, step - 2, step - 4);
          wickerBCtx.fillStyle = '#d8d8d8';
          wickerBCtx.fillRect(x + 1, y + 3, step - 2, step - 6);
        } else {
          wickerCtx.fillRect(x + 2, y + 1, step - 4, step - 2);
          wickerBCtx.fillStyle = '#a8a8a8';
          wickerBCtx.fillRect(x + 3, y + 1, step - 6, step - 2);
        }
      }
    }
  }
  const wickerMap = register(finalizeTexture(wickerC, true, maxAnisotropy, 3, 2));
  const wickerBump = register(finalizeTexture(wickerBC, false, maxAnisotropy, 3, 2));

  return {
    cloakMap,
    cloakBump,
    furMap,
    furBump,
    hornMap,
    hornBump,
    skinMap,
    skinBump,
    ironMap,
    ironBump,
    wickerMap,
    wickerBump,
    dispose: () => created.forEach((t) => t.dispose()),
  };
}

function createAnnulatedHornGeometry(curve, tubularSegments, radialSegments, baseRadius, tipRadius, ridgeCount, ridgeDepth) {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions = [];
  const uvs = [];
  const indices = [];
  const pt = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pt);
    normal.copy(frames.normals[i]);
    binormal.copy(frames.binormals[i]);

    const taper = Math.pow(1 - t, 0.82);
    const baseR = THREE.MathUtils.lerp(tipRadius, baseRadius, taper);
    const ridgeFade = Math.sin(Math.min(1, t * 1.12) * Math.PI);
    const ridgeWave = Math.sin(t * Math.PI * 2 * ridgeCount);
    const ridge = (ridgeWave * 0.5 + 0.5) * ridgeDepth * baseR * (0.35 + 0.65 * ridgeFade);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(v);
      const sin = Math.sin(v);
      const rx = (baseR + ridge) * (1.06 + 0.08 * Math.cos(v * 2));
      const ry = (baseR + ridge) * 0.86;
      vertex
        .copy(pt)
        .addScaledVector(normal, cos * rx)
        .addScaledVector(binormal, sin * ry);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(j / radialSegments, t * 4);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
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

function createSculptedCloakGeometry() {
  const heightSegs = 44;
  const radialSegs = 56;
  const positions = [];
  const uvs = [];
  const indices = [];
  const startAngle = 0.24;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const y = THREE.MathUtils.lerp(0.015, 2.38, v);
    let radiusX, radiusZ, centerZ;

    if (v < 0.18) {
      const k = v / 0.18;
      radiusX = THREE.MathUtils.lerp(0.92, 0.62, Math.pow(k, 0.72));
      radiusZ = THREE.MathUtils.lerp(0.98, 0.64, Math.pow(k, 0.72));
      centerZ = THREE.MathUtils.lerp(-0.28, -0.14, k);
    } else if (v < 0.72) {
      const k = (v - 0.18) / 0.54;
      radiusX = THREE.MathUtils.lerp(0.62, 0.68, Math.sin(k * Math.PI * 0.85));
      radiusZ = THREE.MathUtils.lerp(0.64, 0.62, k);
      centerZ = THREE.MathUtils.lerp(-0.14, -0.12, k);
    } else {
      const k = (v - 0.72) / 0.28;
      radiusX = THREE.MathUtils.lerp(0.66, 0.12, Math.pow(k, 1.35));
      radiusZ = THREE.MathUtils.lerp(0.62, 0.16, Math.pow(k, 1.3));
      centerZ = THREE.MathUtils.lerp(-0.12, -0.05, k);
    }

    const slitOpen = v > 0.86 ? THREE.MathUtils.lerp(1, 0.08, (v - 0.86) / 0.14) : 1;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const angle = THREE.MathUtils.lerp(
        startAngle * slitOpen,
        Math.PI * 2 - startAngle * slitOpen,
        u,
      );
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      const backWeight = Math.max(0, -cosA);
      const trainFlare = Math.pow(1 - v, 2.4) * backWeight * 0.62;
      const hunchBulge = Math.exp(-Math.pow((v - 0.82) / 0.16, 2)) * backWeight * 0.24;
      const fold1 = Math.sin(angle * 7 + v * 2.4) * 0.055 * (1 - v * 0.45);
      const fold2 = Math.cos(angle * 13 - v * 3.8) * 0.028 * (1 - v * 0.35);
      const fold3 = Math.sin(angle * 3 + v * 1.1) * 0.035;
      const folds = fold1 + fold2 + fold3;

      const x = sinA * (radiusX + folds + trainFlare * 0.32);
      let z = centerZ + cosA * (radiusZ + folds) - trainFlare - hunchBulge;
      if (v > 0.78 && cosA > 0) {
        z += ((v - 0.78) / 0.22) * cosA * 0.22;
      }
      const hemRipple = v < 0.08 ? Math.abs(Math.sin(angle * 9)) * 0.035 * (1 - v / 0.08) : 0;

      positions.push(x, y + hemRipple, z);
      uvs.push(u * 2.5, v * 2.2);
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * stride + ix;
      const b = iy * stride + (ix + 1);
      const c = (iy + 1) * stride + (ix + 1);
      const d = (iy + 1) * stride + ix;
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

function createHairLockGeometry(curve, baseRadius, segments = 14, radial = 6) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const uvs = [];
  const indices = [];
  const pt = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    const r = baseRadius * Math.pow(1 - t, 0.92) * (0.85 + 0.15 * Math.sin(t * 14));
    for (let j = 0; j <= radial; j++) {
      const ang = (j / radial) * Math.PI * 2;
      vertex
        .copy(pt)
        .addScaledVector(frames.normals[i], Math.cos(ang) * r * 1.25)
        .addScaledVector(frames.binormals[i], Math.sin(ang) * r * 0.72);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(j / radial, t * 2);
    }
  }

  const stride = radial + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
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

function createDrapedSleeveGeometry(side) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.14, -0.22, 0.2),
    new THREE.Vector3(side * 0.16, -0.48, 0.36),
    new THREE.Vector3(side * 0.08, -0.66, 0.42),
  ]);
  const segments = 18;
  const radial = 16;
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const uvs = [];
  const indices = [];
  const pt = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    const r = THREE.MathUtils.lerp(0.17, 0.27, Math.pow(t, 0.75));
    for (let j = 0; j <= radial; j++) {
      const ang = (j / radial) * Math.PI * 2;
      const droop = Math.sin(ang) < 0 ? Math.abs(Math.sin(ang)) * 0.16 * t : 0;
      const pleat = Math.sin(ang * 5 + t * 4) * 0.018;
      vertex
        .copy(pt)
        .addScaledVector(frames.normals[i], Math.cos(ang) * (r + pleat))
        .addScaledVector(frames.binormals[i], Math.sin(ang) * (r + pleat));
      vertex.y -= droop;
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(j / radial, t * 1.6);
    }
  }

  const stride = radial + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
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

function createGnarledHand(side, skinMat, clawMat, registerGeo) {
  const hand = new THREE.Group();
  hand.name = side === -1 ? 'KrampusLeftHand' : 'KrampusRightHand';

  const forearm = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.052, 0.068, 0.28, 10)), skinMat);
  forearm.position.set(0, 0.12, -0.06);
  forearm.rotation.x = 0.62;
  forearm.castShadow = true;
  hand.add(forearm);

  const palmGeo = registerGeo(new THREE.BoxGeometry(0.115, 0.042, 0.14, 2, 2, 2));
  const pPos = palmGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const y = pPos.getY(i);
    const z = pPos.getZ(i);
    const arch = 1 - Math.abs(x) * 2.2;
    pPos.setY(i, y + arch * 0.012);
    pPos.setX(i, x * (z > 0 ? 1.06 : 0.85));
  }
  palmGeo.computeVertexNormals();
  const palm = new THREE.Mesh(palmGeo, skinMat);
  palm.position.set(0, -0.01, 0.06);
  palm.castShadow = true;
  hand.add(palm);

  const knuckleGeo = registerGeo(new THREE.SphereGeometry(0.016, 8, 8));
  const phalanxGeo = registerGeo(new THREE.CylinderGeometry(0.011, 0.014, 0.085, 8));
  const distPhalanxGeo = registerGeo(new THREE.CylinderGeometry(0.007, 0.011, 0.072, 8));
  const clawGeo = registerGeo(new THREE.ConeGeometry(0.0085, 0.095, 7));

  const fingerSpecs = [
    { x: -side * 0.058, z: 0.045, splayY: -side * 0.55, curl1: 0.45, curl2: 0.65, scale: 0.88 },
    { x: -side * 0.042, z: 0.125, splayY: -side * 0.16, curl1: 0.36, curl2: 0.58, scale: 1.12 },
    { x: -side * 0.012, z: 0.132, splayY: -side * 0.02, curl1: 0.44, curl2: 0.68, scale: 1.24 },
    { x: side * 0.022, z: 0.124, splayY: side * 0.1, curl1: 0.54, curl2: 0.74, scale: 1.12 },
    { x: side * 0.05, z: 0.106, splayY: side * 0.24, curl1: 0.62, curl2: 0.82, scale: 0.94 },
  ];

  for (const spec of fingerSpecs) {
    const fRoot = new THREE.Group();
    fRoot.position.set(spec.x, -0.005, spec.z);
    fRoot.rotation.y = spec.splayY;

    const kn1 = new THREE.Mesh(knuckleGeo, skinMat);
    kn1.scale.setScalar(spec.scale);
    fRoot.add(kn1);

    const seg1 = new THREE.Group();
    seg1.rotation.x = Math.PI * 0.5 + spec.curl1;
    const m1 = new THREE.Mesh(phalanxGeo, skinMat);
    m1.scale.set(spec.scale * 0.9, spec.scale, spec.scale * 0.9);
    m1.position.y = 0.042 * spec.scale;
    m1.castShadow = true;
    seg1.add(m1);

    const seg2 = new THREE.Group();
    seg2.position.y = 0.084 * spec.scale;
    seg2.rotation.x = spec.curl2;

    const kn2 = new THREE.Mesh(knuckleGeo, skinMat);
    kn2.scale.setScalar(spec.scale * 0.82);
    seg2.add(kn2);

    const m2 = new THREE.Mesh(distPhalanxGeo, skinMat);
    m2.scale.set(spec.scale * 0.85, spec.scale, spec.scale * 0.85);
    m2.position.y = 0.036 * spec.scale;
    m2.castShadow = true;
    seg2.add(m2);

    const clawPivot = new THREE.Group();
    clawPivot.position.y = 0.072 * spec.scale;
    clawPivot.rotation.x = 0.52;
    const claw = new THREE.Mesh(clawGeo, clawMat);
    claw.scale.set(spec.scale, spec.scale * 1.15, spec.scale);
    claw.position.y = 0.045 * spec.scale;
    claw.castShadow = true;
    clawPivot.add(claw);

    seg2.add(clawPivot);
    seg1.add(seg2);
    fRoot.add(seg1);
    hand.add(fRoot);
  }

  return hand;
}

export function createKrampusCharacter(options = {}) {
  const showFolkloreProps = options.showFolkloreProps ?? true;
  const textures = options.textures ?? createKrampusTextures(options.maxAnisotropy ?? 4);

  const geometries = [];
  const materials = [];
  const registerGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const registerMat = (m) => {
    materials.push(m);
    return m;
  };

  // --- Physically-Based Materials ---
  const cloakMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x742528, map: textures.cloakMap, bumpMap: textures.cloakBump,
    bumpScale: 0.045, roughness: 0.88, metalness: 0.04, side: THREE.DoubleSide,
  }));
  const innerRobeMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x241315, map: textures.cloakMap, bumpMap: textures.cloakBump,
    bumpScale: 0.03, roughness: 0.94, metalness: 0.02,
  }));
  const furTrimMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0xd4ccbe, map: textures.furMap, bumpMap: textures.furBump,
    bumpScale: 0.055, roughness: 0.92, metalness: 0.0,
  }));
  const beardMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0xc2bcb2, map: textures.furMap, bumpMap: textures.furBump,
    bumpScale: 0.05, roughness: 0.9, metalness: 0.02,
  }));
  const hornMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x846f59, map: textures.hornMap, bumpMap: textures.hornBump,
    bumpScale: 0.06, roughness: 0.48, metalness: 0.08,
  }));
  const skinMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0xa49492, map: textures.skinMap, bumpMap: textures.skinBump,
    bumpScale: 0.032, roughness: 0.64, metalness: 0.03,
  }));
  const darkSocketMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x160d10, roughness: 0.95 }));
  const eyeScleraMat = registerMat(new THREE.MeshPhysicalMaterial({
    color: 0xdcd6c8, roughness: 0.14, clearcoat: 0.8, clearcoatRoughness: 0.1,
  }));
  const pupilMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x09080a, roughness: 0.1, metalness: 0.1 }));
  const fangMat = registerMat(new THREE.MeshStandardMaterial({ color: 0xe3dac2, roughness: 0.28, metalness: 0.04 }));
  const mouthInnerMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x2e090d, roughness: 0.55 }));
  const tongueMat = registerMat(new THREE.MeshPhysicalMaterial({
    color: 0x6b1822, roughness: 0.26, clearcoat: 0.72, clearcoatRoughness: 0.18,
  }));
  const clawMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.34, metalness: 0.18 }));
  const hoofMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x2e2620, map: textures.hornMap, bumpMap: textures.hornBump,
    bumpScale: 0.03, roughness: 0.42, metalness: 0.12,
  }));
  const chainIronMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x564c47, map: textures.ironMap, bumpMap: textures.ironBump,
    bumpScale: 0.04, roughness: 0.52, metalness: 0.84,
  }));
  const bellBrassMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0xb6924a, bumpMap: textures.ironBump, bumpScale: 0.015, roughness: 0.32, metalness: 0.9,
  }));
  const leatherMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x2b1d15, bumpMap: textures.skinBump, bumpScale: 0.025, roughness: 0.72, metalness: 0.08,
  }));
  const wickerMat = registerMat(new THREE.MeshStandardMaterial({
    color: 0x9b7e5c, map: textures.wickerMap, bumpMap: textures.wickerBump,
    bumpScale: 0.055, roughness: 0.86, side: THREE.DoubleSide,
  }));
  const birchMat = registerMat(new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.88, metalness: 0.02 }));

  const root = new THREE.Group();
  root.name = 'KrampusCharacter';
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'KrampusBody';
  root.add(bodyGroup);

  // 1. Cloven Goat Hooves & Ankles (y = 0)
  const hoofGroup = new THREE.Group();
  hoofGroup.name = 'ClovenHooves';
  const toeGeo = registerGeo(new THREE.ConeGeometry(0.068, 0.16, 8));
  const ankleGeo = registerGeo(new THREE.CylinderGeometry(0.075, 0.095, 0.36, 10));
  for (const side of [-1, 1]) {
    const foot = new THREE.Group();
    foot.position.set(side * 0.27, 0, side === 1 ? 0.34 : 0.22);
    foot.rotation.y = side * 0.26;
    for (const toeSide of [-1, 1]) {
      const toe = new THREE.Mesh(toeGeo, hoofMat);
      toe.scale.set(0.75, 1, 1.38);
      toe.position.set(toeSide * 0.044, 0.078, 0.045);
      toe.rotation.x = 0.22;
      toe.rotation.y = toeSide * 0.14;
      toe.castShadow = toe.receiveShadow = true;
      foot.add(toe);
    }
    const dew = new THREE.Mesh(toeGeo, hoofMat);
    dew.scale.set(0.35, 0.45, 0.45);
    dew.position.set(0, 0.12, -0.075);
    dew.rotation.x = -0.65;
    foot.add(dew);

    const leg = new THREE.Mesh(ankleGeo, innerRobeMat);
    leg.position.set(0, 0.26, -0.03);
    leg.rotation.x = -0.14;
    leg.castShadow = true;
    foot.add(leg);
    hoofGroup.add(foot);
  }
  bodyGroup.add(hoofGroup);

  // 2. Sweeping Crimson Mantle, Inner Tunic & Leather Belt
  const cloakMesh = new THREE.Mesh(registerGeo(createSculptedCloakGeometry()), cloakMat);
  cloakMesh.name = 'CrimsonCloak';
  cloakMesh.castShadow = cloakMesh.receiveShadow = true;
  bodyGroup.add(cloakMesh);

  const innerMesh = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.32, 0.56, 1.88, 18, 8)), innerRobeMat);
  innerMesh.position.set(0, 0.96, -0.04);
  innerMesh.scale.set(1, 1, 0.85);
  innerMesh.castShadow = innerMesh.receiveShadow = true;
  bodyGroup.add(innerMesh);

  const beltMesh = new THREE.Mesh(registerGeo(new THREE.TorusGeometry(0.41, 0.048, 10, 32)), leatherMat);
  beltMesh.position.set(0, 1.12, -0.01);
  beltMesh.rotation.x = Math.PI * 0.5 + 0.08;
  beltMesh.scale.set(1.04, 0.92, 1);
  beltMesh.castShadow = true;
  bodyGroup.add(beltMesh);

  const buckleMesh = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.14, 0.13, 0.04)), chainIronMat);
  buckleMesh.position.set(0, 1.11, 0.37);
  bodyGroup.add(buckleMesh);

  // 3. Shaggy Fur Hood Collar, Lapels & 340 Instanced Shaggy Fur Tufts
  const furTrimGroup = new THREE.Group();
  furTrimGroup.name = 'ShaggyFurTrim';
  const hoodArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 1.56, 0.34),
    new THREE.Vector3(-0.36, 1.92, 0.38),
    new THREE.Vector3(-0.24, 2.24, 0.32),
    new THREE.Vector3(0.0, 2.34, 0.28),
    new THREE.Vector3(0.24, 2.24, 0.32),
    new THREE.Vector3(0.36, 1.92, 0.38),
    new THREE.Vector3(0.34, 1.56, 0.34),
  ]);
  const hoodTube = new THREE.Mesh(registerGeo(new THREE.TubeGeometry(hoodArchCurve, 28, 0.125, 10, false)), furTrimMat);
  hoodTube.castShadow = hoodTube.receiveShadow = true;
  furTrimGroup.add(hoodTube);

  const lapelCurves = [];
  for (const side of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.33, 1.62, 0.34),
      new THREE.Vector3(side * 0.28, 1.15, 0.42),
      new THREE.Vector3(side * 0.31, 0.65, 0.46),
      new THREE.Vector3(side * 0.42, 0.22, 0.54),
      new THREE.Vector3(side * 0.58, 0.08, 0.46),
    ]);
    lapelCurves.push(c);
    const lapelMesh = new THREE.Mesh(registerGeo(new THREE.TubeGeometry(c, 22, 0.095, 9, false)), furTrimMat);
    lapelMesh.castShadow = lapelMesh.receiveShadow = true;
    furTrimGroup.add(lapelMesh);
  }

  const tuftGeo = registerGeo(new THREE.ConeGeometry(0.056, 0.19, 5));
  tuftGeo.translate(0, -0.07, 0);
  const tuftCount = 340;
  const furTufts = new THREE.InstancedMesh(tuftGeo, furTrimMat, tuftCount);
  furTufts.castShadow = furTufts.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const samplePt = new THREE.Vector3();
  const tintColor = new THREE.Color();
  let tuftIdx = 0;
  let seed = 918273;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const placeTuft = (pos, rotX, rotY, rotZ, scale) => {
    if (tuftIdx >= tuftCount) return;
    dummy.position.copy(pos);
    dummy.rotation.set(rotX, rotY, rotZ);
    dummy.scale.set(scale * (0.75 + nextRand() * 0.5), scale * (0.85 + nextRand() * 0.55), scale * 0.72);
    dummy.updateMatrix();
    furTufts.setMatrixAt(tuftIdx, dummy.matrix);
    const lum = 0.72 + nextRand() * 0.34;
    tintColor.setRGB(lum * 0.96, lum * 0.93, lum * 0.87);
    furTufts.setColorAt(tuftIdx, tintColor);
    tuftIdx++;
  };

  for (let i = 0; i < 125; i++) {
    const t = i / 124;
    hoodArchCurve.getPointAt(t, samplePt);
    samplePt.x += (nextRand() - 0.5) * 0.14;
    samplePt.y += (nextRand() - 0.5) * 0.11;
    samplePt.z += (nextRand() - 0.3) * 0.12;
    placeTuft(samplePt, 0.15 + (nextRand() - 0.5) * 0.5, (nextRand() - 0.5) * 2.2, (t - 0.5) * 0.9 + (nextRand() - 0.5) * 0.45, 0.85 + nextRand() * 0.45);
  }
  for (const curve of lapelCurves) {
    for (let i = 0; i < 65; i++) {
      curve.getPointAt(i / 64, samplePt);
      samplePt.x += (nextRand() - 0.5) * 0.12;
      samplePt.y += (nextRand() - 0.5) * 0.08;
      samplePt.z += (nextRand() - 0.3) * 0.1;
      placeTuft(samplePt, 0.18 + (nextRand() - 0.5) * 0.4, (nextRand() - 0.5) * 0.8, (nextRand() - 0.5) * 0.5, 0.85 + nextRand() * 0.5);
    }
  }
  while (tuftIdx < tuftCount) {
    const a = 0.25 + nextRand() * (Math.PI * 2 - 0.5);
    const backW = Math.max(0, -Math.cos(a));
    samplePt.set(Math.sin(a) * (0.9 + backW * 0.18), 0.1 + nextRand() * 0.08, -0.28 + Math.cos(a) * 0.95 - backW * 0.52);
    placeTuft(samplePt, 0.35, a, (nextRand() - 0.5) * 0.4, 0.78 + nextRand() * 0.42);
  }
  furTufts.instanceMatrix.needsUpdate = true;
  if (furTufts.instanceColor) furTufts.instanceColor.needsUpdate = true;
  furTufts.computeBoundingSphere();
  furTrimGroup.add(furTufts);
  bodyGroup.add(furTrimGroup);

  // 4. Sculpted Head, Towering Annulated Horns, Fanged Jaw & 28-Lock Beard
  const headGroup = new THREE.Group();
  headGroup.name = 'KrampusHead';
  headGroup.position.set(0, 1.9, 0.21);
  bodyGroup.add(headGroup);

  const skullGeo = registerGeo(new THREE.SphereGeometry(0.22, 24, 20));
  const sPos = skullGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    let x = sPos.getX(i);
    let y = sPos.getY(i) * 1.24;
    let z = sPos.getZ(i);
    x *= y < 0 ? 0.82 : 0.94;
    if (z > 0.08 && y > 0.0 && y < 0.1 && Math.abs(x) > 0.03 && Math.abs(x) < 0.14) z -= 0.042;
    if (z > 0.04 && y < -0.02 && y > -0.15 && Math.abs(x) > 0.065) { x *= 0.86; z -= 0.022; }
    if (z > 0.1 && y >= 0.09 && y < 0.17) z += 0.034;
    sPos.setXYZ(i, x, y, z);
  }
  skullGeo.computeVertexNormals();
  const skullMesh = new THREE.Mesh(skullGeo, skinMat);
  skullMesh.castShadow = skullMesh.receiveShadow = true;
  headGroup.add(skullMesh);

  const browGeo = registerGeo(new THREE.CapsuleGeometry(0.036, 0.11, 6, 10));
  const cheekGeo = registerGeo(new THREE.SphereGeometry(0.052, 12, 10));
  const socketGeo = registerGeo(new THREE.SphereGeometry(0.044, 10, 10));
  const eyeGeo = registerGeo(new THREE.SphereGeometry(0.026, 12, 12));
  const pupilGeo = registerGeo(new THREE.SphereGeometry(0.011, 8, 8));
  const earGeo = registerGeo(new THREE.ConeGeometry(0.042, 0.18, 7));

  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(browGeo, skinMat);
    brow.position.set(side * 0.072, 0.11, 0.185);
    brow.rotation.z = Math.PI * 0.5 - side * 0.34;
    brow.rotation.y = side * 0.25;
    brow.castShadow = true;
    headGroup.add(brow);

    const cheek = new THREE.Mesh(cheekGeo, skinMat);
    cheek.scale.set(1.1, 0.72, 0.88);
    cheek.position.set(side * 0.105, -0.01, 0.145);
    headGroup.add(cheek);

    const socket = new THREE.Mesh(socketGeo, darkSocketMat);
    socket.scale.set(1.15, 0.85, 0.6);
    socket.position.set(side * 0.072, 0.055, 0.168);
    headGroup.add(socket);

    const eye = new THREE.Mesh(eyeGeo, eyeScleraMat);
    eye.position.set(side * 0.072, 0.055, 0.182);
    headGroup.add(eye);

    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(side * 0.071, 0.053, 0.203);
    headGroup.add(pupil);

    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.23, 0.04, 0.02);
    ear.rotation.z = -side * 1.18;
    ear.rotation.y = -side * 0.35;
    ear.scale.set(0.65, 1, 0.42);
    headGroup.add(ear);

    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.135, 0.2, 0.05),
      new THREE.Vector3(side * 0.26, 0.56, -0.04),
      new THREE.Vector3(side * 0.44, 0.94, -0.14),
      new THREE.Vector3(side * 0.49, 1.24, -0.04),
      new THREE.Vector3(side * 0.34, 1.32, 0.14),
      new THREE.Vector3(side * 0.22, 1.18, 0.22),
    ]);
    const hornMesh = new THREE.Mesh(
      registerGeo(createAnnulatedHornGeometry(hornCurve, 48, 14, 0.088, 0.008, 22, 0.22)),
      hornMat,
    );
    hornMesh.castShadow = hornMesh.receiveShadow = true;
    headGroup.add(hornMesh);
  }

  const noseMesh = new THREE.Mesh(
    registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0.19),
      new THREE.Vector3(0, 0.01, 0.255),
      new THREE.Vector3(0, -0.048, 0.245),
      new THREE.Vector3(0, -0.058, 0.195),
    ]), 12, 0.026, 8, false)),
    skinMat,
  );
  noseMesh.scale.set(0.92, 1, 1);
  noseMesh.castShadow = true;
  headGroup.add(noseMesh);

  const cavity = new THREE.Mesh(registerGeo(new THREE.SphereGeometry(0.11, 14, 12)), mouthInnerMat);
  cavity.scale.set(0.86, 1.15, 0.92);
  cavity.position.set(0, -0.14, 0.115);
  headGroup.add(cavity);

  const upperLip = new THREE.Mesh(registerGeo(new THREE.TorusGeometry(0.072, 0.022, 8, 16, Math.PI)), skinMat);
  upperLip.position.set(0, -0.105, 0.18);
  upperLip.rotation.x = 0.25;
  headGroup.add(upperLip);

  const fangGeo = registerGeo(new THREE.ConeGeometry(0.011, 0.056, 6));
  const upperFangOffsets = [
    { x: -0.048, z: 0.19, len: 1.25 },
    { x: -0.024, z: 0.205, len: 0.72 },
    { x: 0.0, z: 0.209, len: 0.65 },
    { x: 0.024, z: 0.205, len: 0.72 },
    { x: 0.048, z: 0.19, len: 1.25 },
  ];
  for (const f of upperFangOffsets) {
    const fang = new THREE.Mesh(fangGeo, fangMat);
    fang.position.set(f.x, -0.118, f.z);
    fang.rotation.x = Math.PI + 0.12;
    fang.scale.set(1, f.len, 1);
    headGroup.add(fang);
  }

  const jawPivot = new THREE.Group();
  jawPivot.name = 'JawPivot';
  jawPivot.position.set(0, -0.11, 0.06);
  jawPivot.rotation.x = 0.42;
  headGroup.add(jawPivot);

  const jawBone = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.145, 0.075, 0.155, 2, 2, 2)), skinMat);
  jawBone.position.set(0, -0.068, 0.078);
  jawBone.castShadow = true;
  jawPivot.add(jawBone);

  for (const f of upperFangOffsets) {
    const fang = new THREE.Mesh(fangGeo, fangMat);
    fang.position.set(f.x * 0.9, -0.024, f.z - 0.065);
    fang.rotation.x = -0.15;
    fang.scale.set(0.88, f.len * 0.82, 0.88);
    jawPivot.add(fang);
  }

  const tongueMesh = new THREE.Mesh(
    registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.032, 0.06),
      new THREE.Vector3(0, -0.025, 0.145),
      new THREE.Vector3(0.012, -0.055, 0.215),
      new THREE.Vector3(0.025, -0.095, 0.245),
    ]), 14, 0.024, 8, false)),
    tongueMat,
  );
  tongueMesh.scale.set(1.25, 0.62, 1);
  jawPivot.add(tongueMesh);

  for (let i = 0; i < 28; i++) {
    const spread = (i / 27 - 0.5) * 2;
    const centerBias = 1 - Math.abs(spread);
    const lockLen = 0.56 + centerBias * 0.66 + (nextRand() - 0.5) * 0.18;
    const x0 = spread * 0.165;
    const z0 = 0.165 - Math.abs(spread) * 0.05;
    const y0 = -0.14 - Math.abs(spread) * 0.04;
    const lockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, y0, z0),
      new THREE.Vector3(x0 * 1.15 + (nextRand() - 0.5) * 0.04, y0 - lockLen * 0.35, z0 + 0.075),
      new THREE.Vector3(x0 * 0.85 + (nextRand() - 0.5) * 0.05, y0 - lockLen * 0.7, z0 + 0.065),
      new THREE.Vector3(x0 * 0.42 + (nextRand() - 0.5) * 0.04, y0 - lockLen, z0 + 0.03),
    ]);
    const lockMesh = new THREE.Mesh(
      registerGeo(createHairLockGeometry(lockCurve, 0.028 + centerBias * 0.018, 12, 6)),
      beardMat,
    );
    lockMesh.castShadow = lockMesh.receiveShadow = true;
    headGroup.add(lockMesh);
  }

  // 5. Draped Sleeves & Articulated Gnarled Clawed Hands
  const buildArm = (side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.44, 1.66, 0.06);
    const sleeveMesh = new THREE.Mesh(registerGeo(createDrapedSleeveGeometry(side)), cloakMat);
    sleeveMesh.castShadow = sleeveMesh.receiveShadow = true;
    armPivot.add(sleeveMesh);

    const cuffMesh = new THREE.Mesh(registerGeo(new THREE.TorusGeometry(0.24, 0.068, 9, 20)), furTrimMat);
    cuffMesh.position.set(side * 0.08, -0.66, 0.42);
    cuffMesh.rotation.set(0.65, side * 0.25, 0);
    cuffMesh.scale.set(0.85, 1.25, 0.85);
    cuffMesh.castShadow = true;
    armPivot.add(cuffMesh);

    const hand = createGnarledHand(side, skinMat, clawMat, registerGeo);
    hand.position.set(side * 0.04, -0.6, 0.48);
    hand.rotation.set(0.55, -side * 0.28, side * 0.22);
    armPivot.add(hand);
    return armPivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);
  leftArmPivot.rotation.set(-0.08, 0.14, 0.05);
  rightArmPivot.rotation.set(0.14, -0.1, -0.06);
  bodyGroup.add(leftArmPivot, rightArmPivot);

  // 6. Interlocking 3D Rusted Iron Chains & Tarnished Brass Sleigh Bell
  const chainPaths = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 1.98, 0.18),
      new THREE.Vector3(-0.48, 2.08, -0.12),
      new THREE.Vector3(-0.18, 2.18, -0.46),
      new THREE.Vector3(0.24, 2.12, -0.44),
      new THREE.Vector3(0.46, 1.96, -0.06),
      new THREE.Vector3(0.32, 1.82, 0.24),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 1.62, 0.05),
      new THREE.Vector3(-0.62, 1.32, -0.18),
      new THREE.Vector3(-0.56, 0.96, 0.18),
      new THREE.Vector3(-0.22, 0.82, 0.45),
      new THREE.Vector3(0.18, 0.78, 0.46),
      new THREE.Vector3(0.56, 1.02, 0.2),
      new THREE.Vector3(0.62, 1.38, -0.16),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.58, 0.94, -0.12),
      new THREE.Vector3(-0.68, 0.52, -0.34),
      new THREE.Vector3(-0.82, 0.14, -0.58),
      new THREE.Vector3(-0.52, 0.06, -0.92),
      new THREE.Vector3(0.05, 0.06, -1.04),
    ]),
  ];

  const linkGeo = registerGeo(new THREE.TorusGeometry(0.036, 0.011, 7, 14));
  linkGeo.scale(1.38, 0.86, 1);
  const linkTransforms = [];
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const twistQuat = new THREE.Quaternion();
  const xAxis = new THREE.Vector3(1, 0, 0);

  for (const path of chainPaths) {
    const count = Math.max(8, Math.floor(path.getLength() / 0.062));
    for (let i = 0; i < count; i++) {
      path.getPointAt(i / count, pA);
      path.getPointAt(Math.min(1, (i + 0.5) / count), pB);
      tangent.subVectors(pB, pA).normalize();
      if (tangent.lengthSq() < 1e-6) tangent.copy(xAxis);
      quat.setFromUnitVectors(xAxis, tangent);
      twistQuat.setFromAxisAngle(xAxis, (i % 2) * (Math.PI * 0.5));
      quat.multiply(twistQuat);
      dummy.position.copy(pA);
      dummy.quaternion.copy(quat);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      linkTransforms.push(dummy.matrix.clone());
    }
  }
  const chainInstanced = new THREE.InstancedMesh(linkGeo, chainIronMat, linkTransforms.length);
  chainInstanced.castShadow = chainInstanced.receiveShadow = true;
  linkTransforms.forEach((m, i) => chainInstanced.setMatrixAt(i, m));
  chainInstanced.instanceMatrix.needsUpdate = true;
  chainInstanced.computeBoundingSphere();
  bodyGroup.add(chainInstanced);

  const bellPivot = new THREE.Group();
  bellPivot.position.set(0.14, 0.78, 0.48);
  const bellLoop = new THREE.Mesh(registerGeo(new THREE.TorusGeometry(0.022, 0.006, 6, 12)), bellBrassMat);
  bellLoop.position.y = -0.02;
  const bellSphere = new THREE.Mesh(registerGeo(new THREE.SphereGeometry(0.068, 16, 14)), bellBrassMat);
  bellSphere.position.y = -0.092;
  bellSphere.castShadow = true;
  const bellRim = new THREE.Mesh(registerGeo(new THREE.TorusGeometry(0.068, 0.011, 8, 20)), bellBrassMat);
  bellRim.position.y = -0.092;
  bellRim.rotation.x = Math.PI * 0.5;
  const bellSlit = new THREE.Mesh(registerGeo(new THREE.BoxGeometry(0.09, 0.014, 0.014)), darkSocketMat);
  bellSlit.position.y = -0.155;
  bellPivot.add(bellLoop, bellSphere, bellRim, bellSlit);
  bodyGroup.add(bellPivot);

  // 7. Alpine Folklore Props (Woven Back-Basket, Birch Switches & Hook Chain)
  const folklorePropsGroup = new THREE.Group();
  folklorePropsGroup.visible = showFolkloreProps;
  bodyGroup.add(folklorePropsGroup);

  const basketGroup = new THREE.Group();
  basketGroup.position.set(0.04, 1.56, -0.74);
  basketGroup.rotation.set(-0.26, 0, -0.06);
  const basketGeo = registerGeo(new THREE.LatheGeometry([
    new THREE.Vector2(0.0, -0.44), new THREE.Vector2(0.24, -0.44),
    new THREE.Vector2(0.32, -0.05), new THREE.Vector2(0.37, 0.36),
    new THREE.Vector2(0.35, 0.38), new THREE.Vector2(0.32, 0.35),
    new THREE.Vector2(0.27, -0.05), new THREE.Vector2(0.2, -0.39),
    new THREE.Vector2(0.0, -0.39),
  ], 24));
  basketGeo.scale(1, 1, 0.82);
  const basketMesh = new THREE.Mesh(basketGeo, wickerMat);
  basketMesh.castShadow = basketMesh.receiveShadow = true;
  basketGroup.add(basketMesh);

  const rimGeo = registerGeo(new THREE.TorusGeometry(0.36, 0.032, 8, 24));
  rimGeo.scale(1, 0.82, 1);
  const rimMesh = new THREE.Mesh(rimGeo, wickerMat);
  rimMesh.position.y = 0.37;
  rimMesh.rotation.x = Math.PI * 0.5;
  basketGroup.add(rimMesh);

  const lidGeo = registerGeo(new THREE.CylinderGeometry(0.34, 0.38, 0.055, 20));
  lidGeo.scale(1, 1, 0.82);
  const lidMesh = new THREE.Mesh(lidGeo, wickerMat);
  lidMesh.position.set(0, 0.44, -0.06);
  lidMesh.rotation.x = -0.28;
  lidMesh.castShadow = true;
  basketGroup.add(lidMesh);

  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(
      registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.24, 0.24, 0.26),
        new THREE.Vector3(side * 0.34, 0.45, 0.56),
        new THREE.Vector3(side * 0.38, 0.14, 0.82),
        new THREE.Vector3(side * 0.26, -0.32, 0.34),
      ]), 16, 0.026, 6, false)),
      leatherMat,
    );
    strap.castShadow = true;
    basketGroup.add(strap);
  }
  folklorePropsGroup.add(basketGroup);

  const birchGroup = new THREE.Group();
  birchGroup.position.set(-0.46, 1.05, 0.12);
  birchGroup.rotation.set(0.38, 0.22, -0.45);
  const twigGeo = registerGeo(new THREE.CylinderGeometry(0.005, 0.013, 1.15, 5));
  for (let i = 0; i < 16; i++) {
    const twig = new THREE.Mesh(twigGeo, birchMat);
    const angle = (i / 16) * Math.PI * 2;
    const spread = 0.015 + (i % 3) * 0.012;
    twig.position.set(Math.cos(angle) * spread, 0, Math.sin(angle) * spread);
    twig.rotation.set((nextRand() - 0.5) * 0.18, 0, (nextRand() - 0.5) * 0.2);
    twig.scale.set(1, 0.88 + nextRand() * 0.28, 1);
    twig.castShadow = true;
    birchGroup.add(twig);
  }
  const twineBinding = new THREE.Mesh(registerGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.09, 10)), leatherMat);
  twineBinding.position.y = -0.14;
  birchGroup.add(twineBinding);
  folklorePropsGroup.add(birchGroup);

  const hookGroup = new THREE.Group();
  hookGroup.position.set(-0.56, 0.92, 0.32);
  for (let i = 0; i < 6; i++) {
    const link = new THREE.Mesh(linkGeo, chainIronMat);
    link.position.y = -i * 0.056;
    link.rotation.set(Math.PI * 0.5, (i % 2) * (Math.PI * 0.5), 0);
    link.scale.setScalar(0.85);
    hookGroup.add(link);
  }
  const hookMesh = new THREE.Mesh(
    registerGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.34, 0),
      new THREE.Vector3(0, -0.46, 0.01),
      new THREE.Vector3(0.05, -0.53, 0.02),
      new THREE.Vector3(0.11, -0.49, 0.01),
      new THREE.Vector3(0.12, -0.42, 0.0),
    ]), 14, 0.013, 6, false)),
    chainIronMat,
  );
  hookMesh.castShadow = true;
  hookGroup.add(hookMesh);
  folklorePropsGroup.add(hookGroup);

  function update(elapsed, dt = 0.016, mode = 'idle') {
    if (mode === 'statue') {
      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, 0, 5, dt);
      headGroup.rotation.x = THREE.MathUtils.damp(headGroup.rotation.x, 0.04, 5, dt);
      headGroup.rotation.y = THREE.MathUtils.damp(headGroup.rotation.y, 0, 5, dt);
      jawPivot.rotation.x = THREE.MathUtils.damp(jawPivot.rotation.x, 0.42, 6, dt);
      leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.08, 5, dt);
      rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, 0.14, 5, dt);
      bellPivot.rotation.z = THREE.MathUtils.damp(bellPivot.rotation.z, 0, 5, dt);
      bodyGroup.scale.y = THREE.MathUtils.damp(bodyGroup.scale.y, 1, 5, dt);
      return;
    }
    const isRoar = mode === 'roar';
    if (mode === 'turntable') root.rotation.y += dt * 0.42;
    else root.rotation.y = THREE.MathUtils.damp(root.rotation.y, 0, 4, dt);

    const breath = Math.sin(elapsed * 1.45);
    const roarPulse = isRoar ? 0.5 + 0.5 * Math.sin(elapsed * 2.8) : 0;
    bodyGroup.scale.y = 1 + breath * 0.008 + roarPulse * 0.014;
    headGroup.rotation.y = THREE.MathUtils.damp(
      headGroup.rotation.y,
      isRoar ? Math.sin(elapsed * 1.6) * 0.12 : Math.sin(elapsed * 0.55) * 0.085,
      6,
      dt,
    );
    headGroup.rotation.x = THREE.MathUtils.damp(
      headGroup.rotation.x,
      isRoar ? -0.14 * roarPulse + Math.sin(elapsed * 12) * 0.018 * roarPulse : 0.04 + breath * 0.032,
      6,
      dt,
    );
    jawPivot.rotation.x = THREE.MathUtils.damp(
      jawPivot.rotation.x,
      isRoar ? 0.34 + roarPulse * 0.42 + Math.sin(elapsed * 14) * 0.03 * roarPulse : 0.38 + (0.5 + 0.5 * Math.sin(elapsed * 1.45)) * 0.09,
      8,
      dt,
    );
    tongueMesh.rotation.z = Math.sin(elapsed * (isRoar ? 9 : 2.2)) * (isRoar ? 0.14 : 0.04);
    leftArmPivot.rotation.x = THREE.MathUtils.damp(leftArmPivot.rotation.x, -0.08 + breath * 0.035 - roarPulse * 0.28, 5, dt);
    rightArmPivot.rotation.x = THREE.MathUtils.damp(rightArmPivot.rotation.x, 0.14 - breath * 0.035 - roarPulse * 0.22, 5, dt);
    bellPivot.rotation.z = Math.sin(elapsed * 2.2) * (isRoar ? 0.22 : 0.065) + Math.cos(elapsed * 3.7) * (isRoar ? 0.06 : 0.015);
  }

  return {
    root,
    bodyGroup,
    headGroup,
    jawPivot,
    tongueMesh,
    leftArmPivot,
    rightArmPivot,
    bellPivot,
    folklorePropsGroup,
    update,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      if (!options.textures) textures.dispose();
    },
  };
}
