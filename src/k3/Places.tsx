import React, { useMemo } from 'react';
import * as THREE from 'three';
import { PANELS, buildPanel } from './designs/build-environment.js';
import { Ink } from './InkLine';
import { V3 } from './core';
import type { CamSpec } from './Cam';
// ===== THE DESIGNED PLACES (engine v0.7) - the environment template that goes with the designed cast.
// Four sunset places drawn in the same clay + ink look as the model sheets (references/cast-designs/environment.png):
//   classroom    desks in rows, a green board, tall windows with the low sun pouring in
//   hallway      a long school corridor of lockers, the sun at the far end
//   field        a football field and goal posts under a sunset sky, trees at the edge
//   firestation  an apparatus bay with the red Engine 7 truck, gear racks, open doors
// A set uses one in three lines (see placeSet below, and the worked example in src/KitTemplate.tsx section 4b):
//   <Place name="classroom" t={t} />   + a cam from placeCam('classroom', v)
// The place brings its own sun, sky and fill light (lights={false} to light it yourself, e.g. for a night version:
// <Place name="hallway" lights={false} tint="#41506a" /> under <Night ... />). People stand on y = 0 like anywhere else.
// A NEW place for a story: copy one of the builders in designs/build-environment.js (classroom() is the simplest),
// add it to PANELS with a cam, sun and sky, and it is available here by name. Keep the clay materials and the sun.
export const PLACE_NAMES = PANELS.map((p) => p.name);
const panelOf = (name: string) => PANELS.find((p) => p.name === name) || PANELS[0];
const CACHE = new Map<string, THREE.Scene>();
const built = (name: string) => {
  let s = CACHE.get(name);
  if (!s) { s = buildPanel(THREE, panelOf(name)); CACHE.set(name, s); }
  return s;
};
export type PlaceP = { name: string; t?: number; lights?: boolean; sky?: boolean; tint?: string; ink?: number; at?: V3; rot?: number };
export const Place: React.FC<PlaceP> = ({ name, lights = true, sky = true, tint, ink = 2.2, at = [0, 0, 0], rot = 0 }) => {
  const root = useMemo(() => {
    const g = new THREE.Group();
    const src = built(name);
    for (const c of src.children) {
      if ((c as any).isLight && !lights) continue;
      g.add(c.clone(true));
    }
    g.traverse((o: any) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material?.map || o.material?.transparent) o.userData.noInk = true; }
      if (tint && o.isMesh && o.material?.color) { o.material = o.material.clone(); o.material.color.lerp(new THREE.Color(tint), 0.55); }
    });
    return g;
  }, [name, lights, tint]);
  const bg = panelOf(name).bg;
  return (
    <group position={at} rotation={[0, rot, 0]}>
      {sky && lights && <color attach="background" args={[bg]} />}
      {ink > 0 ? <Ink px={ink} minR={0.06}><primitive object={root} /></Ink> : <primitive object={root} />}
    </group>
  );
};
// The place's own framing (the one on the environment sheet), pulled in by the scene table's fr= like every set.
const FR: Record<string, number> = { wide: 1, waist: 0.62, bust: 0.42, close: 0.3, detail: 0.22 };
export const placeCam = (name: string, v: any = {}): CamSpec => {
  const c = panelOf(name).cam; const k = FR[v?.fr as string] ?? 1;
  const p = c.pos.map((x, i) => c.look[i] + (x - c.look[i]) * k) as V3;
  return { p, l: c.look as V3, fov: Math.min(60, c.fov), move: v?.cm || 'push', amt: 0.4, dir: v?.dir ?? 1, breath: 1.0 };
};
