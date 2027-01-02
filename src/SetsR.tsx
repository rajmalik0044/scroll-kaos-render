import React from 'react';
import { Set3 } from './Stage3';
import { CamSpec } from './k3/Cam';
import { V3, ss } from './k3/core';
import { Night } from './k3/World';
import { Person } from './k3/Person';
import { SoundTag, Pulse } from './k3/Kit3';
import {
  KIT,
  HERO,
  MIRA,
  PURSUER,
  HeroSedan,
  AbandonedSedan,
  ForestHighway,
  ReunionPorch,
  RoadsideLamp,
} from './MidnightHighway';

// Vertical 9:16 sets (1080x1920): drawn natively for the tall frame, importing nothing from SetsL.tsx.
const FR: Record<string, number> = { wide: 1, waist: 0.62, bust: 0.42, close: 0.3, detail: 0.22 };
const MOVE: Record<string, CamSpec['move']> = { still: 'hold', rise: 'crane' };
const EXT_BOX: [number, number, number, number, number, number] = [-16, 16, 0.25, 10, -20, 20];
const camR = (v: any, p: V3, l: V3, o: Partial<CamSpec> = {}, k0 = 1): CamSpec => {
  const k = (FR[v?.fr as string] ?? 1) / k0;
  return {
    p: [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k],
    l,
    fov: 58,
    dir: v?.dir ?? 1,
    breath: 1,
    box: EXT_BOX,
    ...o,
    move: v?.cm ? MOVE[v.cm] ?? v.cm : o.move,
  };
};

export const rporch: Set3 = ({ t, len, v, tag }) => {
  const doorOpen = v?.act === 'cardoor:open' ? 0.1 + 0.75 * ss(t / Math.max(0.8, len)) : v?.act === 'cardoor:close' ? 0.85 * (1 - ss(t / Math.max(0.8, len))) : Number(v?.door ?? 0.25);
  if (v?.tag) tag({ at: [0.2, 2.0, 1.8], text: v.tagText || 'LATE NIGHT', big: true });
  return (
    <>
      <Night t={t} density={0.025} amb={0.62} moonI={1.8} sky={KIT.night} fog={KIT.fog} />
      <ReunionPorch t={t} doorOpen={0.6} />
      <HeroSedan at={[1.4, 0, 5.1]} rot={[0, -0.35, 0]} t={t} headlights={!!v?.lights} doorOpen={doorOpen} showDriver={false} />
      <Person s={HERO} at={[0.25, 0.36, 0.5]} rot={-0.55} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'calm'} seed={3} />
      <Person s={MIRA} at={[-0.7, 0.36, 0.1]} rot={0.9} t={t} pose={v?.mpose || 'idle'} expr={v?.mexpr || 'sad'} seed={8} />
    </>
  );
};
rporch.camR = (v) => camR(v, [1.5, 1.8, 4.8], [-0.1, 1.3, 0.4], { fov: 58, minD: 1.4 }, 0.9);

export const rhighway: Set3 = ({ t, len, v, tag }) => {
  const drift = v?.driving ? (t / Math.max(1, len)) * 3.4 : 0;
  const carZ = v?.driving ? 3.2 - drift : 1.0;
  if (v?.tag) tag({ at: [0, 1.9, carZ], text: v.tagText || 'LONELY ROAD', big: true });
  return (
    <>
      <Night t={t} density={0.036} amb={0.56} moonI={2.1} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bend={!!v?.bend} bushes distantLamp={false} />
      <HeroSedan at={[0.9, 0, carZ]} rot={[0, Math.PI, 0]} t={t} headlights driving={!!v?.driving} driverPose="sit" driverExpr={v?.expr || 'calm'} clockTime={v?.clock || '11:05'} />
    </>
  );
};
rhighway.camR = (v) => camR(v, [2.4, 2.0, 5.8], [0.9, 1.0, 0.4], { fov: 60, minD: 1.5 }, 0.92);

export const rparked: Set3 = ({ t, len, v, tag }) => {
  const p = ss(t / Math.max(0.8, len));
  const stalkerX = v?.bolt ? -4.1 - p * 3.4 : -2.55;
  const stalkerZ = v?.bolt ? -2.3 - p * 3.0 : -0.35;
  if (v?.tag) tag({ at: [-3.8, 1.65, 0.2], text: v.tagText || 'SCRITCH... SCRATCH', big: true });
  return (
    <>
      <Night t={t} density={0.038} amb={0.55} moonI={2.0} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bushes distantLamp={false} />
      <HeroSedan
        at={[-3.9, 0, 0.2]}
        rot={[0, 0.22, 0]}
        t={t}
        headlights={!!v?.lights}
        brakes={!!v?.brakes}
        scratch={v?.scratch ? 0.95 : 0}
        clockTime={v?.clock || '11:22'}
        mirrorMode={v?.bolt ? 'dart' : 'empty'}
        driverPose={v?.sleep ? 'sleep' : 'sit'}
        driverExpr={v?.expr || (v?.sleep ? 'sleepy' : 'fear')}
      />
      {v?.stalker && (
        <Person
          s={PURSUER}
          at={[stalkerX, 0, stalkerZ]}
          rot={v?.bolt ? -2.35 : -1.45}
          t={t}
          pose={v?.bolt ? 'run' : 'crouch'}
          expr="angry"
          travel={false}
          seed={14}
        />
      )}
      {v?.scratch && <SoundTag at={[-3.1, 1.4, 0.35]} text="SCRATCH!" t={t} />}
      {v?.scratch && <Pulse at={[-3.05, 0.9, 0.2]} t={t} r={0.7} floor={false} />}
    </>
  );
};
rparked.camR = (v) => camR(v, [-0.9, 1.65, 4.9], [-3.8, 1.0, 0.1], { fov: 58, minD: 1.35 }, 0.9);

export const rcabin: Set3 = ({ t, len, v, tag }) => {
  const focus = v?.focus || 'driver';
  const timeStr = v?.clock || '12:40';
  if (v?.tag) {
    const tagAt: V3 = focus === 'clock' ? [-0.08, 1.05, 0.44] : [-0.45, 1.25, 0.1];
    tag({ at: tagAt, text: v.tagText || timeStr, big: true });
  }
  return (
    <>
      <Night t={t} density={0.032} amb={0.6} moonI={1.9} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bushes distantLamp={false} />
      <HeroSedan
        at={[0, 0, 0]}
        rot={[0, 0, 0]}
        t={t}
        headlights={!!v?.lights}
        brakes={!!v?.brakes}
        clockTime={timeStr}
        scratch={v?.scratch ?? 0.85}
        mirrorMode={v?.mirror || 'empty'}
        driving={!!v?.driving}
        driverPose={v?.pose || 'sit'}
        driverExpr={v?.expr || 'fear'}
        showDriver={focus !== 'clock' && focus !== 'key'}
        openCabin
      />
      {v?.scratchSound && <SoundTag at={[-0.95, 1.15, -0.1]} text="SCRATCH!" t={t} />}
    </>
  );
};
rcabin.camR = (v) => {
  const f = v?.focus || 'driver';
  if (f === 'clock') return camR(v, [0.02, 0.94, -0.06], [-0.08, 0.84, 0.44], { fov: 48, minD: 0.4 }, 0.95);
  if (f === 'window') return camR(v, [0.22, 1.05, 0.15], [-0.9, 0.92, 0.04], { fov: 54, minD: 0.6 }, 0.92);
  return camR(v, [0.62, 1.14, 0.16], [-0.38, 0.98, -0.12], { fov: 56, minD: 0.68 }, 0.92);
};

export const rmirrorview: Set3 = ({ t, len, v, tag }) => {
  const mode: 'dart' | 'chase' = v?.mode === 'chase' ? 'chase' : 'dart';
  const p = ss(t / Math.max(0.8, len));
  if (v?.tag) tag({ at: [0, 1.3, 0.5], text: v.tagText || (mode === 'chase' ? 'HE IS RUNNING!' : 'A SHADOW!'), big: true });
  return (
    <>
      <Night t={t} density={0.032} amb={0.58} moonI={2.1} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bushes distantLamp={false} />
      <HeroSedan
        at={[0, 0, 0]}
        rot={[0, 0, 0]}
        t={t}
        headlights
        brakes={mode === 'chase'}
        clockTime={mode === 'chase' ? '12:43' : '12:40'}
        mirrorMode={mode}
        driverPose="look"
        driverExpr="shock"
        showDriver={false}
        openCabin
      />
      <Person
        s={PURSUER}
        at={mode === 'chase' ? [0.1, 0, -4.6 + p * 2.2] : [-1.8 - p * 3.0, 0, -4.2 - p * 2.5]}
        rot={mode === 'chase' ? 0 : -2.3}
        t={t}
        pose="run"
        expr="angry"
        travel={false}
        seed={14}
      />
    </>
  );
};
rmirrorview.camR = (v) => camR(v, [0.1, 1.16, -0.14], [0, 1.18, 0.5], { fov: 46, minD: 0.45 }, 0.95);

export const rabandoned: Set3 = ({ t, len, v, tag }) => {
  const doorOpen = v?.act === 'abandoned:open' ? 0.5 + 0.45 * ss(t / Math.max(0.6, len)) : 0.92;
  if (v?.tag) tag({ at: [-1.5, 1.55, -2.5], text: v.tagText || 'EMPTY SEAT', big: true });
  return (
    <>
      <Night t={t} density={0.035} amb={0.58} moonI={2.1} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bend bushes distantLamp={false} />
      <AbandonedSedan at={[-1.3, 0, -3.0]} rot={[0, 0.18, 0]} t={t} doorOpen={doorOpen} />
      {v?.heroCar !== false && (
        <HeroSedan at={[1.2, 0, 3.2]} rot={[0, Math.PI - 0.12, 0]} t={t} headlights brakes clockTime="12:42" driverPose="look" driverExpr="fear" />
      )}
    </>
  );
};
rabandoned.camR = (v) => camR(v, [-2.9, 1.8, 2.5], [-1.2, 0.9, -2.8], { fov: 58, minD: 1.3 }, 0.9);

export const rchase: Set3 = ({ t, len, v, tag }) => {
  const p = ss(t / Math.max(0.8, len));
  const runnerZ = v?.escape ? -5.8 - p * 2.4 : -6.0 + p * 2.5;
  const carZ = v?.escape ? 1.5 + p * 4.8 : 0.6 + p * 1.3;
  if (v?.tag) tag({ at: [0.35, 2.2, runnerZ], text: v.tagText || 'STOP THE CAR!', big: true });
  return (
    <>
      <Night t={t} density={0.035} amb={0.58} moonI={2.2} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bend bushes distantLamp={false} />
      <HeroSedan at={[0.9, 0, carZ]} rot={[0, 0, 0]} t={t} headlights brakes={!v?.escape} driving clockTime="12:43" driverPose="look" driverExpr="shock" />
      <Person s={PURSUER} at={[0.3, 0, runnerZ]} rot={0.18} t={t} pose="run" expr="scream" travel={false} seed={14} />
      <pointLight position={[0.3, 1.9, runnerZ + 1.2]} intensity={2.6} distance={5} color={KIT.cold} />
      {v?.shout && <SoundTag at={[0.3, 2.1, runnerZ]} text="STOP!" t={t} />}
    </>
  );
};
rchase.camR = (v) => camR(v, [-1.7, 1.6, 2.8], [0.35, 1.15, -3.2], { fov: 60, minD: 1.35 }, 0.9);

export const rqcard: Set3 = ({ t }) => (
  <>
    <Night t={t} density={0.038} amb={0.52} moonI={1.8} sky={KIT.night} fog={KIT.fog} />
    <ForestHighway t={t} bushes distantLamp />
    <RoadsideLamp at={[-2.6, 0, 1.2]} lit t={t} seed={9} />
    <HeroSedan at={[1.0, 0, -2.5]} rot={[0, Math.PI, 0]} t={t} headlights driving driverPose="sit" driverExpr="fear" />
  </>
);
rqcard.camR = (v) => camR(v, [-2.2, 2.0, 5.8], [0, 1.2, -2.0], { fov: 58 }, 1);

export const SETS: Record<string, Set3> = {
  rporch,
  rhighway,
  rparked,
  rcabin,
  rmirrorview,
  rabandoned,
  rchase,
  rqcard,
};
