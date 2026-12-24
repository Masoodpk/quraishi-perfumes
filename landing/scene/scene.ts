import { CAP, COLLAR, GLASS, HEAD, JUICE, LABEL, NOZZLE, PIVOT, solid } from './bottle';
import { mesh, multiply, perspective, Program, rotation, type Vec3 } from './gl';
import { blend, poses, type Pose } from './poses';
import * as S from './shaders';

export type Scene = { spray: () => void; open: (done: () => void) => void; close: () => void; stop: () => void };

const TONES = ['dark', 'dark', 'gold', 'dark', 'dark', 'light', 'dark'];
const FOV = 0.27; // half the view height at distance 1
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const image = (src: string) => new Promise<HTMLImageElement>((done, fail) => {
  const i = new Image();
  i.onload = () => done(i);
  i.onerror = () => fail(new Error(`Could not load ${src}`));
  i.src = src;
});

/** Picks random points inside the white shape of a picture: the places where the drops settle. */
function pointsOf(picture: HTMLImageElement): (() => [number, number]) {
  const w = 512;
  const h = Math.round((w * picture.height) / picture.width);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(picture, 0, 0, w, h);
  const { data } = x.getImageData(0, 0, w, h);
  const on: number[] = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4] > 130) on.push(i);
  // Walk through the shape in shuffled, evenly spread steps, so no part is crowded or empty.
  let n = 0;
  return () => {
    const i = on[Math.floor(((n++ * 0.6180339887) % 1) * on.length)];
    return [(((i % w) + Math.random()) / w - 0.5) * 2, (0.5 - (Math.floor(i / w) + Math.random()) / h) * 2 * (h / w)];
  };
}

/**
 * Starts the scene on a canvas. It reads the page's own sections (data-scene="0", "1", ...)
 * to know which chapter is on screen, so sections can grow or shrink freely.
 * Rejects when the device has no WebGL2; the page then keeps its photo version.
 */
export async function createScene(canvas: HTMLCanvasElement, root: HTMLElement): Promise<Scene> {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL2 is not available');
  const gl = context;
  const [label, name] = await Promise.all([image('/landing/label.webp'), image('/landing/name.webp')]);

  const phone = matchMedia('(pointer: coarse)').matches;
  const wall = new Program(gl, S.WALL_VS, S.WALL_FS, ['aAt']);
  const metal = new Program(gl, S.PART_VS, S.METAL_FS, ['aAt', 'aNormal', 'aKnurl']);
  const cap = new Program(gl, S.PART_VS, S.CAP_FS, ['aAt', 'aNormal', 'aKnurl']);
  const glass = new Program(gl, S.PART_VS, S.GLASS_FS, ['aAt', 'aNormal', 'aKnurl']);
  const mist = new Program(gl, S.MIST_VS, S.MIST_FS, ['aSeed', 'aName']);

  const part = [3, 3, 1];
  const screen = mesh(gl, new Float32Array([-1, -1, 3, -1, -1, 3]), [2]);
  const collar = mesh(gl, COLLAR, part);
  const head = mesh(gl, HEAD, part);
  const gem = mesh(gl, solid(CAP), part);
  const body = mesh(gl, solid(GLASS), part);
  const drops = phone ? 12000 : 26000;
  const seeds = new Float32Array(drops * 7);
  const settle = pointsOf(name);
  for (let i = 0; i < drops; i++) {
    const [x, y] = settle();
    seeds.set([Math.random(), Math.random(), Math.random(), Math.random(), x, y, Math.random() - 0.5], i * 7);
  }
  const cloud = mesh(gl, seeds, [4, 3]);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, label);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const flat = (list: number[][]) => new Float32Array(list.flat());
  const lists = { uCap: flat(CAP), uHull: flat(GLASS), uJuice: flat(JUICE), uLabelAt: LABEL };

  /* ---------- the page ---------- */
  const sections = [...root.querySelectorAll<HTMLElement>('[data-scene]')];
  const drifters = [...root.querySelectorAll<HTMLElement>('[data-drift]')];
  let marks: { from: number; to: number }[] = [];
  let drifts: { el: HTMLElement; mid: number; rate: number }[] = [];
  let table: Pose[] = [];
  let words: number[] = [];
  let vh = 1;
  let quality = 1;
  let dirty = true;

  const topOf = (el: HTMLElement) => { let y = 0; for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) y += e.offsetTop; return y; };
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    vh = h;
    const budget = (phone ? 1.15e6 : 2.1e6) * quality;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h)));
    const [cw, ch] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const tall = w / h < 0.95;
    table = poses(tall);
    // On tall screens the words stand below the bottle. The more room they need, the higher and smaller the bottle.
    words = sections.map((el) => {
      const first = el.querySelector<HTMLElement>('.ld-hold > :first-child');
      return first ? clamp(1 - first.offsetTop / h, 0.2, 0.62) : 0.33;
    });
    if (tall) table.forEach((p, n) => {
      if (n === 4 || n === 5) return;
      const k = clamp((1 - 0.35) / (1 - words[n]), 0.92, 1.6);
      p.dist *= k;
      p.y = 1 - (1 - p.y) / k;
    });
    marks = sections.map((el) => {
      const y = topOf(el);
      return { from: y, to: Math.max(y, y + el.offsetHeight - h) };
    });
    drifts = drifters.map((el) => ({ el, mid: topOf(el) + el.offsetHeight / 2, rate: Number(el.dataset.drift) }));
    dirty = true;
  }

  /** Chapter as a number (1.5 = halfway from 1 to 2) and how far each chapter itself is read. */
  function locate(y: number) {
    let i = marks.length - 1;
    while (i > 0 && y < marks[i].from) i--;
    const here = marks[i];
    const next = marks[i + 1];
    const step = next && y > here.to ? clamp((y - here.to) / Math.max(1, next.from - here.to)) : 0;
    return { i, step, read: marks.map((m) => (m.to > m.from ? clamp((y - m.from) / (m.to - m.from)) : y >= m.from ? 1 : 0)) };
  }

  /* ---------- the visitor ---------- */
  const pointer = { x: 0, y: 0, on: 0, tx: 0, ty: 0, ton: 0 };
  const move = (e: PointerEvent) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = 1 - (e.clientY / innerHeight) * 2;
    pointer.ton = 1;
  };
  const leave = () => { pointer.ton = 0; if (phone) { pointer.tx = 0; pointer.ty = 0; } };

  const began = performance.now();
  let pressed = -1e6;
  let sprayedOnce = false;
  let leaving = 0;
  let left: (() => void) | null = null;
  let y = scrollY;
  let last = began;
  let frame = 0;
  let spent = 0;
  let counted = 0;
  let tried = 0;
  let settled = 0;
  const time0 = () => last - began;
  let running = true;

  function draw(now: number) {
    frame = 0;
    if (!running || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    const real = now - last;
    last = now;

    // Too heavy for this device? Draw fewer pixels instead of dropping frames.
    // If that does not help (some phones simply cap at 30), go back to the sharp picture.
    if (settled < 2 && real < 150 && time0() > 2500) {
      spent += real;
      if (++counted === 50) {
        const average = spent / counted;
        if (tried && average > tried * 0.88) { quality /= 0.6; settled = 2; resize(); }
        else if (average > 20 && quality > 0.3) { tried = average; quality *= 0.6; resize(); }
        else { tried = 0; settled++; }
        spent = 0; counted = 0;
      }
    }

    const ease = (rate: number) => 1 - Math.exp(-dt * rate);
    const before = y;
    y += (scrollY - y) * ease(9);
    if (Math.abs(scrollY - y) < 0.3) y = scrollY;
    pointer.x += (pointer.tx - pointer.x) * ease(5);
    pointer.y += (pointer.ty - pointer.y) * ease(5);
    pointer.on += (pointer.ton - pointer.on) * ease(4);

    const { i, step, read } = locate(y);
    const t = smooth(step, 0.04, 0.96);
    const chapter = i + t;
    const time = (now - began) / 1000;
    const pose = blend(table[i], table[Math.min(i + 1, table.length - 1)], t);
    const near = (n: number) => clamp(1 - Math.abs(chapter - n));

    if (y !== before || dirty) {
      const middle = y + vh / 2;
      for (const d of drifts) {
        const off = clamp((d.mid - middle) / vh, -1.4, 1.4);
        d.el.style.transform = `translate3d(0, ${(off * d.rate * vh).toFixed(1)}px, 0)`;
      }
      sections.forEach((el, n) => el.style.setProperty('--read', (n < i ? 1 : n > i ? 0 : read[n]).toFixed(3)));
      sections.forEach((el, n) => el.style.setProperty('--near', near(n).toFixed(3)));
      // The logo changes colour when the room behind it has changed, not halfway.
      const bright = [2, 5];
      const tone = TONES[t > (bright.includes(i) ? 0.3 : bright.includes(i + 1) ? 0.72 : 0.5) ? i + 1 : i] ?? 'dark';
      if (root.dataset.tone !== tone) root.dataset.tone = tone;
      root.dataset.past = chapter > 0.6 ? 'yes' : '';
    }

    /* The light comes on once, at the start. */
    const wake = smooth(time, 0.1, 1.9);
    const lamp = near(0);
    pose.slit[0] += (pointer.x * 1.5 * lamp) + pointer.x * 0.5 * near(1) + Math.sin(time * 0.35) * 0.28 * lamp;
    pose.slit[1] *= 1 + (1 - wake) * -0.92;
    pose.slit[3] *= wake;
    pose.key *= 0.25 + 0.75 * wake;
    pose.glow *= wake;
    pose.yaw += pointer.x * 0.28 * (near(0) + near(1) * 0.7 + near(3) * 0.4) + Math.sin(time * 0.3) * 0.05;
    pose.pitch -= pointer.y * 0.09 * (near(0) + near(1));
    pose.yaw += (read[1] * near(1)) * 1.5 + read[2] * near(2) * 0.55;
    pose.up += Math.sin(time * 0.7) * 0.025;

    /* The last chapter: the strip opens like two doors. */
    const door = near(6);
    if (door > 0) {
      const wide = smooth(read[6], 0.05, 1);
      const span = FOV * (pose.dist + 5) * (canvas.width / canvas.height);
      pose.slit[1] = (pose.slit[1] + wide * Math.min(span * 0.34, 2.3) * door) * (1 + leaving * leaving * 14);
      // A wide door needs a softer light, or the perfume would vanish in it.
      pose.slit[2] += (2 - pose.slit[2]) * wide * door + leaving * 6;
      pose.deep += wide * door * 1.3;
      pose.dist *= 1 - leaving * 0.5;
    }
    if (left) {
      leaving = Math.min(1, leaving + dt / 0.75);
      if (leaving === 1) { left(); left = null; }
    }

    /* The spray and the name it writes. */
    if (!sprayedOnce && i === 3 && read[3] > 0.12) spray();
    const since = (now - pressed) / 1000;
    const gather = i > 4 ? 1 : i === 4 ? smooth(read[4] * 0.62 + 0.38, 0, 0.9) : i === 3 ? smooth(step, 0.1, 1) * 0.32 : 0;
    const scatter = i === 4 ? smooth(step, 0, 0.85) : i > 4 ? 1 : 0;
    const press = since < 0.5 ? Math.sin(clamp(since / 0.32) * Math.PI) : 0;

    /* Draw. Nothing moves on the white pages, so they cost no battery. */
    const still = i === 5 && step === 0;
    if (still && !dirty && y === before) { next(); return; }
    dirty = false;

    const aspect = canvas.width / canvas.height;
    const eye: Vec3 = [0, 0, pose.dist];
    const projection = perspective(FOV, aspect, 0.3, 60, pose.x, pose.y);
    const turn = rotation(pose.yaw, pose.pitch, pose.roll);
    const shift: Vec3 = [0, pose.up, 0];
    // The camera as the bottle sees it.
    const from = (raise: number): Vec3 => {
      const v = [-shift[0], -shift[1], eye[2] - shift[2]];
      return [0, 1, 2].map((k) => turn[k * 3] * v[0] + turn[k * 3 + 1] * v[1] + turn[k * 3 + 2] * v[2] + (k === 1 ? PIVOT - raise : 0)) as Vec3;
    };
    const shared = {
      uProjection: projection, uTurn: turn, uMove: shift, uEye: eye, uSlit: pose.slit, uTint: pose.tint, uShade: [pose.shade[0], pose.shade[1], canvas.height, words[i] + ((words[i + 1] ?? words[i]) - words[i]) * t], uRoom: pose.room, uKey: pose.key,
      uLook: pointer.x * 0.5, uDeep: pose.deep, uGlow: pose.glow, uLabel: 0, ...lists,
    };

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    wall.use({ ...shared, uLens: [FOV * aspect, FOV, pose.x, pose.y], uDist: pose.dist });
    gl.bindVertexArray(screen.vao);
    gl.drawArrays(gl.TRIANGLES, 0, screen.count);

    if (!still) {
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      const show = (program: Program, shape: { vao: WebGLVertexArrayObject; count: number }, raise = 0) => {
        program.use({ ...shared, uFrom: from(raise), uRaise: raise });
        gl.bindVertexArray(shape.vao);
        gl.drawArrays(gl.TRIANGLES, 0, shape.count);
      };
      if (pose.cap < 1.45) show(cap, gem, pose.cap * 3.2);
      show(metal, collar);
      show(metal, head, -press * 0.07);
      show(glass, body);
      gl.disable(gl.CULL_FACE);

      if (since < 4.5 || (gather > 0 && scatter < 1)) {
        const at = (p: Vec3) => [0, 1, 2].map((k) => turn[k] * p[0] + turn[3 + k] * p[1] + turn[6 + k] * p[2]);
        const nozzle = at([NOZZLE[0], NOZZLE[1] - PIVOT, NOZZLE[2]]);
        const aim = at([0, 0.22, 1]);
        const span = FOV * pose.dist * aspect;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        mist.use({
          uProjection: projection, uEye: eye, uNozzle: [nozzle[0], nozzle[1] + shift[1], nozzle[2]], uAim: aim,
          uAge: gather > 0 ? Math.max(Math.min(since, 6), gather * 7) : since, uGather: gather, uScatter: scatter, uTime: time,
          uPixel: canvas.height / 900, uSpray: since < 4.5 ? 1 : 0, uAspect: aspect, uSlitAt: pose.slit[0],
          uNameAt: [0, aspect < 0.95 ? 0.7 : 0.75, Math.min(span * 0.78, 2.9)], uPointer: [pointer.x, pointer.y, pointer.on],
        });
        gl.bindVertexArray(cloud.vao);
        gl.drawArrays(gl.POINTS, 0, cloud.count);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }
    if (canvas.dataset.ready !== 'yes') canvas.dataset.ready = 'yes';
    next();
  }

  const next = () => { if (!frame && running && !document.hidden) frame = requestAnimationFrame(draw); };
  const wakeUp = () => { last = performance.now(); next(); };
  function spray() { sprayedOnce = true; pressed = performance.now(); next(); }

  const watcher = new ResizeObserver(resize);
  watcher.observe(root);
  watcher.observe(canvas);
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  addEventListener('pointercancel', leave);
  if (phone) addEventListener('pointerup', leave);
  document.addEventListener('visibilitychange', wakeUp);

  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    watcher.disconnect();
    removeEventListener('pointermove', move);
    removeEventListener('pointerdown', move);
    removeEventListener('pointercancel', leave);
    removeEventListener('pointerup', leave);
    document.documentElement.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', wakeUp);
    for (const d of drifts) d.el.style.transform = '';
  }
  canvas.addEventListener('webglcontextlost', () => { stop(); canvas.dataset.ready = ''; canvas.dispatchEvent(new Event('scenelost')); }, { once: true });

  resize();
  document.fonts.ready.then(() => { if (running) resize(); });
  // Shaders are checked here, so a device that refuses one gets the photo version, not a black page.
  for (const p of [wall, metal, cap, glass, mist]) p.use({});
  next();
  return { spray, open: (done) => { left = done; next(); }, close: () => { left = null; leaving = 0; wakeUp(); }, stop };
}
