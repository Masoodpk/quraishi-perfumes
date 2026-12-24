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

/** Rotation from yaw (around the bottle), pitch and roll. Returned as three columns. */
export function rotation(yaw: number, pitch: number, roll: number): Float32Array {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  // roll * pitch * yaw
  const m = [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
  const o = new Float32Array(9);
  for (let c = 0; c < 3; c++) {
    o[c * 3] = cr * m[c * 3] - sr * m[c * 3 + 1];
    o[c * 3 + 1] = sr * m[c * 3] + cr * m[c * 3 + 1];
    o[c * 3 + 2] = m[c * 3 + 2];
  }
  return o;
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
