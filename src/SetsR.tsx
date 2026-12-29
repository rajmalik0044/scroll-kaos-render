import React from 'react';
import { Set3 } from './Stage3';
import { CamSpec } from './k3/Cam';
import { V3, ss } from './k3/core';
import { Person } from './k3/Person';
import { MonsterIntro, introCam, IntroBeat, flashK } from './k3/Intro';
import { Creature } from './k3/Creature';
import { SoundTag, Pulse } from './k3/Kit3';
import {
  HERO,
  HERO_PJ,
  GRANDPA,
  GRANDMA,
  UPSTAIRS_THING,
  UPSTAIRS_BOX,
  BEDROOM_BOX,
  STAIRS_BOX,
  LIVING_BOX,
  EXT_BOX,
  HouseExterior,
  UpstairsBedroom,
  DownstairsBedroom,
  StaircaseHall,
  MorningLivingRoom,
  GorillaModel,
  BoyHeadphones,
} from './GrandmaHouse';

// Vertical 9:16 sets (1080x1920): drawn natively for the tall frame, importing nothing from SetsL.tsx.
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
    box: BEDROOM_BOX,
    ...o,
    move: v?.cm ? MOVE[v.cm] ?? v.cm : o.move,
  };
};

export const rhouseext: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [0, 3.9, -0.9], text: 'UPSTAIRS', big: true });
  return (
    <>
      <HouseExterior t={t} upstairsLit />
      {v?.hero !== false && <Person s={HERO} at={[-0.45, 0, 3.3]} rot={Math.PI - 0.25} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'fear'} seed={3} />}
    </>
  );
};
rhouseext.camR = (v) => camR(v, [2.2, 2.0, 9.4], [0, 2.2, 0.2], { fov: 60, box: EXT_BOX, minD: 1.8 });

export const rupstairsroom: Set3 = ({ t, len, v, tag }) => {
  const open = v?.open !== undefined ? Number(v.open) : v?.act === 'closet:open' ? 0.1 + 0.65 * ss(t / Math.max(1, len)) : 0.1;
  if (v?.tag) tag({ at: [-1.8, 1.8, -0.55], text: 'TWO CLOSETS', big: true });
  return (
    <>
      <UpstairsBedroom t={t} leftOpen={open} rightOpen={v?.rightOpen ?? 0.05} lamp={v?.lamp ?? 0} />
      {v?.boy && <Person s={HERO} at={[0.2, 0, 1.7]} rot={Math.PI + 0.15} t={t} pose={v?.pose || 'look'} expr={v?.expr || 'fear'} seed={3} />}
      {v?.shadow && <Creature c={UPSTAIRS_THING} at={[-2.05, 0, -0.55]} rot={Math.PI / 2} t={t} pose="stand" seed={7} />}
      {v?.thump && <SoundTag at={[0, 0.85, -0.4]} text="THUMP... THUMP" t={t} />}
    </>
  );
};
rupstairsroom.camR = (v) => camR(v, [0.4, 1.48, 2.85], [0, 1.18, -1.25], { fov: 58, box: UPSTAIRS_BOX, minD: 1.45 }, 0.92);

export const rgorillaroom: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [0.3, 1.95, -0.1], text: 'A GORILLA?!', big: true });
  return (
    <>
      <UpstairsBedroom t={t} leftOpen={0.95} rightOpen={0.1} lamp={0.5} />
      <GorillaModel at={[0.25, 0, -0.15]} rot={0.2} t={t} />
      {v?.boy && <Person s={HERO} at={[-0.9, 0, 1.65]} rot={Math.PI - 0.5} t={t} pose={v?.pose || 'cheer'} expr={v?.expr || 'smile'} seed={3} />}
    </>
  );
};
rgorillaroom.camR = (v) => camR(v, [1.35, 1.45, 2.65], [0, 1.1, -0.2], { fov: 58, box: UPSTAIRS_BOX, minD: 1.4 }, 0.88);

export const rboybed: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.9, 2.45, 0.15], text: 'THUMP... THUMP', big: true });
  const inBed = v?.inBed !== false;
  return (
    <>
      <DownstairsBedroom t={t} lamp={v?.lamp ?? 0.25} doorOpen={v?.door ?? 0.08} bump={inBed ? 1 : 0} />
      <Person
        s={HERO_PJ}
        at={inBed ? [-1.15, 0.56, -0.05] : [0.25, 0, 1.35]}
        rot={inBed ? 0.15 : Math.PI - 0.3}
        t={t}
        pose={v?.pose || (inBed ? 'sleep' : 'cower')}
        expr={v?.expr || 'fear'}
        seed={3}
      />
      {v?.thump && <SoundTag at={[-0.6, 2.25, 0.1]} text="THUMP!" t={t} />}
    </>
  );
};
rboybed.camR = (v) => camR(v, [1.25, 1.5, 2.4], [-0.9, 1.0, 0.05], { fov: 56, box: BEDROOM_BOX, minD: 1.35 }, 0.82);

export const rhalltalk: Set3 = ({ t, v }) => (
  <>
    <StaircaseHall t={t} doorOpen={0.4} />
    <Person s={HERO_PJ} at={[0.4, 0, 1.35]} rot={0.65} t={t} pose={v?.pose || 'point'} expr={v?.expr || 'fear'} seed={3} />
    <Person s={GRANDPA} at={[1.6, 0, 2.0]} rot={-Math.PI + 0.65} t={t} pose={v?.gpose || 'idle'} expr={v?.gexpr || 'calm'} seed={9} />
  </>
);
rhalltalk.camR = (v) => camR(v, [-0.55, 1.48, 2.85], [0.85, 1.18, 1.65], { fov: 56, box: STAIRS_BOX, minD: 1.35 }, 0.8);

export const rstaircase: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.7, 1.45, -0.4], text: v.tagText || '1... 2... 3... 4... 5', big: true });
  return (
    <>
      <StaircaseHall t={t} doorOpen={v?.door ?? 0.12} stepPulse={v?.pulse ?? 1} stepText={v?.stepText} />
      {v?.boy && <Person s={HERO_PJ} at={[1.4, 0, 2.05]} rot={-2.3} t={t} pose="cower" expr="shock" seed={3} />}
      {v?.pulse && <Pulse at={[-0.7, v?.lower ? 0.4 : 1.75, v?.lower ? 0.9 : -1.1]} t={t} r={0.95} />}
    </>
  );
};
rstaircase.camR = (v) => camR(v, [1.6, v?.lower ? 1.05 : 1.55, 2.7], [-0.7, v?.lower ? 0.7 : 1.6, -0.45], { fov: 58, box: STAIRS_BOX, minD: 1.45 }, 0.92);

export const rguncabinet: Set3 = ({ t, len, v, tag }) => {
  const scratch = v?.scratch !== undefined ? Number(v.scratch) : ss(t / Math.max(0.8, len));
  if (v?.tag) tag({ at: [2.1, 1.55, -2.2], text: 'GUN CABINET', big: true });
  return (
    <>
      <DownstairsBedroom t={t} lamp={v?.lamp ?? 0.25} doorOpen={v?.door ?? 0.6} scratch={scratch} bump={v?.grandpa ? 0 : 1} flashOn={!!v?.grandpa} />
      {!v?.detailOnly && (
        <Person
          s={HERO_PJ}
          at={v?.grandpa ? [-0.35, 0.05, 0.95] : [-1.15, 0.56, -0.05]}
          rot={v?.grandpa ? 0.8 : 0.7}
          t={t}
          pose={v?.pose || 'scream'}
          expr={v?.expr || 'shock'}
          seed={3}
        />
      )}
      {v?.grandpa && <Person s={GRANDPA} at={[0.75, 0, 1.45]} rot={Math.PI - 0.5} t={t} pose="point" expr="shock" seed={9} />}
    </>
  );
};
rguncabinet.camR = (v) => camR(v, [-0.5, 1.42, 2.35], [1.4, 1.18, -1.5], { fov: 56, box: BEDROOM_BOX, minD: 1.35 }, 0.78);

export const runderbed: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.8, 0.55, 0.6], text: 'BEDSHEET FORT', big: true });
  return (
    <>
      <DownstairsBedroom t={t} lamp={0.5} doorOpen={0.2} sheetFort />
      <Person s={HERO_PJ} at={[-0.25, 0.12, 0.35]} rot={Math.PI} t={t} pose="sleep" expr={v?.expr || 'smile'} seed={3} />
      <BoyHeadphones at={[-0.25, 0.22, 0.88]} rot={[Math.PI / 2, 0, 0]} t={t} s={1.65} />
    </>
  );
};
runderbed.camR = (v) => camR(v, [1.5, 0.72, 2.3], [-0.45, 0.35, 0.4], { fov: 56, box: BEDROOM_BOX, minD: 1.3 }, 0.78);

export const rmorningtwist: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [0.2, 1.65, -0.4], text: 'COUSIN HEARD TOO?!', big: true });
  return (
    <>
      <MorningLivingRoom t={t} />
      <Person s={GRANDMA} at={[-0.85, 0, -0.35]} rot={0.45} t={t} pose="sit" expr="smile" seed={12} />
      <Person s={GRANDPA} at={[0.95, 0, -0.25]} rot={-0.55} t={t} pose="sit" expr="smile" seed={9} />
      <Person s={HERO} at={[0.1, 0, 1.2]} rot={Math.PI - 0.15} t={t} pose="sit" expr={v?.expr || 'shock'} seed={3} />
    </>
  );
};
rmorningtwist.camR = (v) => camR(v, [1.5, 1.45, 2.7], [0, 1.05, 0.1], { fov: 58, box: LIVING_BOX, minD: 1.4 }, 0.85);

const R_INTRO_AT: V3 = [-0.55, 0, -0.55];
const R_INTRO_ROT = 0.4;
export const rreveal: Set3 = ({ t, len, v }) => {
  const beat: IntroBeat = v?.beat || 'dark';
  const hit = beat === 'lunge' ? flashK(t, len * 0.78, 0.9) : 0;
  return (
    <>
      <UpstairsBedroom t={t} leftOpen={0.45 + 0.35 * ss(t / Math.max(1, len))} rightOpen={0.05} lamp={0} />
      <MonsterIntro c={UPSTAIRS_THING} beat={beat} t={t} len={len} at={R_INTRO_AT} rot={R_INTRO_ROT} />
      {hit > 0 && <pointLight position={[0.1, 1.3, 1.4]} intensity={14 * hit} distance={9} decay={1.2} color="#ffffff" />}
    </>
  );
};
rreveal.camR = (v) => {
  const c = introCam(v?.beat || 'dark', R_INTRO_AT, UPSTAIRS_THING.height, R_INTRO_ROT);
  return { ...c, fov: Math.min(72, (c.fov ?? 40) * 1.35) };
};

export const rqcard: Set3 = ({ t }) => (
  <>
    <UpstairsBedroom t={t} leftOpen={0.55} rightOpen={0.05} lamp={0} />
    <Creature c={UPSTAIRS_THING} at={[-1.95, 0, -0.55]} rot={Math.PI / 2 - 0.25} t={t} pose="stand" seed={7} />
    <Person s={HERO} at={[0.35, 0, 1.65]} rot={Math.PI - 0.3} t={t} pose="look" expr="fear" seed={3} />
  </>
);
rqcard.camR = () => ({ p: [1.65, 1.65, 3.35], l: [-0.85, 1.25, -0.55], fov: 62, move: 'orbit', amt: 0.25, box: UPSTAIRS_BOX });

export const SETS: Record<string, Set3> = {
  rhouseext,
  rupstairsroom,
  rgorillaroom,
  rboybed,
  rhalltalk,
  rstaircase,
  rguncabinet,
  runderbed,
  rmorningtwist,
  rreveal,
  rqcard,
};
