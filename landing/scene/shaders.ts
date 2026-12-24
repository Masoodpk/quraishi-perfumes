import { GLASS, JUICE, CAP, PIVOT } from './bottle';

/**
 * The room: one strip of light on a wall behind the bottle, and soft studio lights around it.
 * Everything shiny or clear asks this same room for its colour, which is why the strip
 * bends through the glass and slides over the metal when it moves.
 */
const ROOM = `
uniform vec4 uSlit;   // place, half width, brightness, glow around it
uniform vec3 uTint;   // colour of the strip
uniform vec3 uRoom;   // colour of the room itself
uniform vec4 uShade;  // darkens tall screens behind the words: bottom, top, canvas height, where the words begin
uniform float uKey;   // strength of the studio lights
uniform float uLook;  // the visitor's pointer swings the studio lights
const float WALL = -5.0;

float inside(vec2 p, vec2 half_, float soft) {
  vec2 q = abs(p) - half_;
  return (1. - smoothstep(-soft, soft, q.x)) * (1. - smoothstep(-soft, soft, q.y));
}
float panel(vec3 d, vec3 c, vec2 size, float soft) {
  float k = dot(d, c);
  if (k < .05) return 0.;
  vec3 u = normalize(cross(vec3(0, 1, 0), c));
  return inside(vec2(dot(d, u), dot(d, cross(c, u))) / k, size, soft);
}
vec3 strip(vec2 p) {
  float q = abs(p.x - uSlit.x) - uSlit.y;
  float core = 1. - smoothstep(-.035, .035, q);
  float far = max(q, 0.);
  float fall = 1. / (1. + p.y * p.y * .03);
  return uTint * core * uSlit.z * mix(1., fall, .4)
    + vec3(1., .47, .13) * (exp(-far * .95) * .34 + exp(-far * 5.) * 1.1) * uSlit.w * fall;
}
vec3 room(vec3 o, vec3 d) {
  vec3 c = uRoom * (.86 + .14 * d.y);
  if (d.z < -.03) c += strip((o + d * ((WALL - o.z) / d.z)).xy);
  float a = cos(uLook), b = sin(uLook);
  vec3 e = vec3(a * d.x + b * d.z, d.y, a * d.z - b * d.x);
  vec3 s = vec3(1., .95, .87) * panel(e, normalize(vec3(-.95, .12, .42)), vec2(.26, 1.5), .12) * 3.2;
  s += vec3(1., .90, .76) * panel(e, normalize(vec3(.92, .05, .55)), vec2(.10, 1.7), .05) * 3.6;
  s += vec3(1., .97, .92) * panel(e, normalize(vec3(.12, .95, .30)), vec2(.75, .30), .16) * 2.4;
  s += vec3(1., .86, .66) * panel(e, normalize(vec3(.30, -.55, .78)), vec2(.7, .22), .3) * .5;
  s += vec3(.020, .014, .008) * (1. + e.y) + vec3(.13, .10, .066) * smoothstep(.2, 1., e.z);
  return c + s * uKey;
}
vec3 finish(vec3 c) {
  float y = gl_FragCoord.y / uShade.z;
  c *= (1. - uShade.x * (1. - smoothstep(uShade.w - .02, uShade.w + .09, y))) * (1. - uShade.y * smoothstep(.86, .925, y));
  // Bright light turns white, but colours below it keep their warmth.
  float top = max(c.r, max(c.g, c.b)) + 1e-5;
  vec3 hue = c / top;
  float v = 1. - exp(-top * 1.2);
  c = mix(hue, vec3(1), smoothstep(1.2, 4.5, top)) * v;
  c = pow(c, vec3(1. / 2.2));
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  return c + (n - .5) / 170.;
}`;

const GOLD = `
vec3 gold(vec3 o, vec3 d, vec3 n) {
  float f = pow(1. - max(dot(-d, n), 0.), 5.);
  vec3 tint = mix(vec3(1., .61, .23), vec3(1., .93, .80), f);
  return room(o, reflect(d, n)) * tint;
}`;

export const WALL_VS = `
in vec2 aAt; out vec2 vAt;
void main() { vAt = aAt; gl_Position = vec4(aAt, 1., 1.); }`;

export const WALL_FS = `
in vec2 vAt; out vec4 color;
uniform vec4 uLens; // half view x, half view y, shift x, shift y
uniform float uDist;
${ROOM}
void main() {
  vec3 d = vec3((vAt - uLens.zw) * uLens.xy, -1.);
  vec3 p = d * (uDist - WALL);
  color = vec4(finish(uRoom * (.86 + .14 * normalize(d).y) + strip(p.xy)), 1.);
}`;

export const PART_VS = `
in vec3 aAt; in vec3 aNormal; in float aKnurl;
uniform mat4 uProjection; uniform mat3 uTurn; uniform vec3 uMove; uniform vec3 uEye; uniform float uRaise;
out vec3 vAt; out vec3 vNormal; out float vKnurl;
void main() {
  vAt = aAt; vNormal = aNormal; vKnurl = aKnurl;
  vec3 w = uTurn * (aAt + vec3(0, uRaise - ${PIVOT.toFixed(2)}, 0)) + uMove;
  gl_Position = uProjection * vec4(w - uEye, 1.);
}`;

/** Softens the hard line where two flat cuts meet, the way a polished edge does. */
const bevel = (list: string, count: number, name = 'bevel') => `
vec3 ${name}(vec3 p, vec3 n, float w) {
  vec3 m = n;
  for (int i = 0; i < ${count}; i++) {
    float c = dot(${list}[i].xyz, n);
    if (c < .9999) m += ${list}[i].xyz * (1. - smoothstep(0., w, (${list}[i].w - dot(${list}[i].xyz, p)) / sqrt(max(1. - c * c, 1e-4)))) * .9;
  }
  return normalize(m);
}`;

const PART_IN = `
in vec3 vAt; in vec3 vNormal; in float vKnurl; out vec4 color;
uniform mat3 uTurn; uniform vec3 uMove; uniform vec3 uFrom; uniform float uRaise;
vec3 place(vec3 p) { return uTurn * (p + vec3(0, uRaise - ${PIVOT.toFixed(2)}, 0)) + uMove; }
`;

export const METAL_FS = `${PART_IN}${ROOM}${GOLD}
void main() {
  vec3 n = normalize(vNormal);
  float dark = 1.;
  if (vKnurl > .5) {
    // Diamond knurling: two sets of grooves crossing each other.
    float a = atan(vAt.x, vAt.z) * 13.369, y = vAt.y * 31.;
    vec2 g = abs(fract(vec2(a + y, a - y)) - .5) * 2.;
    vec2 s = sign(fract(vec2(a + y, a - y)) - .5);
    n = normalize(n + normalize(vec3(vAt.z, 0, -vAt.x)) * (s.x + s.y) * .34 + vec3(0, s.x - s.y, 0) * .34);
    dark = smoothstep(0., .35, 1. - max(g.x, g.y)) * .75 + .25;
  }
  vec3 d = normalize(vAt - uFrom);
  color = vec4(finish(gold(place(vAt), uTurn * d, uTurn * n) * dark), 1.);
}`;

export const CAP_FS = `${PART_IN}${ROOM}${GOLD}
uniform vec4 uCap[${CAP.length}];
${bevel('uCap', CAP.length)}
void main() {
  vec3 n = bevel(vAt, normalize(vNormal), .018);
  // A real polished facet is never perfectly flat; this tiny curve lets light travel across it.
  n = normalize(n + (vAt - vec3(0, 3.98, 0)) * .16);
  vec3 d = normalize(vAt - uFrom);
  color = vec4(finish(gold(place(vAt), uTurn * d, uTurn * n)), 1.);
}`;

/**
 * The glass. For every dot on the bottle, one ray of light is followed for real:
 * into the glass, into the perfume (which colours it by how far it travels), out
 * again, and bounced inside when it hits a wall too flatly to leave.
 */
export const GLASS_FS = `${PART_IN}${ROOM}${GOLD}
uniform vec4 uHull[${GLASS.length}];
uniform vec4 uJuice[${JUICE.length}];
uniform sampler2D uLabel; uniform vec4 uLabelAt; uniform float uDeep; uniform float uGlow;
${bevel('uHull', GLASS.length)}
${bevel('uJuice', JUICE.length, 'round_')}
float leave(vec3 o, vec3 d, out vec3 n) {
  float t = 99.; n = vec3(0, 1, 0);
  for (int i = 0; i < ${GLASS.length}; i++) {
    float c = dot(uHull[i].xyz, d);
    if (c > 1e-4) { float s = (uHull[i].w - dot(uHull[i].xyz, o)) / c; if (s < t) { t = s; n = uHull[i].xyz; } }
  }
  return max(t, 0.);
}
bool perfume(vec3 o, vec3 d, out float a, out float b, out vec3 na, out vec3 nb) {
  a = -99.; b = 99.; na = nb = vec3(0, 1, 0);
  for (int i = 0; i < ${JUICE.length}; i++) {
    float c = dot(uJuice[i].xyz, d), h = uJuice[i].w - dot(uJuice[i].xyz, o);
    if (abs(c) < 1e-5) { if (h < 0.) return false; continue; }
    float s = h / c;
    if (c < 0.) { if (s > a) { a = s; na = uJuice[i].xyz; } } else if (s < b) { b = s; nb = uJuice[i].xyz; }
  }
  return a < b;
}
float letter(vec3 p) {
  vec2 q = (p.xy - uLabelAt.xy) / uLabelAt.zw;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 0.;
  return texture(uLabel, vec2(q.x, 1. - q.y)).r;
}
/** The thin straw: how strongly its wall is seen by a ray that passes it. */
float straw(vec3 o, vec3 d, vec3 a, vec3 b, float far) {
  vec3 u = b - a, w = o - a;
  float B = dot(d, u), C = dot(u, u), D = dot(d, w), E = dot(u, w), den = C - B * B;
  float s = (E - B * D) / max(den, 1e-5), t = s * B - D;
  if (s < 0. || s > 1. || t < 0. || t > far) return 0.;
  float r = length(w + d * t - u * s);
  return smoothstep(.012, .036, r) * (1. - smoothstep(.038, .046, r)) * .6;
}
void main() {
  vec3 flat_ = normalize(vNormal), d = normalize(vAt - uFrom);
  // Edges seen almost from the side stay plain, or their thin slivers would flicker.
  vec3 n = bevel(vAt, flat_, .035);
  n = normalize(mix(flat_, n, smoothstep(.06, .34, -dot(flat_, d)) * smoothstep(.02, .16, -dot(n, d))));
  vec3 here = place(vAt);
  float f = .04 + .96 * pow(1. - max(dot(-d, n), 0.), 5.);
  vec3 sum = room(here, uTurn * reflect(d, n)) * f;
  vec3 left = vec3(1. - f), o = vAt;
  float ink = flat_.z > .99 ? smoothstep(.35, .65, letter(vAt)) : 0.;
  vec3 seen = vec3(0);
  if (ink < .99) {
    d = refract(d, n, 1. / 1.5);
    for (int i = 0; i < 5; i++) {
      vec3 m, na, nb; float a, b;
      o += d * 2e-3;
      float t = leave(o, d, m);
      if (perfume(o, d, a, b, na, nb) && a > 0. && a < t) {
        o += d * a;
        na = round_(o, na, .13);
        if (dot(na, d) > -.05) { na = normalize(na - d * (dot(na, d) + .08)); }
        vec3 e = refract(d, na, 1.5 / 1.38);
        if (dot(e, e) < .1) { d = reflect(d, na); continue; }
        float a2, b2; vec3 n1, n2;
        perfume(o + e * 2e-3, e, a2, b2, n1, n2);
        float s = max(straw(o, e, vec3(0, 2.76, 0), vec3(-.05, 1.5, 0), b2), straw(o, e, vec3(-.05, 1.5, 0), vec3(-.42, .60, .1), b2));
        // The perfume glows: some of the light that enters it is spread sideways towards the eye.
        vec3 mid = place(o + e * b2 * .5);
        float lit = exp(-abs(mid.x - uSlit.x * .5) * .75) * (.75 + .25 * smoothstep(2.9, .5, (o + e * b2 * .5).y));
        seen += left * (1. - exp(-b2 * 1.1)) * vec3(1., .48, .07) * lit * uGlow;
        left *= exp(-vec3(.08, .36, 1.9) * b2 * uDeep) * (1. - .45 * s);
        seen += left * s * vec3(.22, .17, .10) * uKey;
        o += e * (b2 + 2e-3);
        d = refract(e, -round_(o, n2, .13), 1.38 / 1.5);
        if (dot(d, d) < .1) d = e;
        t = leave(o, d, m);
      }
      o += d * t;
      vec3 q = refract(d, -m, 1.5);
      if (dot(q, q) > .1) { seen += left * room(place(o), uTurn * q); left = vec3(0); break; }
      d = reflect(d, m);
      o -= m * 2e-3;
    }
    seen += left * (uRoom + vec3(.035, .020, .008) * uKey);
  }
  vec3 metal = ink > 0. ? gold(here, uTurn * normalize(vAt - uFrom), uTurn * normalize(flat_ + vec3((vAt.xy - vec2(0, 1.9)) * .35, 0))) * 1.2 + vec3(.62, .36, .12) * uKey : vec3(0);
  color = vec4(finish(mix(sum + seen, metal, ink)), 1.);
}`;

/** The mist. Every drop knows its own path, so nothing has to be stored between frames. */
export const MIST_VS = `
in vec4 aSeed; in vec3 aName;
uniform mat4 uProjection; uniform vec3 uEye; uniform vec3 uNozzle; uniform vec3 uAim;
uniform float uAge; uniform float uGather; uniform float uScatter; uniform float uTime; uniform float uPixel; uniform float uSpray;
uniform vec3 uNameAt; uniform vec3 uPointer; uniform float uAspect; uniform float uSlitAt;
out float vLight; out float vSoft;
void main() {
  bool cloud = aSeed.w > .988;
  float late = aSeed.z * .34, age = max(uAge - late, 0.);
  vec3 wide = vec3(aSeed.x - .5, aSeed.y - .5, fract(aSeed.x * 7.31 + aSeed.y * 3.7) - .5);
  vec3 way = normalize(uAim + wide * 1.0);
  float push = mix(1.2, 7.2, fract(aSeed.w * 91.7)) * (cloud ? .75 : 1.);
  vec3 p = uNozzle + way * push * (1. - exp(-1.7 * age)) / 1.7;
  float t = uTime * .35;
  p += vec3(sin(p.y * 1.9 + t + aSeed.z * 6.3), cos(p.x * 1.7 - t * .8 + aSeed.x * 6.3) + .55, sin(p.x * 1.3 + p.y + t)) * .24 * min(age, 5.);

  float g = smoothstep(aSeed.y * .45, aSeed.y * .45 + .55, uGather);
  vec3 q = uNameAt + vec3(aName.xy * uNameAt.z, 0.) - vec3(0, 0, uNameAt.z);
  q += vec3(sin(t * 2. + aSeed.x * 40.), cos(t * 1.7 + aSeed.y * 40.), aName.z * 8.) * .018;
  vec3 swirl = vec3(sin(aSeed.x * 6.28 + g * 3.), cos(aSeed.w * 80. + g * 3.), sin(aSeed.z * 6.28)) * sin(g * 3.1416) * .8;
  p = mix(p, q, g) + swirl;
  float s = smoothstep(aSeed.z * .5, aSeed.z * .5 + .5, uScatter);
  p += (wide * vec3(6., 3., 5.) + vec3(0, 3.5, 2.)) * s * s;

  vec4 c = uProjection * vec4(p - uEye, 1.);
  vec2 away = (c.xy / c.w - uPointer.xy) * vec2(uAspect, 1.);
  float near = exp(-dot(away, away) * mix(12., 46., aSeed.x)) * mix(.25, 1.35, aSeed.z) * uPointer.z * g;
  c.xy += normalize(away + 1e-4) * near * .20 * c.w / vec2(uAspect, 1.);
  gl_Position = c;

  float puff = max(1. - age / 3.6, 0.) * smoothstep(0., .12, age) * uSpray;
  float lit = .55 + .9 * exp(-abs(p.x - uSlitAt) * .9);
  float alive = max(puff * puff, g * (1. - s));
  vSoft = cloud ? 1. : 0.;
  float young = smoothstep(0., .7, age) * .8 + .2;
  vLight = alive * young * (cloud ? .016 * (1. - .8 * g) : pow(fract(aSeed.x * 13.), 3.) * .8 * lit * (1. + near * 1.5) + .10 + .20 * g);
  gl_PointSize = max(1.5, min((cloud ? mix(90., 230., aSeed.x) * (.5 + min(age, 2.)) : mix(1.1, 2.7, pow(fract(aSeed.x * 13.), 2.))) * uPixel * 10. / c.w, cloud ? 420. : 14.));
}`;

export const MIST_FS = `
in float vLight; in float vSoft; out vec4 color;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = vSoft > .5 ? pow(max(1. - r, 0.), 2.) : 1. - smoothstep(.35, 1., r);
  color = vec4(vec3(1., .74, .46) * a * vLight, 0.);
}`;
