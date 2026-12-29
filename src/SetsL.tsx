import React from 'react';
import { Set3, SetP } from './Stage3';
import { CamSpec, onSpeaker } from './k3/Cam';
import { V3, ss } from './k3/core';
import { Person, headTop } from './k3/Person';
import { MonsterIntro, introCam, IntroBeat, flashK } from './k3/Intro';
import { Creature } from './k3/Creature';
import { SoundTag, Pulse } from './k3/Kit3';
import { endOverlay } from './k3/EndScreen3';
import {
  QUESTION,
  HERO,
  HERO_PJ,
  GRANDPA,
  GRANDMA,
  COUSIN,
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
  GunCabinet,
  BoyHeadphones,
} from './GrandmaHouse';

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
  box: BEDROOM_BOX,
  ...o,
  move: v?.cm ? MOVE[v.cm] ?? v.cm : o.move,
});

// ---- 1. Exterior of Grandma's Two-Story Farmhouse
export const houseext: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [0, 3.9, -0.9], text: v.tagText || 'UPSTAIRS WINDOW', big: true });
  return (
    <>
      <HouseExterior t={t} upstairsLit={v?.lit !== false} />
      {v?.hero !== false && <Person s={HERO} at={[-0.6, 0, 3.1]} rot={Math.PI - 0.3} t={t} pose={v?.pose || 'idle'} expr={v?.expr || 'unease' in {} ? 'fear' : v?.expr || 'calm'} seed={3} />}
    </>
  );
};
houseext.cam = (v) => cam(v, [2.8, 2.2, 9.6], [0, 2.2, 0.2], { fov: 46, box: EXT_BOX }, 1);

// ---- 2. Long Narrow Upstairs Bedroom (two oak closets, bed, end window)
export const upstairsroom: Set3 = ({ t, len, v, tag }) => {
  const open = v?.open !== undefined ? Number(v.open) : v?.act === 'closet:open' ? 0.1 + 0.65 * ss(t / Math.max(1, len)) : 0.08;
  if (v?.tag) tag({ at: [v?.tagX ?? -1.9, 1.8, -0.55], text: v.tagText || 'OAK CLOSETS', big: true });
  return (
    <>
      <UpstairsBedroom t={t} leftOpen={open} rightOpen={v?.rightOpen ?? 0.04} lamp={v?.lamp ?? 0} />
      {v?.boy && <Person s={HERO} at={[0.25, 0, 1.75]} rot={Math.PI + 0.15} t={t} pose={v?.pose || 'look'} expr={v?.expr || 'fear'} seed={3} />}
      {v?.shadow && <Creature c={UPSTAIRS_THING} at={[-2.1, 0, -0.55]} rot={Math.PI / 2} t={t} pose={v?.cpose || 'stand'} seed={7} />}
      {v?.thump && <SoundTag at={[0, 0.7, -0.4]} text="THUMP... THUMP" t={t} />}
    </>
  );
};
upstairsroom.cam = (v) => cam(v, [0.45, 1.55, 2.75], [0, 1.25, -1.35], { fov: 46, box: UPSTAIRS_BOX }, 0.9);

// ---- 3. Comedy Flashback: The Dancing Gorilla in the Upstairs Bedroom
export const gorillaroom: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [0.35, 1.9, -0.1], text: 'A GORILLA?!', big: true });
  return (
    <>
      <UpstairsBedroom t={t} leftOpen={0.95} rightOpen={0.12} lamp={0.5} />
      <GorillaModel at={[0.35, 0, -0.1]} rot={0.25} t={t} />
      {v?.boy && <Person s={HERO} at={[-1.0, 0, 1.65]} rot={Math.PI - 0.55} t={t} pose={v?.pose || 'cheer'} expr={v?.expr || 'smile'} voice="man" v={v} seed={3} />}
    </>
  );
};
gorillaroom.cam = (v) =>
  onSpeaker(cam(v, [1.85, 1.45, 2.55], [0.1, 1.15, -0.2], { fov: 46, box: UPSTAIRS_BOX }, 0.85), { man: headTop(HERO, [-1.0, 0, 1.65]) }, v);

// ---- 4. Downstairs Guest Bedroom Directly Underneath
export const boybed: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.9, 2.5, 0.15], text: v.tagText || 'THUMP... THUMP', big: true });
  const inBed = v?.inBed !== false;
  return (
    <>
      <DownstairsBedroom t={t} lamp={v?.lamp ?? 0.25} doorOpen={v?.door ?? 0.08} scratch={v?.scratch ?? 0} bump={inBed ? 1 : 0} />
      <Person
        s={HERO_PJ}
        at={inBed ? [-1.15, 0.56, -0.05] : [0.25, 0, 1.35]}
        rot={inBed ? 0.15 : Math.PI - 0.3}
        t={t}
        pose={v?.pose || (inBed ? 'sleep' : 'cower')}
        expr={v?.expr || 'fear'}
        voice="man"
        v={v}
        seed={3}
      />
      {v?.thump && <SoundTag at={[-0.6, 2.35, 0.1]} text="THUMP!" t={t} />}
    </>
  );
};
boybed.cam = (v) =>
  onSpeaker(cam(v, [1.35, 1.55, 2.35], [-0.95, 1.05, 0.05], { fov: 44, box: BEDROOM_BOX }, 0.78), { man: headTop(HERO_PJ, [-1.15, 0.56, -0.05]) }, v);

// ---- 5. Hallway / Kitchen Conversation with Grandpa
export const halltalk: Set3 = ({ t, v }) => (
  <>
    <StaircaseHall t={t} doorOpen={0.45} />
    <Person s={HERO_PJ} at={[0.4, 0, 1.35]} rot={0.65} t={t} pose={v?.pose || 'point'} expr={v?.expr || 'fear'} voice="man" v={v} seed={3} />
    <Person s={GRANDPA} at={[1.65, 0, 2.05]} rot={-Math.PI + 0.65} t={t} pose={v?.gpose || 'idle'} expr={v?.gexpr || 'calm'} voice="teacher" v={v} seed={9} />
  </>
);
halltalk.cam = (v) =>
  onSpeaker(
    cam(v, [-0.6, 1.52, 2.75], [1.05, 1.25, 1.7], { fov: 44, box: STAIRS_BOX }, 0.75),
    { man: headTop(HERO_PJ, [0.4, 0, 1.35]), teacher: headTop(GRANDPA, [1.65, 0, 2.05]) },
    v,
  );

// ---- 6. Empty Wooden Staircase in Darkness (descending steps 1-5 -> silence -> 6-10)
export const staircase: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.7, 1.5, -0.4], text: v.tagText || '1... 2... 3... 4... 5', big: true });
  return (
    <>
      <StaircaseHall t={t} doorOpen={v?.door ?? 0.12} stepPulse={v?.pulse ?? 1} stepText={v?.stepText} />
      {v?.boy && <Person s={HERO_PJ} at={[1.5, 0, 2.1]} rot={-2.3} t={t} pose="cower" expr="shock" seed={3} />}
      {v?.pulse && <Pulse at={[-0.7, v?.lower ? 0.4 : 1.75, v?.lower ? 0.9 : -1.1]} t={t} r={0.95} />}
    </>
  );
};
staircase.cam = (v) => cam(v, [1.75, v?.lower ? 1.1 : 1.55, 2.6], [-0.7, v?.lower ? 0.75 : 1.65, -0.5], { fov: 46, box: STAIRS_BOX }, 0.95);

// ---- 7. Downstairs Gun Cabinet Scratching + Scream + Grandpa Rushing In
export const guncabinet: Set3 = ({ t, len, v, tag }) => {
  const scratch = v?.scratch !== undefined ? Number(v.scratch) : ss(t / Math.max(0.8, len));
  if (v?.tag) tag({ at: [2.1, 1.6, -2.2], text: v.tagText || 'GUN CABINET', big: true });
  return (
    <>
      <DownstairsBedroom t={t} lamp={v?.lamp ?? 0.25} doorOpen={v?.door ?? 0.65} scratch={scratch} bump={v?.grandpa ? 0 : 1} flashOn={!!v?.grandpa} />
      {!v?.detailOnly && (
        <Person
          s={HERO_PJ}
          at={v?.grandpa ? [-0.35, 0.05, 0.95] : [-1.15, 0.56, -0.05]}
          rot={v?.grandpa ? 0.8 : 0.7}
          t={t}
          pose={v?.pose || 'scream'}
          expr={v?.expr || 'shock'}
          voice="man"
          v={v}
          seed={3}
        />
      )}
      {v?.grandpa && (
        <Person
          s={GRANDPA}
          at={[0.75, 0, 1.45]}
          rot={Math.PI - 0.5}
          t={t}
          pose={v?.gpose || 'point'}
          expr={v?.gexpr || 'shock'}
          voice="teacher"
          v={v}
          seed={9}
        />
      )}
    </>
  );
};
guncabinet.cam = (v) =>
  onSpeaker(
    cam(v, [-0.55, 1.48, 2.25], [1.45, 1.25, -1.55], { fov: 44, box: BEDROOM_BOX }, 0.72),
    { man: headTop(HERO_PJ, v?.grandpa ? [-0.35, 0, 0.95] : [-1.15, 0.48, 0.05]), teacher: headTop(GRANDPA, [0.75, 0, 1.45]) },
    v,
  );

// ---- 8. The Funny Escape: Under-the-Bed Bedsheet Fortress + Headphones
export const underbed: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [-0.9, 0.55, 0.6], text: 'BLANKET FORT', big: true });
  return (
    <>
      <DownstairsBedroom t={t} lamp={0.5} doorOpen={v?.door ?? 0.2} sheetFort />
      <Person
        s={HERO_PJ}
        at={[-0.25, 0.12, 0.35]}
        rot={Math.PI}
        t={t}
        pose="sleep"
        expr={v?.expr || 'smile'}
        voice="man"
        v={v}
        seed={3}
      />
      <BoyHeadphones at={[-0.25, 0.22, 0.88]} rot={[Math.PI / 2, 0, 0]} t={t} s={1.65} />
      {v?.gorilla && <GorillaModel at={[1.25, 0, 1.95]} rot={Math.PI + 0.4} t={t} />}
    </>
  );
};
underbed.cam = (v) =>
  onSpeaker(cam(v, [1.55, 0.72, 2.2], [-0.45, 0.35, 0.4], { fov: 44, box: BEDROOM_BOX }, 0.72), { man: headTop(HERO_PJ, [-0.25, 0.12, 0.35]) }, v);

// ---- 9. Next Morning Twist in the Living Room (Grandma + Grandpa + Shocked Boy)
export const morningtwist: Set3 = ({ t, v, tag }) => {
  if (v?.tag) tag({ at: [0.4, 1.65, -0.5], text: 'COUSIN HEARD THEM TOO?!', big: true });
  return (
    <>
      <MorningLivingRoom t={t} />
      <Person s={GRANDMA} at={[-0.85, 0, -0.35]} rot={0.45} t={t} pose="sit" expr={v?.gmexpr || 'smile'} voice="mother" v={v} seed={12} />
      <Person s={GRANDPA} at={[0.95, 0, -0.25]} rot={-0.55} t={t} pose="sit" expr="smile" voice="teacher" v={v} seed={9} />
      <Person s={HERO} at={[0.1, 0, 1.2]} rot={Math.PI - 0.15} t={t} pose={v?.pose || 'sit'} expr={v?.expr || 'shock'} voice="man" v={v} seed={3} />
      {v?.cousinFlash && <Person s={COUSIN} at={[-1.8, 0, 0.8]} rot={0.6} t={t} pose="cower" expr="fear" seed={17} />}
    </>
  );
};
morningtwist.cam = (v) =>
  onSpeaker(
    cam(v, [1.65, 1.48, 2.65], [0, 1.12, 0.1], { fov: 44, box: LIVING_BOX }, 0.78),
    {
      mother: headTop(GRANDMA, [-0.85, 0, -0.35]),
      teacher: headTop(GRANDPA, [0.95, 0, -0.25]),
      man: headTop(HERO, [0.1, 0, 1.2]),
    },
    v,
  );

// ---- 10. MonsterIntro Finale Reveal: Upstairs Closet Door Cracks Open
const INTRO_AT: V3 = [-0.55, 0, -0.55];
const INTRO_ROT = 0.4;
export const closetreveal: Set3 = ({ t, len, v }) => {
  const beat: IntroBeat = v?.beat || 'dark';
  const hit = beat === 'lunge' ? flashK(t, len * 0.78, 0.9) : 0;
  return (
    <>
      <UpstairsBedroom t={t} leftOpen={0.45 + 0.35 * ss(t / Math.max(1, len))} rightOpen={0.05} lamp={0} />
      <MonsterIntro c={UPSTAIRS_THING} beat={beat} t={t} len={len} at={INTRO_AT} rot={INTRO_ROT} />
      <pointLight position={[-1.0, 1.75, 0.35]} intensity={2.2} distance={5} color="#9ec2ec" />
      {hit > 0 && <pointLight position={[0.1, 1.3, 1.4]} intensity={14 * hit} distance={9} decay={1.2} color="#ffffff" />}
    </>
  );
};
closetreveal.cam = (v) => introCam(v?.beat || 'dark', INTRO_AT, UPSTAIRS_THING.height, INTRO_ROT);

// ---- 11. 10-Second End Screen (Long video only)
export const end: Set3 = ({ t }) => (
  <>
    <UpstairsBedroom t={t} leftOpen={0.55} rightOpen={0.08} lamp={0} />
    <Creature c={UPSTAIRS_THING} at={[-1.95, 0, -0.55]} rot={Math.PI / 2 - 0.25} t={t} pose="stand" seed={7} />
    <Person s={HERO} at={[-0.35, 0, 1.75]} rot={Math.PI - 0.2} t={t} pose="look" expr="fear" seed={3} />
    <GunCabinet at={[2.3, 0, 1.4]} rot={-Math.PI / 2} scratch={0.8} t={t} />
    <pointLight position={[-1.1, 1.85, 0.4]} intensity={2.5} distance={6} color="#9ec2ec" />
  </>
);
end.cam = () => ({ p: [1.5, 1.55, 3.1], l: [-0.6, 1.35, -0.6], fov: 44, move: 'orbit', amt: 0.25, box: UPSTAIRS_BOX });
end.overlay = endOverlay(QUESTION);

export const SETS: Record<string, Set3> = {
  houseext,
  upstairsroom,
  gorillaroom,
  boybed,
  halltalk,
  staircase,
  guncabinet,
  underbed,
  morningtwist,
  closetreveal,
  end,
};
