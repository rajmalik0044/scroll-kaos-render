// Types for the plain-JS design builders (build-cast.js / build-character.js).
// They take THREE as an argument so the same file renders the model sheets and the video.
declare module '*/build-cast.js' {
  export function buildCastCharacter(THREE: any, spec: any, expression?: string, blushTex?: any, opts?: any): any;
  export function buildCastHead(THREE: any, spec: any, expression?: string, opts?: any): any;
  export function resolveSpec(spec: any, variant?: string): any;
  export function createBlushTexture(THREE: any, hex: string): any;
}
declare module '*/build-environment.js' {
  export const PANELS: { name: string; build: (scene: any) => void; cam: { pos: number[]; look: number[]; fov: number }; sun: { pos: number[]; target: number[]; color: number; i: number }; amb: [number, number, number]; bg: string }[];
  export function buildPanel(THREE: any, panel: any): any;
}
declare module '*/build-creature.js' {
  export const CREATURE_POSE: Record<string, (...a: any[]) => number[]>;
  export function buildCastCreature(THREE: any, c?: any, o?: any): { root: any; body: any; head: any };
  export function creatureHeight(c?: any): number;
}
