import React from 'react';
import { Thumb3, Title3 } from './k3/Thumbs3';
import { CamSpec } from './k3/Cam';
import { Person } from './k3/Person';
import { Creature } from './k3/Creature';
import {
  HERO,
  HERO_PJ,
  UPSTAIRS_THING,
  HouseExterior,
  UpstairsBedroom,
  DownstairsBedroom,
  StaircaseHall,
  BoyHeadphones,
} from './GrandmaHouse';

// 3D Thumbnails (policy 5): 3 distinct 1280x720 YouTube A/B covers + 2 unique 1080x1920 Reel part covers.
const T = 1.6;

// A: Dark two-flight oak staircase with red runner, tall shadow silhouette at the top landing, small terrified Leo at bottom left
export const ThumbA: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [1.6, 0.85, 2.85], l: [-0.7, 2.0, -0.9], fov: 54, move: 'hold' }}
    overlay={<Title3 a="UPSTAIRS" b="FOOTSTEPS" W={1280} H={720} x={0.04} y={0.06} sa={70} sb={96} />}
  >
    <StaircaseHall t={T} doorOpen={0.4} stepPulse={1} />
    <Creature c={UPSTAIRS_THING} at={[-0.7, 2.1, -1.9]} rot={0.1} t={T} pose="loom" seed={7} />
    <Person s={HERO_PJ} at={[0.95, 0, 1.85]} rot={-2.55} t={T} pose="cower" expr="shock" seed={3} />
    <pointLight position={[-0.7, 2.8, -1.1]} intensity={5.5} distance={7} color="#7fa3cc" />
  </Thumb3>
);

// B: Narrow upstairs bedroom close-up: oak closet cracked open on the right with shadow creature looming out, Leo recoiling left
export const ThumbB: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [1.15, 1.5, 1.85], l: [-1.4, 1.45, -0.55], fov: 50, move: 'hold' }}
    overlay={<Title3 a="DON'T OPEN" b="THE CLOSET" W={1280} H={720} x={0.04} y={0.05} sa={62} sb={86} />}
  >
    <UpstairsBedroom t={T} leftOpen={0.85} rightOpen={0.05} lamp={0} />
    <Creature c={UPSTAIRS_THING} at={[-1.85, 0, -0.55]} rot={Math.PI / 2 - 0.15} t={T} pose="reach" seed={7} />
    <Person s={HERO} at={[0.25, 0, 0.95]} rot={-1.95} t={T} pose="recoil" expr="scream" seed={3} />
    <pointLight position={[-1.2, 1.9, 0.3]} intensity={5.0} distance={6} color="#9ec2ec" />
  </Thumb3>
);

// C: Downstairs bedroom split horror-comedy: clawed gun cabinet glowing in the right corner, boy hiding under bedsheet fort with headphones left
export const ThumbC: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [-0.85, 1.1, 2.55], l: [0.65, 0.85, -0.5], fov: 56, move: 'hold' }}
    overlay={<Title3 a="WHO'S" b="UPSTAIRS?" W={1280} H={720} align="center" y={0.04} sa={68} sb={98} />}
  >
    <DownstairsBedroom t={T} lamp={0.5} doorOpen={0.2} scratch={1.0} sheetFort />
    <Person s={HERO_PJ} at={[-0.1, 0.02, 0.75]} rot={-0.65} t={T} pose="sit" expr="shock" seed={3} />
    <BoyHeadphones at={[-0.1, 0.74, 0.75]} rot={[0, -0.65, 0]} t={T} s={1.35} />
    <pointLight position={[1.9, 1.5, -1.6]} intensity={5.2} distance={5} color="#f2a44c" />
  </Thumb3>
);

// Unique Reel covers per part (PartBadge adds PART 1 / PART 2 automatically in top-left)
const PARTS: { cam: CamSpec; a: string; b: string; y: number; scene: (t: number) => React.ReactNode }[] = [
  {
    cam: { p: [2.2, 1.9, 9.2], l: [0, 2.2, 0.2], fov: 62, move: 'hold' },
    a: 'SOMEONE',
    b: 'UPSTAIRS',
    y: 0.74,
    scene: (t) => (
      <>
        <HouseExterior t={t} upstairsLit />
        <Person s={HERO} at={[-0.5, 0, 3.2]} rot={Math.PI - 0.25} t={t} pose="look" expr="fear" seed={3} />
      </>
    ),
  },
  {
    cam: { p: [-0.45, 1.25, 2.2], l: [1.35, 1.15, -1.65], fov: 60, move: 'hold' },
    a: 'BEHIND THE',
    b: 'CABINET',
    y: 0.18,
    scene: (t) => (
      <>
        <DownstairsBedroom t={t} lamp={0.25} doorOpen={0.6} scratch={1.0} sheetFort />
        <Person s={HERO_PJ} at={[-0.25, 0.04, 0.55]} rot={0.45} t={t} pose="cower" expr="shock" seed={3} />
      </>
    ),
  },
];

export const ThumbR: React.FC<{ part?: number; of?: number }> = ({ part = 1 }) => {
  const P = PARTS[(part - 1) % PARTS.length];
  return (
    <Thumb3
      W={1080}
      H={1920}
      t={T + part}
      cam={P.cam}
      overlay={<Title3 a={P.a} b={P.b} W={1080} H={1920} align="center" y={P.y} sa={104} sb={144} />}
    >
      {P.scene(T + part)}
    </Thumb3>
  );
};
