import type { Vec3 } from './gl';

/**
 * The Quraishi bottle as pure geometry, measured from the brand's own bottle picture.
 * One unit is half the width of the bottle; y = 0 is the floor.
 *
 * Every solid here is convex, so it can be written as a list of flat cuts: [x, y, z, distance].
 * The same list builds the visible surface AND lets the glass shader follow a ray of light
 * through the walls and the perfume.
 */
export type Plane = [number, number, number, number];

const len = (v: Vec3) => Math.hypot(...v);
const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The flat cut with this direction that goes through this point. */
function cut(direction: Vec3, through: Vec3): Plane {
  const l = len(direction);
  const n: Vec3 = [direction[0] / l, direction[1] / l, direction[2] / l];
  return [...n, dot(n, through)];
}

/** Eight upright walls: a box with its corners cut off. */
function walls(x: number, z: number, corner: number): { n: Vec3; d: number }[] {
  const h = Math.SQRT1_2;
  return [
    { n: [0, 0, 1], d: z }, { n: [0, 0, -1], d: z }, { n: [1, 0, 0], d: x }, { n: [-1, 0, 0], d: x },
    { n: [h, 0, h], d: corner }, { n: [-h, 0, h], d: corner }, { n: [h, 0, -h], d: corner }, { n: [-h, 0, -h], d: corner },
  ];
}

const SHOULDER = 2.95;
const NECK = { y: 3.21, r: 0.42 };

export const GLASS: Plane[] = walls(1, 0.6, 0.919).flatMap(({ n, d }) => [
  [...n, d] as Plane,
  cut([n[0] * (NECK.y - SHOULDER), d - NECK.r, n[2] * (NECK.y - SHOULDER)], [n[0] * d, SHOULDER, n[2] * d]),
  cut([n[0], -0.75, n[2]], [n[0] * d, 0.1, n[2] * d]),
]).concat([[0, -1, 0, 0], [0, 1, 0, NECK.y]]);

export const JUICE: Plane[] = walls(0.81, 0.45, 0.76).map(({ n, d }) => [...n, d] as Plane).concat([[0, -1, 0, -0.56], [0, 1, 0, 2.76]]);

/** The cap: an eight-sided gem, with triangular facets above and below its band. */
export const CAP: Plane[] = (() => {
  const half = 0.608; // centre to a flat side of the band
  const low = 3.82;
  const high = 4.167;
  const q = Math.cos(Math.PI / 8);
  const out: Plane[] = [];
  for (let i = 0; i < 8; i++) {
    const side = (i * Math.PI) / 4;
    const edge = side + Math.PI / 8;
    const s = [Math.sin(side), Math.cos(side)];
    const e = [Math.sin(edge), Math.cos(edge)];
    out.push([s[0], 0, s[1], half]);
    // [where the band ends, where the facet ends, radius there]
    for (const [from, to, r] of [[high, 4.47, 0.37], [low, 3.48, 0.43]]) {
      const h = Math.abs(to - from);
      const up = Math.sign(to - from);
      out.push(cut([s[0] * h, up * (half - r), s[1] * h], [s[0] * half, from, s[1] * half]));
      out.push(cut([e[0] * h, up * (half / q - r * q), e[1] * h], [(e[0] * half) / q, from, (e[1] * half) / q]));
    }
  }
  return out.concat([[0, 1, 0, 4.47], [0, -1, 0, -3.48]]);
})();

/** Middle of the bottle: it turns around this height. */
export const PIVOT = 2.2;
/** Where the scent leaves the spray head. */
export const NOZZLE: Vec3 = [0, 3.7, 0.16];
/** Position of the gold lettering on the front glass: left, bottom, width, height. */
export const LABEL = [-0.636, 1.62, 1.272, 0.636];

/** Triangles of a convex solid: every flat cut starts as a huge square and is trimmed by all the others. */
export function solid(planes: Plane[]): Float32Array<ArrayBuffer> {
  const out: number[] = [];
  planes.forEach((p, i) => {
    const n: Vec3 = [p[0], p[1], p[2]];
    const a: Vec3 = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u: Vec3 = [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]];
    const l = len(u);
    u[0] /= l; u[1] /= l; u[2] /= l;
    const v: Vec3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    let shape: Vec3[] = [[-9, -9], [9, -9], [9, 9], [-9, 9]].map(([s, t]) => [0, 1, 2].map((k) => n[k] * p[3] + u[k] * s + v[k] * t) as Vec3);
    planes.forEach((c, j) => {
      if (j === i || shape.length < 3) return;
      const next: Vec3[] = [];
      shape.forEach((from, k) => {
        const to = shape[(k + 1) % shape.length];
        const df = dot(c, from) - c[3];
        const dt = dot(c, to) - c[3];
        if (df <= 1e-6) next.push(from);
        if ((df < -1e-6 && dt > 1e-6) || (df > 1e-6 && dt < -1e-6)) {
          const t = df / (df - dt);
          next.push([0, 1, 2].map((m) => from[m] + (to[m] - from[m]) * t) as Vec3);
        }
      });
      shape = next;
    });
    for (let k = 1; k + 1 < shape.length; k++) for (const q of [shape[0], shape[k], shape[k + 1]]) out.push(...q, ...n, 0);
  });
  return new Float32Array(out);
}

/** A turned metal part from its outline: [radius, height, is this stretch knurled]. */
export function turned(outline: [number, number, number?][], steps = 96): Float32Array<ArrayBuffer> {
  const out: number[] = [];
  for (let i = 0; i + 1 < outline.length; i++) {
    const [r0, y0, k = 0] = outline[i];
    const [r1, y1] = outline[i + 1];
    const l = Math.hypot(r1 - r0, y1 - y0) || 1;
    const nr = (y1 - y0) / l;
    const ny = (r0 - r1) / l;
    for (let s = 0; s < steps; s++) {
      const at = (j: number, r: number, y: number) => {
        const a = (j / steps) * Math.PI * 2;
        return [Math.sin(a) * r, y, Math.cos(a) * r, Math.sin(a) * nr, ny, Math.cos(a) * nr, k];
      };
      const [a, b, c, d] = [at(s, r0, y0), at(s + 1, r0, y0), at(s + 1, r1, y1), at(s, r1, y1)];
      out.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return new Float32Array(out);
}

export const COLLAR = turned([
  [0.4, 3.2], [0.425, 3.205], [0.436, 3.216], [0.436, 3.258], [0.427, 3.268], [0.412, 3.27], [0.412, 3.284],
  [0.429, 3.288, 1], [0.429, 3.408], [0.412, 3.412], [0.412, 3.426], [0.427, 3.428], [0.436, 3.438], [0.436, 3.462], [0.425, 3.473], [0.17, 3.475],
  [0.1, 3.475], [0.1, 3.56],
]);

export const HEAD = turned([[0.1, 3.55], [0.15, 3.555], [0.162, 3.567], [0.162, 3.775], [0.15, 3.795], [0.128, 3.8], [0.118, 3.79], [0, 3.782]], 64);
