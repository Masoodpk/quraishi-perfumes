import { CAP, GLASS, JUICE, PIVOT } from './bottle';

/** Shapes of the two letter maps in public/landing (width divided by height). */
export const MARK_SHAPE = 1024 / 268;
export const NAME_SHAPE = 1024 / 720;

const f = (n: number) => n.toFixed(5);

/**
 * Colours travel through the scene as real light, which can be brighter than white.
 * These two pack them into an ordinary 8-bit picture and take them out again.
 */
const PACK = `
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 pack(vec3 c) {
  c = max(c, 0.);
  return sqrt(c / (1. + max(c.r, max(c.g, c.b)))) + (grain(gl_FragCoord.xy) - .5) / 640.;
}
vec3 unpack(vec3 c) { c *= c; return c / max(1. - max(c.r, max(c.g, c.b)), .012); }`;

/**
 * The room: a stone wall with one slit of light and the name cut into it, a polished
 * floor, and soft studio lights behind the camera. Everything shiny or clear asks this
 * one room for its colour, so the slit and the letters really bend through the glass.
 */
const ROOM = `${PACK}
uniform vec4 uSlit;    // place, half width, brightness, glow around it
uniform vec3 uTint;    // colour of the light
uniform vec3 uRoom;    // the wall's own colour
uniform vec3 uGround;  // the floor's own colour
uniform float uFloor;  // is there a floor
uniform float uKey;    // strength of the studio lights
uniform float uLook;   // the pointer swings the studio lights
uniform vec4 uMark;    // the carved QURAISHI: middle x, middle y, width, strength
uniform vec4 uName;    // the Arabic name cut right through the wall: middle x, middle y, width, light
uniform vec4 uRay;     // where the light behind the name comes from (x, y), strength, number of steps
uniform sampler2D uMarkMap; uniform sampler2D uNameMap; uniform sampler2D uThrown;
const float WALL = -5.;
const vec3 WARM = vec3(1., .58, .25);
const vec3 AMBER = vec3(.05, .60, 2.5); // what the perfume takes out of white light

vec3 strip(vec2 p, float soft) {
  float q = abs(p.x - uSlit.x) - uSlit.y, far = max(q, 0.);
  float core = 1. - smoothstep(-soft, soft, q);
  float fall = 1. / (1. + p.y * p.y * .006);
  return (uTint * core * uSlit.z + WARM * (exp(-far * .62) * .13 + exp(-far * 3.4) * .62) * uSlit.w) * fall;
}
/** Letters cut into the stone as a V. One side of the cut faces the slit and lights up, the other stays dark. */
vec3 carve(vec2 p, float blur) {
  if (uMark.w <= .001) return vec3(0);
  vec2 u = vec2((p.x - uMark.x) / uMark.z + .5, .5 - (p.y - uMark.y) / uMark.z * ${f(MARK_SHAPE)});
  if (u.x < .002 || u.x > .998 || u.y < .002 || u.y > .998) return vec3(0);
  const vec2 e = vec2(1.4 / 1024., 1.4 / 268.);
  float s = textureLod(uMarkMap, u, blur).r - .5;
  if (s < -.06) return vec3(0);
  vec2 g = vec2(textureLod(uMarkMap, u + vec2(e.x, 0), blur).r - textureLod(uMarkMap, u - vec2(e.x, 0), blur).r,
                textureLod(uMarkMap, u - vec2(0, e.y), blur).r - textureLod(uMarkMap, u + vec2(0, e.y), blur).r);
  vec3 n = normalize(vec3(g * 13., 1.));
  float dx = uSlit.x - p.x;
  vec3 l = normalize(vec3(dx, .55, .42));
  float lit = max(dot(n, l), 0.);
  return (vec3(1., .74, .42) * lit * (1.7 * exp(-abs(dx) * .55) + .22 * exp(-abs(dx) * .12)) * uSlit.w * 2. + vec3(.010, .0075, .005)) * smoothstep(-.03, .03, s) * uMark.w;
}
float nameAt(vec2 p) {
  vec2 u = vec2((p.x - uName.x) / uName.z + .5, .5 - (p.y - uName.y) / uName.z * ${f(NAME_SHAPE)});
  if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return -.5;
  return textureLod(uNameMap, u, 0.).r - .5;
}
vec3 letters(vec2 p, float soft) {
  if (uName.w <= .001) return vec3(0);
  float s = nameAt(p);
  return (uTint * smoothstep(-.01 - soft, .03 + soft, s) + WARM * pow(smoothstep(-.5, .05, s), 3.) * .035) * uName.w;
}
vec3 wall(vec2 p, float soft) { return strip(p, soft) + carve(p, soft * 9.) + letters(p, soft * .5); }
/** Light that falls through the cut-out name and streams into the room. */
float rays(vec2 p, float count, float jitter, vec2 lean) {
  float sum = 0.; vec2 to = uName.xy + lean;
  for (float i = 0.; i < 40.; i++) {
    if (i >= count) break;
    float k = (i + jitter) / count;
    sum += smoothstep(-.03, .05, nameAt(mix(p, to, k * .78))) * (1. - k) * (1. - k);
  }
  return sum / count;
}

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
/** Light the bottle has bent and gathered onto the floor (drawn by THROW). */
vec3 thrown(vec2 p, float blur) {
  vec2 q = vec2(p.x, p.y - 3.) / 10. + .5;
  vec2 e = smoothstep(vec2(0), vec2(.06), q) * smoothstep(vec2(0), vec2(.06), 1. - q);
  return textureLod(uThrown, q, blur).rgb * e.x * e.y;
}
vec3 room(vec3 o, vec3 d) {
  vec3 sum = vec3(0); float pass = 1.;
  if (uFloor > .5 && d.y < -.001) {
    float t = -o.y / d.y;
    vec3 p = o + d * t;
    if (p.z > WALL) {
      sum = uGround + thrown(p.xz, 1.) * .55;
      pass = .05 + .95 * pow(1. + d.y, 5.);
      o = p; d.y = -d.y;
    }
  }
  vec3 c = uRoom * (.9 + .1 * d.y);
  if (d.z < -.03) c += wall((o + d * ((WALL - o.z) / d.z)).xy, .035);
  float a = cos(uLook), b = sin(uLook);
  vec3 e = vec3(a * d.x + b * d.z, d.y, a * d.z - b * d.x);
  // Tall soft boxes left and right, brighter towards one edge, so flat facets still carry a gradient.
  float left = panel(e, normalize(vec3(-.92, .10, .42)), vec2(.34, 1.6), .16);
  float right = panel(e, normalize(vec3(.90, .02, .58)), vec2(.13, 1.8), .06);
  vec3 s = vec3(1., .93, .82) * left * (1.6 + 2.2 * smoothstep(-.9, -.5, e.x)) + vec3(1., .88, .70) * right * 3.4;
  s += vec3(1., .96, .90) * panel(e, normalize(vec3(.10, .95, .30)), vec2(.80, .26), .18) * 2.2;
  s += vec3(1., .80, .55) * panel(e, normalize(vec3(.30, -.50, .80)), vec2(.7, .20), .3) * .35;
  s += vec3(.018, .013, .009) * (1. + e.y) + vec3(.10, .078, .053) * smoothstep(.1, 1., e.z);
  return sum + pass * (c + s * uKey);
}`;

const GOLD = `
vec3 gold(vec3 o, vec3 d, vec3 n) {
  float k = pow(1. - max(dot(-d, n), 0.), 5.);
  return room(o, reflect(d, n)) * mix(vec3(1., .62, .235), vec3(1., .93, .80), k);
}`;

/* ---------- wall and floor ---------- */

export const FULL_VS = `
in vec2 aAt; out vec2 vAt;
void main() { vAt = aAt; gl_Position = vec4(aAt, 1., 1.); }`;

export const WALL_FS = `
in vec2 vAt; out vec4 color;
uniform vec4 uLens; uniform vec3 uRight; uniform vec3 uUp; uniform vec3 uBack; uniform vec3 uEye;
${ROOM}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), q.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), q.x), q.y);
}
void main() {
  vec3 d = uRight * (vAt.x - uLens.z) * uLens.x + uUp * (vAt.y - uLens.w) * uLens.y - uBack;
  vec2 p = (uEye + d * ((WALL - uEye.z) / d.z)).xy;
  // The stone is not perfectly smooth: light that grazes it catches a fine, brushed grain.
  float stone = noise(p * vec2(26., 5.)) * .55 + noise(p * vec2(71., 13.)) * .45;
  vec3 c = uRoom * (.94 + .12 * stone);
  float core = 1. - smoothstep(-.02, .02, abs(p.x - uSlit.x) - uSlit.y);
  c += strip(p, .018) * mix(.72 + .56 * stone, 1., core) + carve(p, 0.);
  if (uName.w > .001) {
    // The name is cut through thick stone: beside the light you see the lit side of the cut itself.
    float front = nameAt(p), behind = nameAt(p + (p - uEye.xy) * .022 + vec2(0, -.05));
    float open = smoothstep(-.012, .022, front), deep = smoothstep(-.03, .05, behind);
    c = mix(c, WARM * (.16 + .5 * smoothstep(.0, .3, front)) * uName.w * .55, open * (1. - deep));
    c += uTint * open * deep * uName.w * (.75 + .25 * stone);
    c += WARM * pow(smoothstep(-.5, .05, front), 3.) * .05 * uName.w * (1. - open);
    c += WARM * vec3(1., 1.10, 1.25) * rays(p, uRay.w, grain(gl_FragCoord.xy), uRay.xy) * uRay.z * (.8 + .4 * stone) * (1. - open);
  }
  color = vec4(pack(c), 1.);
}`;

export const FLOOR_VS = `
in vec2 aAt; out vec3 vAt;
uniform mat4 uProjection; uniform vec3 uEye;
void main() { vAt = vec3(aAt.x * 40., 0., mix(-5., 26., aAt.y)); gl_Position = uProjection * vec4(vAt - uEye, 1.); }`;

/** A clear drop of perfume, followed the same way as the bottle: in, through, out. */
const DROP = `
uniform vec4 uDrop; uniform vec3 uWobble; // how stretched it is, and the clock for its skin
/** The skin of a falling drop is never still. */
vec3 skin(vec3 q) {
  float t = uWobble.y;
  return vec3(cos(q.y * 3.1 + t * 2.1) + cos(q.z * 4.3 - t * 1.4), cos(q.z * 2.7 - t * 1.9) + cos(q.x * 3.7 + t * 1.6), cos(q.x * 3.3 + t * 1.7) + cos(q.y * 4.1 - t)) * .085;
}
vec3 liquid(vec3 o, vec3 d, out float cover) {
  vec3 R = uDrop.w * vec3(1. - uWobble.x * .5, 1. + uWobble.x, 1. - uWobble.x * .5);
  vec3 q = (o - uDrop.xyz) / R, e = d / R;
  float A = dot(e, e), B = dot(q, e), C = dot(q, q) - 1., D = B * B - A * C;
  cover = 0.;
  if (D <= 0. || B > 0.) return vec3(0);
  cover = D / A;
  vec3 p = q - e * ((B + sqrt(D)) / A);
  vec3 n = normalize(p / R + skin(p)), at = uDrop.xyz + p * R;
  float k = .03 + .97 * pow(1. - max(dot(-d, n), 0.), 5.);
  vec3 c = room(at, reflect(d, n)) * k;
  vec3 r = refract(d, n, 1. / 1.37);
  e = r / R;
  float t = -2. * dot(p, e) / dot(e, e);
  vec3 p2 = p + e * t, n2 = normalize(p2 / R + skin(p2)), at2 = uDrop.xyz + p2 * R;
  vec3 thin = exp(-AMBER * t * .52);
  vec3 x = refract(r, -n2, 1.37);
  vec3 through = dot(x, x) > .1 ? room(at2, x) : room(at2, reflect(r, -n2)) * .5;
  // Light collects at the bottom of a drop, opposite to where it enters.
  float lit = pow(max(dot(n2, normalize(vec3(uSlit.x * .5, -1., .5))), 0.), 3.);
  return c + (1. - k) * (through * thin + (1. - exp(-t * .9)) * vec3(1., .50, .12) * (.10 + .55 * lit) * uSlit.z * .2);
}`;

export const FLOOR_FS = `
in vec3 vAt; out vec4 color;
uniform vec3 uEye; uniform sampler2D uMirror; uniform vec2 uSize; uniform vec4 uRipple; // place x z, age, strength
${ROOM}${DROP}
void main() {
  vec3 d = normalize(vAt - uEye), n = vec3(0, 1, 0);
  vec2 w = vAt.xz - uRipple.xy;
  float r = length(w) + 1e-3, front = uRipple.z * 1.5;
  float wave = uRipple.w * smoothstep(front + .25, front - .35, r) * exp(-max(front - r, 0.) * .55) / (1. + r * .55);
  n.xz -= w / r * cos((r - front) * 11.) * wave * .26;
  n = normalize(n);
  vec3 m = reflect(d, n);
  float k = .05 + .95 * pow(1. - max(dot(-d, n), 0.), 5.);
  vec3 c = uRoom;
  if (m.z < -.03) { float t = (WALL - vAt.z) / m.z; vec2 q = (vAt + m * t).xy; float soft = .02 + abs(t) * .012; c += strip(q, soft) + carve(q, 1.6 + soft * 9.) * .3 + letters(q, soft * .5); }
  vec2 at = gl_FragCoord.xy / uSize + n.xz * vec2(.35, .5);
  vec4 b = textureLod(uMirror, at, clamp((length(vAt.xz) - .7) * .75, 0., 3.5));
  if (b.a > .003) c = mix(c, unpack(b.rgb / b.a), b.a);
  if (uDrop.w > 0.) { float cover; vec3 q = liquid(vAt, m, cover); c = mix(c, q, smoothstep(0., .02, cover)); }
  float slit = length(vec2(vAt.x - uSlit.x, (vAt.z - WALL) * .55));
  vec3 lit = uGround + WARM * uSlit.w * .05 / (1. + slit * slit * 1.6);
  // Light from the name lies across the stone.
  if (uName.w > .001) {
    float out_ = max(vAt.z - WALL, 0.);
    lit += WARM * vec3(1., 1.10, 1.25) * rays(vec2(vAt.x, -out_ * .55), min(uRay.w, 24.), grain(gl_FragCoord.xy), uRay.xy) * uRay.z / (1. + out_ * .16);
  }
  lit += thrown(vAt.xz, .6 + clamp(vAt.z * .25, 0., 1.6));
  color = vec4(pack(c * k + lit), 1.);
}`;

export const DROP_FS = `
in vec2 vAt; out vec4 color;
uniform vec4 uLens; uniform vec3 uRight; uniform vec3 uUp; uniform vec3 uBack; uniform vec3 uEye;
${ROOM}${DROP}
void main() {
  vec3 d = normalize(uRight * (vAt.x - uLens.z) * uLens.x + uUp * (vAt.y - uLens.w) * uLens.y - uBack);
  float cover; vec3 c = liquid(uEye, d, cover);
  float a = clamp(cover / max(fwidth(cover) * 1.5, 1e-5), 0., 1.);
  if (a <= 0.) discard;
  color = vec4(pack(c), a);
}`;

/* ---------- the bottle ---------- */

export const PART_VS = `
in vec3 aAt; in vec3 aNormal; in float aKnurl;
uniform mat4 uProjection; uniform mat3 uTurn; uniform vec3 uMove; uniform vec3 uEye; uniform float uRaise; uniform float uFlip;
out vec3 vAt; out vec3 vNormal; out float vKnurl;
void main() {
  vAt = aAt; vNormal = aNormal; vKnurl = aKnurl;
  vec3 w = uTurn * (aAt + vec3(0, uRaise - ${f(PIVOT)}, 0)) + uMove;
  gl_Position = uProjection * vec4(vec3(w.x, w.y * uFlip, w.z) - uEye, 1.);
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
vec3 place(vec3 p) { return uTurn * (p + vec3(0, uRaise - ${f(PIVOT)}, 0)) + uMove; }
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
    float fine = 1. - smoothstep(.25, .8, length(fwidth(vec2(a + y, a - y))));
    n = normalize(n + (normalize(vec3(vAt.z, 0, -vAt.x)) * (s.x + s.y) + vec3(0, s.x - s.y, 0)) * .34 * fine);
    dark = mix(.7, smoothstep(0., .35, 1. - max(g.x, g.y)) * .75 + .25, fine);
  }
  vec3 d = normalize(vAt - uFrom);
  color = vec4(pack(gold(place(vAt), uTurn * d, uTurn * n) * dark), 1.);
}`;

export const CAP_FS = `${PART_IN}${ROOM}${GOLD}
uniform vec4 uCap[${CAP.length}];
${bevel('uCap', CAP.length)}
void main() {
  vec3 n = bevel(vAt, normalize(vNormal), .02);
  // A real polished facet is never perfectly flat; this tiny curve lets light travel across it.
  n = normalize(n + (vAt - vec3(0, 3.98, 0)) * .20);
  vec3 d = normalize(vAt - uFrom);
  vec3 c = gold(place(vAt), uTurn * d, uTurn * n);
  // Light that bounces from one facet to the next keeps the dark ones warm instead of black.
  c += vec3(.055, .030, .010) * uKey * (.6 + .4 * n.y);
  color = vec4(pack(c), 1.);
}`;

/** Following a ray inside the glass; shared by the bottle itself and by the light it throws. */
const TRACE = `
uniform vec4 uHull[${GLASS.length}];
uniform vec4 uJuice[${JUICE.length}];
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
}`;

/**
 * The glass. For every dot on the bottle, rays of light are followed for real:
 * into the glass, into the perfume (which colours them by how far they travel), out
 * again, and bounced inside when they hit a wall too flatly to leave.
 */
export const GLASS_FS = `${PART_IN}${ROOM}${GOLD}${TRACE}
uniform sampler2D uLabel; uniform vec4 uLabelAt; uniform float uDeep; uniform float uGlow; uniform float uRays;
${bevel('uHull', GLASS.length)}
${bevel('uJuice', JUICE.length, 'round_')}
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
vec3 look(vec3 at, vec3 flat_, float ink) {
  vec3 d = normalize(at - uFrom);
  // Edges seen almost from the side stay plain, or their thin slivers would flicker.
  vec3 n = bevel(at, flat_, .04);
  n = normalize(mix(flat_, n, smoothstep(.06, .34, -dot(flat_, d)) * smoothstep(.02, .16, -dot(n, d))));
  float k = .04 + .96 * pow(1. - max(dot(-d, n), 0.), 5.);
  vec3 seen = room(place(at), uTurn * reflect(d, n)) * k, left = vec3(1. - k), o = at;
  if (ink > .99) return seen;
  d = refract(d, n, 1. / 1.5);
  for (int i = 0; i < 5; i++) {
    vec3 m, na, nb; float a, b;
    o += d * 2e-3;
    float t = leave(o, d, m);
    if (perfume(o, d, a, b, na, nb) && a > 0. && a < t) {
      o += d * a;
      na = round_(o, na, .15);
      if (dot(na, d) > -.05) na = normalize(na - d * (dot(na, d) + .08));
      vec3 e = refract(d, na, 1.5 / 1.38);
      if (dot(e, e) < .1) { d = reflect(d, na); continue; }
      float a2, b2; vec3 n1, n2;
      perfume(o + e * 2e-3, e, a2, b2, n1, n2);
      float s = max(straw(o, e, vec3(0, 2.76, 0), vec3(-.05, 1.5, 0), b2), straw(o, e, vec3(-.05, 1.5, 0), vec3(-.42, .60, .1), b2));
      // The perfume glows: some of the light that enters it is spread sideways towards the eye.
      vec3 mid = place(o + e * b2 * .5);
      float lit = exp(-abs(mid.x - uSlit.x * .5) * .8) * (.72 + .28 * smoothstep(2.9, .5, mid.y));
      seen += left * (1. - exp(-b2 * 1.1)) * vec3(1., .50, .10) * lit * uGlow;
      left *= exp(-AMBER * b2 * uDeep) * (1. - .45 * s);
      seen += left * s * vec3(.22, .17, .10) * uKey;
      o += e * (b2 + 2e-3);
      d = refract(e, -round_(o, n2, .15), 1.38 / 1.5);
      if (dot(d, d) < .1) d = e;
      t = leave(o, d, m);
    }
    o += d * t;
    vec3 q = refract(d, -m, 1.5);
    if (dot(q, q) > .1) {
      vec3 from = place(o);
      if (uRays > 1.5) {
        // Glass bends blue a little more than red: thin colours along the brightest edges.
        vec3 qr = refract(d, -m, 1.492), qb = refract(d, -m, 1.510);
        if (dot(qb, qb) < .1) qb = q;
        seen += left * vec3(room(from, uTurn * qr).r, room(from, uTurn * q).g, room(from, uTurn * qb).b);
      } else seen += left * room(from, uTurn * q);
      return seen;
    }
    d = reflect(d, m);
    o -= m * 2e-3;
  }
  return seen + left * (uRoom * .8 + vec3(.030, .018, .008) * uKey);
}
void main() {
  vec3 flat_ = normalize(vNormal), dx = dFdx(vAt), dy = dFdy(vAt);
  float ink = flat_.z > .99 ? smoothstep(.35, .65, letter(vAt)) : 0.;
  vec3 sum = vec3(0);
  // Several rays per dot. Each is packed before averaging, so one very bright ray cannot make a hard step.
  int rays = int(uRays + .5);
  for (int i = 0; i < 4; i++) {
    if (i >= rays) break;
    vec2 j = rays == 1 ? vec2(0) : rays == 2 ? vec2(.25, .25) * (i == 0 ? 1. : -1.) : vec2(i == 0 ? -.125 : i == 1 ? .375 : i == 2 ? .125 : -.375, i == 0 ? -.375 : i == 1 ? -.125 : i == 2 ? .375 : .125);
    vec3 c = look(vAt + dx * j.x + dy * j.y, flat_, ink);
    sum += c / (1. + max(c.r, max(c.g, c.b)));
  }
  sum /= float(rays);
  vec3 c = sum / max(1. - max(sum.r, max(sum.g, sum.b)), .01);
  if (ink > 0.) {
    vec3 metal = gold(place(vAt), uTurn * normalize(vAt - uFrom), uTurn * normalize(flat_ + vec3((vAt.xy - vec2(0, 1.9)) * .35, 0)));
    c = mix(c, metal * 1.15 + vec3(1.0, .60, .21) * uKey, ink);
  }
  color = vec4(pack(c), 1.);
}`;

/* ---------- light thrown on the floor ---------- */

/**
 * Real caustics. Each point is a ray that leaves the slit, crosses the bottle and lands
 * on the floor; where many land close together the floor glows.
 */
export const THROW_VS = `
in vec4 aSeed; out vec3 vLight;
uniform mat3 uTurn; uniform vec4 uSlit; uniform float uDeep; uniform float uDot;
${TRACE}
void main() {
  gl_Position = vec4(9., 9., 0., 1.); gl_PointSize = 1.; vLight = vec3(0);
  vec3 from = vec3(uSlit.x + (aSeed.x - .5) * 2. * min(uSlit.y, .5), .2 + aSeed.y * 11., -5.);
  vec3 to = vec3((aSeed.z - .5) * 2.5, aSeed.w * 3.25, 0.);
  vec3 o = from * uTurn, d = normalize(to - from) * uTurn; // vector * matrix = turned back into the bottle's own directions
  float a = -99., b = 99.; vec3 na = vec3(0, 0, -1);
  for (int i = 0; i < ${GLASS.length}; i++) {
    float c = dot(uHull[i].xyz, d), s = (uHull[i].w - dot(uHull[i].xyz, o)) / c;
    if (c < 0.) { if (s > a) { a = s; na = uHull[i].xyz; } } else b = min(b, s);
  }
  if (a > b) return;
  o += d * a;
  vec3 light = vec3(1. - pow(1. - max(dot(-d, na), 0.), 5.));
  d = refract(d, na, 1. / 1.5);
  for (int i = 0; i < 4; i++) {
    vec3 m, n1, n2; float p, q;
    o += d * 2e-3;
    float t = leave(o, d, m);
    if (perfume(o, d, p, q, n1, n2) && q > 0.) light *= exp(-vec3(.05, .60, 2.5) * (min(q, t) - max(p, 0.)) * uDeep);
    o += d * t;
    vec3 e = refract(d, -m, 1.5);
    if (dot(e, e) > .1) {
      if (e.y > -.02) return;
      vec3 w = uTurn * (o + e * (-o.y / e.y));
      gl_Position = vec4(w.x / 5., (w.z - 3.) / 5., 0., 1.);
      gl_PointSize = uDot;
      vLight = light * vec3(1., .80, .52); // the slit's own warmth
      return;
    }
    d = reflect(d, m); o -= m * 2e-3;
  }
}`;
export const THROW_FS = `
in vec3 vLight; out vec4 color; uniform float uEach;
void main() { vec2 q = gl_PointCoord - .5; color = vec4(vLight * uEach * smoothstep(.25, .0, dot(q, q)), 1.); }`;

/* ---------- mist ---------- */

/** Every drop knows its own path, so nothing has to be stored between frames. */
export const MIST_VS = `
in vec4 aSeed; in vec3 aName;
uniform mat4 uProjection; uniform vec3 uEye; uniform vec3 uNozzle; uniform vec3 uAim;
uniform float uAge; uniform float uGather; uniform float uScatter; uniform float uTime; uniform float uPixel; uniform float uSpray;
uniform vec3 uNameAt; uniform vec3 uPointer; uniform float uAspect; uniform vec4 uSlit;
out float vLight; out float vSoft;
void main() {
  bool cloud = aSeed.w > .982;
  float late = aSeed.z * .34, age = max(uAge - late, 0.);
  vec3 wide = vec3(aSeed.x - .5, aSeed.y - .5, fract(aSeed.x * 7.31 + aSeed.y * 3.7) - .5);
  vec3 way = normalize(uAim + wide * .92);
  float push = mix(1.0, 8.2, fract(aSeed.w * 91.7)) * (cloud ? .7 : 1.);
  vec3 p = uNozzle + way * push * (1. - exp(-1.7 * age)) / 1.7;
  float t = uTime * .35;
  p += vec3(sin(p.y * 1.9 + t + aSeed.z * 6.3), cos(p.x * 1.7 - t * .8 + aSeed.x * 6.3) + .55, sin(p.x * 1.3 + p.y + t)) * .24 * min(age, 5.);

  float g = smoothstep(aSeed.y * .45, aSeed.y * .45 + .55, uGather);
  vec3 q = vec3(uNameAt.xy + aName.xy * uNameAt.z, -4.7) + vec3(sin(t * 2. + aSeed.x * 40.), cos(t * 1.7 + aSeed.y * 40.), aName.z * 14.) * .022;
  vec3 swirl = vec3(sin(aSeed.x * 6.28 + g * 3.), cos(aSeed.w * 80. + g * 3.), sin(aSeed.z * 6.28)) * sin(g * 3.1416) * 1.3;
  p = mix(p, q, g) + swirl;
  float s = smoothstep(aSeed.z * .5, aSeed.z * .5 + .5, uScatter);
  p += (wide * vec3(4., 3., 2.) + vec3(0, .6, 9.)) * s * s;

  vec4 c = uProjection * vec4(p - uEye, 1.);
  vec2 away = (c.xy / c.w - uPointer.xy) * vec2(uAspect, 1.);
  float near = exp(-dot(away, away) * mix(12., 46., aSeed.x)) * mix(.25, 1.35, aSeed.z) * uPointer.z * g;
  c.xy += normalize(away + 1e-4) * near * .16 * c.w / vec2(uAspect, 1.);
  gl_Position = c;

  float puff = max(1. - age / 3.8, 0.) * smoothstep(0., .12, age) * uSpray;
  // The slit cuts a sheet of light through the room; drops that cross it flare.
  float sheet = exp(-pow((p.x - uSlit.x) * 1.5, 2.));
  float lit = .35 + 1.6 * sheet + .5 * exp(-abs(p.x - uSlit.x) * .8);
  float alive = max(puff * puff, g * (1. - s));
  vSoft = cloud ? 1. : 0.;
  float young = smoothstep(0., .7, age) * .8 + .2, big = pow(fract(aSeed.x * 13.), 3.);
  vLight = alive * young * (cloud ? .0065 * (.5 + 1.3 * sheet) * (1. - .8 * g) : (big * .42 + .035) * lit * (1. + near * 1.5) * (1. - .45 * exp(-age * 1.2)) + .14 * g);
  gl_PointSize = max(1.4, min((cloud ? mix(110., 280., aSeed.x) * (.5 + min(age, 2.)) : mix(1.0, 2.6, pow(fract(aSeed.x * 13.), 2.))) * uPixel * 10. / c.w, cloud ? 480. : 13.));
}`;

export const MIST_FS = `
in float vLight; in float vSoft; out vec4 color;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = vSoft > .5 ? pow(max(1. - r, 0.), 2.) : 1. - smoothstep(.35, 1., r);
  color = vec4(vec3(1., .80, .56) * a * vLight, 0.);
}`;

/* ---------- finishing, the way film is finished ---------- */

/** Keeps only what is brighter than white, small. */
export const BRIGHT_FS = `
in vec2 vAt; out vec4 color; uniform sampler2D uSource; uniform vec2 uStep;
${PACK}
void main() {
  vec2 u = vAt * .5 + .5; vec3 sum = vec3(0);
  for (int i = 0; i < 4; i++) {
    vec3 c = unpack(texture(uSource, u + uStep * vec2(i < 2 ? -1. : 1., (i & 1) == 0 ? -1. : 1.)).rgb);
    float top = max(c.r, max(c.g, c.b));
    c *= max(top - .85, 0.) / max(top, 1e-4);
    sum += min(c, vec3(6.));
  }
  color = vec4(pack(sum * .25), 1.);
}`;

export const BLUR_FS = `
in vec2 vAt; out vec4 color; uniform sampler2D uSource; uniform vec2 uStep;
${PACK}
void main() {
  vec2 u = vAt * .5 + .5; vec3 sum = unpack(texture(uSource, u).rgb) * .1964825;
  sum += (unpack(texture(uSource, u + uStep * 1.4117647).rgb) + unpack(texture(uSource, u - uStep * 1.4117647).rgb)) * .2969070;
  sum += (unpack(texture(uSource, u + uStep * 3.2941176).rgb) + unpack(texture(uSource, u - uStep * 3.2941176).rgb)) * .0944704;
  sum += (unpack(texture(uSource, u + uStep * 5.1764706).rgb) + unpack(texture(uSource, u - uStep * 5.1764706).rgb)) * .0103814;
  color = vec4(pack(sum), 1.);
}`;

export const FINISH_FS = `
in vec2 vAt; out vec4 color;
uniform sampler2D uPicture; uniform sampler2D uGlowA; uniform sampler2D uGlowB; uniform vec2 uStep; uniform float uFlood; uniform float uTime; uniform float uVignette;
${PACK}
vec3 tone(vec3 c) {
  // The film curve used in cinema (ACES): highlights roll off softly and gold stays gold.
  c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c * .92;
  c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081);
  c = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c;
  return clamp(c, 0., 1.);
}
vec3 see(vec2 u) { return unpack(texture(uPicture, u).rgb); }
float luma(vec3 c) { return sqrt(dot(c / (1. + c), vec3(.30, .59, .11))); }
void main() {
  vec2 u = vAt * .5 + .5;
  vec3 c = see(u);
  // Smooths the last steps along edges that lie inside the glass.
  float a = luma(see(u + uStep * vec2(-1, -1))), b = luma(see(u + uStep * vec2(1, -1))), e = luma(see(u + uStep * vec2(-1, 1))), f = luma(see(u + uStep)), m = luma(c);
  float lo = min(m, min(min(a, b), min(e, f))), hi = max(m, max(max(a, b), max(e, f)));
  if (hi - lo > .06) {
    vec2 dir = vec2(-((a + b) - (e + f)), (a + e) - (b + f));
    dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a + b + e + f) * .03, .008)), -6., 6.) * uStep;
    vec3 p = (see(u - dir / 6.) + see(u + dir / 6.)) * .5, q = p * .5 + (see(u - dir * .5) + see(u + dir * .5)) * .25;
    float l = luma(q);
    c = l < lo || l > hi ? p : q;
  }
  vec3 glow = unpack(texture(uGlowB, u).rgb);
  c += unpack(texture(uGlowA, u).rgb) * .16 + glow * .20;
  c *= 1. - uVignette * smoothstep(.45, 1.5, length(vAt * vec2(.85, 1.)));
  c = pow(tone(c), vec3(1. / 2.2));
  c = max(mix(vec3(dot(c, vec3(.30, .59, .11))), c, 1.16), 0.);
  c = vec3(16., 16., 15.) / 255. + c * (1. - 16. / 255.);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  c += n * .022 * (1. - uFlood);
  // Light takes over the picture: first where it is already bright, last in the dark corners, and by way of gold instead of grey.
  float k = smoothstep(0., 1., clamp(uFlood * 2.3 - 1.3 * (1. - min(max(dot(c, vec3(.30, .59, .11)), luma(glow)), 1.)), 0., 1.));
  color = vec4(mix(c, vec3(242., 237., 228.) / 255. * mix(vec3(1., .80, .52), vec3(1.), k * k * k), k), 1.);
}`;
