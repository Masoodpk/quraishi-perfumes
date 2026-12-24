/** The few WebGL2 helpers this scene needs. Small enough that no 3D library has to be downloaded. */

export type Vec3 = [number, number, number];

/** Column-major 4 x 4 matrices, as WebGL expects them. */
export type Mat4 = Float32Array;

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}

/** Perspective whose centre is moved to (sx, sy) on the screen, so the bottle can stand beside the text without being skewed. */
export function perspective(tan: number, aspect: number, near: number, far: number, sx: number, sy: number): Mat4 {
  const k = 1 / (near - far);
  return new Float32Array([1 / (tan * aspect), 0, 0, 0, 0, 1 / tan, 0, 0, -sx, -sy, (near + far) * k, -1, 0, 0, 2 * near * far * k, 0]);
}

/** The camera: where it stands, what it looks at, and its three directions (right, up, back). */
export function camera(angle: number, height: number, distance: number, look: Vec3, roll: number) {
  const [sa, ca, se, ce] = [Math.sin(angle), Math.cos(angle), Math.sin(height), Math.cos(height)];
  const back: Vec3 = [sa * ce, se, ca * ce];
  const eye: Vec3 = [look[0] + back[0] * distance, look[1] + back[1] * distance, look[2] + back[2] * distance];
  const r: Vec3 = [ca, 0, -sa];
  const u: Vec3 = [-sa * se, ce, -ca * se];
  const [sr, cr] = [Math.sin(roll), Math.cos(roll)];
  const right = r.map((v, i) => v * cr + u[i] * sr) as Vec3;
  const up = u.map((v, i) => v * cr - r[i] * sr) as Vec3;
  return { eye, right, up, back };
}

/** Turns world directions into camera directions. The eye is subtracted in the shader, which keeps numbers small. */
export const facing = (c: { right: Vec3; up: Vec3; back: Vec3 }): Mat4 =>
  new Float32Array([c.right[0], c.up[0], c.back[0], 0, c.right[1], c.up[1], c.back[1], 0, c.right[2], c.up[2], c.back[2], 0, 0, 0, 0, 1]);

/** Turning around the upright axis, as three columns. */
export function turning(yaw: number): Float32Array {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  return new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]);
}

type Value = number | ArrayLike<number>;

export class Program {
  private handle: WebGLProgram;
  private where = new Map<string, { at: WebGLUniformLocation; type: number }>();
  private ready = false;

  constructor(private gl: WebGL2RenderingContext, private vs: string, private fs: string, attributes: string[]) {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp sampler2DArray;\n${source}`);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    attributes.forEach((name, i) => gl.bindAttribLocation(p, i, name));
    gl.linkProgram(p);
    this.handle = p;
  }

  /** Status is read on first use, not at creation, so the browser can compile all programs side by side. */
  use(values: Record<string, Value>) {
    const { gl, handle } = this;
    if (!this.ready) {
      if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
        const logs = (gl.getAttachedShaders(handle) ?? []).map((s) => gl.getShaderInfoLog(s)).join('\n');
        throw new Error(`Shader failed: ${gl.getProgramInfoLog(handle)}\n${logs}`);
      }
      const n = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) {
        const info = gl.getActiveUniform(handle, i)!;
        this.where.set(info.name.replace('[0]', ''), { at: gl.getUniformLocation(handle, info.name)!, type: info.type });
      }
      this.ready = true;
    }
    gl.useProgram(handle);
    for (const [name, v] of Object.entries(values)) {
      const u = this.where.get(name);
      if (!u) continue; // not used by this program
      const list = v as Float32Array;
      switch (u.type) {
        case gl.FLOAT: gl.uniform1f(u.at, v as number); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(u.at, list); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(u.at, list); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(u.at, list); break;
        case gl.FLOAT_MAT3: gl.uniformMatrix3fv(u.at, false, list); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.at, false, list); break;
        default: gl.uniform1i(u.at, v as number); // samplers and integers
      }
    }
  }
}

/** A picture that is drawn into first and used afterwards: for reflections, thrown light and glow. */
export type Target = { frame: WebGLFramebuffer; texture: WebGLTexture; w: number; h: number; free: () => void };

export function target(gl: WebGL2RenderingContext, w: number, h: number, o: { depth?: boolean; mip?: boolean; format?: number } = {}): Target {
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, o.mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, o.format ?? gl.RGBA8, w, h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  let depth: WebGLRenderbuffer | null = null;
  if (o.depth) {
    depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  }
  return { frame, texture, w, h, free: () => { gl.deleteFramebuffer(frame); gl.deleteTexture(texture); if (depth) gl.deleteRenderbuffer(depth); } };
}

/** The main picture, drawn with smooth edges (multisampling) and then flattened into a normal texture. */
export function smoothTarget(gl: WebGL2RenderingContext, w: number, h: number, samples: number) {
  const flat = target(gl, w, h, { format: gl.RGB10_A2 }); // ten bits per colour, so dark walls have no visible steps
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  const buffers = [gl.RGB10_A2, gl.DEPTH_COMPONENT24].map((format, i) => {
    const b = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(samples, gl.getParameter(gl.MAX_SAMPLES)), format, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, b);
    return b;
  });
  return {
    frame, flat,
    flatten() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, frame);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.frame);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    },
    free() { flat.free(); gl.deleteFramebuffer(frame); for (const b of buffers) gl.deleteRenderbuffer(b); },
  };
}

/** Uploads numbers that are packed per point, e.g. sizes [3, 3, 1] = position, normal, flag. */
export function mesh(gl: WebGL2RenderingContext, data: Float32Array<ArrayBuffer>, sizes: number[]) {
  const stride = sizes.reduce((a, b) => a + b, 0);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  let offset = 0;
  sizes.forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4);
    offset += size;
  });
  gl.bindVertexArray(null);
  return { vao, count: data.length / stride };
}
