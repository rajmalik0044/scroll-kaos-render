import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage3 } from './Stage3';
import { SETS } from './SetsL';
import { SETS as SR } from './SetsR';
import gal from './gal.json';
// SET GALLERY (QA before audio exists): one still per entry of src/gal.json = [set, v, t, len], t and len in FRAMES at 30 fps
// (kept from the older table format). Long sets 1920x1080, reel sets (r*) 1080x1920. All 3D (src/Stage3.tsx).
const L = (gal as any[]).filter((x) => !String(x[0]).startsWith('r')), R = (gal as any[]).filter((x) => String(x[0]).startsWith('r'));
const still = (g: any[], SET: Record<string, any>, W: number, H: number, vert: boolean) =>
  <Stage3 S={SET[g[0]]} v={{ ...(g[1] || {}), fr: g[1]?.fr || 'wide' }} t={(g[2] ?? 60) / 30} len={(g[3] ?? 90) / 30} W={W} H={H} vert={vert} />;
export const Gal: React.FC = () => { const g = L[useCurrentFrame()]; return g ? still(g, SETS, 1920, 1080, false) : null; };
export const GalR: React.FC = () => { const g = R[useCurrentFrame()]; return g ? still(g, SR, 1080, 1920, true) : null; };
export const GAL_N = L.length, GALR_N = R.length;
