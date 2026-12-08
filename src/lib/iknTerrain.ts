export const IKN_TERRAIN = {
  scale: 0.16,
  offX: 4.1,
  offY: 1.7,
  base: 0.44,
  amp: 2.35,
  hillSigma: 0.95,
  hillHeight: 1.05,
  extentX: 15,
  extentZ: 10,
};

// 8 real KIPP IKN road & corridor segments (Sumbu Kebangsaan, Oval Loop, West/East Kemenko avenues, South Boulevard, Kawasan Legislatif DPR 2)
export const IKN_CORRIDOR_SEGMENTS: Array<[number, number, number, number]> = [
  [0.0, -3.5, 0.0, 5.4],     // Sumbu Kebangsaan central ceremonial spine
  [-2.5, -2.5, 2.5, -2.5],   // Istana Negara northern terrace avenue
  [-2.6, -2.5, -3.1, 5.0],   // West Kemenko boulevard
  [2.6, -2.5, 3.1, 5.0],     // East Kemenko boulevard
  [-12.5, 5.2, 12.5, 5.0],   // Grand Southern Boulevard (Jalan Sumbu Kebangsaan Selatan)
  [3.1, 1.2, 8.8, 2.4],      // Kawasan Legislatif / Project DPR 2 connector
  [-3.1, 0.8, -8.5, 1.8],    // West KIPP ridge road
  [6.6, -1.8, 8.8, 2.4],     // East hillside ring road
];

export const IKN_CORRIDOR_NODES: Array<[number, number]> = [
  [0.0, -4.6],  // Istana Garuda crest
  [0.0, -2.35], // Istana Negara plaza
  [0.0, 1.3],   // Sumbu Kebangsaan / Plaza Seremoni
  [0.0, 5.1],   // South Boulevard node
  [6.2, 1.9],   // Kawasan Legislatif / Project DPR 2
  [-4.2, 1.2],  // West Kemenko hub
  [4.4, 0.4],   // East Kemenko hub
  [8.8, 2.4],   // East legislative ring
];

// Deterministic PRNG (Mulberry32)
export function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Exact bit-for-bit parity with GLSL ihash()
function ihashCpu(x: number, y: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

const hash2Cpu = (x: number, y: number) => Math.fround(Math.fround(ihashCpu(x, y)) / 4294967295);

function vnoiseCpu(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash2Cpu(ix, iy);
  const b = hash2Cpu(ix + 1, iy);
  const c = hash2Cpu(ix, iy + 1);
  const d = hash2Cpu(ix + 1, iy + 1);
  const ab = a + (b - a) * ux;
  const cd = c + (d - c) * ux;
  return ab + (cd - ab) * uy;
}

function fbmCpu(x: number, y: number) {
  let sum = 0;
  let amp = 0.5;
  let px = x;
  let py = y;
  for (let i = 0; i < 5; i++) {
    sum += amp * vnoiseCpu(px, py);
    const nx = 2.03 * (0.8 * px - 0.6 * py);
    const ny = 2.03 * (0.6 * px + 0.8 * py);
    px = nx;
    py = ny;
    amp *= 0.5;
  }
  return sum;
}

const smoothstepCpu = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/**
 * KIPP IKN Nusantara topographic heightfield — exact CPU parity with GLSL baseH():
 * - North Bukit Sepaku rolling ridge behind Istana Garuda (z < -3.8)
 * - Elevated Garuda Palace hillock at (0, -4.6)
 * - Stepped Istana Negara ceremonial oval terrace at (0, -2.3)
 * - Central Sumbu Kebangsaan valley with recessed winding Embung pond
 * - Stepped West & East Kemenko flanks transitioning into Kalimantan hills
 */
export function baseHeightIknCpu(x: number, z: number): number {
  const natural =
    (fbmCpu(x * IKN_TERRAIN.scale + IKN_TERRAIN.offX, z * IKN_TERRAIN.scale + IKN_TERRAIN.offY) -
      IKN_TERRAIN.base) *
    IKN_TERRAIN.amp;

  // Dampen natural noise inside the graded KIPP ceremonial core so city terraces read clearly
  const dxCore = x / 7.8;
  const dzCore = (z - 0.2) / 6.2;
  const coreMask = 1 - smoothstepCpu(0.45, 1.15, Math.hypot(dxCore, dzCore));

  // North Kalimantan / Bukit Sepaku mountain backdrop
  const northRidge =
    (1 - smoothstepCpu(-8.8, -2.8, z)) * (1.85 + 0.65 * Math.sin(x * 0.42 + 0.4)) +
    Math.exp(-(((x - 0.0) / 3.8) ** 2 + ((z + 4.7) / 2.2) ** 2)) * 1.15;

  // Istana Negara elevated oval plateau
  const negaraPlateau = Math.exp(-(((x - 0.0) / 3.2) ** 2 + ((z + 2.35) / 1.45) ** 2)) * 0.48;

  // Gentle West & East Kemenko terraced rises flanking Sumbu Kebangsaan
  const westBench = Math.exp(-(((x + 4.8) / 3.2) ** 2 + ((z - 1.2) / 3.6) ** 2)) * 0.34;
  const eastBench = Math.exp(-(((x - 5.2) / 3.6) ** 2 + ((z - 0.9) / 3.8) ** 2)) * 0.42;

  // Central Sumbu Kebangsaan valley trough + winding Embung retention basin (Photo 3)
  const valley =
    -Math.exp(-(((x - 0.0) / 2.15) ** 2)) *
    smoothstepCpu(-1.8, 0.2, z) *
    (1 - smoothstepCpu(3.6, 5.6, z)) *
    0.42;
  const embungCenterX = -0.35 + Math.sin(z * 1.05 - 0.3) * 0.55;
  const embungBasin =
    -Math.exp(-(((x - embungCenterX) / 0.62) ** 2)) *
    smoothstepCpu(0.1, 1.1, z) *
    (1 - smoothstepCpu(3.5, 4.6, z)) *
    0.36;

  // Far outer hills for natural Kalimantan horizon
  const outerHills = natural * (1 - coreMask * 0.72);
  const sculpted = northRidge + negaraPlateau + westBench + eastBench + valley + embungBasin;

  return outerHills + sculpted - 0.15;
}

export function totalHeightIknCpu(x: number, z: number, hx = 999, hz = 999, hAmp = 0): number {
  const dx = x - hx;
  const dz = z - hz;
  const bump =
    hAmp *
    IKN_TERRAIN.hillHeight *
    Math.exp(-(dx * dx + dz * dz) / (2 * IKN_TERRAIN.hillSigma * IKN_TERRAIN.hillSigma));
  return baseHeightIknCpu(x, z) + bump;
}

const f5 = (n: number) => n.toFixed(5);

export const IKN_SHARED_GLSL = `
uniform float uTime;
uniform vec2 uHill;
uniform float uHillAmp;
uniform float uRoast;
uniform float uCitrus;
uniform float uComfort;
uniform vec3 uSunDir;
uniform vec3 uBg;
uniform vec3 uFg;
uniform vec3 uAccent;
uniform vec4 uSeg[8];
uniform vec2 uNode[8];
uniform vec2 uFade;
uniform float uDim;

uint ihash(ivec2 p) {
  uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return h ^ (h >> 16u);
}
float hash2(ivec2 p) { return float(ihash(p)) / 4294967295.0; }
float vnoise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash2(i), b = hash2(i + ivec2(1, 0)), c = hash2(i + ivec2(0, 1)), d = hash2(i + ivec2(1, 1));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 R = mat2(0.8, 0.6, -0.6, 0.8) * 2.03;
  for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = R * p; a *= 0.5; }
  return s;
}

float sq(float v) { return v * v; }

float baseH(vec2 w) {
  float x = w.x;
  float z = w.y;
  float natural = (fbm(w * ${f5(IKN_TERRAIN.scale)} + vec2(${f5(IKN_TERRAIN.offX)}, ${f5(IKN_TERRAIN.offY)})) - ${f5(IKN_TERRAIN.base)}) * ${f5(IKN_TERRAIN.amp)};
  float coreMask = 1.0 - smoothstep(0.45, 1.15, length(vec2(x / 7.8, (z - 0.2) / 6.2)));

  float northRidge = (1.0 - smoothstep(-8.8, -2.8, z)) * (1.85 + 0.65 * sin(x * 0.42 + 0.4))
    + exp(-(sq(x / 3.8) + sq((z + 4.7) / 2.2))) * 1.15;
  float negaraPlateau = exp(-(sq(x / 3.2) + sq((z + 2.35) / 1.45))) * 0.48;
  float westBench = exp(-(sq((x + 4.8) / 3.2) + sq((z - 1.2) / 3.6))) * 0.34;
  float eastBench = exp(-(sq((x - 5.2) / 3.6) + sq((z - 0.9) / 3.8))) * 0.42;
  float valley = -exp(-sq(x / 2.15)) * smoothstep(-1.8, 0.2, z) * (1.0 - smoothstep(3.6, 5.6, z)) * 0.42;
  float embungX = -0.35 + sin(z * 1.05 - 0.3) * 0.55;
  float embungBasin = -exp(-sq((x - embungX) / 0.62)) * smoothstep(0.1, 1.1, z) * (1.0 - smoothstep(3.5, 4.6, z)) * 0.36;

  float outerHills = natural * (1.0 - coreMask * 0.72);
  return outerHills + northRidge + negaraPlateau + westBench + eastBench + valley + embungBasin - 0.15;
}

float bumpH(vec2 w) {
  vec2 d = w - uHill;
  return uHillAmp * ${f5(IKN_TERRAIN.hillHeight)} * exp(-dot(d, d) / ${f5(2 * IKN_TERRAIN.hillSigma * IKN_TERRAIN.hillSigma)});
}
float H(vec2 w) { return baseH(w) + bumpH(w); }

float segDist(vec2 p, vec4 s) {
  vec2 a = s.xy, b = s.zw, pa = p - a, ba = b - a;
  float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * t);
}
float gridDist(vec2 p) {
  float d = 1e3;
  for (int i = 0; i < 8; i++) d = min(d, segDist(p, uSeg[i]));
  return d;
}
float edgeFade(vec2 w) {
  return 1.0 - smoothstep(0.64, 1.0, length(w / vec2(${f5(IKN_TERRAIN.extentX)}, ${f5(IKN_TERRAIN.extentZ)})));
}

vec3 layerColour(float h, vec3 n, vec2 w, float gd, out float lit) {
  float e = clamp((h + 0.9) / 3.8, 0.0, 1.0);
  vec3 flatC = uFg * 0.28;
  vec3 roastC = uFg * (0.28 + 0.72 * pow(max(e, 0.0001), 1.15));
  vec3 col = mix(flatC, roastC, uRoast);
  lit = clamp(dot(n, normalize(uSunDir)), 0.0, 1.0);
  float sunMask = smoothstep(0.26, 0.94, lit);
  vec3 citrusC = mix(col * 0.30, uAccent * (0.58 + 0.78 * sunMask), smoothstep(0.1, 0.78, lit));
  col = mix(col, citrusC, uCitrus * 0.92);
  float near = exp(-gd * gd * 0.65);
  col = mix(col, mix(col, vec3(1.0), 0.82), uComfort * near);
  return col;
}
`;

export interface IknCityGeometry {
  pointPositions: Float32Array; // (x, heightOffsetAboveGround, z)
  pointWeights: Float32Array;   // brightness weight 0.6..1.55 (landmarks brightest)
  linePositions: Float32Array;  // (x, heightOffsetAboveGround, z) pairs for architectural contours
  lineWeights: Float32Array;    // brightness per line vertex
}

interface KemenkoSpec {
  cx: number;
  cz: number;
  w: number;
  d: number;
  floors: number;
  floorH: number;
  rot: number;
  taper: number;
}

// Iconic stepped terraced Kemenko & Kawasan Legislatif clusters flanking Sumbu Kebangsaan (Photos 1 & 3)
const KEMENKO_CLUSTERS: KemenkoSpec[] = [
  // West flank (Kemenko 1 & 3 terraced towers)
  { cx: -3.9, cz: -0.6, w: 1.55, d: 0.95, floors: 5, floorH: 0.135, rot: -0.14, taper: 0.09 },
  { cx: -4.4, cz: 0.95, w: 1.75, d: 1.05, floors: 5, floorH: 0.14, rot: -0.08, taper: 0.08 },
  { cx: -4.1, cz: 2.55, w: 1.85, d: 1.1, floors: 6, floorH: 0.135, rot: 0.12, taper: 0.08 },
  { cx: -5.9, cz: 1.85, w: 1.45, d: 0.95, floors: 4, floorH: 0.13, rot: -0.05, taper: 0.07 },

  // East flank (Kemenko 2 & 4 + Kawasan Legislatif / Project DPR 2 stepped towers)
  { cx: 3.7, cz: -0.85, w: 1.65, d: 0.95, floors: 5, floorH: 0.135, rot: 0.14, taper: 0.08 },
  { cx: 4.5, cz: 0.65, w: 1.9, d: 1.05, floors: 5, floorH: 0.145, rot: 0.06, taper: 0.09 },
  { cx: 4.1, cz: 2.35, w: 1.8, d: 1.1, floors: 6, floorH: 0.14, rot: -0.08, taper: 0.08 },
  { cx: 6.3, cz: 1.55, w: 1.95, d: 1.15, floors: 5, floorH: 0.145, rot: 0.18, taper: 0.07 },
  { cx: 6.9, cz: 3.25, w: 1.65, d: 1.0, floors: 4, floorH: 0.135, rot: 0.1, taper: 0.08 },
  { cx: 5.7, cz: -1.45, w: 1.5, d: 0.9, floors: 4, floorH: 0.13, rot: 0.22, taper: 0.07 },

  // Distant north-east apartment blocks (visible in Photo 3 upper background)
  { cx: 2.6, cz: -6.1, w: 0.85, d: 0.55, floors: 5, floorH: 0.12, rot: 0.04, taper: 0.02 },
  { cx: 3.7, cz: -6.2, w: 0.85, d: 0.55, floors: 5, floorH: 0.12, rot: 0.04, taper: 0.02 },
];

/**
 * Generates an architectural LiDAR point cloud + crisp structural contour lines of Kota IKN:
 * 1. Istana Garuda — monumental sweeping winged silhouette + 52 vertical feathered blade ribs
 * 2. Istana Negara — crisp colonnade palace + sweeping ceremonial oval lawn & ring plaza
 * 3. Kemenko 1–4 & Kawasan Legislatif — organic rounded stepped-terrace building stacks
 * 4. Sumbu Kebangsaan — Plaza Seremoni circular pavilion, winding Embung pond & South Boulevard
 */
export function buildIknCityGeometry(isMobile: boolean): IknCityGeometry {
  const rand = mulberry32(2026);
  const pts: number[] = [];
  const pW: number[] = [];
  const lines: number[] = [];
  const lW: number[] = [];

  const density = isMobile ? 0.62 : 1.0;

  const pushPt = (x: number, yOff: number, z: number, weight: number) => {
    pts.push(x, yOff, z);
    pW.push(weight);
  };

  const pushSeg = (
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    weight: number
  ) => {
    lines.push(x1, y1, z1, x2, y2, z2);
    lW.push(weight, weight);
  };

  /* ── 1. ISTANA GARUDA (Iconic sweeping winged silhouette at (0, -4.65)) ── */
  const gCz = -4.65;
  const gHalfSpan = 2.65;

  // Wing profile function: dramatic rising tips at |u|=1, sweeping saddle, central Garuda head crown at u=0
  const garudaTopHeight = (u: number) => {
    const au = Math.abs(u);
    const wingSweep = 0.88 + 1.48 * Math.pow(au, 2.05) - 0.22 * Math.pow(au, 6.0);
    const headCrown = 0.42 * Math.exp(-Math.pow(au / 0.16, 2.0));
    const featherNotch = 0.08 * Math.sin(au * Math.PI * 12) * Math.pow(au, 1.5);
    return wingSweep + headCrown + featherNotch;
  };

  // Forward curving plan-view arc (wings embrace the ceremonial axis like Photos 1 & 2)
  const garudaArcZ = (u: number) => gCz + Math.pow(Math.abs(u), 1.7) * 0.78;

  // Vertical feathered blade louvers across both wings
  const ribCount = isMobile ? 38 : 56;
  const topSpine: Array<[number, number, number]> = [];
  const midSpine: Array<[number, number, number]> = [];

  for (let i = 0; i <= ribCount; i++) {
    const u = (i / ribCount) * 2 - 1; // -1 .. +1
    const x = u * gHalfSpan;
    const zBase = garudaArcZ(u);
    const topH = garudaTopHeight(u);
    const baseH = 0.04;

    topSpine.push([x, topH, zBase]);
    midSpine.push([x, topH * 0.56, zBase + 0.14]);

    // Structural blade contour line (front edge of each Garuda wing louver)
    pushSeg(x, baseH, zBase + 0.12, x, topH, zBase, 1.05);

    // Dense LiDAR points along blade height & depth thickness (front & back face)
    const stepsV = Math.max(12, Math.round(topH * 28 * density));
    for (let j = 0; j <= stepsV; j++) {
      const f = j / stepsV;
      const y = baseH + f * (topH - baseH);
      const bladeDepth = 0.26 * (1 - f * 0.52);
      const isHighlight = f > 0.84 || (j % 4 === 0 && f > 0.22);
      const wgt = isHighlight ? 1.48 : 1.02;

      pushPt(x + (rand() - 0.5) * 0.02, y, zBase + bladeDepth * 0.5, wgt);
      pushPt(x + (rand() - 0.5) * 0.02, y, zBase - bladeDepth * 0.5, wgt * 0.85);
    }
  }

  // Sweeping upper & mid silhouette crest lines of Istana Garuda
  for (let i = 0; i < topSpine.length - 1; i++) {
    const [x1, y1, z1] = topSpine[i];
    const [x2, y2, z2] = topSpine[i + 1];
    pushSeg(x1, y1, z1, x2, y2, z2, 1.45);
    const [mx1, my1, mz1] = midSpine[i];
    const [mx2, my2, mz2] = midSpine[i + 1];
    pushSeg(mx1, my1, mz1, mx2, my2, mz2, 0.82);
  }

  // Garuda pedestal & grand entrance stairs
  const pedPts = Math.round(1400 * density);
  for (let i = 0; i < pedPts; i++) {
    const u = rand() * 2 - 1;
    const x = u * 2.15;
    const z = gCz + 0.35 + rand() * 0.72;
    const stepTier = Math.floor((1 - (z - (gCz + 0.35)) / 0.72) * 4) * 0.065;
    pushPt(x, stepTier + 0.03, z, 0.92);
  }

  /* ── 2. ISTANA NEGARA & CEREMONIAL OVAL PLAZA (at (0, -2.35)) ── */
  const nCz = -2.62;
  const nW = 3.05;
  const nD = 0.78;
  const nH = 0.44;

  // Palace cornice & base outline
  const nCorners: Array<[number, number]> = [
    [-nW / 2, nCz - nD / 2],
    [nW / 2, nCz - nD / 2],
    [nW / 2, nCz + nD / 2],
    [-nW / 2, nCz + nD / 2],
  ];
  for (let i = 0; i < 4; i++) {
    const [x1, z1] = nCorners[i];
    const [x2, z2] = nCorners[(i + 1) % 4];
    pushSeg(x1, nH, z1, x2, nH, z2, 1.25);
    pushSeg(x1, nH * 0.55, z1, x2, nH * 0.55, z2, 0.72);
    pushSeg(x1, 0.02, z1, x1, nH, z1, 0.9);
  }

  // Front colonnade pillars of Istana Negara (Photo 1 iconic lit white pillars)
  const pillarCount = 18;
  for (let i = 0; i <= pillarCount; i++) {
    const px = -nW * 0.46 + (i / pillarCount) * nW * 0.92;
    const pz = nCz + nD / 2;
    pushSeg(px, 0.02, pz, px, nH, pz, 1.1);
    const pSteps = Math.round(9 * density);
    for (let j = 0; j <= pSteps; j++) {
      pushPt(px, 0.02 + (j / pSteps) * nH, pz, 1.3);
    }
  }
  // Roof & facade LiDAR infill
  const nFill = Math.round(2200 * density);
  for (let i = 0; i < nFill; i++) {
    const x = (rand() - 0.5) * nW;
    const z = nCz + (rand() - 0.5) * nD;
    const onRoof = rand() > 0.4;
    pushPt(x, onRoof ? nH : rand() * nH, onRoof ? z : nCz + nD / 2, onRoof ? 0.95 : 1.15);
  }

  // Ceremonial Oval Lawn & Ring Boulevard in front of Istana Negara (Photos 2 & 3)
  const ovalCz = -1.78;
  const ovalRings = [
    { rx: 1.75, rz: 0.48, wgt: 0.85 },
    { rx: 2.35, rz: 0.76, wgt: 1.1 },
    { rx: 2.72, rz: 0.96, wgt: 0.72 },
  ];
  for (const ring of ovalRings) {
    const segs = 56;
    for (let i = 0; i < segs; i++) {
      const a1 = (i / segs) * Math.PI * 2;
      const a2 = ((i + 1) / segs) * Math.PI * 2;
      const x1 = Math.cos(a1) * ring.rx;
      const z1 = ovalCz + Math.sin(a1) * ring.rz;
      const x2 = Math.cos(a2) * ring.rx;
      const z2 = ovalCz + Math.sin(a2) * ring.rz;
      pushSeg(x1, 0.03, z1, x2, 0.03, z2, ring.wgt * 0.85);
      if (i % 1 === 0) {
        pushPt(x1, 0.04, z1, ring.wgt);
      }
    }
  }

  /* ── 3. KEMENKO & KAWASAN LEGISLATIF STEPPED TERRACE TOWERS (Photos 1 & 3) ── */
  const roundedRectPoint = (t: number, hw: number, hd: number, r: number): [number, number] => {
    const rad = Math.min(r, hw * 0.85, hd * 0.85);
    const angle = t * Math.PI * 2;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    // Superellipse (squircle) produces the exact organic curved Kemenko terrace floorplate!
    const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.55) * (hw - rad * 0.15);
    const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.55) * (hd - rad * 0.15);
    return [sx, sz];
  };

  for (const b of KEMENKO_CLUSTERS) {
    const cosR = Math.cos(b.rot);
    const sinR = Math.sin(b.rot);

    for (let fl = 0; fl < b.floors; fl++) {
      const scale = 1 - fl * b.taper;
      const hw = (b.w * 0.5) * scale;
      const hd = (b.d * 0.5) * scale;
      // Subtle organic terrace shift per floor (characteristic of IKN Kemenko wave balconies)
      const shiftX = Math.sin(fl * 0.9) * 0.05;
      const y = (fl + 1) * b.floorH;
      const isRoof = fl === b.floors - 1;
      const ringSegs = isMobile ? 22 : 30;
      const ptsPerSeg = Math.max(2, Math.round(4 * density));

      for (let i = 0; i < ringSegs; i++) {
        const [lx1, lz1] = roundedRectPoint(i / ringSegs, hw, hd, 0.25);
        const [lx2, lz2] = roundedRectPoint((i + 1) / ringSegs, hw, hd, 0.25);

        const x1 = b.cx + (lx1 + shiftX) * cosR - lz1 * sinR;
        const z1 = b.cz + (lx1 + shiftX) * sinR + lz1 * cosR;
        const x2 = b.cx + (lx2 + shiftX) * cosR - lz2 * sinR;
        const z2 = b.cz + (lx2 + shiftX) * sinR + lz2 * cosR;

        // Horizontal stepped terrace balcony contour line
        pushSeg(x1, y, z1, x2, y, z2, isRoof ? 1.05 : 0.78);

        // Dense LiDAR facade & terrace rim points
        for (let k = 0; k < ptsPerSeg; k++) {
          const f = k / ptsPerSeg;
          const px = x1 + (x2 - x1) * f;
          const pz = z1 + (z2 - z1) * f;
          pushPt(px, y, pz, isRoof ? 1.2 : 0.96);
          if (k === 0) {
            // Vertical facade mullion points between floors
            pushPt(px, y - b.floorH * 0.5, pz, 0.72);
          }
        }
      }

      // Roof deck point fill on top floor
      if (isRoof) {
        const roofPts = Math.round(160 * density);
        for (let i = 0; i < roofPts; i++) {
          const lx = (rand() * 2 - 1) * hw * 0.85 + shiftX;
          const lz = (rand() * 2 - 1) * hd * 0.85;
          const rx = b.cx + lx * cosR - lz * sinR;
          const rz = b.cz + lx * sinR + lz * cosR;
          pushPt(rx, y + 0.01, rz, 0.82);
        }
      }
    }
  }

  /* ── 4. SUMBU KEBANGSAAN: CIRCULAR PAVILION, WINDING EMBUNG & SOUTH BOULEVARD (Photo 3) ── */
  // Circular terraced pavilion on west edge of Embung
  const pavCx = -1.25;
  const pavCz = 0.75;
  const pavSegs = 28;
  for (let tier = 0; tier < 2; tier++) {
    const r = tier === 0 ? 0.52 : 0.38;
    const y = tier === 0 ? 0.16 : 0.28;
    for (let i = 0; i < pavSegs; i++) {
      const a1 = (i / pavSegs) * Math.PI * 2;
      const a2 = ((i + 1) / pavSegs) * Math.PI * 2;
      pushSeg(
        pavCx + Math.cos(a1) * r,
        y,
        pavCz + Math.sin(a1) * r,
        pavCx + Math.cos(a2) * r,
        y,
        pavCz + Math.sin(a2) * r,
        1.1
      );
      pushPt(pavCx + Math.cos(a1) * r, y, pavCz + Math.sin(a1) * r, 1.15);
    }
  }

  // Winding Embung retention pond shoreline & pedestrian boardwalks (Photo 3 center)
  const embSteps = 44;
  for (const side of [-1, 1]) {
    let prevX = 0;
    let prevZ = 0;
    for (let i = 0; i <= embSteps; i++) {
      const f = i / embSteps;
      const z = 0.35 + f * 3.85;
      const center = -0.35 + Math.sin(z * 1.05 - 0.3) * 0.55;
      const halfW = 0.24 + 0.26 * Math.sin(f * Math.PI) + 0.08 * Math.sin(z * 2.4);
      const x = center + side * halfW;
      if (i > 0) {
        pushSeg(prevX, 0.03, prevZ, x, 0.03, z, 0.9);
      }
      pushPt(x, 0.04, z, 0.95);
      prevX = x;
      prevZ = z;
    }
  }

  // Pedestrian promenade & Sumbu Kebangsaan axis double-curb lines
  for (const offset of [-0.28, 0.28]) {
    pushSeg(offset, 0.03, -0.75, offset, 0.03, 4.95, 0.65);
  }
  // Grand Southern Boulevard dual carriageway markings (Photo 3 foreground)
  for (const bz of [4.95, 5.18, 5.42]) {
    pushSeg(-11.5, 0.03, bz, 11.5, 0.03, bz - 0.18, bz === 5.18 ? 0.55 : 0.85);
  }

  // Twin Wing Monument at South-East Plaza Bhinneka (visible bottom-right of Photo 3!)
  for (const side of [-1, 1]) {
    const mx = 4.6 + side * 0.42;
    const mz = 6.2;
    const mSegs = 12;
    for (let i = 0; i < mSegs; i++) {
      const f = i / mSegs;
      const x1 = mx + side * f * 0.35;
      const y1 = 0.03 + Math.sin(f * Math.PI * 0.75) * 0.68;
      const z1 = mz - f * 0.22;
      pushPt(x1, y1, z1, 1.3);
      if (i < mSegs - 1) {
        const f2 = (i + 1) / mSegs;
        pushSeg(
          x1,
          y1,
          z1,
          mx + side * f2 * 0.35,
          0.03 + Math.sin(f2 * Math.PI * 0.75) * 0.68,
          mz - f2 * 0.22,
          1.1
        );
      }
    }
  }

  // Shuffle city point order so adaptive drawRange trims smoothly
  const ptCount = pW.length;
  for (let i = ptCount - 1; i > 0; i--) {
    const j = (rand() * (i + 1)) | 0;
    const i3 = i * 3;
    const j3 = j * 3;
    for (let k = 0; k < 3; k++) {
      const tmp = pts[i3 + k];
      pts[i3 + k] = pts[j3 + k];
      pts[j3 + k] = tmp;
    }
    const tw = pW[i];
    pW[i] = pW[j];
    pW[j] = tw;
  }

  return {
    pointPositions: new Float32Array(pts),
    pointWeights: new Float32Array(pW),
    linePositions: new Float32Array(lines),
    lineWeights: new Float32Array(lW),
  };
}
