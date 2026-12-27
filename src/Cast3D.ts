import { P3 } from './k3/Person';
import { C3, MONSTER, MONSTER_LIVING } from './k3/Creature';
import { DESIGNS, registerCast } from './k3/designs/registry';
/** A cast member's design with some clothes changed, for a story kit:  withOutfit('noah', { top: { type: 'tee', color: '#fff' } }) */
export const withOutfit = (id: string, change: Record<string, any>) => {
  const d = DESIGNS[id] || DESIGNS._template; const o: any = { ...d };
  for (const k of Object.keys(change)) o[k] = typeof change[k] === 'object' && change[k] && !Array.isArray(change[k]) ? { ...(d[k] || {}), ...change[k] } : change[k];
  return o;
};
// ===== SCROLL KAOS PERMANENT CAST, 3D (engine v0.7). ONE fixed character LOOK for the whole channel: the designed cast.
// EVERY human is drawn by src/k3/Designed.tsx from a DESIGN SPEC (src/k3/designs/specs/) - the big round head, painted
// eyes, sculpted hair, cel-shaded clothes of the model sheets in references/cast-designs/. The old blocky body is gone
// for the living; only the ghosts (GHOST3) keep it, and the monsters (CREAT3) keep their own builder.
// The P3 fields below (sex, kid, h, colours) still set height and the rig; `design` names the spec that draws the person.
// This file is a TEMPLATE SHARED BY EVERY VIDEO, not the cast of one story. The same people appear in all of them.
// LAW (policy 1A): face, hair, body shape and height of a cast member NEVER change between videos. Only clothes may
// change, and only for a story reason written in the story bible.
// HOW A STORY USES IT - three moves, in this order of preference:
//   1. cast straight from here:       <Person s={CAST3.leo} ... />
//   2. change the clothes in the STORY KIT file with an outfit variant or an inline design, never here:
//        export const HERO = { ...CAST3.noah, name: 'Mitch', design: withOutfit('noah', { top: { type: 'tee', color: '#b9c2bd' } }) };
//   3. a character the cast has not got: copy src/k3/designs/specs/_template.json to specs/cast/<id>.json, register it in
//      src/k3/designs/registry.ts and add ONE entry at the bottom of this file with design: '<id>'
//      (references/character-template.md). From then on they belong to every video.
export const CAST3: Record<string, P3> = {
  // ---- HERO
  noah: { id: 'noah', name: 'Noah Reed', sex: 'm', age: 1, h: 1.78, skin: '#c99a73', hair: '#1d1a19', hairStyle: 'messy', eyeC: '#3a2a1c', jaw: 'square', nose: 'straight', brow: 1.2, stubble: true, top: 'shirt', topC: '#4e7a84', inner: '#9fc0c6', bottom: 'trousers', botC: '#4a3728', shoeC: '#3a2a1e', acc: ['satchel', 'redThread'], accC: '#7a5a36', design: 'noah' },
  // ---- SIDE CAST (living people)
  mira: { id: 'mira', name: 'Mira Vale', sex: 'f', age: 1, h: 1.66, skin: '#d2a583', hair: '#2a1d18', hairStyle: 'long', eyeC: '#3a2a1c', jaw: 'soft', nose: 'small', lip: '#8a4a48', top: 'cardigan', topC: '#6a4a46', inner: '#d8cdb8', bottom: 'trousers', botC: '#39342e', shoeC: '#241c18', design: 'mira' },
  elias: { id: 'elias', name: 'Elias Gray', sex: 'm', age: 3, h: 1.72, skin: '#c2a189', hair: '#8d8a84', hairStyle: 'greyshort', eyeC: '#4a4038', jaw: 'long', nose: 'hook', brow: 1.25, beard: true, glasses: true, top: 'coat', topC: '#2b2b30', inner: '#cfc8ba', bottom: 'trousers', botC: '#2a2622', shoeC: '#1c1814', acc: ['cane'], design: 'elias' },
  rose: { id: 'rose', name: 'Rose Marlow', sex: 'f', age: 3, h: 1.58, skin: '#cfb199', hair: '#9b9893', hairStyle: 'bun', eyeC: '#4a4038', jaw: 'round', nose: 'button', lip: '#8a5a56', top: 'cardigan', topC: '#5c5a52', inner: '#ded5c2', bottom: 'skirtLong', botC: '#3a3730', shoeC: '#211b17', acc: ['shawl'], accC: '#6b6355', design: 'rose' },
  sam: { id: 'sam', name: 'Sam Carter', sex: 'm', age: 0, h: 1.62, skin: '#cf9f78', hair: '#5a3b26', hairStyle: 'messy', eyeC: '#46301e', jaw: 'soft', nose: 'small', freckles: true, top: 'hoodie', topC: '#44504a', bottom: 'jeans', botC: '#333b46', shoeC: '#2a2420', design: 'sam' },
  lily: { id: 'lily', name: 'Lily', sex: 'f', age: 0, kid: true, h: 1.24, skin: '#d8ad8a', hair: '#6b4426', hairStyle: 'pigtails', eyeC: '#3f2a1a', jaw: 'round', nose: 'button', freckles: true, lip: '#95605c', top: 'dress', topC: '#6a5a72', bottom: 'dressKnee', botC: '#6a5a72', shoeC: '#2a2420', acc: ['redRibbons'], design: 'lily' },
  dale: { id: 'dale', name: 'Dale Reyes', sex: 'm', age: 2, h: 1.8, skin: '#a9774f', hair: '#17140f', hairStyle: 'short', eyeC: '#2e2014', jaw: 'square', nose: 'broad', brow: 1.2, stache: true, top: 'uniform', topC: '#2d3a4a', bottom: 'trousers', botC: '#232c38', shoeC: '#15120f', acc: ['badge', 'collar'], design: 'dale' },
  // ---- THE VILLAGE SET: the same faces in period / rural clothes, for a story that is not set in the present day.
  // Swap the clothes with a spread when an era needs it; the faces stay as they are.
  isla: { id: 'isla', name: 'Isla Sutherland', sex: 'f', age: 0, kid: true, h: 1.2, skin: '#dcb28e', hair: '#8c4a24', hairStyle: 'long', eyeC: '#43301e', jaw: 'round', nose: 'button', freckles: true, lip: '#96615d', top: 'cardigan', topC: '#6a5f4c', inner: '#cdbfa4', bottom: 'dressKnee', botC: '#7a6a52', shoeC: '#2a2018', acc: ['redRibbons'], design: 'isla' },
  erik: { id: 'erik', name: 'Erik Kennedy', sex: 'm', age: 0, kid: true, h: 1.3, skin: '#d2a179', hair: '#4e3522', hairStyle: 'messy', eyeC: '#3d2a18', jaw: 'soft', nose: 'small', freckles: true, top: 'workshirt', topC: '#6d6450', bottom: 'trousers', botC: '#4a4336', shoeC: '#2a2018', design: 'erik' },
  tom: { id: 'tom', name: 'Tom Sutherland', sex: 'm', age: 2, h: 1.79, skin: '#bd8a60', hair: '#141210', hairStyle: 'messy', eyeC: '#2a1d12', jaw: 'square', nose: 'broad', brow: 1.35, stache: true, stubble: true, top: 'workshirt', topC: '#5c5448', bottom: 'trousers', botC: '#3f3a31', shoeC: '#201a15', design: 'tom' },
  mckenzie: { id: 'mckenzie', name: 'Vicar McKenzie', sex: 'm', age: 3, h: 1.74, skin: '#c2a189', hair: '#8d8a84', hairStyle: 'greyshort', eyeC: '#4a4038', jaw: 'long', nose: 'hook', brow: 1.25, beard: true, top: 'raincoat', topC: '#1b1b20', inner: '#d8d2c4', bottom: 'trousers', botC: '#20201c', shoeC: '#141110', acc: ['collar'], design: 'mckenzie' },
  agnes: { id: 'agnes', name: 'Agnes', sex: 'f', age: 3, h: 1.56, skin: '#cfb199', hair: '#9b9893', hairStyle: 'bun', eyeC: '#4a4038', jaw: 'round', nose: 'button', lip: '#8a5a56', top: 'cardigan', topC: '#4e4a44', inner: '#cfc6b2', bottom: 'skirtLong', botC: '#36332c', shoeC: '#211b17', acc: ['shawl'], accC: '#5f594d', design: 'agnes' },
  terence: { id: 'terence', name: 'Terence', sex: 'm', age: 1, h: 1.76, skin: '#c99a73', hair: '#3a2a1e', hairStyle: 'short', eyeC: '#3a2a1c', jaw: 'soft', nose: 'straight', stubble: true, top: 'workshirt', topC: '#62584a', bottom: 'trousers', botC: '#413a30', shoeC: '#241c18', acc: ['apron'], accC: '#b3a88c', design: 'terence' },
  lyra: { id: 'lyra', name: 'Lyra', sex: 'f', age: 0, kid: true, h: 1.18, skin: '#c89a74', hair: '#2f2420', hairStyle: 'wavy', eyeC: '#33231a', jaw: 'round', nose: 'button', lip: '#8f5b57', top: 'shift', topC: '#6b665c', bottom: 'dressKnee', botC: '#6b665c', shoeC: '#2a2018', design: 'lyra' },
  matthew: { id: 'matthew', name: 'Matthew', sex: 'm', age: 0, kid: true, h: 1.14, skin: '#d6a97f', hair: '#7a5a33', hairStyle: 'short', eyeC: '#3d2a18', jaw: 'round', nose: 'button', freckles: true, top: 'shirt', topC: '#7a7262', bottom: 'trousers', botC: '#4a4336', shoeC: '#2a2018', design: 'matthew' },
  // ---- THE DESIGNED CAST - added for the fire-station / school story set drawn as model sheets (references/cast-designs/).
  // `design` builds them FROM THEIR SHEET, in every pose: exact face, hair, clothes.
  // Two names overlap the cast above and are NOT the same people: `reyes` (Captain Reyes, fire dept.) is not `dale`
  // (Dale Reyes), and `lilyPony` (ponytail, mustard tee) is not `lily` (pigtails, dress). Neither older spec was changed.
  leo: { id: 'leo', name: 'Leo', sex: 'm', age: 0, kid: true, h: 1.48, skin: '#df9e71', hair: '#3b221b', hairStyle: 'messy', eyeC: '#4a2c1a', jaw: 'round', nose: 'button', top: 'hoodie', topC: '#dc312f', bottom: 'jeans', botC: '#535d63', shoeC: '#ece8e5', design: 'charter_1' },
  engine7: { id: 'engine7', name: 'Engine 7 Firefighter', sex: 'm', age: 2, h: 1.86, build: 1.15, skin: '#b47448', hair: '#3a2418', hairStyle: 'cap', eyeC: '#3a2418', jaw: 'round', nose: 'broad', brow: 1.2, stache: true, top: 'coat', topC: '#d49a35', inner: '#28282c', bottom: 'trousers', botC: '#d49a35', shoeC: '#28282c', acc: ['satchel'], accC: '#3a3b40', design: 'charter_2' },
  reyes: { id: 'reyes', name: 'Captain Reyes', sex: 'm', age: 2, h: 1.8, skin: '#c4895c', hair: '#3a2418', hairStyle: 'short', eyeC: '#3a2418', jaw: 'square', nose: 'broad', brow: 1.25, stache: true, top: 'uniform', topC: '#25304d', bottom: 'trousers', botC: '#243150', shoeC: '#1d1d20', acc: ['badge'], design: 'charter_3' },
  marcus: { id: 'marcus', name: 'Marcus', sex: 'm', age: 0, kid: true, h: 1.5, skin: '#8b5233', hair: '#22150f', hairStyle: 'short', eyeC: '#2a1a10', jaw: 'round', nose: 'broad', top: 'hoodie', topC: '#2f5fd6', bottom: 'jeans', botC: '#34495e', shoeC: '#2d2c31', acc: ['satchel'], accC: '#e8742a', design: 'charter_4' },
  hale: { id: 'hale', name: 'Ms. Hale', sex: 'f', age: 1, h: 1.68, skin: '#efb592', hair: '#b04e28', hairStyle: 'wavy', eyeC: '#5a6a58', jaw: 'soft', nose: 'small', lip: '#b0605a', freckles: true, top: 'cardigan', topC: '#3d9a8c', inner: '#3d9a8c', bottom: 'trousers', botC: '#3d3e42', shoeC: '#2f3034', design: 'charter_5' },
  lilyPony: { id: 'lilyPony', name: 'Lily', sex: 'f', age: 0, kid: true, h: 1.38, skin: '#f4c3a1', hair: '#a9642f', hairStyle: 'bun', eyeC: '#5a6e86', jaw: 'round', nose: 'button', lip: '#c47a74', top: 'shirt', topC: '#e2a23e', inner: '#e2a23e', bottom: 'jeans', botC: '#50739a', shoeC: '#ece8e5', acc: ['satchel'], accC: '#7b4fa8', design: 'charter_6' },
};
// ---- CREATURES. Unlike the people, the monster is NOT fixed: every story gets its own, built from its own words (policy 2D).
// What is fixed is the BUILD - the proportions and the way it moves - and these two entries are that template:
//   monster       the ghost form: burnt rags, bare white skull, black eye holes, teeth, veins, ribs
//   monsterLiving the same body dressed as a living man: hat, face cloth, long coat
// A story writes its own spec in its kit file, starting from one of these, and never edits them here:
//   export const THING: C3 = { ...CREAT3.monster, id: 'thing', name: 'THE ...', height: 1.96, mouth: 'none' };
export const CREAT3: Record<string, C3> = {
  monster: MONSTER,
  monsterLiving: MONSTER_LIVING,
};
// ---- THE THREE CHANNEL GHOSTS (use one of them for a scary reveal when the story has no creature of its own).
// GHOST LAW: pale blue-white skin, huge hollow black eyes, dark tear tracks, bare feet. They float a little and never blink.
export const GHOST3: Record<string, P3> = {
  woman: { id: 'gwoman', name: 'Ghost Woman', sex: 'f', age: 1, h: 1.72, skin: '#dfe6ec', hair: '#0c0c10', hairStyle: 'long', ghost: 'woman', jaw: 'narrow', nose: 'small', lip: '#6a6a74', top: 'shift', topC: '#e6e4da', bottom: 'skirtLong', botC: '#e6e4da' },
  grinner: { id: 'ggrin', name: 'The Grinner', sex: 'm', age: 1, h: 1.86, skin: '#e2e8ec', hair: '#101014', hairStyle: 'messy', ghost: 'grin', jaw: 'square', nose: 'small', top: 'workshirt', topC: '#7f9168', inner: '#e8e8e0', bottom: 'trousers', botC: '#3b4048' },
  child: { id: 'gchild', name: 'The Drenched Child', sex: 'm', age: 0, kid: true, h: 1.14, skin: '#dfe8ee', hair: '#101014', hairStyle: 'messy', ghost: 'child', jaw: 'round', nose: 'button', top: 'shift', topC: '#c6a042', bottom: 'dressKnee', botC: '#c6a042' },
};
registerCast(CAST3);
export type CastId = keyof typeof CAST3;
export const castOf = (id: string): P3 => CAST3[id] || CAST3.noah;
