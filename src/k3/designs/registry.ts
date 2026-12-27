// THE DESIGN REGISTRY: every person the channel can put on screen, by name. A Cast3D entry points here with
// `design: '<name>'`. The six model sheets (charter_1..6) are the source of the look; specs/cast/ are the older
// cast members rebuilt on it; specs/_template.json is where a NEW character starts (references/character-template.md).
import charter_1 from './specs/charter_1.json';
import charter_2 from './specs/charter_2.json';
import charter_3 from './specs/charter_3.json';
import charter_4 from './specs/charter_4.json';
import charter_5 from './specs/charter_5.json';
import charter_6 from './specs/charter_6.json';
import noah from './specs/cast/noah.json';
import mira from './specs/cast/mira.json';
import elias from './specs/cast/elias.json';
import rose from './specs/cast/rose.json';
import sam from './specs/cast/sam.json';
import lily from './specs/cast/lily.json';
import dale from './specs/cast/dale.json';
import isla from './specs/cast/isla.json';
import erik from './specs/cast/erik.json';
import tom from './specs/cast/tom.json';
import mckenzie from './specs/cast/mckenzie.json';
import agnes from './specs/cast/agnes.json';
import terence from './specs/cast/terence.json';
import lyra from './specs/cast/lyra.json';
import matthew from './specs/cast/matthew.json';
import _template from './specs/_template.json';
export const DESIGNS: Record<string, any> = {
  charter_1, charter_2, charter_3, charter_4, charter_5, charter_6,
  noah, mira, elias, rose, sam, lily, dale, isla, erik, tom, mckenzie, agnes, terence, lyra, matthew,
  _template,
};
// The P3 entries of the permanent cast, registered by src/Cast3D.ts, so a costume spread in a story kit can be compared
// with the person it came from (src/k3/designs/fromP3.ts withP3Changes).
export const CAST_BASE: Record<string, any> = {};
export const registerCast = (c: Record<string, any>) => { for (const k of Object.keys(c)) CAST_BASE[c[k].id] = c[k]; };
