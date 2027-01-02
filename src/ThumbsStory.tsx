import React from 'react';
import { Thumb3, Title3 } from './k3/Thumbs3';
import { Person } from './k3/Person';
import {
  HERO,
  PURSUER,
  HeroSedan,
  AbandonedSedan,
  ForestHighway,
} from './MidnightHighway';

// 3D Thumbnails (policy 5): 3 distinct 1280x720 YouTube A/B covers + 1 unique 1080x1920 Reel cover.
const T = 1.6;

// A: Side-cabin angle behind bushes at 12:40 AM — scratched car window, Noah shocked inside, dark figure outside glass
export const ThumbA: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [-2.45, 1.32, 1.65], l: [-0.25, 0.92, -0.05], fov: 46, move: 'hold' }}
    overlay={<Title3 a="12:40 AM" b="SCRATCHING" W={1280} H={720} align="left" x={0.46} y={0.05} sa={58} sb={80} />}
  >
    <ForestHighway t={T} bushes distantLamp={false} />
    <HeroSedan at={[0, 0, 0]} rot={[0, 0, 0]} t={T} headlights={false} scratch={1.0} clockTime="12:40" driverPose="sit" driverExpr="shock" openCabin />
    <Person s={PURSUER} at={[-1.32, 0, -0.38]} rot={1.35} t={T} pose="reach" expr="angry" seed={14} />
    <pointLight position={[-1.5, 1.55, 0.55]} intensity={6.0} distance={6.0} color="#9cc6db" />
  </Thumb3>
);

// B: Sharp midnight forest bend — abandoned burgundy car with driver door wide open and empty seat under amber dome light
export const ThumbB: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={T}
    cam={{ p: [-3.1, 1.45, 1.85], l: [-0.8, 0.85, -2.9], fov: 48, move: 'hold' }}
    overlay={<Title3 a="WHY WAS" b="IT OPEN?" W={1280} H={720} align="left" x={0.56} y={0.05} sa={68} sb={96} />}
  >
    <ForestHighway t={T} bend bushes distantLamp={false} />
    <AbandonedSedan at={[-1.1, 0, -3.0]} rot={[0, 0.2, 0]} t={T} doorOpen={0.96} />
    <HeroSedan at={[1.45, 0, 2.8]} rot={[0, Math.PI - 0.15, 0]} t={T} headlights brakes clockTime="12:42" driverPose="look" driverExpr="fear" />
    <pointLight position={[-1.8, 1.5, -2.3]} intensity={5.4} distance={6.5} color="#ffb347" />
    <pointLight position={[-2.5, 1.6, -2.0]} intensity={3.2} distance={6.0} color="#9cc6db" />
  </Thumb3>
);

// C: Low rear-bumper highway chase — red taillights glowing in mist as dark-coated man sprints full speed toward camera
export const ThumbC: React.FC = () => (
  <Thumb3
    W={1280}
    H={720}
    t={1.85}
    cam={{ p: [-0.65, 1.02, 2.55], l: [0.28, 1.08, -2.1], fov: 50, move: 'hold' }}
    overlay={<Title3 a="WHO WAS" b="RUNNING?" W={1280} H={720} align="center" y={0.04} sa={68} sb={98} />}
  >
    <ForestHighway t={1.85} bend bushes distantLamp={false} />
    <HeroSedan at={[1.35, 0, 0.75]} rot={[0, 0, 0]} t={1.85} headlights brakes driving clockTime="12:43" driverPose="look" driverExpr="shock" />
    <Person s={PURSUER} at={[0.05, 0, -2.15]} rot={0.22} t={1.85} pose="run" expr="scream" travel={false} seed={14} />
    <pointLight position={[-0.1, 2.0, -1.2]} intensity={7.2} distance={7.0} color="#9cc6db" />
  </Thumb3>
);

// R: Tall vertical forest highway night frame — car hidden behind roadside bushes, shadowy figure looming by trunk
export const ThumbR: React.FC<{ part?: number; of?: number }> = () => (
  <Thumb3
    W={1080}
    H={1920}
    t={T}
    cam={{ p: [-0.85, 2.05, 4.95], l: [-3.4, 0.95, 0.1], fov: 60, move: 'hold' }}
    overlay={<Title3 a="OUTSIDE" b="MY CAR" W={1080} H={1920} align="center" y={0.73} sa={78} sb={108} />}
  >
    <ForestHighway t={T} bushes distantLamp={false} />
    <HeroSedan at={[-3.85, 0, 0.25]} rot={[0, 0.24, 0]} t={T} headlights={false} brakes scratch={0.9} clockTime="12:40" driverPose="sit" driverExpr="fear" />
    <Person s={PURSUER} at={[-3.55, 0, -1.55]} rot={0.85} t={T} pose="crouch" expr="angry" seed={14} />
    <pointLight position={[-2.9, 2.5, 1.4]} intensity={7.5} distance={8.0} color="#9cc6db" />
    <pointLight position={[-3.8, 1.1, -1.7]} intensity={4.0} distance={4.5} color="#e02424" />
  </Thumb3>
);
