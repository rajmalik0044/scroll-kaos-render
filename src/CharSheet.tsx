import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { FPS, V3 } from './k3/core';
import { setInkResolution } from './k3/ink';
import { Person, heightOf, Expr } from './k3/Person';
import { CAST3, GHOST3 } from './Cast3D';
// ===== THE CHARACTER SHEET (engine v0.6). ONE cast member per plate: three turned views measured against a real height
// ruler, and three expression heads beside them. Plate i is at frame i * 100:
//     node tools/preview.mjs Chars 0 100 200 300 ...        (or: npx remotion still src/index.ts Chars out.png --frame=N)
//
// WHY IT LOOKS LIKE THIS
// This is a MODEL SHEET, the thing an animation team pins to a wall: flat backdrop, no ground, no fog, no weather, no
// performance. Everything that would be atmosphere in a shot is a lie on a sheet, because the job here is to judge the
// DESIGN - proportion, silhouette, the face - and nothing else. Hence:
//   * the figure floats on a flat slate ground, so the silhouette is read against one even tone
//   * the ruler at the left is COMPUTED FROM THE CAMERA (see pyOf), so it cannot drift out of agreement with the figure
//   * the camera is dead level and completely still - a sheet has to frame identically on every plate, or two plates
//     cannot be compared
//   * three views, then three faces. The body is judged from the silhouette; the face has to be judged close.
//
// The line-ups in Lab3 show the cast TOGETHER (so heights can be compared); this shows each person ALONE, big enough to
// judge the face. Expressions in full are on Lab3 plate 5.
const W = 1920, H = 1080;
const SLATE = '#28333f';              // the backdrop. Mid-dark and slightly blue: a figure reads against it in both
const SLATE2 = '#222c37';             // its lit AND its shadow bands, which black does not allow.
const INKLINE = '#0d1117';
const PAPER = '#dfe7f0';

// ---- the stage canvas, and the camera the ruler is derived from
const SX = 150, SW = W - SX - 560, SH = H;                 // where the turnaround canvas sits on the page
// Chosen so the ruler's 2.0 m line clears the title block and its 0 m line sits above the view labels: a sheet
// whose top tick is hidden behind its own heading is a sheet nobody can measure against.
const CAM = { fov: 30, d: 5.04, cy: 1.125 };               // level camera: eye height cy, standing back d
const TAN = Math.tan((CAM.fov * Math.PI) / 360);
// World height (metres) -> pixel row inside the stage canvas. Exact for a LEVEL camera with no move on it, which is
// why the sheet camera holds and does not breathe: a ruler that drifts is worse than no ruler.
const pyOf = (h: number) => (SH / 2) * (1 - (h - CAM.cy) / (CAM.d * TAN));
const VIEWS: { rot: number; name: string; x: number }[] = [
  { rot: 0, name: 'FRONT', x: -0.95 },
  { rot: 0.82, name: 'THREE-QUARTER', x: 0 },
  { rot: Math.PI / 2, name: 'SIDE', x: 0.95 },
];
const FACES: { e: Expr; name: string }[] = [
  { e: 'calm', name: 'CALM' }, { e: 'fear', name: 'TERRIFIED' }, { e: 'shock', name: 'SHOCKED' },
];
const TICKS = [0, 0.5, 1.0, 1.5, 2.0];
// the face insets: close enough that a head fills the box, far enough that the lens does not bulge the nose
const FACE_FOV = 22, FACE_D = 1.15;

const IDS = [...Object.keys(CAST3).map((k) => ({ k, ghost: false })), ...Object.keys(GHOST3).map((k) => ({ k, ghost: true }))];
export const CHAR_PLATES = IDS.length;
export const CHAR_NAMES = IDS.map((x) => x.k);

// A DEAD LEVEL CAMERA. This has to be set explicitly, not left to the canvas: given only a position, the default
// camera AIMS AT THE ORIGIN, which pitches it down and puts the ground in the middle of the frame. A pitched camera
// also breaks the ruler below, because the height -> pixel map in pyOf is only exact while the camera is level.
// Setting the rotation to identity points it down -Z, square at the figures, with no perspective tilt on them at all -
// which is what a model sheet wants: a figure that leans away from the lens cannot be measured.
const LevelCam: React.FC<{ y: number; d: number; fov: number }> = ({ y, d, fov }) => {
  const cam = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  cam.position.set(0, y, d);
  cam.rotation.set(0, 0, 0);
  cam.up.set(0, 1, 0);
  if (cam.fov !== fov) { cam.fov = fov; }
  cam.near = 0.05; cam.far = 60;
  cam.updateProjectionMatrix();
  return null;
};

// THE LIGHT ON A SHEET. One clear key from the front left, a soft fill, and nothing else: the cool line along the
// silhouette is not a light at all, it is the rim built into the cel material (TOON in k3/core.ts), so it hugs the edge
// identically in every view instead of swinging around as a figure turns.
const Lights: React.FC = () => (
  <>
    {/* KEEP THE AMBIENT LOW. Cel shading only reads when the light actually CHOOSES a band: flood the figure with
        ambient and every surface lands in the top band, which is a flat sticker with an outline round it. The key has
        to be strong enough to put the terminator somewhere down the middle of the body. */}
    <ambientLight intensity={0.34} color="#7d8da8" />
    <hemisphereLight args={['#90a6cc', '#171d26', 0.3]} />
    <directionalLight position={[-5, 7, 9]} intensity={3.1} color="#eef3ff" />
    <directionalLight position={[6, 2, -5]} intensity={0.5} color="#4a6a9f" />
  </>
);

const mono = 'ui-monospace, "IBM Plex Mono", "DejaVu Sans Mono", monospace';
const serif = 'Lora, Georgia, serif';
const label: React.CSSProperties = { fontFamily: mono, fontSize: 15, letterSpacing: 3.4, color: '#aebbcc' };

export const CharSheet: React.FC = () => {
  const i = useCurrentFrame();
  const p = Math.min(Math.floor(i / 100), IDS.length - 1), f = i % 100;
  const t = f / FPS + 1.2;                       // start settled: a sheet is not a performance
  const { k, ghost } = IDS[p];
  const s = ghost ? GHOST3[k] : CAST3[k];
  const h = heightOf(s);
  setInkResolution(H);
  const headY = h * 0.925;                       // where a head sits, for the face insets
  return (
    <AbsoluteFill style={{ background: SLATE }}>
      {/* ---------- the measured stage: three turned views against the ruler ---------- */}
      <div style={{ position: 'absolute', left: SX, top: 0, width: SW, height: SH }}>
        <ThreeCanvas linear={false} width={SW} height={SH} camera={{ fov: CAM.fov, position: [0, CAM.cy, CAM.d] as V3 }} gl={{ antialias: true }}>
          <color attach="background" args={[SLATE]} />
          <LevelCam y={CAM.cy} d={CAM.d} fov={CAM.fov} />
          <Lights />
          {VIEWS.map((v, j) => (
            <Person key={v.name} s={s} at={[v.x, 0, 0] as V3} rot={v.rot} t={t + j * 0.8} seed={j + 2} pose="idle" expr="calm" />
          ))}
        </ThreeCanvas>
        {/* the ruler's grid lines, laid over the stage at the heights the camera actually puts them */}
        {TICKS.map((m) => (
          <div key={m} style={{ position: 'absolute', left: 0, top: pyOf(m), width: SW, height: 1, background: m === 0 ? 'rgba(223,231,240,0.3)' : 'rgba(223,231,240,0.12)' }} />
        ))}
        {VIEWS.map((v) => {
          const cx = (SW / 2) * (1 + v.x / (CAM.d * TAN * (SW / SH)));
          return <div key={v.name} style={{ position: 'absolute', left: cx - 150, top: pyOf(0) + 26, width: 300, textAlign: 'center', ...label }}>{v.name}</div>;
        })}
      </div>

      {/* ---------- the height ruler ---------- */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: SX, height: H }}>
        <div style={{ position: 'absolute', left: SX - 1, top: pyOf(2.15), width: 1, height: pyOf(0) - pyOf(2.15) + 1, background: 'rgba(223,231,240,0.25)' }} />
        {TICKS.map((m) => (
          <div key={m} style={{ position: 'absolute', right: 14, top: pyOf(m) - 11, ...label, fontSize: 14, letterSpacing: 1.5, color: '#93a3b7' }}>
            {m.toFixed(1)}<span style={{ opacity: 0.5 }}> m</span>
          </div>
        ))}
        {/* the figure's own height, called out on the ruler in the channel's red */}
        <div style={{ position: 'absolute', left: SX - 42, top: pyOf(h) - 1, width: 42, height: 2, background: '#c0352f' }} />
        <div style={{ position: 'absolute', right: 14, top: pyOf(h) - 30, fontFamily: mono, fontSize: 15, color: '#e46a60', letterSpacing: 1 }}>{h.toFixed(2)}</div>
      </div>

      {/* ---------- the three faces ---------- */}
      {FACES.map((x, j) => {
        const bw = 300, bh = 266, bx = W - 400, by = 118 + j * 300;
        return (
          <div key={x.e} style={{ position: 'absolute', left: bx, top: by, width: bw, height: bh }}>
            <div style={{ width: bw, height: bh, border: '2px solid rgba(223,231,240,0.28)', overflow: 'hidden', background: SLATE2 }}>
              <ThreeCanvas linear={false} width={bw} height={bh} camera={{ fov: FACE_FOV, position: [0, headY, FACE_D] as V3 }} gl={{ antialias: true }}>
                <color attach="background" args={[SLATE2]} />
                <LevelCam y={headY} d={FACE_D} fov={FACE_FOV} />
                <Lights />
                <Person s={s} at={[0, 0, 0]} rot={0.14} t={t + j * 1.7} seed={j + 5} pose="idle" expr={x.e} />
              </ThreeCanvas>
            </div>
            <div style={{ width: bw, textAlign: 'center', marginTop: 10, ...label, fontSize: 14 }}>{x.name}</div>
          </div>
        );
      })}

      {/* ---------- the title block ---------- */}
      <div style={{ position: 'absolute', left: 54, top: 44, fontFamily: serif, color: PAPER }}>
        <div style={{ ...label, fontSize: 13, letterSpacing: 4, textTransform: 'uppercase', color: '#8ea0b6' }}>
          Scroll Kaos · {ghost ? 'channel ghost' : 'permanent cast'} · {p + 1} of {IDS.length}
        </div>
        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.08, marginTop: 6, letterSpacing: 0.5, textTransform: 'uppercase' }}>{s.name}</div>
        <div style={{ width: 300, height: 2, background: PAPER, opacity: 0.55, marginTop: 10 }} />
      </div>

      {/* ---------- the measurements ---------- */}
      <div style={{ position: 'absolute', left: 54, bottom: 34, display: 'flex', gap: 22, fontFamily: mono, fontSize: 14, color: '#9fb0c4', letterSpacing: 0.6 }}>
        <span style={{ color: '#dfe7f0' }}>{k}</span>
        <span>{h.toFixed(2)} m</span>
        <span>{s.kid ? 'child' : s.age === 3 ? 'old' : s.age === 0 ? 'young' : 'adult'}</span>
        <span>{s.hairStyle} hair</span>
        <span>{s.jaw ?? 'soft'} jaw</span>
        <span>{s.nose ?? 'straight'} nose</span>
        {s.acc?.length ? <span>{s.acc.join(', ')}</span> : null}
        <span style={{ marginLeft: 20, opacity: 0.55 }}>cel-shaded · ink {INKLINE} · full expressions on Lab3 plate 5</span>
      </div>
    </AbsoluteFill>
  );
};
