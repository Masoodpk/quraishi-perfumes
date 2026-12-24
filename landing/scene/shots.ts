/**
 * The film: where the camera, the bottle and the light stand in every shot.
 * This is the file to change when a shot should look different. Every value is a
 * plain number, so GSAP can move smoothly from one shot to the next.
 */
export type View = {
  /** Camera: around the bottle, above it (radians), how far away, the height it looks at, tilt, and where the subject sits on screen (-1 to 1). */
  angle: number; height: number; dist: number; look: number; roll: number; x: number; y: number;
  /** Bottle: 1 = there, 0 = away. How far it has turned, and how far the cap is lifted. */
  bottle: number; yaw: number; cap: number;
  /** The slit of light: place, half width, brightness, glow on the stone around it. */
  slit: number; wide: number; bright: number; halo: number;
  /** The carved QURAISHI, the Arabic name cut through the wall, and the rays that fall out of it. */
  mark: number; name: number; rays: number;
  /** Studio lights, depth of the perfume's colour, how much it glows. */
  key: number; deep: number; glow: number;
  floor: number;
  /** Mist: gathering into the name, and blowing away again. */
  gather: number; scatter: number;
  /** One drop of perfume: its size, its height, and the ring it leaves on the floor (age, strength). */
  drop: number; fall: number; ripple: number; ring: number;
  /** 1 = the whole picture is ivory, ready for the paper pages. */
  flood: number;
};

export const base: View = {
  angle: 0, height: 0.07, dist: 12.4, look: 2.3, roll: 0, x: 0, y: 0,
  bottle: 1, yaw: 0, cap: 0,
  slit: 0, wide: 0.06, bright: 6, halo: 0.6,
  mark: 0, name: 0, rays: 0, key: 0.55, deep: 1, glow: 0.4, floor: 1,
  gather: 0, scatter: 0, drop: 0, fall: 0, ripple: 0, ring: 0, flood: 0,
};

type Shot = {
  id: string;
  /** How long the shot stays, and how long the camera travels to it, in screen heights. */
  hold: number; travel: number;
  at: Partial<View>;
  /** The slow movement during the hold. */
  drift?: Partial<View>;
  /** Changes for upright screens. */
  tall?: Partial<View>; tallDrift?: Partial<View>;
};

/**
 * The opening film. The order is the order of the captions in landing/page.tsx.
 * The room stays dark all the way: the light only takes over once, through the Arabic name, and that opens the paper pages.
 */
export const STORY: Shot[] = [
  {
    id: 'hero', hold: 0.5, travel: 0,
    at: { yaw: -0.3, slit: 0.34, wide: 0.055, halo: 0.75, mark: 1, y: 0.03 },
    drift: { dist: 11.2, yaw: -0.12 },
    tall: { dist: 20.4, look: 2.1, y: 0.13, slit: 0.3 }, tallDrift: { dist: 18.8 },
  },
  {
    id: 'cap', hold: 0.9, travel: 1,
    at: { dist: 4.3, look: 3.72, height: 0.2, angle: -0.22, x: -0.4, yaw: 0.75, slit: -1.15, wide: 0.05, halo: 0.55, key: 0.72 },
    drift: { yaw: 1.75, slit: 0.35, angle: 0.02 },
    tall: { dist: 7.6, look: 3.3, x: 0, y: 0.26 },
  },
  {
    // The slit stands behind the bottle, so the glass itself is the lamp.
    id: 'glass', hold: 1.2, travel: 1.1,
    at: { dist: 5.4, look: 2.35, height: 0.04, angle: 0.1, x: 0.36, yaw: 2.75, slit: -0.8, wide: 0.24, bright: 5, halo: 0.65, key: 0.55, roll: 0.1, deep: 1.1, glow: 0.45 },
    drift: { yaw: 3.9, look: 1.15, roll: 0.02, angle: -0.06, slit: 0.5 },
    tall: { dist: 11.6, look: 2.5, x: 0, y: 0.37, roll: 0.05 }, tallDrift: { dist: 10.4, look: 1.9, roll: 0 },
  },
  {
    id: 'spray', hold: 0.9, travel: 1.1,
    at: { dist: 7.4, look: 3.3, height: 0.05, angle: 0.12, x: 0.36, yaw: 5.25, cap: 1, slit: -1.7, wide: 0.035, bright: 5, halo: 0.6, key: 0.5 },
    drift: { angle: 0.02 },
    tall: { dist: 12, look: 2.9, x: 0.12, y: 0.26, slit: -0.8 },
  },
  {
    id: 'name', hold: 1.3, travel: 1.1,
    at: { dist: 21.5, look: 3.7, height: 0.045, angle: 0, x: 0, yaw: 6.1, cap: 1.5, slit: 0, wide: 0.004, bright: 0, halo: 0, key: 0.26, name: 0.12, rays: 0, gather: 1, glow: 0.7 },
    drift: { name: 3.4, rays: 3.4, scatter: 1, dist: 20, yaw: 6.283 },
    tall: { dist: 25, look: 4.6, y: 0.19 }, tallDrift: { dist: 23.5 },
  },
  {
    id: 'light', hold: 0, travel: 0.9,
    at: { flood: 1, name: 9, rays: 9, dist: 12, bright: 0, wide: 0.004, halo: 0, key: 0.5, glow: 1, cap: 1.5, yaw: 6.283, scatter: 1, gather: 1, look: 5 },
  },
];

/** One drop falls while the notes are read; it lands with the base notes. Values from the first to the last screen. */
export const NOTES = {
  from: { bottle: 0, floor: 1, dist: 4.4, height: 0.03, drop: 0.42, fall: 15, slit: 0.5, wide: 0.11, bright: 5, halo: 1.1, key: 0.8, look: 15, x: 0 } as Partial<View>,
};

/** The last shot: back to the bottle, on a mirror. */
export const FINALE: { at: Partial<View>; to: Partial<View>; tall: Partial<View>; tallTo: Partial<View> } = {
  at: { dist: 8.6, look: 1.0, height: 0.03, angle: -0.34, yaw: 0.7, slit: 2.4, wide: 0.02, bright: 5, halo: 0.45, key: 0.32, mark: 0, x: 0.1, ripple: 1, ring: 0.5 },
  to: { dist: 11.6, look: 1.75, height: 0.055, angle: 0, yaw: 0, slit: 0, wide: 0.2, bright: 4.6, halo: 1, key: 0.55, x: 0, ripple: 6, ring: 0.8, y: 0.08 },
  tall: { dist: 14 }, tallTo: { dist: 19, look: 1.7, y: 0.22 },
};
