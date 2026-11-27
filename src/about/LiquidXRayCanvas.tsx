import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type RefObject,
} from "react";
import { aboutAsset } from "../hero/assets";

export type LiquidXRayCanvasProps = {
  /** Default visible image URL (closed dark-visor AMG helmet by default). */
  topLayer?: string;
  /** Pixel-aligned bottom layer revealed by the liquid cursor mask. */
  revealLayer?: string;
  /** Dual-channel silhouette matte (R = closed helmet shell, G = open helmet + collar). */
  matteLayer?: string;
  /** Optional ref to back-layer typography for synchronized opposite Z-depth parallax. */
  backLayerRef?: RefObject<HTMLElement | null>;
  /** Notifies parent HUD when visor transitions between LOCKED and BYPASSED. */
  onBypassChange?: (bypassed: boolean) => void;
  /** Notifies parent HUD when full-reveal toggle state changes. */
  onFullRevealChange?: (full: boolean) => void;
  /** Notifies parent HUD on first user scan/click interaction. */
  onFirstInteract?: () => void;
  alt?: string;
  className?: string;
};

export type LiquidXRayHandle = {
  toggleFullReveal: () => void;
  setHoldReveal: (active: boolean) => void;
};

const BLOB_COUNT = 21; // 3 coupled spring nodes + 18 velocity-spawned wake droplets
const HEAL_SECONDS = 1.4;
const MAX_TILT_RAD = (7 * Math.PI) / 180; // ±7 deg max 2.5D perspective tilt

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTopTex;
uniform sampler2D uRevealTex;
uniform sampler2D uMatteTex;
uniform vec2 uResolution;
uniform float uImgAspect;
uniform float uTime;
uniform vec4 uBlobs[${BLOB_COUNT}];
uniform vec4 uWave;   // xy = aspect-space origin, z = progress (0..1), w = maxDist
uniform vec3 uCursor; // xy = smoothed cursor UV (0..1), z = active scan intensity (0..1)
uniform vec2 uTilt;   // x = yaw (rotateY rad), y = pitch (rotateX rad)
uniform vec2 uLight;  // xy = viewport cursor UV (0..1) for carbon-shell specular sheen

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smax(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(a, b, h) + k * h * (1.0 - h);
}

// 3D perspective ray-plane projection (perspective ~ 1200px) around helmet center
// Scales the 4:3 image so the helmet shell fills ~76% of viewport height on desktop
// while clamping cleanly on narrow portrait screens so sides never clip.
vec2 projectHelmetUV(vec2 screenUv, float aspect, float imgAspect, vec2 tilt) {
  float boxH = min(1.07, aspect / (imgAspect * 0.50));
  float boxW = boxH * imgAspect;
  vec2 pivot = vec2(0.5, 0.53);

  float cy = cos(tilt.x);
  float sy = sin(tilt.x);
  float cp = cos(tilt.y);
  float sp = sin(tilt.y);

  // Orthonormal basis of tilted plane R = Ry(yaw) * Rx(pitch)
  vec3 bx = vec3(cy, sy * sp, -sy * cp);
  vec3 by = vec3(0.0, cp, sp);
  vec3 n = vec3(sy, -cy * sp, cy * cp);

  float focal = 1.58;
  vec3 ro = vec3(0.0, 0.0, -focal);
  vec3 rd = vec3((screenUv.x - pivot.x) * aspect, screenUv.y - pivot.y, focal);

  float denom = dot(rd, n);
  float tHit = (focal * n.z) / max(0.15, denom);
  vec3 hit = ro + rd * tHit;

  // Subtle 3D foreground translation coupled with rotation
  float lx = dot(hit, bx) - sy * 0.026;
  float ly = dot(hit, by) + sp * 0.020;

  return vec2(0.5 + lx / boxW, 0.5 + ly / boxH);
}

vec3 sampleLayer(sampler2D tex, vec2 uv) {
  const vec3 bg = vec3(10.0 / 255.0, 10.0 / 255.0, 12.0 / 255.0);
  if (uv.x <= 0.0 || uv.x >= 1.0 || uv.y <= 0.0 || uv.y >= 1.0) return bg;
  vec3 raw = texture(tex, uv).rgb;
  float fx = smoothstep(0.0, 0.08, uv.x) * smoothstep(0.0, 0.08, 1.0 - uv.x);
  float fy = smoothstep(0.0, 0.08, uv.y) * smoothstep(0.0, 0.08, 1.0 - uv.y);
  return mix(bg, raw, fx * fy);
}

vec2 sampleMatte(vec2 uv) {
  if (uv.x <= 0.0 || uv.x >= 1.0 || uv.y <= 0.0 || uv.y >= 1.0) return vec2(0.0);
  float fx = smoothstep(0.0, 0.04, uv.x) * smoothstep(0.0, 0.04, 1.0 - uv.x);
  float fy = smoothstep(0.0, 0.04, uv.y) * smoothstep(0.0, 0.04, 1.0 - uv.y);
  return texture(uMatteTex, uv).rg * (fx * fy);
}

// Faint cursor-reactive anisotropic specular sheen across the 3K carbon shell
float computeShellSheen(vec2 imgUv) {
  vec2 dn = (imgUv - vec2(0.50, 0.45)) / vec2(0.22, 0.35);
  float r2 = dot(dn, dn);
  if (r2 >= 1.15) return 0.0;
  float nz = sqrt(max(0.06, 1.15 - r2));
  vec3 normal = normalize(vec3(dn.x * 0.88, dn.y * 0.88, nz));
  vec3 lightDir = normalize(vec3((uLight.x - 0.5) * 1.45, (uLight.y - 0.5) * 1.35, 0.78));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
  return pow(max(dot(normal, halfVec), 0.0), 20.0) * 0.085 * (1.0 - smoothstep(0.85, 1.15, r2));
}

// Subtle live F1 driver biometric HUD rendered strictly inside the revealed mask
vec3 applyBiometricHud(vec3 baseReveal, vec2 imgUv, vec2 screenUv) {
  const vec3 crimson = vec3(0.7843, 0.0627, 0.1804);
  vec2 px = screenUv * uResolution;

  // 1. Ultra-thin biometric scan grid (rgba(255,255,255,0.14) max, softened across face center)
  float pitch = 46.0;
  vec2 cell = abs(fract(px / pitch + 0.5) - 0.5) * pitch;
  float gridLine = 1.0 - smoothstep(0.0, 1.15, min(cell.x, cell.y));

  float pitch2 = pitch * 2.0;
  vec2 cell2 = abs(fract(px / pitch2 + 0.5) - 0.5) * pitch2;
  float crossTick = step(max(cell2.x, cell2.y), 3.5) * (1.0 - smoothstep(0.0, 1.15, min(cell2.x, cell2.y)));

  float faceCenterDist = length((imgUv - vec2(0.50, 0.51)) * vec2(1.32, 1.05));
  float visorZone = smoothstep(0.44, 0.20, length((imgUv - vec2(0.50, 0.51)) * vec2(1.0, 0.88)));
  float gridWeight = visorZone * mix(0.28, 1.0, smoothstep(0.06, 0.19, faceCenterDist));

  float scanSweep = 0.80 + 0.20 * sin(imgUv.y * 26.0 - uTime * 2.4);
  vec3 col = mix(baseReveal, vec3(1.0), gridLine * 0.13 * gridWeight * scanSweep);
  col = mix(col, crimson, crossTick * 0.40 * gridWeight);

  // 2. Peripheral visor biometric corner brackets (framed outside eyes, nose, and mouth)
  vec2 bMin = vec2(0.355, 0.365);
  vec2 bMax = vec2(0.645, 0.680);
  vec2 uvPx = max(fwidth(imgUv), vec2(0.0008));
  float inBoxX = step(bMin.x, imgUv.x) * step(imgUv.x, bMax.x);
  float inBoxY = step(bMin.y, imgUv.y) * step(imgUv.y, bMax.y);
  float nearL = 1.0 - smoothstep(0.0, uvPx.x * 1.6, abs(imgUv.x - bMin.x));
  float nearR = 1.0 - smoothstep(0.0, uvPx.x * 1.6, abs(imgUv.x - bMax.x));
  float nearT = 1.0 - smoothstep(0.0, uvPx.y * 1.6, abs(imgUv.y - bMin.y));
  float nearB = 1.0 - smoothstep(0.0, uvPx.y * 1.6, abs(imgUv.y - bMax.y));
  float spanX = step(abs(imgUv.x - bMin.x), 0.022) + step(abs(imgUv.x - bMax.x), 0.022);
  float spanY = step(abs(imgUv.y - bMin.y), 0.028) + step(abs(imgUv.y - bMax.y), 0.028);
  float visorBrackets = clamp(
    (nearL + nearR) * inBoxY * spanY + (nearT + nearB) * inBoxX * spanX,
    0.0,
    1.0
  );
  col = mix(col, crimson, visorBrackets * 0.58);

  // 3. Live cursor-tracking segmented reticle + 4 tiny #C8102E cardinal targeting ticks
  if (uCursor.z > 0.01) {
    vec2 dPx = (screenUv - uCursor.xy) * uResolution;
    float r = length(dPx);
    float ang = atan(dPx.y, dPx.x) + uTime * 0.35;
    float seg = step(0.30, abs(sin(ang * 2.0)));
    float ring = (1.0 - smoothstep(0.0, 1.2, abs(r - 42.0))) * seg;

    float axisDist = min(abs(dPx.x), abs(dPx.y));
    float tickSpan = step(45.0, r) * step(r, 52.0);
    float ticks = (1.0 - smoothstep(0.0, 1.15, axisDist)) * tickSpan;

    col = mix(col, vec3(1.0), ring * 0.14 * uCursor.z);
    col = mix(col, crimson, ticks * 0.78 * uCursor.z);
  }

  return col;
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 imgUv = projectHelmetUV(vUv, aspect, uImgAspect, uTilt);

  vec2 matteRG = sampleMatte(imgUv);
  float sheen = computeShellSheen(imgUv);

  vec3 topCol = sampleLayer(uTopTex, imgUv);
  // Subtle studio light response across carbon dome & visor
  topCol += vec3(0.90, 0.92, 0.98) * sheen;

  vec3 revRaw = sampleLayer(uRevealTex, imgUv);
  // Apply sheen only to outer carbon helmet shell on reveal layer, keeping face skin untouched
  float skinGuard = smoothstep(0.09, 0.21, length((imgUv - vec2(0.50, 0.52)) * vec2(1.25, 1.0)));
  revRaw += vec3(0.90, 0.92, 0.98) * (sheen * 0.65 * skinGuard);
  vec3 revealCol = applyBiometricHud(revRaw, imgUv, vUv);

  vec2 p = vec2(vUv.x * aspect, vUv.y);
  float n1 = snoise(p * 6.6 + vec2(uTime * 0.62, -uTime * 0.46));
  float n2 = snoise(p * 13.8 - vec2(uTime * 1.05, uTime * 0.74));
  float wobble = n1 * 0.68 + n2 * 0.32;
  vec2 pw = p + vec2(n1, n2) * 0.021;

  float field = 0.0;
  for (int i = 0; i < ${BLOB_COUNT}; i++) {
    vec4 b = uBlobs[i];
    if (b.w > 0.001 && b.z > 0.001) {
      vec2 d = pw - b.xy;
      float dist2 = dot(d, d) / (b.z * b.z);
      field += b.w * exp(-dist2 * 1.15);
    }
  }
  field += wobble * 0.135 * smoothstep(0.08, 0.55, field);

  // Click / hold organic full-canvas liquid wave
  if (uWave.z > 0.0005) {
    if (uWave.z >= 0.999) {
      field = 2.0;
    } else {
      float dW = length(p - uWave.xy) + wobble * 0.058 * sin(uWave.z * 3.14159265);
      float rW = uWave.z * uWave.w;
      float waveField = 0.50 + (rW - dW) * 4.6;
      field = smax(field, waveField, 0.16);
    }
  }

  float diff = field - 0.50;
  float fw = max(fwidth(field), 0.0009);
  float pxDist = diff / fw;

  float mask = smoothstep(-1.15, 1.15, pxDist);
  float helmetAlpha = clamp(mix(matteRG.x, matteRG.y, mask), 0.0, 1.0);
  vec3 helmetCol = mix(topCol, revealCol, mask);

  // Signature AMG Crimson (#C8102E) Aero-Scan laser contour along the live liquid boundary
  vec3 crimson = vec3(0.7843, 0.0627, 0.1804);
  vec3 hotFilament = vec3(1.0, 0.32, 0.42);
  float contourCore = exp(-(pxDist * pxDist) / 2.1);
  float contourHalo = exp(-abs(pxDist) / 7.2) * 0.40;
  float innerSweep = exp(-max(0.0, pxDist) / 11.0) * step(0.0, pxDist);
  float scanLine = 0.5 + 0.5 * sin(vUv.y * uResolution.y * 1.15 - uTime * 7.5);

  // Inside helmet: full scanline + thermal contour; outside helmet: free-flowing crimson laser across hero
  vec3 inHelmetCol = helmetCol + crimson * (contourHalo + innerSweep * scanLine * 0.12);
  inHelmetCol = mix(inHelmetCol, mix(crimson, hotFilament, 0.38), contourCore * 0.94);

  vec3 freeLaserGlow = crimson * (contourHalo * 0.85) + mix(crimson, hotFilament, 0.40) * (contourCore * 0.94);
  float outAlpha = clamp(max(helmetAlpha, contourCore * 0.90), 0.0, 1.0);
  vec3 premultRgb = clamp(inHelmetCol * helmetAlpha + freeLaserGlow * (1.0 - helmetAlpha), 0.0, 1.0);

  fragColor = vec4(premultRgb, outAlpha);
}
`;

type Droplet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r0: number;
  age: number;
  active: boolean;
};

type SpringNode = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export const LiquidXRayCanvas = forwardRef<LiquidXRayHandle, LiquidXRayCanvasProps>(function LiquidXRayCanvas(
  {
    topLayer = aboutAsset.helmetVisorClosed,
    revealLayer = aboutAsset.helmetFaceReveal,
    matteLayer = aboutAsset.helmetMatte,
    backLayerRef,
    onBypassChange,
    onFullRevealChange,
    onFirstInteract,
    alt = "Matte carbon-fiber AMG racing helmet revealing Anas Ahmed beneath the dark visor on scan",
    className = "",
  },
  ref,
) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [ready, setReady] = useState(false);
  const [lockedFull, setLockedFull] = useState(false);
  const [holdFull, setHoldFull] = useState(false);
  const bypassedRef = useRef(false);
  const interactedRef = useRef(false);

  const callbacksRef = useRef({ onBypassChange, onFullRevealChange, onFirstInteract });
  callbacksRef.current = { onBypassChange, onFullRevealChange, onFirstInteract };

  // Mutable physics state shared with the 60fps rAF loop (zero React re-renders per frame)
  const simRef = useRef({
    pointerX: 0.5,
    pointerY: 0.5,
    viewX: 0.5,
    viewY: 0.5,
    tiltYaw: 0,
    tiltPitch: 0,
    tiltVyaw: 0,
    tiltVpitch: 0,
    isCoarse: false,
    snapSprings: false,
    inside: false,
    lastMoveAt: -10_000,
    leaveAt: -10_000,
    headLife: 0,
    waveProgress: 0,
    waveTarget: 0,
    waveOriginX: 0.5,
    waveOriginY: 0.52,
    inView: true,
    wake: () => {},
  });

  const fullActive = lockedFull || holdFull;

  const markInteracted = useCallback(() => {
    if (!interactedRef.current) {
      interactedRef.current = true;
      callbacksRef.current.onFirstInteract?.();
    }
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      toggleFullReveal: () => {
        markInteracted();
        simRef.current.waveOriginX = 0.5;
        simRef.current.waveOriginY = 0.52;
        setLockedFull((prev) => !prev);
      },
      setHoldReveal: (active: boolean) => {
        if (active) {
          markInteracted();
          simRef.current.waveOriginX = 0.5;
          simRef.current.waveOriginY = 0.52;
        }
        setHoldFull(active);
      },
    }),
    [markInteracted],
  );

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => {
      simRef.current.isCoarse = mq.matches;
      if (mq.matches) {
        simRef.current.viewX = 0.5;
        simRef.current.viewY = 0.5;
      }
      simRef.current.wake();
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    simRef.current.waveTarget = fullActive ? 1 : 0;
    callbacksRef.current.onFullRevealChange?.(fullActive);
    simRef.current.wake();
  }, [fullActive]);

  useEffect(() => {
    const frameEl = frameRef.current;
    const canvas = canvasRef.current;
    if (!frameEl || !canvas) return;

    let disposed = false;
    let rafId = 0;
    const startClock = performance.now();
    let prevNow = startClock;

    const springs: SpringNode[] = [
      { x: 0.5, y: 0.5, vx: 0, vy: 0 },
      { x: 0.5, y: 0.5, vx: 0, vy: 0 },
      { x: 0.5, y: 0.5, vx: 0, vy: 0 },
    ];
    const droplets: Droplet[] = Array.from({ length: BLOB_COUNT - 3 }, () => ({
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
      r0: 0.1,
      age: HEAL_SECONDS,
      active: false,
    }));
    let nextDropletIdx = 0;
    let lastSpawnX = 0.5;
    let lastSpawnY = 0.5;
    let lastSpawnAt = 0;
    const blobData = new Float32Array(BLOB_COUNT * 4);

    // Initialize WebGL2 pipeline (or fall back cleanly to 2D canvas if unavailable)
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });

    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let vbo: WebGLBuffer | null = null;
    let topTex: WebGLTexture | null = null;
    let revealTex: WebGLTexture | null = null;
    let matteTex: WebGLTexture | null = null;
    let uniforms: {
      res: WebGLUniformLocation | null;
      imgAspect: WebGLUniformLocation | null;
      time: WebGLUniformLocation | null;
      blobs: WebGLUniformLocation | null;
      wave: WebGLUniformLocation | null;
      cursor: WebGLUniformLocation | null;
      tilt: WebGLUniformLocation | null;
      light: WebGLUniformLocation | null;
    } | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        const prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            program = prog;
          } else {
            gl.deleteProgram(prog);
          }
        }
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);

      if (program) {
        vao = gl.createVertexArray();
        vbo = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        const aPos = gl.getAttribLocation(program, "aPos");
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        gl.useProgram(program);
        gl.uniform1i(gl.getUniformLocation(program, "uTopTex"), 0);
        gl.uniform1i(gl.getUniformLocation(program, "uRevealTex"), 1);
        gl.uniform1i(gl.getUniformLocation(program, "uMatteTex"), 2);
        uniforms = {
          res: gl.getUniformLocation(program, "uResolution"),
          imgAspect: gl.getUniformLocation(program, "uImgAspect"),
          time: gl.getUniformLocation(program, "uTime"),
          blobs: gl.getUniformLocation(program, "uBlobs[0]"),
          wave: gl.getUniformLocation(program, "uWave"),
          cursor: gl.getUniformLocation(program, "uCursor"),
          tilt: gl.getUniformLocation(program, "uTilt"),
          light: gl.getUniformLocation(program, "uLight"),
        };
      }
    }

    const ctx2d = !program ? canvas.getContext("2d") : null;
    let loadedTop: HTMLImageElement | null = null;
    let loadedReveal: HTMLImageElement | null = null;
    let imgAspect = 1;

    const syncSize = () => {
      const rect = frameEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        if (gl && program) {
          gl.viewport(0, 0, w, h);
        }
      }
    };

    const render2DFallback = (aspect: number, nowSec: number) => {
      if (!ctx2d || !loadedTop || !loadedReveal) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      const boxH = Math.min(1.07, aspect / (imgAspect * 0.5));
      const dh = h * boxH;
      const dw = dh * imgAspect;
      const dx = (w - dw) * 0.5;
      const dy = h * 0.53 - dh * 0.5;
      ctx2d.drawImage(loadedTop, dx, dy, dw, dh);

      const s = simRef.current;
      const hasMask = s.headLife > 0.002 || s.waveProgress > 0.002 || droplets.some((d) => d.active);
      if (!hasMask) return;

      ctx2d.save();
      ctx2d.beginPath();
      if (s.waveProgress > 0.002) {
        const maxR = Math.hypot(w, h) * s.waveProgress;
        ctx2d.arc(s.waveOriginX * w, s.waveOriginY * h, maxR, 0, Math.PI * 2);
      }
      for (let i = 0; i < BLOB_COUNT; i++) {
        const bx = (blobData[i * 4] / aspect) * w;
        const by = blobData[i * 4 + 1] * h;
        const br = blobData[i * 4 + 2] * h * 0.82;
        const bw = blobData[i * 4 + 3];
        if (bw > 0.04 && br > 2) {
          ctx2d.moveTo(bx + br, by);
          for (let k = 1; k <= 24; k++) {
            const ang = (k / 24) * Math.PI * 2;
            const wob = 1 + 0.08 * Math.sin(ang * 3 + nowSec * 4) + 0.05 * Math.cos(ang * 5 - nowSec * 3);
            ctx2d.lineTo(bx + Math.cos(ang) * br * wob, by + Math.sin(ang) * br * wob);
          }
        }
      }
      ctx2d.save();
      ctx2d.clip();
      ctx2d.drawImage(loadedReveal, dx, dy, dw, dh);
      ctx2d.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx2d.lineWidth = 1;
      const stepPx = 46;
      for (let gx = stepPx; gx < w; gx += stepPx) {
        ctx2d.beginPath();
        ctx2d.moveTo(gx, 0);
        ctx2d.lineTo(gx, h);
        ctx2d.stroke();
      }
      for (let gy = stepPx; gy < h; gy += stepPx) {
        ctx2d.beginPath();
        ctx2d.moveTo(0, gy);
        ctx2d.lineTo(w, gy);
        ctx2d.stroke();
      }
      if (s.headLife > 0.02) {
        const cx = springs[0].x * w;
        const cy = springs[0].y * h;
        ctx2d.strokeStyle = "#c8102e";
        ctx2d.beginPath();
        ctx2d.moveTo(cx - 52, cy);
        ctx2d.lineTo(cx - 44, cy);
        ctx2d.moveTo(cx + 44, cy);
        ctx2d.lineTo(cx + 52, cy);
        ctx2d.moveTo(cx, cy - 52);
        ctx2d.lineTo(cx, cy - 44);
        ctx2d.moveTo(cx, cy + 44);
        ctx2d.lineTo(cx, cy + 52);
        ctx2d.stroke();
      }
      ctx2d.restore();
      ctx2d.strokeStyle = "#c8102e";
      ctx2d.lineWidth = 2;
      ctx2d.stroke();
      ctx2d.restore();
    };

    const step = (now: number) => {
      rafId = 0;
      if (disposed) return;
      const dt = Math.min(0.033, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;

      if (!loadedTop || !loadedReveal) return;

      syncSize();

      const s = simRef.current;
      const aspect = canvas.width / Math.max(1, canvas.height);

      // 0. Damped 2.5D perspective tilt spring (±7 deg max on fine pointer, 0 on coarse)
      const targetYaw = s.isCoarse ? 0 : (s.viewX - 0.5) * 2 * MAX_TILT_RAD;
      const targetPitch = s.isCoarse ? 0 : -(s.viewY - 0.5) * 2 * MAX_TILT_RAD;
      const aYaw = (targetYaw - s.tiltYaw) * 68 - s.tiltVyaw * 14;
      const aPitch = (targetPitch - s.tiltPitch) * 68 - s.tiltVpitch * 14;
      s.tiltVyaw += aYaw * dt;
      s.tiltVpitch += aPitch * dt;
      s.tiltYaw += s.tiltVyaw * dt;
      s.tiltPitch += s.tiltVpitch * dt;

      // Drive opposite Z-depth parallax on Back Layer typography
      const backEl = backLayerRef?.current;
      if (backEl) {
        const normX = s.tiltYaw / MAX_TILT_RAD;
        const normY = -s.tiltPitch / MAX_TILT_RAD;
        backEl.style.transform = `translate3d(${(-normX * 22).toFixed(2)}px, ${(-normY * 13).toFixed(2)}px, 0)`;
      }

      if (s.snapSprings) {
        for (let i = 0; i < 3; i++) {
          springs[i].x = s.pointerX;
          springs[i].y = s.pointerY;
          springs[i].vx = 0;
          springs[i].vy = 0;
        }
        lastSpawnX = s.pointerX;
        lastSpawnY = s.pointerY;
        s.snapSprings = false;
      }

      // 1. Coupled 3-node spring chain for liquid inertia & velocity stretch
      const configs = [
        { k: 185, damp: 22, targetX: s.pointerX, targetY: s.pointerY },
        { k: 105, damp: 17, targetX: springs[0].x, targetY: springs[0].y },
        { k: 62, damp: 14, targetX: springs[1].x, targetY: springs[1].y },
      ];
      for (let i = 0; i < 3; i++) {
        const node = springs[i];
        const cfg = configs[i];
        const ax = (cfg.targetX - node.x) * cfg.k - node.vx * cfg.damp;
        const ay = (cfg.targetY - node.y) * cfg.k - node.vy * cfg.damp;
        node.vx += ax * dt;
        node.vy += ay * dt;
        node.x += node.vx * dt;
        node.y += node.vy * dt;
      }

      const speed = Math.hypot(springs[0].vx, springs[0].vy);

      // 2. Self-healing decay (~1.4s eased inertia when cursor stops or leaves)
      const idleSec = s.inside
        ? Math.max(0, (now - s.lastMoveAt) / 1000 - 0.06)
        : Math.max(0, (now - Math.max(s.lastMoveAt, s.leaveAt)) / 1000);

      if (idleSec <= 0) {
        s.headLife += (1 - s.headLife) * Math.min(1, dt * 16);
      } else {
        const decayT = Math.min(1, idleSec / HEAL_SECONDS);
        const targetLife = Math.pow(1 - decayT, 1.85);
        s.headLife = Math.min(s.headLife, targetLife);
        if (decayT >= 1) s.headLife = 0;
      }

      // 3. Spawn velocity-reactive wake droplets along cursor path
      const moveDist = Math.hypot(springs[0].x - lastSpawnX, springs[0].y - lastSpawnY);
      if (s.headLife > 0.25 && moveDist > 0.014 && now - lastSpawnAt > 16) {
        const d = droplets[nextDropletIdx];
        nextDropletIdx = (nextDropletIdx + 1) % droplets.length;
        d.x = springs[0].x;
        d.y = springs[0].y;
        d.vx = springs[0].vx * 0.11;
        d.vy = springs[0].vy * 0.11;
        d.r0 = Math.min(0.135, Math.max(0.072, 0.078 + speed * 0.032));
        d.age = 0;
        d.active = true;
        lastSpawnX = springs[0].x;
        lastSpawnY = springs[0].y;
        lastSpawnAt = now;
      }

      // 4. Pack spring nodes + decaying wake droplets into uBlobs uniform buffer
      const velBoost = Math.min(0.048, speed * 0.024);
      const headRadii = [0.114 + velBoost, 0.092 + velBoost * 0.7, 0.072 + velBoost * 0.5];
      const headWeights = [0.88, 0.52, 0.34];
      const lifeEase = s.headLife;
      const radiusShrink = 0.32 + 0.68 * lifeEase;

      for (let i = 0; i < 3; i++) {
        blobData[i * 4] = springs[i].x * aspect;
        blobData[i * 4 + 1] = springs[i].y;
        blobData[i * 4 + 2] = headRadii[i] * radiusShrink;
        blobData[i * 4 + 3] = headWeights[i] * lifeEase;
      }

      let anyActiveDroplet = false;
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i];
        const offset = (i + 3) * 4;
        if (!d.active) {
          blobData[offset + 2] = 0;
          blobData[offset + 3] = 0;
          continue;
        }
        d.age += dt;
        if (d.age >= HEAL_SECONDS) {
          d.active = false;
          blobData[offset + 2] = 0;
          blobData[offset + 3] = 0;
          continue;
        }
        anyActiveDroplet = true;
        d.vx *= Math.pow(0.08, dt);
        d.vy *= Math.pow(0.08, dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;

        const life = Math.pow(1 - d.age / HEAL_SECONDS, 1.75);
        blobData[offset] = d.x * aspect;
        blobData[offset + 1] = d.y;
        blobData[offset + 2] = d.r0 * (0.34 + 0.66 * life);
        blobData[offset + 3] = 0.72 * life;
      }

      // 5. Full X-Ray liquid wave interpolation
      const waveDiff = s.waveTarget - s.waveProgress;
      if (Math.abs(waveDiff) > 0.0006) {
        const rate = s.waveTarget > s.waveProgress ? 3.4 : 3.0;
        s.waveProgress += waveDiff * Math.min(1, dt * rate * 1.8) + Math.sign(waveDiff) * dt * 0.42;
        s.waveProgress = Math.min(1, Math.max(0, s.waveProgress));
      } else {
        s.waveProgress = s.waveTarget;
      }

      // Update live VISOR: LOCKED <-> VISOR: BYPASSED telemetry on transitions only
      const nowBypassed = s.headLife > 0.04 || s.waveProgress > 0.04;
      if (nowBypassed !== bypassedRef.current) {
        bypassedRef.current = nowBypassed;
        callbacksRef.current.onBypassChange?.(nowBypassed);
      }

      const nowSec = (now - startClock) / 1000;

      // 6. Draw via WebGL2 shader (or 2D fallback)
      if (gl && program && vao && uniforms && topTex && revealTex && matteTex) {
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, topTex);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, revealTex);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, matteTex);

        gl.uniform2f(uniforms.res, canvas.width, canvas.height);
        gl.uniform1f(uniforms.imgAspect, imgAspect);
        gl.uniform1f(uniforms.time, nowSec);
        gl.uniform4fv(uniforms.blobs, blobData);

        const maxCornerDist = Math.hypot(aspect, 1) + 0.2;
        gl.uniform4f(
          uniforms.wave,
          s.waveOriginX * aspect,
          s.waveOriginY,
          s.waveProgress,
          maxCornerDist,
        );
        gl.uniform3f(uniforms.cursor, springs[0].x, springs[0].y, s.headLife);
        gl.uniform2f(uniforms.tilt, s.tiltYaw, s.tiltPitch);
        gl.uniform2f(uniforms.light, s.viewX, s.viewY);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else {
        render2DFallback(aspect, nowSec);
      }

      // Sleep at 0% GPU/CPU when off-screen or completely healed & idle
      const waveMoving = Math.abs(s.waveTarget - s.waveProgress) > 0.0006;
      const wavePartial = s.waveProgress > 0.0005 && s.waveProgress < 0.999;
      const tiltSettling =
        Math.abs(targetYaw - s.tiltYaw) > 0.0004 ||
        Math.abs(targetPitch - s.tiltPitch) > 0.0004 ||
        Math.hypot(s.tiltVyaw, s.tiltVpitch) > 0.0008;
      const needsNextFrame =
        s.inView &&
        (s.headLife > 0.001 ||
          anyActiveDroplet ||
          waveMoving ||
          wavePartial ||
          tiltSettling);

      if (needsNextFrame) {
        rafId = requestAnimationFrame(step);
      }
    };

    const wake = () => {
      if (disposed || !simRef.current.inView) return;
      if (!rafId) {
        prevNow = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };
    simRef.current.wake = wake;

    // Load Top, Reveal & Silhouette Matte textures
    Promise.all([loadImage(topLayer), loadImage(revealLayer), loadImage(matteLayer)])
      .then(([topImg, revImg, matImg]) => {
        if (disposed) return;
        loadedTop = topImg;
        loadedReveal = revImg;
        imgAspect = topImg.naturalWidth / Math.max(1, topImg.naturalHeight);

        if (gl && program) {
          const makeTex = (img: HTMLImageElement) => {
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            return tex;
          };
          topTex = makeTex(topImg);
          revealTex = makeTex(revImg);
          matteTex = makeTex(matImg);
        }
        setReady(true);
        prevNow = performance.now();
        step(prevNow);
      })
      .catch(() => {
        // Static <img> underlay remains visible if custom URL fails to load
      });

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        simRef.current.inView = entry.isIntersecting;
        if (entry.isIntersecting) wake();
      },
      { threshold: 0.02 },
    );
    io.observe(frameEl);

    const onResize = () => {
      if (simRef.current.inView) wake();
    };
    window.addEventListener("resize", onResize);

    // Track viewport-wide cursor position for silky 2.5D tilt even over HUD / margins
    const onWinPointerMove = (e: PointerEvent) => {
      if (!simRef.current.inView || e.pointerType === "touch") return;
      simRef.current.viewX = Math.min(1, Math.max(0, e.clientX / Math.max(1, window.innerWidth)));
      simRef.current.viewY = Math.min(1, Math.max(0, e.clientY / Math.max(1, window.innerHeight)));
      wake();
    };
    const onWinMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        simRef.current.viewX = 0.5;
        simRef.current.viewY = 0.5;
        wake();
      }
    };
    window.addEventListener("pointermove", onWinPointerMove, { passive: true });
    window.addEventListener("mouseout", onWinMouseOut);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onWinPointerMove);
      window.removeEventListener("mouseout", onWinMouseOut);
      if (gl) {
        if (topTex) gl.deleteTexture(topTex);
        if (revealTex) gl.deleteTexture(revealTex);
        if (matteTex) gl.deleteTexture(matteTex);
        if (vbo) gl.deleteBuffer(vbo);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [topLayer, revealLayer, matteLayer, backLayerRef]);

  // Gesture tracking: distinguish drag-scan vs click-toggle vs press-and-hold
  const gestureRef = useRef<{
    downX: number;
    downY: number;
    dragged: boolean;
    holdTriggered: boolean;
    timer: number;
  }>({ downX: 0, downY: 0, dragged: false, holdTriggered: false, timer: 0 });

  const updatePointerFromEvent = useCallback((clientX: number, clientY: number, snap = false) => {
    const el = frameRef.current;
    if (!el) return { u: 0.5, v: 0.5 };
    const rect = el.getBoundingClientRect();
    const u = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const v = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
    const s = simRef.current;
    if (snap || s.headLife < 0.02) {
      s.snapSprings = true;
    }
    s.pointerX = u;
    s.pointerY = v;
    s.inside = true;
    s.lastMoveAt = performance.now();
    if (snap) {
      s.waveOriginX = u;
      s.waveOriginY = v;
    }
    s.wake();
    return { u, v };
  }, []);

  // Native non-passive touch listeners for live finger-drag liquid scanning + smart scroll coexistence
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    let touchMode: "idle" | "visor-paint" | "undecided" | "scroll" = "idle";
    let startX = 0;
    let startY = 0;
    let moved = false;

    const isInsideVisorZone = (u: number, v: number) =>
      u >= 0.24 && u <= 0.76 && v >= 0.26 && v <= 0.7;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const rect = el.getBoundingClientRect();
      const u = Math.min(1, Math.max(0, (t.clientX - rect.left) / Math.max(1, rect.width)));
      const v = Math.min(1, Math.max(0, (t.clientY - rect.top) / Math.max(1, rect.height)));
      startX = t.clientX;
      startY = t.clientY;
      moved = false;

      if (isInsideVisorZone(u, v)) {
        touchMode = "visor-paint";
        updatePointerFromEvent(t.clientX, t.clientY, true);
        callbacksRef.current.onFirstInteract?.();
      } else {
        touchMode = "undecided";
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || touchMode === "scroll" || touchMode === "idle") return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      const dist = Math.hypot(dx, dy);

      if (dist > 7) moved = true;

      if (touchMode === "undecided") {
        if (dist < 7) return;
        // Horizontal drag anywhere over the helmet paints liquid; vertical drag on outer edges scrolls page naturally
        if (Math.abs(dx) > Math.abs(dy) * 1.1) {
          touchMode = "visor-paint";
          updatePointerFromEvent(t.clientX, t.clientY, true);
          callbacksRef.current.onFirstInteract?.();
        } else {
          touchMode = "scroll";
          return;
        }
      }

      if (touchMode === "visor-paint") {
        if (e.cancelable) e.preventDefault();
        updatePointerFromEvent(t.clientX, t.clientY);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      const wasPainting = touchMode === "visor-paint";
      touchMode = "idle";

      if (!moved) {
        const t = e.changedTouches[0];
        if (t) {
          const rect = el.getBoundingClientRect();
          const u = Math.min(1, Math.max(0, (t.clientX - rect.left) / Math.max(1, rect.width)));
          const v = Math.min(1, Math.max(0, (t.clientY - rect.top) / Math.max(1, rect.height)));
          simRef.current.waveOriginX = u;
          simRef.current.waveOriginY = v;
        }
        callbacksRef.current.onFirstInteract?.();
        setLockedFull((prev) => !prev);
      }

      if (wasPainting || simRef.current.inside) {
        simRef.current.inside = false;
        simRef.current.leaveAt = performance.now();
        simRef.current.wake();
      }
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [updatePointerFromEvent]);

  const onCanvasPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    updatePointerFromEvent(e.clientX, e.clientY, true);
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const g = gestureRef.current;
    if (e.pointerType === "mouse" || e.buttons > 0) {
      updatePointerFromEvent(e.clientX, e.clientY);
      markInteracted();
    }
    if (Math.hypot(e.clientX - g.downX, e.clientY - g.downY) > 10) {
      g.dragged = true;
      window.clearTimeout(g.timer);
    }
  };

  const onCanvasPointerLeave = () => {
    const s = simRef.current;
    s.inside = false;
    s.leaveAt = performance.now();
    s.wake();
    window.clearTimeout(gestureRef.current.timer);
    setHoldFull(false);
  };

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const g = gestureRef.current;
    g.downX = e.clientX;
    g.downY = e.clientY;
    g.dragged = false;
    g.holdTriggered = false;
    window.clearTimeout(g.timer);

    const { u, v } = updatePointerFromEvent(e.clientX, e.clientY, true);
    markInteracted();
    g.timer = window.setTimeout(() => {
      if (!g.dragged) {
        g.holdTriggered = true;
        simRef.current.waveOriginX = u;
        simRef.current.waveOriginY = v;
        setHoldFull(true);
      }
    }, 240);
  };

  const onCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const g = gestureRef.current;
    window.clearTimeout(g.timer);
    if (g.holdTriggered) {
      setHoldFull(false);
      g.holdTriggered = false;
      return;
    }
    if (!g.dragged) {
      const { u, v } = updatePointerFromEvent(e.clientX, e.clientY, true);
      simRef.current.waveOriginX = u;
      simRef.current.waveOriginY = v;
      setLockedFull((prev) => !prev);
    }
  };

  return (
    <div
      ref={frameRef}
      role="img"
      aria-label={alt}
      onPointerEnter={onCanvasPointerEnter}
      onPointerMove={onCanvasPointerMove}
      onPointerLeave={onCanvasPointerLeave}
      onPointerDown={onCanvasPointerDown}
      onPointerUp={onCanvasPointerUp}
      onPointerCancel={onCanvasPointerLeave}
      className={`no-ios-callout relative size-full cursor-crosshair touch-pan-y overflow-hidden select-none ${className}`}
    >
      {/* Instant 0ms masked closed-visor fallback before WebGL textures settle */}
      <div
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-[53%] aspect-[4/3] h-[min(107svh,150vw)] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        style={{
          WebkitMaskImage: `url(${matteLayer})`,
          maskImage: `url(${matteLayer})`,
          maskMode: "luminance",
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      >
        <img
          src={topLayer}
          alt=""
          draggable={false}
          className="size-full object-contain"
        />
      </div>

      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 size-full transition-opacity duration-300 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
});
