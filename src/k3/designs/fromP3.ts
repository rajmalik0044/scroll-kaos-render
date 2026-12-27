import * as THREE from 'three';
import type { P3 } from '../Person';
// P3 -> DESIGN SPEC. A person written the old way (a P3 with hairStyle/top/bottom words) is turned into a design spec,
// so it is drawn by the designed cast like everybody else. The spec files in specs/cast/ were made by this function
// and then are the source of truth; this is only the safety net for a P3 a story writes without a `design`.
const hex = (c: string) => new THREE.Color(c);
const shade = (c: string, k: number) => '#' + hex(c).multiplyScalar(k).getHexString();
const blend = (a: string, b: string, k: number) => '#' + hex(a).lerp(hex(b), k).getHexString();
const HAIR: Record<string, string> = {
  messy: 'scallop', short: 'neat', slick: 'neat', greyshort: 'neat', long: 'long', wavy: 'bob', bun: 'bun',
  pigtails: 'ponytail', bald: 'bald', cap: 'buzz', hood: 'buzz',
};
const TOP: Record<string, string> = {
  hoodie: 'hoodie', shirt: 'sweater', workshirt: 'tee', cardigan: 'sweater', jacket: 'hoodie', coat: 'sweater',
  raincoat: 'hoodie', shift: 'tee', dress: 'sweater', uniform: 'uniform',
};
/** Any P3 written the old way becomes a design spec: same colours, height, hair family and clothes family. */
export const designFromP3 = (s: P3): any => {
  const adult = (s.age ?? 1) >= 1 && !s.kid;
  const skirt = ['skirtLong', 'dressKnee'].includes(s.bottom) || ['dress', 'shift'].includes(s.top);
  return {
    id: s.id, name: s.name,
    palette: {
      outline: '#231a17', undershirt: s.inner || '#f0eeec', drawstring: '#f2efec',
      skin: s.skin, skinShadow: shade(s.skin, 0.8), blush: blend(s.skin, '#e0705e', 0.45),
      hair: s.hair, eyeIris: s.eyeC || '#4a2c1a',
    },
    head: {
      hair: { style: HAIR[s.hairStyle] || 'neat', color: s.hair, ...(s.hairStyle === 'cap' || s.hairStyle === 'hood' ? {} : {}) },
      ...(s.stache || s.beard ? { mustache: true } : {}),
      ...(s.sex === 'f' ? { lashes: 1 } : {}),
      browColor: shade(s.hair, 0.8),
    },
    top: { type: TOP[s.top] || 'sweater', color: s.topC, ...(s.top === 'uniform' && s.acc?.includes('badge') ? { badge: true } : {}) },
    bottom: { type: s.bottom === 'jeans' ? 'jeans' : 'slacks', color: skirt ? (s.bottom === 'dressKnee' || ['dress', 'shift'].includes(s.top) ? s.topC : s.botC) : s.botC,
      ...(s.bottom === 'jeans' ? { cuff: s.botC } : { backPockets: false }) },
    shoes: { type: !adult ? 'sneaker' : s.sex === 'f' ? 'flat' : 'boot', ...(s.shoeC ? { color: s.shoeC } : {}) },
    acc: {
      ...(s.acc?.includes('satchel') ? { backpack: { color: s.accC || '#7a5a36', strap: s.accC || '#7a5a36' } } : {}),
    },
  };
};

const CLOTHES = ['top', 'topC', 'inner', 'bottom', 'botC', 'shoeC', 'hair', 'skin'] as const;
/** A story kit changes clothes with a spread: { ...CAST3.noah, top: 'workshirt', topC: '#b9c2bd' }. The fields it changed
 *  (compared with the cast entry it came from) are laid over the person's design, so the face stays and the clothes follow. */
export const withP3Changes = (spec: any, s: P3, base?: P3): any => {
  if (!base) return spec;
  const ch = CLOTHES.filter((k) => (s as any)[k] !== undefined && (s as any)[k] !== (base as any)[k]);
  if (!ch.length) return spec;
  const conv = designFromP3(s); const o: any = JSON.parse(JSON.stringify(spec));
  if (ch.includes('top') || ch.includes('topC')) o.top = { ...(ch.includes('top') ? conv.top : o.top), color: s.topC };
  if (ch.includes('inner')) o.palette.undershirt = s.inner;
  if (ch.includes('bottom') || ch.includes('botC')) o.bottom = { ...(ch.includes('bottom') ? conv.bottom : o.bottom), color: conv.bottom.color, ...(o.bottom?.cuff ? { cuff: conv.bottom.color } : {}) };
  if (ch.includes('shoeC')) o.shoes = { ...o.shoes, color: s.shoeC };
  if (ch.includes('hair')) { o.palette.hair = s.hair; o.head = { ...o.head, hair: { ...o.head.hair, color: s.hair } }; }
  if (ch.includes('skin')) Object.assign(o.palette, { skin: s.skin, skinShadow: conv.palette.skinShadow, blush: conv.palette.blush });
  return o;
};
