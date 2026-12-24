import type { Vec3 } from './gl';

/** Where everything stands in one chapter of the page. The scene moves smoothly from one to the next. */
export type Pose = {
  /** Place on the screen, -1 to 1. */
  x: number; y: number;
  /** Camera distance: smaller is closer. */
  dist: number;
  /** Moves the bottle up (+) or down (-) in front of the camera. */
  up: number;
  yaw: number; pitch: number; roll: number;
  /** How far the cap is lifted off. */
  cap: number;
  /** The strip of light: place, half width, brightness, glow. */
  slit: [number, number, number, number];
  tint: Vec3;
  room: Vec3;
  key: number;
  /** Depth of the perfume's colour, and how much it glows. */
  deep: number; glow: number;
  /** Darkness behind the words on tall screens: bottom, top. */
  shade: [number, number];
};

const BLACK: Vec3 = [0.0006, 0.0005, 0.0004];
const WHITE: Vec3 = [1, 0.94, 0.84];
const base: Pose = { x: 0, y: 0, dist: 11.5, up: 0, yaw: 0, pitch: 0, roll: 0, cap: 0, slit: [0, 0.05, 5, 0.12], tint: WHITE, room: BLACK, key: 0.75, deep: 1, glow: 0.5, shade: [0, 0] };

/** Must follow the order of the sections with data-scene in landing/page.tsx. */
const WIDE: Partial<Pose>[] = [
  /* bottle  */ { x: 0.42, dist: 10.6, yaw: -0.42, pitch: 0.06, slit: [0.35, 0.16, 5, 0.16], key: 0.9, glow: 0.62 },
  /* cap     */ { x: -0.36, dist: 4.6, up: -1.78, yaw: 0.5, pitch: 0.34, roll: -0.1, slit: [0.5, 0.1, 5, 0.1], key: 1.05 },
  /* perfume */ { x: 0.3, dist: 5.2, up: 0.9, yaw: 2.6, pitch: 0.1, roll: 0.16, slit: [0, 9, 0.95, 0.12], tint: [1, 0.56, 0.12], room: [0.16, 0.07, 0.01], key: 0.8, deep: 0.95, glow: 0.3 },
  /* spray   */ { x: 0.36, dist: 7.6, up: -1.25, yaw: 5.05, pitch: 0.12, cap: 1, slit: [-1.6, 0.04, 4, 0.16], key: 0.6 },
  /* name    */ { x: 0, dist: 9.4, up: -3.2, yaw: 6.1, pitch: 0.16, cap: 1.5, slit: [0, 0.012, 0.8, 0.07], key: 0.45 },
  /* store   */ { x: 0, dist: 9.4, up: -8, yaw: 6.28, cap: 1.5, slit: [0, 16, 6, 0], room: [1, 0.97, 0.92], key: 1 },
  /* door    */ { x: 0, dist: 13.5, up: 0.25, yaw: 6.283, slit: [0, 0.3, 6, 0.34], key: 0.35 },
];

const TALL: Partial<Pose>[] = [
  { x: 0, y: 0.35, dist: 16, slit: [0.3, 0.12, 5, 0.12], shade: [1, 0] },
  { x: 0, y: 0.3, dist: 7.4, slit: [0, 0.1, 5, 0.1], shade: [1, 0] },
  { x: 0, y: 0.36, dist: 6.6, up: 1.05 },
  { x: 0.16, y: 0.28, dist: 12, up: -1.1, slit: [-0.75, 0.04, 4, 0.16], shade: [1, 0] },
  { x: 0, dist: 13, up: -4.1, shade: [0.5, 0] },
  {},
  { y: 0.24, dist: 18, shade: [1, 1] },
];

export function poses(tall: boolean): Pose[] {
  return WIDE.map((p, i) => ({ ...base, ...p, ...(tall ? TALL[i] : {}) }));
}

export function blend(a: Pose, b: Pose, t: number): Pose {
  const mix = (m: number, n: number) => m + (n - m) * t;
  // Widths and distances change by proportion, so a thin strip opens evenly.
  const grow = (m: number, n: number) => Math.exp(mix(Math.log(m), Math.log(n)));
  // The strip of light opens or closes first; the room takes its new colour behind it.
  const light = (p: Pose) => p.room[0] + p.room[1] + p.room[2];
  const late = light(b) > light(a) ? t ** 10 : 1 - (1 - t) ** 10;
  return {
    x: mix(a.x, b.x), y: mix(a.y, b.y), dist: grow(a.dist, b.dist), up: mix(a.up, b.up),
    yaw: mix(a.yaw, b.yaw), pitch: mix(a.pitch, b.pitch), roll: mix(a.roll, b.roll), cap: mix(a.cap, b.cap),
    slit: [mix(a.slit[0], b.slit[0]), grow(a.slit[1], b.slit[1]), mix(a.slit[2], b.slit[2]), mix(a.slit[3], b.slit[3])],
    tint: [0, 1, 2].map((i) => mix(a.tint[i], b.tint[i])) as Vec3,
    room: [0, 1, 2].map((i) => a.room[i] + (b.room[i] - a.room[i]) * late) as Vec3,
    key: mix(a.key, b.key), deep: mix(a.deep, b.deep), glow: mix(a.glow, b.glow),
    shade: [mix(a.shade[0], b.shade[0]), mix(a.shade[1], b.shade[1])],
  };
}
