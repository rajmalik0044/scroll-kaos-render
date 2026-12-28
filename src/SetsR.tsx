import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Set3 } from './Stage3';
import { CamSpec } from './k3/Cam';
import { V3, ss } from './k3/core';
import { Person } from './k3/Person';
import { Night, Ground } from './k3/World';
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
const MOVE: Record<string, CamSpec['move']> = { still: 'hold', rise: 'crane' };
const camR = (v: any, p: V3, l: V3, o: Partial<CamSpec> = {}, k0 = 1): CamSpec => {
  const k = (FR[v?.fr as string] ?? 1) / k0;
  return {
    p: [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k],
    l,
    fov: 58,
    dir: v?.dir ?? 1,
    breath: 1,
    box: PORCH_BOX,
    ...o,
    move: v?.cm ? MOVE[v.cm] ?? v.cm : o.move,
  };
};

export const rporchdoor: Set3 = ({ t, v, len }) => {
  const open = v?.open !== undefined ? Number(v.open) : 0.15 + 0.65 * ss(t / Math.max(1, len));
  return (
    <>
      <SuburbanFront t={t} doorOpen={open} blood />
      <Person s={HERO_BLOOD} at={[0, 0.32, 0.22]} rot={0} t={t} pose={v?.pose || 'walk'} expr={v?.expr || 'scream'} speed={0.45} travel={false} seed={3} />
      <Person s={SOLICITOR_A} at={[-0.6, 0.32, 1.35]} rot={Math.PI - 0.3} t={t} pose="recoil" expr="shock" seed={4} />
      <Person s={SOLICITOR_B} at={[0.65, 0.32, 1.38]} rot={Math.PI + 0.3} t={t} pose="cover" expr="fear" seed={7} />
      <PamphletBag at={[-0.85, 0.32, 1.3]} rot={0.3} />
    </>
  );
};
rporchdoor.camR = (v) => camR(v, [1.5, 1.35, 4.1], [0, 1.18, 0.75], { fov: 56, box: [-5.8, 5.8, 0.85, 2.1, -1.2, 9.8], minD: 1.6 });

export const rzombiedrag: Set3 = ({ t, v }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.85} blood />
    <Person s={HERO_BLOOD} at={[0, 0.32, 0.45]} rot={0} t={t} pose={v?.pose || 'reach'} expr={v?.expr || 'scream'} seed={3} />
  </>
);
rzombiedrag.camR = (v) => camR(v, [1.25, 1.18, 2.6], [0, 1.32, 0.45], { angle: 'low', fov: 50, box: PORCH_BOX, minD: 1.4 }, 0.65);

export const rstudio: Set3 = ({ t, v }) => (
  <>
    <StudioRoom t={t} blood />
    <Person s={HERO} at={[-0.9, 0, -1.35]} rot={Math.PI * 0.72} t={t} pose={v?.pose || 'sit'} busy="work" expr={v?.expr || 'smile'} seed={2} />
    <Person s={TEACHER} at={[0.35, 0, -0.5]} rot={-0.2} t={t} pose="idle" expr="calm" seed={9} />
  </>
);
rstudio.camR = (v) => camR(v, [1.25, 1.48, 2.75], [-0.35, 1.18, -1.35], { fov: 56, box: ROOM_BOX, minD: 1.4 }, 0.78);

export const rbloodkit: Set3 = ({ t, tag }) => {
  tag({ at: [-0.65, 1.05, -2.05], text: 'STAGE BLOOD', big: true });
  return (
    <>
      <StudioRoom t={t} blood />
      <StageBloodProps at={[-0.65, 0.82, -2.05]} t={t} spread={1.2} />
      <Person s={HERO_BLOOD} at={[-1.35, 0, -1.55]} rot={Math.PI * 0.65} t={t} pose="sit" busy="work" expr="determined" seed={3} />
    </>
  );
};
rbloodkit.camR = (v) => camR(v, [0.45, 1.38, -0.55], [-0.75, 1.15, -1.95], { fov: 52, box: ROOM_BOX, minD: 1.4 }, 0.75);

export const rroadstop: Set3 = ({ t, v }) => (
  <>
    <Night t={t} density={0.005} amb={1.35} ambC="#ffd2b8" hemi={1.45} moonI={1.15} rim={0.55} fill={0.55} stars={true} fog={KIT.fog} />
    <Ground flat={20} c="#2b2d34" />
    <RoadCars t={t} cop />
    <Person s={HERO_BLOOD} at={[1.45, 0, 1.45]} rot={Math.PI - 0.25} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'calm'} seed={3} />
    <Person s={COP} at={[1.45, 0, 0.25]} rot={0.25} t={t} pose="point" expr="shock" seed={11} />
  </>
);
rroadstop.camR = (v) => camR(v, [4.1, 1.52, 2.0], [0.35, 1.15, -0.2], { fov: 58, box: ROAD_BOX, angle: 'dutch', minD: 2.0 }, 0.88);

export const rhalldad: Set3 = ({ t, v, tag }) => {
  tag({ at: [-1.5, 2.15, -1.5], text: '2:45 PM', big: true });
  return (
    <>
      <HallInterior t={t} doorOpen={0} blood />
      <Person s={HERO_BLOOD} at={[-0.45, 0, 0.4]} rot={0.5} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'smile'} seed={3} />
      <Person s={DAD} at={[0.5, 0, 0.8]} rot={-0.6} t={t} pose="idle" expr="smile" seed={14} />
    </>
  );
};
rhalldad.camR = (v) => camR(v, [0.45, 1.4, 3.1], [0, 1.12, 0.4], { fov: 54, box: HALL_BOX, minD: 1.35 });

export const rdoorapproach: Set3 = ({ t }) => (
  <>
    <HallInterior t={t} doorOpen={0} blood />
    <Person s={HERO_BLOOD} at={[0, 0, 1.95]} rot={0} t={t} pose="walk" speed={0.5} travel={false} expr="scream" seed={3} />
  </>
);
rdoorapproach.camR = (v) => camR(v, [0.95, 1.38, 3.2], [0, 1.15, 1.95], { fov: 54, box: HALL_BOX, minD: 1.25 }, 0.72);

export const rdoorgrip: Set3 = ({ t }) => (
  <>
    <HallInterior t={t} doorOpen={0.05} blood />
    <Person s={HERO_BLOOD} at={[-0.35, 0, 2.85]} rot={0.35} t={t} pose="reach" expr="scream" seed={3} />
  </>
);
rdoorgrip.camR = (v) => camR(v, [1.15, 1.32, 2.05], [-0.05, 1.12, 3.25], { fov: 54, box: HALL_BOX, angle: 'dutch', minD: 1.45 }, 0.75);

export const rboltaway: Set3 = ({ t }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.85} blood bikes={false} />
    <Person s={HERO_BLOOD} at={[0, 0.32, 0.55]} rot={0} t={t} pose="idle" expr="shock" seed={3} />
    <Person s={SOLICITOR_A} at={[-1.3, 0, 5.2]} rot={-Math.PI / 2} t={t} pose="run" expr="fear" speed={1.2} seed={4} />
    <Person s={SOLICITOR_B} at={[-2.1, 0, 5.6]} rot={-Math.PI / 2} t={t} pose="run" expr="fear" speed={1.15} seed={7} />
    <SolicitorBike at={[-3.0, 0, 5.0]} rot={Math.PI} t={t} move />
  </>
);
rboltaway.camR = (v) => camR(v, [1.85, 1.48, 8.2], [-1.45, 1.05, 4.6], { fov: 56, box: PORCH_BOX, minD: 1.6 }, 0.78);

export const rkidsdevil: Set3 = ({ t, tag }) => {
  tag({ at: [-1.4, 2.05, 5.8], text: 'HOME OF THE DEVIL', big: true });
  return (
    <>
      <SuburbanFront t={t} doorOpen={0.35} blood={false} />
      <Person s={KID_A} at={[-0.45, 0, 3.2]} rot={Math.PI} t={t} pose="cheer" expr="smile" seed={15} />
      <Person s={KID_B} at={[0.45, 0, 3.4]} rot={Math.PI} t={t} pose="walk" travel={false} expr="smile" seed={16} />
      <Person s={SOLICITOR_A} at={[-1.4, 0, 5.8]} rot={1.3} t={t} pose="point" expr="fear" seed={4} />
    </>
  );
};
rkidsdevil.camR = (v) => camR(v, [1.35, 1.48, 8.4], [-0.55, 1.12, 4.4], { fov: 56, box: PORCH_BOX, minD: 1.6 }, 0.75);

export const rqcard: Set3 = ({ t }) => (
  <>
    <SuburbanFront t={t} doorOpen={0.4} blood={false} />
    <Person s={HERO} at={[0, 0.32, 0.65]} rot={0} t={t} pose="idle" expr="smile" seed={3} />
  </>
);
rqcard.camR = () => ({ p: [1.5, 1.55, 5.4], l: [0, 1.25, 0.6], fov: 56, move: 'arc', amt: 0.25, breath: 1 });
rqcard.overlay = ({ t, v }) => {
  const a = ss(t / 1.2);
  const words = String(v?.q ?? QUESTION).split(' ');
  const lines: string[] = [];
  let cur = '';
  words.forEach((w) => {
    if ((cur + ' ' + w).trim().length > 16) {
      lines.push(cur.trim());
      cur = w;
    } else cur += ' ' + w;
  });
  if (cur.trim()) lines.push(cur.trim());
  return (
    <AbsoluteFill style={{ background: 'rgba(10,7,14,0.42)', alignItems: 'center', paddingTop: 390, opacity: a }}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontFamily: 'Lora, Georgia, serif',
            fontWeight: 700,
            fontSize: 80,
            color: '#f2e6cf',
            lineHeight: 1.3,
            textShadow: '0 4px 20px rgba(0,0,0,0.95)',
          }}
        >
          {l}
        </div>
      ))}
      <div style={{ width: 140, height: 6, background: '#c81e24', marginTop: 24 }} />
    </AbsoluteFill>
  );
};

export const SETS: Record<string, Set3> = {
  rporchdoor,
  rzombiedrag,
  rstudio,
  rbloodkit,
  rroadstop,
  rhalldad,
  rdoorapproach,
  rdoorgrip,
  rboltaway,
  rkidsdevil,
  rqcard,
};
