import React from 'react';
import { Thumb3, Title3 } from './k3/Thumbs3';
import { CamSpec } from './k3/Cam';
import { Person } from './k3/Person';
import { Night } from './k3/World';
import {
  KIT,
  HERO,
  COP,
  SOLICITOR_A,
  SOLICITOR_B,
  SuburbanFront,
  StudioRoom,
  RoadCars,
  PamphletBag,
  SolicitorBike,
} from './DevilsDoor';

// Policy 2E + 5: NO blood on any thumbnail, 3D world with designed cast only, each layout/background/concept unique.
const T = 1.4;

export const ThumbA: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [-2.4, 1.55, 4.6], l: [0.35, 1.35, 0.55], fov: 56, move: 'hold' }}
    overlay={<Title3 a="HOME OF" b="THE DEVIL" W={1280} H={720} x={0.04} y={0.07} sa={66} sb={96} />}
  >
    <SuburbanFront t={T} doorOpen={0.85} blood={false} />
    <Person s={HERO} at={[0, 0.32, 0.35]} rot={0} t={T} pose="reach" expr="scream" seed={3} />
    <Person s={SOLICITOR_A} at={[-0.7, 0.32, 1.45]} rot={Math.PI - 0.35} t={T} pose="recoil" expr="shock" seed={4} />
    <Person s={SOLICITOR_B} at={[0.75, 0.32, 1.5]} rot={Math.PI + 0.35} t={T} pose="cover" expr="fear" seed={7} />
    <PamphletBag at={[-0.95, 0.32, 1.4]} rot={0.3} />
  </Thumb3>
);

export const ThumbB: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [3.2, 1.45, 3.2], l: [1.3, 1.25, 0.7], fov: 46, move: 'hold' }}
    overlay={<Title3 a="WRONG" b="DOORBELL" W={1280} H={720} x={0.05} y={0.62} sa={68} sb={98} />}
  >
    <Night t={T} density={0.012} amb={1.0} ambC="#ffd2b8" moonI={1.0} rim={0.45} fill={0.4} stars={false} fog={KIT.fog} />
    <RoadCars t={T} cop />
    <Person s={HERO} at={[1.25, 0, 1.1]} rot={Math.PI / 2} t={T} pose="raise" expr="shock" seed={3} />
    <Person s={COP} at={[2.05, 0, 1.1]} rot={-Math.PI / 2} t={T} pose="point" expr="determined" seed={11} />
  </Thumb3>
);

export const ThumbC: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [0.8, 1.6, 2.2], l: [-0.85, 1.35, -1.55], fov: 50, move: 'hold' }}
    overlay={<Title3 a="STAGE" b="MAKEUP" W={1280} H={720} align="center" y={0.04} sa={66} sb={94} />}
  >
    <StudioRoom t={T} blood={false} />
    <Person s={HERO} at={[-0.9, 0, -1.4]} rot={Math.PI * 0.45} t={T} pose="scream" expr="shock" seed={3} />
  </Thumb3>
);

export const ThumbR: React.FC<{ part?: number; of?: number }> = ({ part = 1 }) => {
  const cam: CamSpec = { p: [1.8, 1.75, 8.2], l: [-0.8, 1.25, 4.2], fov: 62, move: 'orbit', amt: (part - 1) * 0.25, dir: 1 };
  return (
    <Thumb3
      W={1080}
      H={1920}
      t={T + part}
      cam={cam}
      overlay={<Title3 a="WRONG" b="HOUSE" W={1080} H={1920} align="center" y={0.64} sa={112} sb={152} />}
    >
      <SuburbanFront t={T + part} doorOpen={0.85} blood={false} bikes={false} />
      <Person s={HERO} at={[0, 0.32, 0.55]} rot={0} t={T + part} pose="reach" expr="scream" seed={3} />
      <Person s={SOLICITOR_A} at={[-1.2, 0, 5.1]} rot={-Math.PI / 2} t={T + part} pose="run" expr="fear" speed={1.1} seed={4} />
      <SolicitorBike at={[-2.6, 0, 5.0]} rot={Math.PI} t={T + part} move />
    </Thumb3>
  );
};
