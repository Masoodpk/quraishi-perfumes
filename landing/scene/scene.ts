import { CAP, COLLAR, GLASS, HEAD, JUICE, LABEL, NOZZLE, PIVOT, solid } from './bottle';
import { camera, facing, mesh, multiply, perspective, Program, smoothTarget, target, turning, type Target, type Vec3 } from './gl';
import * as S from './shaders';
import type { View } from './shots';

/** Things that move by the clock or by the visitor's hand, on top of the shot itself. */
export type Live = {
  /** The opening: light coming on, the slit travelling in from the side, the camera moving closer. */
  wake: number; sweep: number; near: number;
  pointerX: number; pointerY: number; pointerOn: number;
  /** How far the spray head is pressed, and seconds since the last spray. */
  press: number; since: number;
  /** The door: 0 closed, 1 through it. */
  door: number;
};

export type Scene = {
  draw: (view: View, live: Live, time: number) => void;
  resize: () => boolean;
  /** 1 = every pixel, smaller = fewer. */
  quality: (q: number) => void;
  readonly tall: boolean;
};

const FOV = 0.27; // half the view height at distance 1
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const image = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const i = new Image();
  i.onload = () => done(i);
  i.onerror = () => fail(new Error(`Could not load ${src}`));
  i.src = src;
});

/** Picks points inside the white shape of a picture: the places where the mist settles. */
function pointsOf(picture: HTMLImageElement): () => [number, number] {
  const w = 512;
  const h = Math.round((w * picture.height) / picture.width);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(picture, 0, 0, w, h);
  const { data } = x.getImageData(0, 0, w, h);
  const on: number[] = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4] > 128) on.push(i);
  // Walk through the shape in evenly spread steps, so no part is crowded or empty.
  let n = 0;
  return () => {
    const i = on[Math.floor(((n++ * 0.6180339887) % 1) * on.length)];
    return [(((i % w) + Math.random()) / w - 0.5) * 2, (0.5 - (Math.floor(i / w) + Math.random()) / h) * 2 * (h / w)];
  };
}

/**
 * Prepares the scene on a canvas. It only draws when told to; the story itself lives in
 * landing/motion.ts. Rejects when the device has no WebGL2, and the page keeps its photos.
 */
export async function createScene(canvas: HTMLCanvasElement): Promise<Scene> {
  const context = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL2 is not available');
  const gl = context;
  const pictures = await Promise.all(['label', 'mark-map', 'name-map'].map((n) => image(`/landing/${n}.webp`)));

  const phone = matchMedia('(pointer: coarse)').matches;
  const float = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));

  const part = [3, 3, 1];
  const names = ['aAt', 'aNormal', 'aKnurl'];
  const programs = {
    wall: new Program(gl, S.FULL_VS, S.WALL_FS, ['aAt']),
    floor: new Program(gl, S.FLOOR_VS, S.FLOOR_FS, ['aAt']),
    drop: new Program(gl, S.FULL_VS, S.DROP_FS, ['aAt']),
    metal: new Program(gl, S.PART_VS, S.METAL_FS, names),
    cap: new Program(gl, S.PART_VS, S.CAP_FS, names),
    glass: new Program(gl, S.PART_VS, S.GLASS_FS, names),
    thrown: new Program(gl, S.THROW_VS, S.THROW_FS, ['aSeed']),
    mist: new Program(gl, S.MIST_VS, S.MIST_FS, ['aSeed', 'aName']),
    bright: new Program(gl, S.FULL_VS, S.BRIGHT_FS, ['aAt']),
    blur: new Program(gl, S.FULL_VS, S.BLUR_FS, ['aAt']),
    finish: new Program(gl, S.FULL_VS, S.FINISH_FS, ['aAt']),
  };

  const screen = mesh(gl, new Float32Array([-1, -1, 3, -1, -1, 3]), [2]);
  const ground = mesh(gl, new Float32Array([-1, 0, -1, 1, 1, 1, -1, 0, 1, 1, 1, 0]), [2]);
  const collar = mesh(gl, COLLAR, part);
  const head = mesh(gl, HEAD, part);
  const gem = mesh(gl, solid(CAP), part);
  const body = mesh(gl, solid(GLASS), part);
  const rays = phone ? 14000 : 60000;
  const beams = mesh(gl, Float32Array.from({ length: rays * 4 }, Math.random), [4]);
  const drops = phone ? 12000 : 30000;
  const seeds = new Float32Array(drops * 7);
  const settle = pointsOf(pictures[2]);
  for (let i = 0; i < drops; i++) {
    const [x, y] = settle();
    seeds.set([Math.random(), Math.random(), Math.random(), Math.random(), x, y, Math.random() - 0.5], i * 7);
  }
  const cloud = mesh(gl, seeds, [4, 3]);

  pictures.forEach((picture, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });

  const thrown = target(gl, phone ? 320 : 640, phone ? 320 : 640, { format: float ? gl.RGBA16F : gl.RGBA8, mip: true });
  let picture: ReturnType<typeof smoothTarget> | null = null;
  let mirror: Target | null = null;
  let glowA: Target[] = [];
  let glowB: Target[] = [];

  const flat = (list: number[][]) => new Float32Array(list.flat());
  const lists = { uCap: flat(CAP), uHull: flat(GLASS), uJuice: flat(JUICE), uLabelAt: LABEL, uLabel: 0, uMarkMap: 1, uNameMap: 2, uThrown: 3, uMirror: 4 };

  let share = 1;
  let tall = false;

  function resize(): boolean {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return false;
    tall = w / h < 0.95;
    const budget = (phone ? 1.15e6 : 2.1e6) * share;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h)));
    const [cw, ch] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (picture && canvas.width === cw && canvas.height === ch) return true;
    canvas.width = cw; canvas.height = ch;
    picture?.free(); mirror?.free(); [...glowA, ...glowB].forEach((t) => t.free());
    picture = smoothTarget(gl, cw, ch, 4);
    mirror = target(gl, cw * (phone ? 0.4 : 0.55), ch * (phone ? 0.4 : 0.55), { depth: true, mip: true });
    glowA = [0, 1].map(() => target(gl, cw / 4, ch / 4, { format: gl.RGB10_A2 }));
    glowB = [0, 1].map(() => target(gl, cw / 16, ch / 16, { format: gl.RGB10_A2 }));
    return true;
  }

  const bind = (unit: number, texture: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); };
  const into = (t: { frame: WebGLFramebuffer; w: number; h: number }) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.frame); gl.viewport(0, 0, t.w, t.h); };
  const fill = () => { gl.bindVertexArray(screen.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  function draw(v: View, l: Live, time: number) {
    if (!picture || !mirror) return;
    const [w, h] = [canvas.width, canvas.height];
    const aspect = w / h;

    /* The visitor and the clock. The camera leans, so the bottle, the wall and the floor slide past each other. */
    const calm = 1 - v.flood;
    const angle = v.angle + (l.pointerX * 0.085 + Math.sin(time * 0.21) * 0.012) * calm;
    const height = Math.max(0.012, v.height + (l.pointerY * -0.03 + Math.sin(time * 0.17 + 1) * 0.006) * calm);
    const dist = v.dist * l.near * (1 - l.door * 0.45);
    const slitX = v.slit + (l.pointerX * 0.75 + Math.sin(time * 0.33) * 0.07) * calm * (1 - l.door) + l.sweep;
    const yaw = v.yaw + l.pointerX * 0.10 + Math.sin(time * 0.24) * 0.03;
    const wide = v.wide * (0.15 + 0.85 * l.wake) + l.door * l.door * 9;

    const c = camera(angle, height, dist, [0, v.look, 0], v.roll);
    const lens = perspective(FOV, aspect, 0.3, 90, v.x, v.y);
    const projection = multiply(lens, facing(c));
    const turn = turning(yaw);
    const move: Vec3 = [0, PIVOT, 0];
    /** The camera (or its mirror image under the floor) as the bottle sees it. */
    const from = (raise: number, flip: number): Vec3 => {
      const e = [c.eye[0], c.eye[1] * flip - PIVOT, c.eye[2]];
      return [0, 1, 2].map((k) => turn[k * 3] * e[0] + turn[k * 3 + 1] * e[1] + turn[k * 3 + 2] * e[2] + (k === 1 ? PIVOT - raise : 0)) as Vec3;
    };
    const span = FOV * (dist + 5) * aspect; // half the width of wall in view
    const markW = tall ? Math.min(span * 1.86, 9) : Math.min(span * 1.8, 14.5);
    const nameW = tall ? span * 1.62 : Math.min(span * 1.15, 10.4);
    const shared = {
      ...lists, uProjection: projection, uTurn: turn, uMove: move, uEye: c.eye, uRight: c.right, uUp: c.up, uBack: c.back,
      uLens: [FOV * aspect, FOV, v.x, v.y],
      uSlit: [slitX, wide, v.bright * l.wake * (1 + l.door * 1.5), v.halo * l.wake],
      uTint: [1, 0.9, 0.74], uRoom: [0.0012, 0.0009, 0.0006],
      uGround: [0.0004, 0.0003, 0.0002],
      uFloor: v.floor, uKey: v.key * (0.2 + 0.8 * l.wake), uLook: l.pointerX * 0.45,
      uMark: [0, tall ? 5.6 : 2.95, markW, v.mark], uName: [0, tall ? 7.1 : 5.5, nameW, v.name],
      uRay: [l.pointerX * 2.6, 0.6 + l.pointerY * 1.2, v.rays, phone ? 16 : 34],
      uDrop: [0, v.fall, 1.2, v.drop], uWobble: [Math.sin(time * 4.6) * 0.06 + 0.03, time * 1.6, 0],
      uRipple: [0, v.bottle > 0.5 ? 0 : 1.2, v.ripple, v.ring],
      uDeep: v.deep, uGlow: v.glow * l.wake,
      uSize: [w, h], uFlip: 1, uRaise: 0, uRays: share < 0.7 || phone ? 1 : 4,
    };

    const show = (program: Program, shape: { vao: WebGLVertexArrayObject; count: number }, raise: number, flip: number, more = {}) => {
      program.use({ ...shared, uFrom: from(raise, flip), uRaise: raise, uFlip: flip, ...more });
      gl.bindVertexArray(shape.vao);
      gl.drawArrays(gl.TRIANGLES, 0, shape.count);
    };
    const bottle = (flip: number) => {
      gl.enable(gl.CULL_FACE);
      gl.cullFace(flip > 0 ? gl.BACK : gl.FRONT);
      if (v.cap < 1.45) show(programs.cap, gem, v.cap * 3.4, flip);
      show(programs.metal, collar, 0, flip);
      if (v.cap > 0.02) show(programs.metal, head, -l.press * 0.07, flip);
      show(programs.glass, body, 0, flip, flip < 0 ? { uRays: 1 } : {});
      gl.disable(gl.CULL_FACE);
    };

    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    /* 1. The light the bottle throws on the floor. */
    into(thrown);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (v.bottle > 0.5 && v.floor > 0.5 && v.halo > 0.01) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      programs.thrown.use({ ...shared, uDot: phone ? 9 : 14, uEach: ((phone ? 0.045 : 0.02) * (phone ? 14000 / rays : 60000 / rays)) * v.halo * l.wake });
      gl.bindVertexArray(beams.vao);
      gl.drawArrays(gl.POINTS, 0, beams.count);
      gl.disable(gl.BLEND);
    }
    bind(3, thrown.texture);
    gl.generateMipmap(gl.TEXTURE_2D);

    /* 2. The bottle's reflection in the floor. */
    if (v.floor > 0.5) {
      into(mirror);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (v.bottle > 0.5) { gl.enable(gl.DEPTH_TEST); bottle(-1); gl.disable(gl.DEPTH_TEST); }
      bind(4, mirror.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    /* 3. The picture. */
    gl.bindFramebuffer(gl.FRAMEBUFFER, picture.frame);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    programs.wall.use(shared);
    fill();
    gl.enable(gl.DEPTH_TEST);
    if (v.floor > 0.5) { programs.floor.use(shared); gl.bindVertexArray(ground.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    if (v.bottle > 0.5) bottle(1);
    if (v.drop > 0 && v.fall > -v.drop) {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      programs.drop.use(shared);
      fill();
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
    if (v.bottle > 0.5 && (l.since < 4.5 || (v.gather > 0 && v.scatter < 1))) {
      const at = (p: Vec3) => [0, 1, 2].map((k) => turn[k] * p[0] + turn[3 + k] * p[1] + turn[6 + k] * p[2]);
      const nozzle = at([NOZZLE[0], NOZZLE[1] - PIVOT, NOZZLE[2]]);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      programs.mist.use({
        ...shared, uNozzle: [nozzle[0], nozzle[1] + PIVOT, nozzle[2]], uAim: at([0, 0.2, 1]),
        uAge: v.gather > 0 ? Math.max(Math.min(l.since, 6), v.gather * 7) : l.since, uGather: v.gather, uScatter: v.scatter, uTime: time,
        uPixel: h / 900, uSpray: l.since < 4.5 ? 1 : 0, uAspect: aspect,
        uNameAt: [0, tall ? 7.1 : 5.5, nameW / 2], uPointer: [l.pointerX, l.pointerY, l.pointerOn],
      });
      gl.bindVertexArray(cloud.vao);
      gl.drawArrays(gl.POINTS, 0, cloud.count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.disable(gl.DEPTH_TEST);
    picture.flatten();

    /* 4. Glow, film curve, a little grain. */
    const pass = (program: Program, source: Target, to: Target, step: number[]) => { into(to); bind(5, source.texture); program.use({ uSource: 5, uStep: step }); fill(); };
    pass(programs.bright, picture.flat, glowA[0], [1 / w, 1 / h]);
    pass(programs.blur, glowA[0], glowA[1], [1 / glowA[0].w, 0]);
    pass(programs.blur, glowA[1], glowA[0], [0, 1 / glowA[0].h]);
    pass(programs.blur, glowA[0], glowB[0], [2 / glowB[0].w, 0]);
    pass(programs.blur, glowB[0], glowB[1], [0, 2 / glowB[0].h]);
    pass(programs.blur, glowB[1], glowB[0], [1 / glowB[0].w, 0]);
    pass(programs.blur, glowB[0], glowB[1], [0, 1 / glowB[0].h]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    bind(5, picture.flat.texture);
    bind(6, glowA[0].texture);
    bind(7, glowB[1].texture);
    programs.finish.use({ uPicture: 5, uGlowA: 6, uGlowB: 7, uStep: [1 / w, 1 / h], uFlood: clamp(v.flood + clamp(l.door * 1.5 - 0.5)), uTime: time, uVignette: 0.5 });
    fill();
  }

  resize();
  // Shaders are checked here, so a device that refuses one gets the photo version, not a black page.
  for (const p of Object.values(programs)) p.use({});
  if (gl.isContextLost()) throw new Error('The 3D context was lost');
  return {
    draw, resize,
    quality: (q) => { share = q; resize(); },
    get tall() { return tall; },
  };
}
