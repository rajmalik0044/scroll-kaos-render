import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3, M, G, ss, sway, flick, rng, RBOX, RCYL } from './k3/core';
import { Ground, Grass, Mist, Halo } from './k3/World';
import { Forest, Bush, Rock, Pine } from './k3/Nature';
import { Window, Door } from './k3/Build';
import { Clutter } from './k3/Alive';
import { P3, Person } from './k3/Person';
import { CAST3, withOutfit } from './Cast3D';

// =============================================================================================================
// LOOK KIT "q": Midnight Forest Highway ("Who Was Outside My Car at 12:40 AM?")
// Setting: Lonely two-lane forest highway, damp pine shoulder & dense bushes, reunion house porch, abandoned second car.
// Palette: Deep midnight blue-slate (#0b1118 / #142026), slate-teal car (#48555f), amber porch/reflectors (#ffb347),
// cold LED/moonlight (#9cc6db), ONE red accent (#e02424 taillights & digital clock).
// =============================================================================================================
export const QUESTION = 'Would you sleep beside a lonely forest road?';

export const KIT = {
  night: '#0b1118',
  fog: '#142026',
  wall: '#2b343b',
  wall2: '#48555f',
  warm: '#ffb347',
  cold: '#9cc6db',
  red: '#e02424',
};

export const HERO: P3 = {
  ...CAST3.noah,
  name: 'Noah',
  design: withOutfit('noah', {
    top: { type: 'jacket', color: '#39525e' },
    bottom: { type: 'jeans', color: '#2b343d' },
  }),
};

export const MIRA: P3 = {
  ...CAST3.mira,
  name: 'Mira',
};

export const PURSUER: P3 = {
  ...CAST3.tom,
  name: 'The Stranger',
  design: withOutfit('tom', {
    top: { type: 'coat', color: '#1b1d22' },
    bottom: { type: 'trousers', color: '#16181c' },
  }),
};

export const headTop = (s: P3, at: V3, scale = 1): V3 => [at[0], at[1] + (s.h ?? 1.72) * scale * 0.92, at[2]];

// Canvas helper for crisp 7-segment digital clock & mirror reflection textures
const makeTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 1: DashClock (digital red clock "11:22" / "11:50" / "12:40" + instrument bezel + hazard button)
// -------------------------------------------------------------------------------------------------------------
export const DashClock: React.FC<{ at?: V3; rot?: V3; timeStr?: string; t: number; s?: number }> = ({
  at = [0, 0, 0],
  rot = [0, 0, 0],
  timeStr = '12:40',
  t,
  s = 1,
}) => {
  const blink = Math.sin(t * 4.2) > 0;
  const shown = blink ? timeStr : timeStr.replace(':', ' ');
  const tex = useMemo(
    () =>
      makeTex(256, 96, (ctx, W, H) => {
        ctx.fillStyle = '#090608';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#3c1414';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, W - 8, H - 8);
        ctx.fillStyle = '#ff2a2a';
        ctx.font = 'bold 64px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(shown, W / 2, H / 2 + 2);
      }),
    [shown]
  );
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh position={[0, 0, 0]} material={M('#171b20')} geometry={RBOX(0.42, 0.17, 0.1, 0.015)} />
      <mesh position={[0, 0.01, 0.048]} material={M('#0d1014')} geometry={RBOX(0.36, 0.12, 0.02, 0.008)} />
      <mesh position={[0, 0.012, 0.06]}>
        <planeGeometry args={[0.31, 0.095]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[-0.14, -0.055, 0.055]} material={G(KIT.red, 1.3)} geometry={RBOX(0.032, 0.022, 0.01, 0.004)} />
      <mesh position={[0.14, -0.055, 0.055]} material={G(KIT.cold, 0.7)} geometry={RCYL(0.012, 0.012, 0.012, 10)} />
      <pointLight position={[0, 0.02, 0.25]} intensity={1.3 + 0.15 * Math.sin(t * 4)} distance={1.6} decay={1.8} color={KIT.red} />
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 2: CarKeyIgnition (steering column housing, ignition lock, brass key, fob with red LED)
// -------------------------------------------------------------------------------------------------------------
export const CarKeyIgnition: React.FC<{ at?: V3; rot?: V3; t: number; engineOn?: boolean; s?: number }> = ({
  at = [0, 0, 0],
  rot = [0, 0, 0],
  t,
  engineOn = true,
  s = 1,
}) => {
  const vib = engineOn ? Math.sin(t * 28) * 0.04 : sway(t, 3.8, 0.05, 5);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#1c2128')} geometry={RCYL(0.048, 0.055, 0.12, 14)} />
      <mesh position={[0.065, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#7a848e', { m: 0.7 })} geometry={RCYL(0.022, 0.024, 0.02, 12)} />
      <group position={[0.085, 0, 0]} rotation={[vib, 0, 0]}>
        <mesh position={[0.03, 0, 0]} material={M('#c8a24e', { m: 0.65 })} geometry={RBOX(0.065, 0.022, 0.008, 0.003)} />
        <mesh position={[0.068, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={M('#9ca6b0', { m: 0.7 })}>
          <torusGeometry args={[0.018, 0.003, 6, 14]} />
        </mesh>
        <mesh position={[0.074, -0.045, 0]} rotation={[0, 0, vib * 1.6]} material={M('#16191e')} geometry={RBOX(0.022, 0.062, 0.036, 0.006)} />
        <mesh position={[0.074, -0.038, 0.019]} material={G(KIT.red, engineOn ? 1.5 : 0.4)}>
          <sphereGeometry args={[0.004, 8, 6]} />
        </mesh>
      </group>
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 3: CarWindowGlass (framed driver-side door window, scratch marks, condensation, lock pin)
// -------------------------------------------------------------------------------------------------------------
export const CarWindowGlass: React.FC<{
  at?: V3;
  rot?: V3;
  t: number;
  scratch?: number;
  w?: number;
  h?: number;
}> = ({ at = [0, 0, 0], rot = [0, 0, 0], t, scratch = 0.85, w = 0.88, h = 0.46 }) => {
  const glassTex = useMemo(
    () =>
      makeTex(256, 128, (ctx, W, H) => {
        ctx.fillStyle = 'rgba(20, 32, 42, 0.28)';
        ctx.fillRect(0, 0, W, H);
        if (scratch > 0) {
          ctx.strokeStyle = `rgba(210, 228, 240, ${0.55 * scratch})`;
          ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) {
            ctx.lineWidth = 3 - i * 0.35;
            ctx.beginPath();
            ctx.moveTo(64 + i * 24, 18 + i * 4);
            ctx.quadraticCurveTo(80 + i * 22, 68, 56 + i * 24, 114 - i * 3);
            ctx.stroke();
          }
        }
      }),
    [scratch]
  );
  return (
    <group position={at} rotation={rot}>
      {/* Upper metal door frame */}
      <mesh position={[0, h / 2, 0]} material={M(KIT.wall2, { m: 0.35 })} geometry={RBOX(w + 0.06, 0.05, 0.05, 0.01)} />
      <mesh position={[-w / 2, 0, 0]} material={M(KIT.wall2, { m: 0.35 })} geometry={RBOX(0.05, h, 0.05, 0.01)} />
      <mesh position={[w / 2, 0, 0]} rotation={[0, 0, 0.14]} material={M(KIT.wall2, { m: 0.35 })} geometry={RBOX(0.05, h, 0.05, 0.01)} />
      {/* Door beltline & lock pin */}
      <mesh position={[0, -h / 2, 0]} material={M('#1a2026')} geometry={RBOX(w + 0.08, 0.06, 0.08, 0.012)} />
      <mesh position={[-w * 0.35, -h / 2 + 0.045, 0.02]} material={M(KIT.red)} geometry={RCYL(0.01, 0.01, 0.04, 8)} />
      {/* Translucent glass with scratch streaks */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[w - 0.03, h - 0.04]} />
        <meshBasicMaterial map={glassTex} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {scratch > 0.3 && (
        <pointLight
          position={[0.05, 0.05, 0.3]}
          intensity={0.45 * scratch * (0.9 + 0.1 * Math.sin(t * 3.1))}
          distance={1.2}
          color={KIT.cold}
        />
      )}
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 4: RearviewMirror (cabin mirror housing, stalk, reflective forest/shadow silhouette inside glass)
// -------------------------------------------------------------------------------------------------------------
export const RearviewMirror: React.FC<{
  at?: V3;
  rot?: V3;
  t: number;
  shadowMode?: 'empty' | 'dart' | 'chase';
  s?: number;
}> = ({ at = [0, 0, 0], rot = [0, 0, 0], t, shadowMode = 'dart', s = 1 }) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
  const mirrorTex = useMemo(
    () =>
      makeTex(512, 192, (ctx, W, H) => {
        const gr = ctx.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#0a121b');
        gr.addColorStop(0.55, '#13202a');
        gr.addColorStop(1, '#1b262c');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, W, H);
        // Dark pine silhouettes in reflection
        ctx.fillStyle = '#070b10';
        for (let i = 0; i < 11; i++) {
          const x = i * 48 + 12;
          ctx.beginPath();
          ctx.moveTo(x, H * 0.72);
          ctx.lineTo(x + 22, H * 0.15 + (i % 3) * 14);
          ctx.lineTo(x + 44, H * 0.72);
          ctx.fill();
        }
        // Road vanishing strip
        ctx.fillStyle = '#24303a';
        ctx.beginPath();
        ctx.moveTo(W * 0.36, H);
        ctx.lineTo(W * 0.47, H * 0.62);
        ctx.lineTo(W * 0.53, H * 0.62);
        ctx.lineTo(W * 0.64, H);
        ctx.fill();
        if (shadowMode === 'dart') {
          ctx.fillStyle = '#5f87a8';
          ctx.beginPath();
          ctx.ellipse(W * 0.68, H * 0.44, 30, 34, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#05070b';
          ctx.beginPath();
          ctx.ellipse(W * 0.68, H * 0.44, 21, 25, 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(W * 0.64, H * 0.54, 34, 66);
        } else if (shadowMode === 'chase') {
          ctx.fillStyle = '#703030';
          ctx.beginPath();
          ctx.arc(W * 0.5, H * 0.46, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#04060a';
          ctx.beginPath();
          ctx.arc(W * 0.5, H * 0.36, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(W * 0.44, H * 0.46, 62, 86);
          ctx.fillStyle = '#ff3b3b';
          ctx.fillRect(W * 0.47, H * 0.33, 5, 4);
          ctx.fillRect(W * 0.52, H * 0.33, 5, 4);
        }
      }),
    [shadowMode]
  );
  return (
    <group position={at} rotation={[rot[0], rot[1], rot[2] + sway(t, 4.5, 0.012, 3)]} scale={s}>
      <mesh position={[0, 0.075, -0.02]} material={M('#171c22')} geometry={RCYL(0.014, 0.018, 0.09, 10)} />
      <mesh position={[0, 0, 0]} material={M('#14181e')} geometry={RBOX(0.32, 0.1, 0.04, 0.012)} />
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.29, 0.078]} />
        <meshBasicMaterial map={mirrorTex} toneMapped={false} />
      </mesh>
      <mesh position={[-0.28, 0.07, 0.01]} material={M('#222a32')} geometry={RBOX(0.34, 0.08, 0.025, 0.008)} />
      <mesh position={[0.28, 0.07, 0.01]} material={M('#222a32')} geometry={RBOX(0.34, 0.08, 0.025, 0.008)} />
      {shadowMode !== 'empty' && (
        <pointLight position={[0, 0, 0.18]} intensity={0.45 + 0.15 * pulse} distance={1.2} color={KIT.cold} />
      )}
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 5: HeadlightsBeam (dual headlamps + amber indicators + volumetric headlight cones)
// -------------------------------------------------------------------------------------------------------------
export const HeadlightsBeam: React.FC<{
  at?: V3;
  rot?: V3;
  on?: boolean;
  t: number;
  range?: number;
}> = ({ at = [0, 0, 0], rot = [0, 0, 0], on = true, t, range = 9.5 }) => {
  const fl = on ? flick(t, 14, 0.04) : 0;
  return (
    <group position={at} rotation={rot}>
      {[-0.64, 0.64].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh material={M('#1d242a')} geometry={RBOX(0.28, 0.14, 0.08, 0.02)} />
          <mesh position={[0, 0, 0.042]} material={on ? G('#e6f4ff', 2.2 * fl) : M('#222a32')} geometry={RBOX(0.18, 0.09, 0.015, 0.01)} />
          <mesh position={[idx === 0 ? -0.1 : 0.1, -0.02, 0.042]} material={on ? G(KIT.warm, 1.1) : M('#3a2a16')} geometry={RBOX(0.05, 0.05, 0.015, 0.006)} />
          {on && (
            <>
              <mesh position={[0, -0.25, range * 0.5]} rotation={[-Math.PI / 2 - 0.06, 0, 0]} userData={{ noCam: true }}>
                <coneGeometry args={[1.45, range, 14, 1, true]} />
                <meshBasicMaterial color="#cde7f6" transparent opacity={0.11 * fl} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
              <Halo at={[0, 0, 0.12]} r={0.55} c="#d6eeff" o={0.35 * fl} t={t} seed={idx + 2} />
            </>
          )}
        </group>
      ))}
      {on && (
        <spotLight
          position={[0, 0.15, 0.4]}
          angle={0.58}
          penumbra={0.65}
          intensity={18 * fl}
          distance={22}
          decay={1.4}
          color="#d8eeff"
        />
      )}
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 6: HeroSedan (full detailed car + openable cabin/windows + taillights + 4 wheels + driver door)
// -------------------------------------------------------------------------------------------------------------
export const HeroSedan: React.FC<{
  at?: V3;
  rot?: V3;
  t: number;
  headlights?: boolean;
  brakes?: boolean;
  doorOpen?: number;
  clockTime?: string;
  scratch?: number;
  mirrorMode?: 'empty' | 'dart' | 'chase';
  driving?: boolean;
  driverPose?: 'sit' | 'sleep' | 'recoil' | 'look';
  driverExpr?: 'calm' | 'fear' | 'shock' | 'sleepy';
  showDriver?: boolean;
  openCabin?: boolean;
  voice?: string;
  v?: any;
}> = ({
  at = [0, 0, 0],
  rot = [0, 0, 0],
  t,
  headlights = true,
  brakes = false,
  doorOpen = 0,
  clockTime = '12:40',
  scratch = 0,
  mirrorMode = 'empty',
  driving = false,
  driverPose = 'sit',
  driverExpr = 'calm',
  showDriver = true,
  openCabin = false,
  voice,
  v,
}) => {
  const rumble = driving ? Math.sin(t * 24) * 0.008 : Math.sin(t * 1.8) * 0.003;
  const wheelSpin = driving ? t * 7.5 : 0;
  return (
    <group position={[at[0], at[1] + rumble, at[2]]} rotation={rot}>
      {/* Hollow-cabin chassis: floorpan, front engine bay, rear trunk bay, and side rocker sills */}
      <mesh position={[0, 0.25, 0]} material={M('#191f26')} geometry={RBOX(1.76, 0.08, 4.14, 0.02)} />
      <mesh position={[0, 0.48, 1.32]} material={M(KIT.wall2, { m: 0.35, r: 0.35 })} geometry={RBOX(1.82, 0.42, 1.48, 0.08)} />
      <mesh position={[0, 0.48, -1.48]} material={M(KIT.wall2, { m: 0.35, r: 0.35 })} geometry={RBOX(1.82, 0.42, 1.16, 0.08)} />
      <mesh position={[-0.86, 0.44, -0.14]} material={M(KIT.wall2, { m: 0.35, r: 0.35 })} geometry={RBOX(0.1, 0.34, 1.56, 0.03)} />
      <mesh position={[0.86, 0.44, -0.14]} material={M(KIT.wall2, { m: 0.35, r: 0.35 })} geometry={RBOX(0.1, 0.34, 1.56, 0.03)} />
      {/* Hood & trunk */}
      <mesh position={[0, 0.68, 1.32]} material={M('#3d4952', { m: 0.35, r: 0.35 })} geometry={RBOX(1.72, 0.14, 1.42, 0.06)} />
      <mesh position={[0, 0.72, -1.48]} material={M('#3d4952', { m: 0.35, r: 0.35 })} geometry={RBOX(1.7, 0.18, 1.05, 0.06)} />
      {/* Roof & pillars (omitted when openCabin so interior shots are completely unobstructed) */}
      {!openCabin && (
        <>
          <mesh position={[0, 1.38, -0.15]} material={M(KIT.wall2, { m: 0.3 })} geometry={RBOX(1.52, 0.08, 1.85, 0.05)} />
          {[
            [-0.74, 1.05, 0.68, -0.45],
            [0.74, 1.05, 0.68, -0.45],
            [-0.74, 1.05, -0.98, 0.38],
            [0.74, 1.05, -0.98, 0.38],
          ].map(([x, y, z, rx], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[rx, 0, 0]} material={M('#222a30')} geometry={RBOX(0.07, 0.68, 0.08, 0.015)} />
          ))}
        </>
      )}
      {/* Transparent windshield & rear window */}
      <mesh position={[0, 1.05, 0.68]} rotation={[-0.78, 0, 0]} userData={{ noCam: true }}>
        <planeGeometry args={[1.44, 0.76]} />
        <meshStandardMaterial color="#8cb4cc" transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.05, -0.98]} rotation={[0.72, 0, 0]} userData={{ noCam: true }}>
        <planeGeometry args={[1.42, 0.72]} />
        <meshStandardMaterial color="#8cb4cc" transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* Front & Rear bumpers + grille */}
      <mesh position={[0, 0.28, 2.08]} material={M('#171c22')} geometry={RBOX(1.84, 0.22, 0.16, 0.04)} />
      <mesh position={[0, 0.28, -2.08]} material={M('#171c22')} geometry={RBOX(1.84, 0.22, 0.16, 0.04)} />
      <mesh position={[0, 0.52, 2.08]} material={M('#14181e')} geometry={RBOX(0.92, 0.18, 0.06, 0.02)} />
      {/* 4 Wheels with hubcaps */}
      {[
        [-0.86, 0.28, 1.32],
        [0.86, 0.28, 1.32],
        [-0.86, 0.28, -1.32],
        [0.86, 0.28, -1.32],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]} rotation={[wheelSpin, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={M('#121518')} geometry={RCYL(0.32, 0.32, 0.22, 16)} />
          <mesh position={[x > 0 ? 0.09 : -0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#7c8792', { m: 0.6 })} geometry={RCYL(0.18, 0.18, 0.06, 12)} />
        </group>
      ))}
      {/* Glowing RED taillights */}
      {[-0.66, 0.66].map((x, i) => (
        <group key={i} position={[x, 0.6, -2.09]}>
          <mesh material={G(KIT.red, brakes ? 2.6 : 1.3)} geometry={RBOX(0.34, 0.11, 0.05, 0.015)} />
          <Halo at={[0, 0, -0.08]} r={brakes ? 0.65 : 0.36} c={KIT.red} o={brakes ? 0.45 : 0.22} t={t} seed={i + 7} />
        </group>
      ))}
      <pointLight position={[0, 0.6, -2.4]} intensity={brakes ? 3.2 : 1.4} distance={5} color={KIT.red} />

      {/* Driver-side animated door & window glass */}
      <group position={[-0.89, 0.6, 0.56]} rotation={[0, -doorOpen * 1.15, 0]}>
        <mesh position={[0, -0.1, -0.52]} material={M(KIT.wall2, { m: 0.35 })} geometry={RBOX(0.08, 0.44, 1.04, 0.02)} />
        <CarWindowGlass at={[0, 0.36, -0.52]} rot={[0, Math.PI / 2, 0]} t={t} scratch={scratch} />
      </group>
      {/* Passenger-side window */}
      <CarWindowGlass at={[0.89, 0.96, 0.04]} rot={[0, Math.PI / 2, 0]} t={t} scratch={scratch * 0.5} />

      {/* Cabin interior: seats, steering wheel, DashClock, CarKeyIgnition, RearviewMirror */}
      {!openCabin && (
        <>
          <mesh position={[-0.38, 0.56, -0.08]} material={M('#222830')} geometry={RBOX(0.46, 0.14, 0.5, 0.04)} />
          <mesh position={[-0.38, 0.86, -0.3]} rotation={[-0.22, 0, 0]} material={M('#222830')} geometry={RBOX(0.44, 0.54, 0.12, 0.04)} />
          <mesh position={[0.38, 0.56, -0.08]} material={M('#222830')} geometry={RBOX(0.46, 0.14, 0.5, 0.04)} />
          <mesh position={[0.38, 0.86, -0.3]} rotation={[-0.22, 0, 0]} material={M('#222830')} geometry={RBOX(0.44, 0.54, 0.12, 0.04)} />
        </>
      )}
      {/* Dashboard & steering wheel */}
      <mesh position={[0, 0.72, 0.58]} material={M('#14191e')} geometry={RBOX(1.44, 0.24, 0.34, 0.04)} />
      <mesh position={[-0.38, 0.82, 0.34]} rotation={[-0.45, 0, 0]} material={M('#101418')}>
        <torusGeometry args={[0.15, 0.022, 8, 20]} />
      </mesh>
      <DashClock at={[-0.08, 0.84, 0.44]} rot={[0, Math.PI, 0]} timeStr={clockTime} t={t} s={0.72} />
      <CarKeyIgnition at={[-0.24, 0.76, 0.4]} rot={[0, -0.4, 0]} t={t} engineOn={headlights || driving} s={0.85} />
      <RearviewMirror at={[0, 1.18, 0.5]} rot={[0, Math.PI, 0]} t={t} shadowMode={mirrorMode} s={0.92} />

      <HeadlightsBeam at={[0, 0.52, 2.08]} on={headlights} t={t} />

      {/* Driver (Noah) seated inside */}
      {showDriver && (
        <Person
          s={HERO}
          at={[-0.38, 0.02, -0.12]}
          rot={0}
          t={t}
          pose={driverPose === 'sleep' ? 'sit' : driverPose}
          expr={driverExpr}
          seed={3}
          voice={voice}
          v={v}
        />
      )}
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 7: AbandonedSedan (second car around the bend, driver-side door swung wide open, empty seat)
// -------------------------------------------------------------------------------------------------------------
export const AbandonedSedan: React.FC<{
  at?: V3;
  rot?: V3;
  t: number;
  doorOpen?: number;
}> = ({ at = [0, 0, 0], rot = [0, 0, 0], t, doorOpen = 0.88 }) => {
  const domePulse = 0.7 + 0.3 * Math.sin(t * 2.1);
  return (
    <group position={at} rotation={rot}>
      {/* Hollow-cabin chassis for abandoned sedan so empty seat is visible */}
      <mesh position={[0, 0.25, 0]} material={M('#171518')} geometry={RBOX(1.74, 0.08, 4.08, 0.02)} />
      <mesh position={[0, 0.48, 1.3]} material={M('#3a262c', { m: 0.3, r: 0.45 })} geometry={RBOX(1.8, 0.42, 1.44, 0.08)} />
      <mesh position={[0, 0.48, -1.45]} material={M('#3a262c', { m: 0.3, r: 0.45 })} geometry={RBOX(1.8, 0.42, 1.12, 0.08)} />
      <mesh position={[0.85, 0.44, -0.14]} material={M('#3a262c', { m: 0.3, r: 0.45 })} geometry={RBOX(0.1, 0.34, 1.54, 0.03)} />
      <mesh position={[0, 0.68, 1.3]} material={M('#2e1e23', { m: 0.3 })} geometry={RBOX(1.7, 0.14, 1.38, 0.06)} />
      <mesh position={[0, 0.72, -1.45]} material={M('#2e1e23', { m: 0.3 })} geometry={RBOX(1.68, 0.18, 1.02, 0.06)} />
      <mesh position={[0, 1.24, -0.15]} material={M('#3a262c', { m: 0.3 })} geometry={RBOX(1.5, 0.08, 1.8, 0.05)} />
      {[
        [-0.72, 0.98, 0.66, -0.45],
        [0.72, 0.98, 0.66, -0.45],
        [-0.72, 0.98, -0.96, 0.38],
        [0.72, 0.98, -0.96, 0.38],
      ].map(([x, y, z, rx], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[rx, 0, 0]} material={M('#1c1618')} geometry={RBOX(0.07, 0.56, 0.08, 0.015)} />
      ))}
      <mesh position={[0, 0.99, 0.66]} rotation={[-0.78, 0, 0]} userData={{ noCam: true }}>
        <planeGeometry args={[1.42, 0.66]} />
        <meshStandardMaterial color="#6e7c8a" transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {[
        [-0.85, 0.28, 1.3],
        [0.85, 0.28, 1.3],
        [-0.85, 0.28, -1.3],
        [0.85, 0.28, -1.3],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={M('#121316')} geometry={RCYL(0.32, 0.32, 0.22, 16)} />
          <mesh position={[x > 0 ? 0.09 : -0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M('#585d64', { m: 0.5 })} geometry={RCYL(0.16, 0.16, 0.06, 12)} />
        </group>
      ))}
      {/* Empty driver seat & steering wheel visible through wide-open door */}
      <mesh position={[-0.38, 0.56, -0.08]} material={M('#1b1a1e')} geometry={RBOX(0.46, 0.14, 0.5, 0.04)} />
      <mesh position={[-0.38, 0.86, -0.3]} rotation={[-0.22, 0, 0]} material={M('#1b1a1e')} geometry={RBOX(0.44, 0.54, 0.12, 0.04)} />
      <mesh position={[-0.38, 0.82, 0.34]} rotation={[-0.45, 0, 0]} material={M('#121418')}>
        <torusGeometry args={[0.15, 0.022, 8, 20]} />
      </mesh>
      {/* Open driver-side door swung wide into the road */}
      <group position={[-0.88, 0.6, 0.55]} rotation={[0, -doorOpen * 1.35, 0]}>
        <mesh position={[0, -0.1, -0.52]} material={M('#4d323a', { m: 0.3 })} geometry={RBOX(0.08, 0.44, 1.04, 0.02)} />
        <CarWindowGlass at={[0, 0.36, -0.52]} rot={[0, Math.PI / 2, 0]} t={t} scratch={0} />
      </group>
      {/* Dim amber dome light inside open car */}
      <mesh position={[0, 1.18, 0]} material={G(KIT.warm, 1.2 * domePulse)} geometry={RBOX(0.14, 0.03, 0.09, 0.01)} />
      <pointLight position={[-0.55, 1.15, 0.05]} intensity={3.2 * domePulse} distance={5.5} color={KIT.warm} />
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 8: RoadsideLamp (metal highway milepost reflector / occasional streetlamp)
// -------------------------------------------------------------------------------------------------------------
export const RoadsideLamp: React.FC<{ at?: V3; lit?: boolean; t: number; seed?: number }> = ({
  at = [0, 0, 0],
  lit = false,
  t,
  seed = 1,
}) => {
  const k = lit ? flick(t, seed, 0.1) : 0;
  return (
    <group position={at}>
      <mesh position={[0, 1.7, 0]} material={M('#3a4248', { m: 0.4 })} geometry={RCYL(0.05, 0.07, 3.4, 10)} />
      <mesh position={[0.35, 3.35, 0]} rotation={[0, 0, -0.25]} material={M('#3a4248')} geometry={RBOX(0.8, 0.06, 0.06, 0.01)} />
      <mesh position={[0.72, 3.24, 0]} material={lit ? G(KIT.warm, 1.8 * k) : M('#22282e')} geometry={RBOX(0.24, 0.09, 0.14, 0.02)} />
      {/* Red reflective highway marker strip */}
      <mesh position={[0, 1.05, 0.068]} material={G(KIT.red, 1.1)} geometry={RBOX(0.07, 0.22, 0.02, 0.005)} />
      {lit && <pointLight position={[0.72, 2.9, 0]} intensity={5.2 * k} distance={11} decay={1.6} color={KIT.warm} />}
      {lit && <Halo at={[0.72, 3.2, 0]} r={0.9} c={KIT.warm} o={0.28 * k} t={t} seed={seed} />}
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 9: ForestHighway (two-lane forest asphalt road, dashed line, tall pines, dense bushes, rocks, fog)
// -------------------------------------------------------------------------------------------------------------
export const ForestHighway: React.FC<{
  t: number;
  bend?: boolean;
  bushes?: boolean;
  distantLamp?: boolean;
}> = ({ t, bend = false, bushes = true, distantLamp = false }) => {
  const dashes = useMemo(() => Array.from({ length: 14 }, (_, i) => -26 + i * 4.2), []);
  const bushCoords = useMemo(() => {
    const q = rng(37);
    return Array.from({ length: 14 }, (_, i) => ({
      x: (i % 2 === 0 ? -4.3 : 4.3) + (q() - 0.5) * 1.1,
      z: -16 + i * 2.5,
      s: 1.05 + q() * 0.65,
      seed: i + 11,
    }));
  }, []);
  return (
    <group>
      <Ground flat={18} c="#141e19" seed={8} />
      {/* Asphalt roadbed */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M('#1c2228', { r: 0.85 })}>
        <planeGeometry args={[5.8, 70]} />
      </mesh>
      {/* Dashed yellow centerline */}
      {dashes.map((z, i) => (
        <mesh key={i} position={[bend && z < -2 ? (z + 2) * -0.18 : 0, 0.024, z]} rotation={[-Math.PI / 2, 0, bend && z < -2 ? 0.18 : 0]} material={M('#b89238')}>
          <planeGeometry args={[0.14, 1.9]} />
        </mesh>
      ))}
      {/* Curved bend continuation if bend */}
      {bend && (
        <mesh position={[2.8, 0.014, -18]} rotation={[-Math.PI / 2, 0, -0.36]} material={M('#1c2228', { r: 0.85 })}>
          <planeGeometry args={[5.8, 32]} />
        </mesh>
      )}
      {/* Dense forest flanking both sides */}
      <Forest t={t} n={32} area={[-24, 24, -28, 18]} clear={[[-5.0, 5.0, -28, 18]]} seed={23} s={[1.0, 1.85]} dead={0.12} />
      {/* Extra foreground parallax pines & roadside bushes */}
      <Pine at={[-5.0, 0, 5.4]} s={1.25} t={t} seed={3} />
      <Pine at={[5.0, 0, 4.2]} s={1.3} t={t} seed={7} />
      {bushes && bushCoords.map((b, i) => <Bush key={i} at={[b.x, 0, b.z]} s={b.s} t={t} seed={b.seed} c="#1a2c22" />)}
      {/* Hiding bush cluster on the grassy left shoulder */}
      {bushes && (
        <group position={[-4.5, 0, 0.2]}>
          <Bush at={[-0.7, 0, 1.6]} s={1.15} t={t} seed={51} c="#16281e" />
          <Bush at={[0.3, 0, 2.3]} s={0.95} t={t} seed={52} c="#1d3225" />
          <Bush at={[-0.9, 0, -1.5]} s={1.4} t={t} seed={53} c="#16281e" />
          <Bush at={[0.9, 0, -1.8]} s={1.2} t={t} seed={54} c="#1a2e22" />
        </group>
      )}
      {/* Stones, grass & clutter along shoulders */}
      <Grass t={t} n={100} area={[-10, 10, -14, 10]} clear={[[-3.0, 3.0, -14, 10]]} c="#243a2b" h={0.55} />
      <Rock at={[-3.3, 0.15, 2.4]} s={0.45} seed={4} />
      <Rock at={[3.5, 0.15, -3.2]} s={0.55} seed={9} />
      <Clutter t={t} area={[-4.8, -3.0, -5, 5]} n={10} seed={19} kinds={['paper', 'bottle', 'plant', 'box']} s={0.85} />
      <RoadsideLamp at={[3.3, 0, -6.5]} lit={distantLamp} t={t} seed={2} />
      <RoadsideLamp at={[-3.3, 0, 6.5]} lit={false} t={t} seed={5} />
      <Mist t={t} n={8} area={[-12, 12, -16, 10]} y={0.45} o={0.14} c="#20303a" size={10} />
    </group>
  );
};

// -------------------------------------------------------------------------------------------------------------
// STORY OBJECT 10: ReunionPorch (family reunion house porch with warm lights, framed wall picture, door, steps)
// -------------------------------------------------------------------------------------------------------------
export const ReunionPorch: React.FC<{ t: number; doorOpen?: number }> = ({ t, doorOpen = 0.55 }) => (
  <group>
    <Ground flat={16} c="#18211b" seed={4} />
    {/* Driveway asphalt */}
    <mesh position={[0, 0.015, 4.5]} rotation={[-Math.PI / 2, 0, 0]} material={M('#22282e')}><planeGeometry args={[7.5, 11]} /></mesh>
    {/* Family home front */}
    <group position={[0, 0, -3.5]}>
      <mesh position={[0, 1.8, 0]} material={M('#59625d')} geometry={RBOX(8.4, 3.6, 5.2, 0.05)} />
      <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 4, 0]} material={M('#2c3236')}><coneGeometry args={[6.4, 1.7, 4]} /></mesh>
      {/* Porch deck & steps */}
      <mesh position={[0, 0.18, 3.2]} material={M('#4a3c30')} geometry={RBOX(6.6, 0.36, 2.0, 0.02)} />
      <mesh position={[0, 0.08, 4.3]} material={M('#3d332a')} geometry={RBOX(2.4, 0.16, 0.5, 0.02)} />
      {/* Warm porch columns */}
      {[-2.8, 2.8].map((x, i) => (
        <mesh key={i} position={[x, 1.6, 4.0]} material={M('#d6d0c4')} geometry={RBOX(0.18, 2.8, 0.18, 0.02)} />
      ))}
      <Door at={[0, 0.36, 2.62]} open={doorOpen} lit={0.9} t={t} />
      <Window at={[-2.1, 1.7, 2.62]} t={t} lit={0.9} w={1.1} h={0.95} light={2.2} />
      <Window at={[2.1, 1.7, 2.62]} t={t} lit={0.85} w={1.1} h={0.95} light={2.0} />
      {/* Framed porch welcome plaque / picture */}
      <group position={[1.05, 1.75, 2.64]}>
        <mesh material={M('#3a2a1e')} geometry={RBOX(0.48, 0.62, 0.04, 0.01)} />
        <mesh position={[0, 0, 0.022]} material={M('#7e8e7a')}><planeGeometry args={[0.38, 0.5]} /></mesh>
      </group>
      {/* Warm porch hanging lamp */}
      <mesh position={[0, 2.65, 3.4]} material={G(KIT.warm, 1.6)} geometry={RCYL(0.1, 0.14, 0.18, 10)} />
      <pointLight position={[0, 2.55, 3.5]} intensity={4.8 * flick(t, 4, 0.08)} distance={11} decay={1.5} color={KIT.warm} />
      <Halo at={[0, 2.65, 3.4]} r={1.0} c={KIT.warm} o={0.28} t={t} seed={4} />
    </group>
    <Clutter t={t} area={[-2.4, 2.4, -0.4, 0.4]} y={0.36} n={6} seed={6} kinds={['plant', 'cup', 'paper', 'frame']} />
    <Forest t={t} n={16} area={[-18, 18, -18, -7]} seed={15} />
    <Grass t={t} n={48} area={[-9, 9, 0.5, 6]} clear={[[-3.8, 3.8, -1, 10]]} c="#223526" />
    <Mist t={t} n={4} area={[-9, 9, -2, 8]} y={0.35} o={0.07} c="#243038" size={8} />
  </group>
);
