import React from 'react';
import { Set3 } from './Stage3';
import { CamSpec, onSpeaker } from './k3/Cam';
import { V3, ss } from './k3/core';
import { Night } from './k3/World';
import { Person, headTop as pHead } from './k3/Person';
import { SoundTag, Pulse, fileBanner } from './k3/Kit3';
import { endOverlay } from './k3/EndScreen3';
import {
  QUESTION,
  KIT,
  HERO,
  MIRA,
  PURSUER,
  headTop,
  HeroSedan,
  AbandonedSedan,
  ForestHighway,
  ReunionPorch,
  DashClock,
  RearviewMirror,
  CarWindowGlass,
  CarKeyIgnition,
  HeadlightsBeam,
  RoadsideLamp,
} from './MidnightHighway';

const FR: Record<string, number> = { wide: 1, waist: 0.62, bust: 0.42, close: 0.3, detail: 0.22 };
const near = (v: any, p: V3, l: V3, k0 = 1): V3 => {
  const k = (FR[v?.fr as string] ?? 1) / k0;
  return [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k];
};
const MOVE: Record<string, CamSpec['move']> = { still: 'hold', rise: 'crane' };
const EXT_BOX: [number, number, number, number, number, number] = [-16, 16, 0.25, 10, -20, 20];
const cam = (v: any, p: V3, l: V3, o: Partial<CamSpec> = {}, k0 = 1): CamSpec => ({
  p: near(v, p, l, k0),
  l,
  fov: 44,
  dir: v?.dir ?? 1,
  breath: 1,
  box: EXT_BOX,
  ...o,
  move: v?.cm ? MOVE[v.cm] ?? v.cm : o.move,
});

// ---- 1. Reunion House Porch (opening departure with Mira & Noah)
export const porch: Set3 = ({ t, len, v, tag }) => {
  const doorOpen = v?.act === 'cardoor:open' ? 0.1 + 0.75 * ss(t / Math.max(0.8, len)) : v?.act === 'cardoor:close' ? 0.85 * (1 - ss(t / Math.max(0.8, len))) : Number(v?.door ?? 0.25);
  if (v?.tag) tag({ at: [0.3, 1.9, 2.2], text: v.tagText || 'TWO-HOUR DRIVE', big: true });
  return (
    <>
      <Night t={t} density={0.024} amb={0.62} moonI={1.8} sky={KIT.night} fog={KIT.fog} />
      <ReunionPorch t={t} doorOpen={0.6} />
      <HeroSedan at={[1.8, 0, 5.2]} rot={[0, -0.35, 0]} t={t} headlights={!!v?.lights} doorOpen={doorOpen} showDriver={false} />
      <Person s={HERO} at={[0.25, 0.36, 0.45]} rot={-0.6} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'calm'} voice="man" v={v} seed={3} />
      <Person s={MIRA} at={[-0.75, 0.36, 0.05]} rot={0.95} t={t} pose={v?.mpose || 'idle'} expr={v?.mexpr || 'sad'} voice="sister" v={v} seed={8} />
    </>
  );
};
porch.cam = (v) =>
  onSpeaker(
    cam(v, [2.1, 1.8, 4.4], [-0.15, 1.3, 0.25], { fov: 44 }, 0.9),
    { man: headTop(HERO, [0.25, 0.36, 0.45]), sister: headTop(MIRA, [-0.75, 0.36, 0.05]) },
    v,
  );

// ---- 2. Lonely Forest Highway (driving through tall trees and dense bushes at night)
export const highway: Set3 = ({ t, len, v, tag }) => {
  const drift = v?.driving ? (t / Math.max(1, len)) * 3.8 : 0;
  const carZ = v?.driving ? 3.5 - drift : 1.0;
  if (v?.tag) tag({ at: [0, 1.8, carZ], text: v.tagText || 'NO LIGHTS AHEAD', big: true });
  return (
    <>
      <Night t={t} density={0.036} amb={0.56} moonI={2.1} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bend={!!v?.bend} bushes distantLamp={false} />
      <HeroSedan
        at={[1.1, 0, carZ]}
        rot={[0, Math.PI, 0]}
        t={t}
        headlights
        driving={!!v?.driving}
        driverPose="sit"
        driverExpr={v?.expr || 'calm'}
        clockTime={v?.clock || '11:05'}
        voice="man"
        v={v}
      />
    </>
  );
};
highway.cam = (v) =>
  cam(v, [3.3, 1.75, 5.4], [1.1, 0.9, 0.4], { fov: 46 }, 0.92);

// ---- 3. Parked Behind Roadside Bushes (11:22 sleep, 11:50 & 12:40 scratching, shadow bolting into trees)
export const parked: Set3 = ({ t, len, v, tag }) => {
  const p = ss(t / Math.max(0.8, len));
  const stalkerX = v?.bolt ? -4.2 - p * 3.6 : -2.6;
  const stalkerZ = v?.bolt ? -2.35 - p * 3.2 : -0.35;
  if (v?.tag) tag({ at: [-3.9, 1.5, 0.2], text: v.tagText || 'BEHIND BUSHES', big: true });
  return (
    <>
      <Night t={t} density={0.038} amb={0.55} moonI={2.0} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bushes distantLamp={false} />
      <HeroSedan
        at={[-3.95, 0, 0.2]}
        rot={[0, 0.22, 0]}
        t={t}
        headlights={!!v?.lights}
        brakes={!!v?.brakes}
        scratch={v?.scratch ? 0.95 : 0}
        clockTime={v?.clock || '11:22'}
        mirrorMode={v?.bolt ? 'dart' : 'empty'}
        driverPose={v?.sleep ? 'sleep' : 'sit'}
        driverExpr={v?.expr || (v?.sleep ? 'sleepy' : 'fear')}
        voice="man"
        v={v}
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
      {v?.scratch && <SoundTag at={[-3.1, 1.35, 0.35]} text="SCRITCH!" t={t} />}
      {v?.scratch && <Pulse at={[-3.05, 0.9, 0.2]} t={t} r={0.75} floor={false} />}
    </>
  );
};
parked.cam = (v) =>
  onSpeaker(
    cam(v, [-0.5, 1.45, 4.6], [-3.8, 0.95, 0.1], { fov: 44 }, 0.9),
    { man: headTop(HERO, [-4.3, 0.02, 0.15]) },
    v,
  );

// ---- 4. Car Cabin Interior (openCabin=true: dashboard clock 11:22 / 11:50 / 12:40, ignition key, window scratches, Noah)
export const cabin: Set3 = ({ t, len, v, tag }) => {
  const focus = v?.focus || 'driver';
  const timeStr = v?.clock || '12:40';
  if (v?.tag) {
    const tagAt: V3 = focus === 'clock' ? [-0.08, 1.05, 0.44] : focus === 'window' ? [-0.9, 1.25, 0.05] : [0, 1.35, 0.5];
    tag({ at: tagAt, text: v.tagText || timeStr, big: true });
  }
  const keyRot = v?.act === 'escape:key' ? 0.35 * ss(t / Math.max(0.6, len)) : 0;
  return (
    <>
      <Night t={t} density={0.032} amb={0.6} moonI={1.9} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bushes distantLamp={false} />
      <group position={[0, 0, 0]}>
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
          voice="man"
          v={v}
        />
        {v?.scratchSound && <SoundTag at={[-0.95, 1.15, -0.1]} text="SCRATCH!" t={t} />}
        {v?.stalkerOutside && (
          <Person
            s={PURSUER}
            at={[-1.45, 0, -0.35]}
            rot={1.45}
            t={t}
            pose="reach"
            expr="angry"
            seed={14}
          />
        )}
        {keyRot > 0 && <Pulse at={[-0.24, 0.76, 0.4]} t={t} r={0.35} floor={false} />}
      </group>
    </>
  );
};
cabin.cam = (v) => {
  const f = v?.focus || 'driver';
  if (f === 'clock') return cam(v, [0.02, 0.94, 0.02], [-0.08, 0.84, 0.44], { fov: 38, minD: 0.35 }, 0.9);
  if (f === 'key') return cam(v, [-0.15, 0.86, 0.02], [-0.24, 0.76, 0.4], { fov: 38, minD: 0.35 }, 0.9);
  if (f === 'window') return cam(v, [0.22, 1.05, 0.12], [-0.9, 0.95, 0.04], { fov: 44, minD: 0.5 }, 0.9);
  return onSpeaker(
    cam(v, [0.58, 1.12, 0.14], [-0.38, 0.98, -0.12], { fov: 48, minD: 0.65 }, 0.92),
    { man: headTop(HERO, [-0.38, 0.02, -0.12]) },
    v,
  );
};

// ---- 5. Rearview Mirror Focus (dark shadow running into forest OR terrifying man sprinting toward bumper)
export const mirrorview: Set3 = ({ t, len, v, tag }) => {
  const mode: 'dart' | 'chase' = v?.mode === 'chase' ? 'chase' : 'dart';
  const p = ss(t / Math.max(0.8, len));
  if (v?.tag) tag({ at: [0, 1.28, 0.5], text: v.tagText || (mode === 'chase' ? 'IN THE MIRROR' : 'SHADOW IN TREES'), big: true });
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
mirrorview.cam = (v) => cam(v, [0.08, 1.16, -0.06], [0, 1.18, 0.5], { fov: 36, minD: 0.4 }, 0.95);

// ---- 6. Second Abandoned Car Around the Bend (driver-side door wide open, empty seat)
export const abandoned: Set3 = ({ t, len, v, tag }) => {
  const doorOpen = v?.act === 'abandoned:open' ? 0.5 + 0.45 * ss(t / Math.max(0.6, len)) : 0.92;
  if (v?.tag) tag({ at: [-1.7, 1.5, -2.5], text: v.tagText || 'OPEN DOOR · EMPTY', big: true });
  return (
    <>
      <Night t={t} density={0.035} amb={0.58} moonI={2.1} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bend bushes distantLamp={false} />
      <AbandonedSedan at={[-1.4, 0, -3.2]} rot={[0, 0.18, 0]} t={t} doorOpen={doorOpen} />
      {v?.heroCar !== false && (
        <HeroSedan
          at={[1.35, 0, 3.2]}
          rot={[0, Math.PI - 0.12, 0]}
          t={t}
          headlights
          brakes
          clockTime="12:42"
          driverPose="look"
          driverExpr="fear"
          voice="man"
          v={v}
        />
      )}
    </>
  );
};
abandoned.cam = (v) =>
  cam(v, [-3.4, 1.65, 2.2], [-1.3, 0.85, -3.0], { fov: 44 }, 0.9);

// ---- 7. Highway Chase (man sprinting full speed at the car shouting "Hey! Stop the car! Get out! Right now!")
export const chase: Set3 = ({ t, len, v, tag }) => {
  const p = ss(t / Math.max(0.8, len));
  const runnerZ = v?.escape ? -5.8 - p * 2.5 : -6.2 + p * 2.6;
  const carZ = v?.escape ? 1.5 + p * 5.2 : 0.5 + p * 1.4;
  if (v?.tag) tag({ at: [-0.2, 2.1, runnerZ], text: v.tagText || 'STOP THE CAR!', big: true });
  return (
    <>
      <Night t={t} density={0.035} amb={0.58} moonI={2.2} sky={KIT.night} fog={KIT.fog} />
      <ForestHighway t={t} bend bushes distantLamp={false} />
      <HeroSedan
        at={[1.1, 0, carZ]}
        rot={[0, 0, 0]}
        t={t}
        headlights
        brakes={!v?.escape}
        driving
        clockTime="12:43"
        driverPose="look"
        driverExpr="shock"
      />
      <Person
        s={PURSUER}
        at={[0.35, 0, runnerZ]}
        rot={0.18}
        t={t}
        pose="run"
        expr="scream"
        travel={false}
        voice="pursuer"
        v={v}
        seed={14}
      />
      <pointLight position={[0.35, 1.9, runnerZ + 1.2]} intensity={2.6} distance={5} color={KIT.cold} />
      {v?.shout && <SoundTag at={[0.35, 2.05, runnerZ]} text="HEY! STOP!" t={t} />}
      {v?.shout && <Pulse at={[0.35, 0.2, runnerZ]} t={t} r={1.0} />}
    </>
  );
};
chase.cam = (v) =>
  onSpeaker(
    cam(v, [-2.2, 1.45, 2.2], [0.4, 1.1, -3.2], { fov: 46 }, 0.9),
    { pursuer: headTop(PURSUER, [0.35, 0, -4.8]) },
    v,
  );

// ---- 8. Credit / Reflection Milepost Card Set
export const qcard: Set3 = ({ t, v }) => (
  <>
    <Night t={t} density={0.038} amb={0.52} moonI={1.8} sky={KIT.night} fog={KIT.fog} />
    <ForestHighway t={t} bushes distantLamp />
    <RoadsideLamp at={[-2.9, 0, 1.2]} lit t={t} seed={9} />
    <HeroSedan at={[1.2, 0, -2.5]} rot={[0, Math.PI, 0]} t={t} headlights driving driverPose="sit" driverExpr="fear" />
  </>
);
qcard.cam = (v) => cam(v, [-2.6, 1.85, 5.8], [0, 1.2, -2.0], { fov: 44 }, 1);
qcard.overlay = fileBanner('CASE FILE · MILE 12:40', 'A late-night forest highway encounter');

// ---- 9. 10-second End Screen (long video only: Noah idle beside the highway, distant figure in trees, clear right/bottom zones)
export const end: Set3 = ({ t }) => (
  <>
    <Night t={t} density={0.036} amb={0.55} moonI={2.0} sky={KIT.night} fog={KIT.fog} />
    <ForestHighway t={t} bushes distantLamp />
    <HeroSedan at={[-3.4, 0, -1.6]} rot={[0, 0.2, 0]} t={t} headlights={false} brakes showDriver={false} />
    <Person s={HERO} at={[-2.2, 0, 0.8]} rot={-0.35} t={t} pose="idle" expr="fear" seed={3} />
    <Person s={PURSUER} at={[3.2, 0, -9.5]} rot={0.2} t={t} pose="idle" expr="angry" seed={14} />
  </>
);
end.cam = (v) => cam(v, [-0.5, 1.55, 5.8], [-0.8, 1.1, -2.5], { fov: 44, move: 'pull', amt: 0.25 }, 1);
end.overlay = endOverlay(QUESTION);

export const SETS: Record<string, Set3> = {
  porch,
  highway,
  parked,
  cabin,
  mirrorview,
  abandoned,
  chase,
  qcard,
  end,
};
