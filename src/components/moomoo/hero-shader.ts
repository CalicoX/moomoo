/**
 * The cover's ambient light: charcoal on the left, warm amber haze rising
 * from the lower right through slanted light streaks, as on the deck cover.
 * One full-screen triangle at a fraction of the CSS size, 30 fps at most,
 * paused off screen; reduced motion gets a single still frame.
 */

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uGlow;
uniform vec2 uPointer;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.045;

  vec3 base = vec3(0.059, 0.067, 0.071);
  vec3 col = base;

  // Warm pool of light, drifting a little with the pointer.
  vec2 g = vec2(uGlow.x * aspect, uGlow.y) + uPointer * 0.035;
  vec2 d = (p - g) * vec2(0.85, 1.15);
  float pool = exp(-dot(d, d) * 2.4);

  // Slow haze breaking the pool into soft smoke.
  float n = fbm(p * 1.4 + vec2(t * 1.6, -t));
  float haze = fbm(p * 2.8 - vec2(t, t * 1.3) + n * 1.2);
  float light = pool * (0.55 + 0.75 * haze);

  vec3 amber = vec3(0.50, 0.25, 0.09);
  vec3 ember = vec3(1.0, 0.47, 0.13);
  col += amber * light * 1.05;
  col += ember * pow(pool, 3.2) * 0.14 * (0.6 + n);

  // Slanted streaks, like light falling through blinds onto a wall.
  float s = (uv.x * 1.0 + uv.y * 0.18) * 9.0 + t * 1.2 + n * 0.6;
  float streak = pow(0.5 + 0.5 * sin(s * 6.2831), 8.0);
  float streakMask = smoothstep(0.35, 0.95, uv.x) * smoothstep(1.05, 0.25, uv.y) * (0.35 + pool);
  col += vec3(1.0, 0.66, 0.42) * streak * streakMask * 0.045;

  // Keep the copy side calm and the corners dark.
  col = mix(base, col, smoothstep(0.08, 0.62, uv.x + (1.0 - uv.y) * 0.15));
  float v = length((uv - vec2(0.62, 0.42)) * vec2(1.0, 1.25));
  col *= mix(1.0, 0.72, smoothstep(0.45, 1.1, v));

  // Dither so the gradients never band after upscaling.
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0 * 2.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

const FRAME_MS = 1000 / 30;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Start the cover light on `canvas`; returns the teardown. */
export function startHeroShader(
  canvas: HTMLCanvasElement,
  observed: HTMLElement,
  { reduce, compact }: { reduce: boolean; compact: boolean },
) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    preserveDrawingBuffer: false,
  });
  if (!gl) return () => {};

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return () => {};
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "uRes");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uGlow = gl.getUniformLocation(program, "uGlow");
  const uPointer = gl.getUniformLocation(program, "uPointer");

  // Soft light needs few pixels: a third to a half of the CSS size.
  const scale = compact ? 0.34 : 0.5;
  const resize = () => {
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uRes, width, height);
    // Desktop lights the phone at the right; the stacked layout lights the bottom.
    gl.uniform2f(uGlow, compact ? 0.62 : 0.78, compact ? 0.18 : 0.12);
  };

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const start = performance.now();
  let raf = 0;
  let last = 0;
  let visible = true;
  let lost = false;

  const draw = (now: number) => {
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    gl.uniform1f(uTime, reduce ? 12 : (now - start) / 1000);
    gl.uniform2f(uPointer, pointer.sx, pointer.sy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!canvas.dataset.on) canvas.dataset.on = "";
  };

  const loop = (now: number) => {
    raf = 0;
    if (lost || !visible || document.hidden) return;
    if (now - last >= FRAME_MS - 1) {
      last = now;
      draw(now);
    }
    raf = requestAnimationFrame(loop);
  };

  const play = () => {
    if (reduce) {
      draw(performance.now());
      return;
    }
    if (!raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(loop);
  };

  resize();
  play();

  const ro = new ResizeObserver(() => {
    resize();
    if (reduce) draw(performance.now());
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    play();
  });
  io.observe(observed);
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  const onVisibility = () => play();
  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    delete canvas.dataset.on;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
}
