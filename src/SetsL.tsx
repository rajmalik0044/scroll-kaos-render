import React from 'react';
import { Set3, SetP } from './Stage3';
import { CamSpec, onSpeaker } from './k3/Cam';
import { V3, ss } from './k3/core';
import { Person, headTop } from './k3/Person';
import { Night, Ground } from './k3/World';
import { endOverlay } from './k3/EndScreen3';
import {
  KIT,
  QUESTION,
  HERO,
  HERO_BLOOD,
  TEACHER,
  COP,
  DAD,
  SOLICITOR_A,
  SOLICITOR_B,
  CLASSMATE,
  KID_A,
  KID_B,
  ROOM_BOX,
  HALL_BOX,
  PORCH_BOX,
  ROAD_BOX,
  StudioRoom,
  HallInterior,
  SuburbanFront,
  RoadCars,
  StageBloodProps,
  PamphletBag,
  SolicitorBike,
} from './DevilsDoor';

const FR: Record<string, number> = { wide: 1, waist: 0.62, bust: 0.42, close: 0.3, detail: 0.22 };
const near = (v: any, p: V3, l: V3, k0 = 1): V3 => {
  const k = (FR[v?.fr as string] ?? 1) / k0;
  return [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k];
};
const MOVE: Record<string, CamSpec['move']> = { still: 'hold', rise: 'crane' };
const cam = (v: any, p: V3, l: V3, o: Partial<CamSpec> = {}, k0 = 1): CamSpec => ({
  p: near(v, p, l, k0),
  l,
  fov: 42,
  dir: v?.dir ?? 1,
  breath: 1,
  box: PORCH_BOX,
  ...o,
  move: v?.cm ? MOVE[v.cm] ?? v.cm : o.move,
});

// ---- 0: Teaser / Porch reveal (door creaking open at 2:45 PM, zombie drag, shocked solicitors)
export const porchdoor: Set3 = ({ t, v, len }) => {
  const open = v?.open !== undefined ? Number(v.open) : 0.15 + 0.65 * ss(t / Math.max(1, len));
  return (
    <>
      <SuburbanFront t={t} doorOpen={open} blood />
      <Person s={HERO_BLOOD} at={[0, 0.32, 0.22]} rot={0} t={t} pose={v?.pose || 'walk'} expr={v?.expr || 'scream'} speed={0.45} travel={false} voice="man" v={v} />
      <Person s={SOLICITOR_A} at={[-0.7, 0.32, 1.35]} rot={Math.PI - 0.35} t={t} pose="recoil" expr="shock" seed={4} />
      <Person s={SOLICITOR_B} at={[0.75, 0.32, 1.4]} rot={Math.PI + 0.35} t={t} pose="cover" expr="fear" seed={7} />
      <PamphletBag at={[-0.95, 0.32, 1.3]} rot={0.4} />
    </>
  );
};
porchdoor.cam = (v) =>
  onSpeaker(cam(v, [1.55, 1.48, 3.85], [0, 1.25, 0.55], { fov: 44, box: PORCH_BOX }), { man: headTop(HERO_BLOOD, [0, 0.32, 0.22]) }, v);

export const zombiedrag: Set3 = ({ t, v }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.85} blood />
    <Person s={HERO_BLOOD} at={[0, 0.32, 0.45]} rot={0} t={t} pose={v?.pose || 'reach'} expr={v?.expr || 'scream'} seed={3} />
  </>
);
zombiedrag.cam = (v) => cam(v, [1.25, 1.18, 2.6], [0, 1.32, 0.45], { angle: 'low', fov: 44, box: PORCH_BOX, minD: 1.35 }, 0.65);

export const porchshock: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.65, 2.05, 1.35], text: '2:45 PM', big: true });
  return (
    <>
      <SuburbanFront t={t} doorOpen={0.85} blood />
      <Person s={SOLICITOR_A} at={[-0.65, 0.32, 1.35]} rot={0.25} t={t} pose="recoil" expr="shock" seed={5} />
      <Person s={SOLICITOR_B} at={[0.7, 0.32, 1.38]} rot={-0.25} t={t} pose="cover" expr="fear" seed={8} />
      <PamphletBag at={[0.92, 0.32, 1.3]} rot={-0.3} />
    </>
  );
};
porchshock.cam = (v) => cam(v, [0.25, 1.48, 3.55], [0, 1.32, 1.35], { fov: 42, box: PORCH_BOX }, 0.62);

// ---- 2: Theatre makeup class (October 2011)
export const studio: Set3 = ({ t, v }) => (
  <>
    <StudioRoom t={t} blood />
    <Person s={HERO} at={[-0.9, 0, -1.35]} rot={Math.PI} t={t} pose={v?.pose || 'sit'} busy="work" expr={v?.expr || 'smile'} seed={2} />
    <Person s={CLASSMATE} at={[1.6, 0, -1.35]} rot={Math.PI} t={t} pose="sit" busy="work" expr="calm" seed={6} />
    <Person s={TEACHER} at={[0.35, 0, -0.5]} rot={-0.2} t={t} pose="idle" expr="calm" voice="teacher" v={v} seed={9} />
  </>
);
studio.cam = (v) =>
  onSpeaker(cam(v, [2.2, 1.65, 2.9], [0, 1.2, -1.3], { fov: 46, box: ROOM_BOX }), { teacher: headTop(TEACHER, [0.35, 0, -0.5]) }, v);

export const bloodkit: Set3 = ({ t, v }) => (
  <>
    <StudioRoom t={t} blood />
    <StageBloodProps at={[-0.65, 0.82, -2.05]} t={t} spread={1.2} />
    <Person s={HERO} at={[-1.35, 0, -1.5]} rot={Math.PI * 0.72} t={t} pose={v?.pose || 'sit'} busy="work" expr={v?.expr || 'determined'} seed={2} />
  </>
);
bloodkit.cam = (v) => cam(v, [0.15, 1.35, -1.1], [-0.75, 1.0, -2.0], { fov: 38, box: ROOM_BOX }, 0.35);

export const mirrorcheck: Set3 = ({ t, tag }) => {
  tag({ at: [-0.9, 1.75, -1.45], text: 'STAGE BLOOD', big: true });
  return (
    <>
      <StudioRoom t={t} blood />
      <Person s={HERO_BLOOD} at={[-0.9, 0, -1.45]} rot={Math.PI * 0.25} t={t} pose="idle" expr="smile" seed={3} />
    </>
  );
};
mirrorcheck.cam = (v) => cam(v, [-1.85, 1.48, -0.45], [-0.95, 1.35, -1.6], { fov: 42, box: ROOM_BOX, minD: 1.45 }, 0.72);

// ---- 3: Pulled over by campus police
export const roadstop: Set3 = ({ t, v }) => (
  <>
    <Night t={t} density={0.005} amb={1.3} ambC="#ffd2b8" hemi={1.4} moonI={1.1} rim={0.5} fill={0.5} stars={true} fog={KIT.fog} />
    <Ground flat={20} c="#2b2d34" />
    <RoadCars t={t} cop />
    <Person s={HERO_BLOOD} at={[1.25, 0, 1.1]} rot={Math.PI / 2} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'calm'} seed={3} />
    <Person s={COP} at={[2.05, 0, 1.1]} rot={-Math.PI / 2} t={t} pose="point" expr="shock" voice="cop" v={v} seed={11} />
  </>
);
roadstop.cam = (v) =>
  onSpeaker(cam(v, [4.6, 1.65, 3.8], [1.4, 1.25, 0.8], { fov: 44, box: ROAD_BOX }), { cop: headTop(COP, [2.05, 0, 1.1]) }, v);

export const carlights: Set3 = ({ t, tag }) => {
  tag({ at: [-0.35, 1.65, -4.4], text: 'CAMPUS POLICE', big: true });
  return (
    <>
      <Night t={t} density={0.005} amb={1.3} ambC="#ffd2b8" hemi={1.4} moonI={1.1} rim={0.5} fill={0.5} stars={true} fog={KIT.fog} />
      <RoadCars t={t} cop />
      <Person s={COP} at={[2.0, 0, -2.5]} rot={0.15} t={t} pose="walk" travel={false} expr="determined" seed={11} />
    </>
  );
};
carlights.cam = (v) => cam(v, [3.6, 1.4, -0.5], [0.2, 1.1, -3.5], { fov: 44, box: ROAD_BOX });

// ---- 4: Home with Dad & the 2:45 clock
export const halldad: Set3 = ({ t, v }) => (
  <>
    <HallInterior t={t} doorOpen={0} blood />
    <Person s={HERO_BLOOD} at={[-0.45, 0, 0.4]} rot={0.5} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'smile'} seed={3} />
    <Person s={DAD} at={[0.5, 0, 0.8]} rot={-0.6} t={t} pose="idle" expr="smile" voice="father" v={v} seed={14} />
  </>
);
halldad.cam = (v) =>
  onSpeaker(cam(v, [0.4, 1.55, 3.4], [0, 1.35, 0.6], { fov: 44, box: HALL_BOX }), { father: headTop(DAD, [0.5, 0, 0.8]) }, v);

export const clockshot: Set3 = ({ t, tag }) => {
  tag({ at: [-1.5, 2.15, -1.5], text: '2:45 PM', big: true });
  return (
    <>
      <HallInterior t={t} doorOpen={0} blood />
      <Person s={HERO_BLOOD} at={[0.2, 0, 0.6]} rot={-0.4} t={t} pose="look" side={-1} expr="calm" seed={3} />
    </>
  );
};
clockshot.cam = (v) => cam(v, [0.55, 1.75, -0.75], [-1.45, 1.75, -1.5], { fov: 38, box: HALL_BOX, minD: 1.0 }, 0.45);

// ---- 5: Answering the door (3+ act steps: door:approach -> door:grip -> door:open -> door:through)
export const doorapproach: Set3 = ({ t }) => (
  <>
    <HallInterior t={t} doorOpen={0} blood />
    <Person s={HERO_BLOOD} at={[0, 0, 1.95]} rot={0} t={t} pose="walk" speed={0.5} travel={false} expr="scream" seed={3} />
  </>
);
doorapproach.cam = (v) => cam(v, [0.95, 1.38, 3.2], [0, 1.15, 1.95], { fov: 44, box: HALL_BOX });

export const doorgrip: Set3 = ({ t }) => (
  <>
    <HallInterior t={t} doorOpen={0.04} blood />
    <Person s={HERO_BLOOD} at={[-0.35, 0, 2.85]} rot={0.35} t={t} pose="reach" expr="scream" seed={3} />
  </>
);
doorgrip.cam = (v) => cam(v, [1.15, 1.32, 2.05], [-0.05, 1.12, 3.25], { fov: 44, box: HALL_BOX, angle: 'dutch', minD: 1.45 }, 0.75);

export const dooropen: Set3 = ({ t, len, v }) => {
  const open = 0.05 + 0.78 * ss(t / Math.max(1, len));
  return (
    <>
      <SuburbanFront t={t} doorOpen={open} blood />
      <Person s={HERO_BLOOD} at={[0, 0.32, 0.22]} rot={0} t={t} pose="reach" expr="scream" voice="man" v={v} seed={3} />
      <Person s={SOLICITOR_A} at={[-0.65, 0.32, 1.35]} rot={Math.PI - 0.2} t={t} pose="idle" expr="shock" seed={4} />
      <Person s={SOLICITOR_B} at={[0.7, 0.32, 1.38]} rot={Math.PI + 0.2} t={t} pose="recoil" expr="fear" seed={7} />
    </>
  );
};
dooropen.cam = (v) =>
  onSpeaker(cam(v, [1.85, 1.55, 3.6], [0, 1.4, 0.45], { fov: 44, box: PORCH_BOX }), { man: headTop(HERO_BLOOD, [0, 0.32, 0.22]) }, v);

export const boltaway: Set3 = ({ t }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.85} blood bikes={false} />
    <Person s={HERO_BLOOD} at={[0, 0.32, 0.55]} rot={0} t={t} pose="idle" expr="shock" seed={3} />
    <Person s={SOLICITOR_A} at={[-1.4, 0, 5.2]} rot={-Math.PI / 2} t={t} pose="run" expr="fear" speed={1.2} seed={4} />
    <Person s={SOLICITOR_B} at={[-2.2, 0, 5.6]} rot={-Math.PI / 2} t={t} pose="run" expr="fear" speed={1.15} seed={7} />
    <SolicitorBike at={[-3.2, 0, 5.0]} rot={Math.PI} t={t} move />
    <SolicitorBike at={[-4.0, 0, 5.4]} rot={Math.PI} t={t} move />
  </>
);
boltaway.cam = (v) => cam(v, [3.2, 1.85, 8.6], [-1.8, 1.1, 4.5], { fov: 48, box: PORCH_BOX });

// ---- 6: Kids arrive & the "home of the devil" rumor
export const kidsarrive: Set3 = ({ t }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.8} blood />
    <Person s={HERO_BLOOD} at={[0, 0.32, 0.55]} rot={0} t={t} pose="idle" busy="wave" expr="smile" seed={3} />
    <Person s={KID_A} at={[-0.55, 0, 3.3]} rot={Math.PI} t={t} pose="cheer" expr="smile" seed={15} />
    <Person s={KID_B} at={[0.55, 0, 3.5]} rot={Math.PI} t={t} pose="walk" travel={false} expr="smile" seed={16} />
  </>
);
kidsarrive.cam = (v) => cam(v, [2.4, 1.45, 6.2], [0, 1.0, 2.2], { fov: 44, box: PORCH_BOX });

export const devilrumor: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-2.0, 2.05, 7.2], text: 'HOME OF THE DEVIL', big: true });
  return (
    <>
      <SuburbanFront t={t} doorOpen={0.2} blood={false} />
      <Person s={SOLICITOR_A} at={[-2.0, 0, 7.2]} rot={1.3} t={t} pose="point" expr="fear" voice="solicitor" v={v} seed={4} />
      <Person s={SOLICITOR_B} at={[-2.8, 0, 7.4]} rot={1.2} t={t} pose="look" side={-1} expr="fear" seed={7} />
      <PamphletBag at={[-2.1, 0.85, 7.2]} rot={0.2} />
    </>
  );
};
devilrumor.cam = (v) =>
  onSpeaker(cam(v, [0.85, 1.5, 9.0], [-2.0, 1.15, 6.2], { fov: 42, box: PORCH_BOX }), { solicitor: headTop(SOLICITOR_A, [-2.0, 0, 7.2]) }, v);

// ---- End screen (last 10 s)
export const end: Set3 = ({ t }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.45} blood={false} />
    <Person s={HERO} at={[0, 0.32, 0.65]} rot={0} t={t} pose="idle" expr="smile" seed={3} />
    <Person s={DAD} at={[0.9, 0.32, 0.8]} rot={-0.4} t={t} pose="idle" expr="smile" seed={14} />
  </>
);
end.cam = () => ({ p: [2.8, 1.9, 6.4], l: [0.2, 1.3, 1.0], fov: 44, move: 'arc', amt: 0.2, breath: 1 });
end.overlay = endOverlay(QUESTION) as any;

export const SETS: Record<string, Set3> = {
  porchdoor,
  zombiedrag,
  porchshock,
  studio,
  bloodkit,
  mirrorcheck,
  roadstop,
  carlights,
  halldad,
  clockshot,
  doorapproach,
  doorgrip,
  dooropen,
  boltaway,
  kidsarrive,
  devilrumor,
  end,
};
