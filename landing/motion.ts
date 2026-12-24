import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import type { Live, Scene } from './scene/scene';
import { base, FINALE, NOTES, STORY, type View } from './scene/shots';

export type Film = { spray: () => void; discover: () => void; leave: (then: () => void) => void; back: () => void; stop: () => void };

const smooth = gsap.parseEase('sine.inOut');
/** Distances and widths change by proportion, so a thin slit opens evenly and a camera move never lurches. */
const grow = (a: number, b: number) => (p: number) => (Math.abs(a - b) < 1e-6 ? p : (a * (b / a) ** smooth(p) - a) / (b - a));

/** Adds a move from one view to the next, giving each kind of value the movement that suits it. */
function move(tl: gsap.core.Timeline, state: View, from: View, to: Partial<View>, at: number, length: number, travel: boolean): View {
  for (const key of Object.keys(to) as (keyof View)[]) {
    const [a, b] = [from[key], to[key]!];
    if (a === b) continue;
    let ease: gsap.EaseFunction | string = travel ? 'sine.inOut' : 'none';
    if ((key === 'dist' || key === 'wide') && a > 0 && b > 0) ease = travel ? grow(a, b) : 'none';
    if (key === 'flood') ease = 'power1.in';
    tl.fromTo(state, { [key]: a }, { [key]: b, duration: length, ease, immediateRender: false }, at);
  }
  return { ...from, ...to };
}

/** Lines of a heading rise out of nothing, word by word. */
const words = (el: Element) => new SplitText(el, { type: 'words', mask: 'words', wordsClass: 'ld-w' }).words;

/**
 * Connects scrolling, the pointer and the clock to the scene and to the page.
 * GSAP moves the numbers, ScrollTrigger ties them to the scroll position, Lenis makes the wheel glide.
 */
export function direct(root: HTMLElement, scene: Scene): Film {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const all = <T extends HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const one = <T extends HTMLElement>(s: string) => root.querySelector<T>(s);
  const touch = matchMedia('(pointer: coarse)').matches;
  const scrub = touch ? 0.35 : true;

  const lenis = new Lenis({ lerp: 0.105, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  // Among the paper pages the top bar steps aside while you read on, and returns when you scroll back.
  lenis.on('scroll', () => { if (lenis.direction) nav(lenis.direction > 0 && reading()); });

  const live: Live = { wake: 0, sweep: -9, near: 1.3, pointerX: 0, pointerY: 0, pointerOn: 0, press: 0, since: 99, door: 0 };
  const states = { story: { ...base }, notes: { ...base }, finale: { ...base } };
  let block: keyof typeof states = 'story';
  let dirty = true;

  /* ---------- captions inside the film ---------- */
  const captions = new Map<string, gsap.core.Timeline>();
  let shown = '';
  const caption = (id: string) => {
    if (id === shown) return;
    captions.get(shown)?.timeScale(2.4).reverse();
    captions.get(id)?.timeScale(1).play();
    shown = id;
    if (id) root.dataset.shot = id;
    if (id === 'spray' && !sprayed) spray();
  };
  const nav = (away: boolean) => { if ((root.dataset.nav === 'away') !== away) root.dataset.nav = away ? 'away' : ''; };
  const tone = (light: boolean) => { const t = light ? 'light' : 'dark'; if (root.dataset.tone !== t) root.dataset.tone = t; };

  let sprayed = false;
  let pressed = -99;
  function spray() {
    sprayed = true;
    pressed = gsap.ticker.time;
    gsap.timeline({ overwrite: true }).to(live, { press: 1, duration: 0.11, ease: 'power2.out' }).to(live, { press: 0, duration: 0.4, ease: 'power2.inOut' });
  }

  const pages = all('[data-paper], [data-block="notes"]');
  const foot = one('.ld-foot')!;
  const reading = () => foot.getBoundingClientRect().top < innerHeight * 0.75 || pages.some((el) => { const r = el.getBoundingClientRect(); return r.top < 90 && r.bottom > 90; });

  let started = false;
  let discoverAt = 0;
  const built: { kill: () => void }[] = [];

  /** The film itself. Built again when the screen turns from upright to wide, because the shots differ. */
  function build() {
    built.splice(0).forEach((b) => b.kill());
    const tall = scene.tall;
    const pick = (a?: Partial<View>, b?: Partial<View>) => ({ ...a, ...(tall ? b : {}) });

    const film = gsap.timeline({ paused: true });
    const marks: { id: string; from: number; to: number }[] = [];
    let now: View = { ...base, ...pick(STORY[0].at, STORY[0].tall) };
    let t = 0;
    Object.assign(states.story, now);
    STORY.forEach((s, i) => {
      if (i) now = move(film, states.story, now, { ...base, ...pick(s.at, s.tall) }, t, s.travel, true);
      t += s.travel;
      const from = i ? t - s.travel * 0.12 : -1;
      if (s.drift) now = move(film, states.story, now, pick(s.drift, s.tallDrift), t, s.hold, false);
      t += s.hold;
      marks.push({ id: s.id, from, to: t + (STORY[i + 1]?.travel ?? 0) * 0.08 });
      if (i === 1) discoverAt = t - s.hold * 0.85;
    });
    const length = t;
    const area = one('[data-block="story"]')!;
    const st = ScrollTrigger.create({
      trigger: area, start: 'top top', end: 'bottom bottom', animation: film, scrub,
      onUpdate: () => { dirty = true; },
    });
    film.eventCallback('onUpdate', () => {
      dirty = true;
      const at = film.time();
      if (started) caption(marks.find((m) => at >= m.from && at < m.to)?.id ?? '');
      // As long as the film is what lies behind the top bar, it decides the bar's colour.
      if (area.getBoundingClientRect().bottom > 52) tone(states.story.flood > (tall ? 0.55 : 0.7));
    });
    discoverTo = () => st.start + ((st.end - st.start) * discoverAt) / length;
    built.push(st, film);

    /* One drop, from the first note to the last. */
    const fall = one('[data-block="notes"]');
    if (fall) {
      const s = states.notes;
      const from: View = { ...base, ...NOTES.from };
      Object.assign(s, from);
      const thin = 0.013;
      const wide = tall ? 0.05 : 0.2;
      const drop = gsap.timeline({ paused: true, defaults: { ease: 'none', immediateRender: false }, onUpdate: () => { dirty = true; } });
      drop.fromTo(s, { fall: 15, look: 15 }, { fall: 1.9, look: 1.5, duration: 0.74 }, 0)
        .fromTo(s, { x: tall ? 0 : 0.46, y: tall ? 0.3 : 0 }, { x: 0, y: 0, duration: 0.17, ease: 'sine.inOut' }, 0.13)
        .fromTo(s, { angle: 0.26, slit: 1.1 }, { angle: -0.2, slit: -0.55, duration: 0.74 }, 0)
        // The light narrows to a hair while the names pass, so every name can be read across it.
        .fromTo(s, { wide: 0.11, halo: 1.1 }, { wide: thin, halo: 0.5, duration: 0.14, ease: 'sine.inOut' }, 0.1)
        .fromTo(s, { height: 0.03 }, { height: 0.1, duration: 0.2 }, 0.6)
        .fromTo(s, { fall: 1.9 }, { fall: -0.6, duration: 0.09, ease: 'power2.in' }, 0.74)
        .fromTo(s, { look: 1.5, dist: tall ? 5.6 : 4.4 }, { look: 0.75, dist: 6.2, duration: 0.2, ease: 'sine.inOut' }, 0.74)
        .fromTo(s, { slit: -0.55, angle: -0.2 }, { slit: 0, angle: 0, duration: 0.16, ease: 'sine.inOut' }, 0.74)
        // It lands, and the light opens over the rings it leaves.
        .fromTo(s, { ripple: 0, ring: 0 }, { ripple: 0.3, ring: 1, duration: 0.015 }, 0.82)
        .fromTo(s, { ripple: 0.3 }, { ripple: 5, duration: 0.165 }, 0.835)
        .fromTo(s, { wide: thin, halo: 0.5 }, { wide, halo: 1.15, duration: 0.14, ease: 'power1.in' }, 0.86);
      Object.assign(s, tall ? { dist: 5.6, y: 0.3 } : { x: 0.46 }, { angle: 0.26, slit: 1.1 });
      built.push(ScrollTrigger.create({ trigger: fall, start: 'top 60%', end: 'bottom bottom', animation: drop, scrub }), drop);
    }

    /* The last shot. */
    const last = one('[data-block="finale"]')!;
    const end = gsap.timeline({ paused: true, onUpdate: () => { dirty = true; } });
    const first: View = { ...base, ...pick(FINALE.at, FINALE.tall) };
    Object.assign(states.finale, first);
    move(end, states.finale, first, pick(FINALE.to, FINALE.tallTo), 0, 1, true);
    built.push(ScrollTrigger.create({ trigger: last, start: 'top 80%', end: 'bottom bottom', animation: end, scrub }), end);
    dirty = true;
  }
  let discoverTo = () => 0;

  /* ---------- the page around the film ---------- */
  const paper = new Set<Element>();
  const context = gsap.context(() => {
    for (const el of all('[data-caption]')) {
      const heading = el.querySelector('[data-words]');
      const rest = el.querySelectorAll('[data-fade]');
      const tl = gsap.timeline({ paused: true }).fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0);
      if (heading) tl.from(words(heading), { yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: 0.075 }, 0.02);
      if (rest.length) tl.from(rest, { opacity: 0, y: 18, duration: 0.9, ease: 'power3.out', stagger: 0.09 }, 0.32);
      captions.set(el.dataset.caption!, tl);
    }
    for (const el of all('[data-block="notes"], [data-block="finale"]')) {
      ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: () => { dirty = true; } });
    }
    for (const el of all('[data-paper]')) {
      ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onToggle: (s) => { if (s.isActive) paper.add(el); else paper.delete(el); dirty = true; } });
    }
    for (const el of all('[data-room]')) {
      ScrollTrigger.create({ trigger: el, start: 'top 52px', end: 'bottom 52px', onToggle: (s) => { if (s.isActive) tone(el.dataset.room === 'light'); } });
    }
    for (const el of all('[data-rise]')) {
      gsap.from(words(el), { yPercent: 112, duration: 1.2, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 84%', once: true } });
    }
    for (const el of all('[data-lift]')) {
      gsap.from(el, { opacity: 0, y: 26, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    }
    // Pictures open the way the slit of light does: a thin line that widens.
    for (const el of all('[data-open]')) {
      const run = { trigger: el, start: 'top 88%', end: 'top 22%', scrub: touch ? 0.35 : 0.2 };
      gsap.fromTo(el, { clipPath: 'inset(0% 47% 0% 47%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', scrollTrigger: run });
      const img = el.querySelector('img');
      if (img) gsap.fromTo(img, { scale: 1.28 }, { scale: 1, ease: 'none', scrollTrigger: { ...run, end: 'bottom top' } });
    }
    for (const el of all('[data-drift]')) {
      const d = Number(el.dataset.drift);
      gsap.fromTo(el, { y: () => d * Math.min(innerHeight, innerWidth) }, { y: () => -d * Math.min(innerHeight, innerWidth), ease: 'none', scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub, invalidateOnRefresh: true } });
    }
    for (const el of all('[data-slide]')) {
      const d = Number(el.dataset.slide);
      gsap.fromTo(el, { xPercent: d }, { xPercent: -d, ease: 'none', scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub } });
    }
    for (const el of all('[data-light]')) {
      gsap.fromTo(el, { scaleX: 0.03, opacity: 0 }, { scaleX: 1, opacity: 1, ease: 'power2.inOut', scrollTrigger: { trigger: el.parentElement!, start: 'top 78%', end: 'top 8%', scrub: touch ? 0.35 : 0.2 } });
    }
  }, root);
  build();

  /* ---------- the opening ---------- */
  let intro: gsap.core.Timeline | null = null;
  const open = () => { started = true; caption('hero'); };
  if (scrollY > innerHeight * 0.4) { Object.assign(live, { sweep: 0, near: 1 }); gsap.to(live, { wake: 1, duration: 0.7 }); started = true; }
  else {
    intro = gsap.timeline()
      .to(live, { wake: 1, duration: 1.3, ease: 'power2.out' }, 0.1)
      .to(live, { sweep: 0, duration: 3.3, ease: 'power3.inOut' }, 0)
      .to(live, { near: 1, duration: 4.4, ease: 'power2.out' }, 0)
      .call(open, [], 1.55);
  }

  /* ---------- the visitor ---------- */
  const events = new AbortController();
  const { signal } = events;
  const x = gsap.quickTo(live, 'pointerX', { duration: 1.3, ease: 'power3.out' });
  const y = gsap.quickTo(live, 'pointerY', { duration: 1.3, ease: 'power3.out' });
  const on = gsap.quickTo(live, 'pointerOn', { duration: 0.6 });
  const point = (e: PointerEvent) => { x((e.clientX / innerWidth) * 2 - 1); y(1 - (e.clientY / innerHeight) * 2); on(1); };
  const away = () => { on(0); if (touch) { x(0); y(0); } };
  addEventListener('pointermove', point, { passive: true, signal });
  addEventListener('pointerdown', point, { passive: true, signal });
  addEventListener('pointercancel', away, { signal });
  if (touch) addEventListener('pointerup', away, { signal });
  document.documentElement.addEventListener('pointerleave', away, { signal });

  /* ---------- the clock ---------- */
  let quality = 1;
  let spent = 0;
  let counted = 0;
  let tried = 0;
  let calm = 0;
  /** Too heavy for this device? Draw fewer pixels instead of dropping frames. If that does not help, go back to the sharp picture. */
  function watch(ms: number, time: number) {
    if (calm > 1 || ms > 150 || time < 3) return;
    spent += ms;
    if (++counted < 50) return;
    const average = spent / counted;
    if (tried && average > tried * 0.88) { quality /= 0.62; calm = 2; scene.quality(quality); }
    else if (average > 20 && quality > 0.3) { tried = average; quality *= 0.62; scene.quality(quality); }
    else { tried = 0; calm++; }
    spent = 0; counted = 0;
  }
  const began = gsap.ticker.time;
  const notesArea = one('[data-block="notes"]');
  const lastArea = one('[data-block="finale"]')!;
  const reached = (el: HTMLElement | null) => !!el && el.getBoundingClientRect().top < innerHeight;
  function tick(time: number, delta: number) {
    lenis.raf(time * 1000);
    if (document.hidden) return;
    if (paper.size && !dirty) return; // the paper pages cover the scene completely
    dirty = false;
    if (paper.size) return;
    block = reached(lastArea) ? 'finale' : reached(notesArea) ? 'notes' : 'story';
    live.since = time - pressed;
    scene.draw(states[block], live, time - began);
    root.dataset.drawn = 'yes';
    watch(delta, time - began);
  }
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);

  let wasTall = scene.tall;
  const sizes = new ResizeObserver(() => {
    scene.resize();
    dirty = true;
    if (scene.tall !== wasTall) { wasTall = scene.tall; build(); ScrollTrigger.refresh(); }
  });
  sizes.observe(one('.ld-stage')!);
  // Photos and fonts can change the height of the paper pages after the first measurement.
  const heights = new ResizeObserver(() => ScrollTrigger.refresh());
  all('[data-paper]').forEach((el) => heights.observe(el));

  return {
    spray,
    discover: () => lenis.scrollTo(discoverTo(), { duration: 2.6, easing: gsap.parseEase('power2.inOut') }),
    leave(then) {
      lenis.stop();
      gsap.to(live, { door: 1, duration: 1.05, ease: 'power2.in', onComplete: then });
    },
    back() { gsap.killTweensOf(live, 'door'); live.door = 0; dirty = true; lenis.start(); },
    stop() {
      events.abort(); sizes.disconnect(); heights.disconnect();
      gsap.ticker.remove(tick);
      intro?.kill();
      built.forEach((b) => b.kill());
      context.revert();
      lenis.destroy();
    },
  };
}
