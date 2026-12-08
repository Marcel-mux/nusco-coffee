'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { IKN_ORIGIN, type NuscoMenuItem, type TasteLayerKey } from '@/data/nusco';
import {
  IKN_CORRIDOR_NODES,
  IKN_CORRIDOR_SEGMENTS,
  IKN_SHARED_GLSL,
  IKN_TERRAIN,
  baseHeightIknCpu,
  buildIknCityGeometry,
  mulberry32,
  totalHeightIknCpu,
} from '@/lib/iknTerrain';

export interface RankedMenuRow extends NuscoMenuItem {
  score: number;
}

interface NusantaraStageProps {
  layers: Record<TasteLayerKey, boolean>;
  rankedRows: RankedMenuRow[];
  focusedId: string | null;
  formFocused: boolean;
  hasOrder?: boolean;
}

const VIEW_MODES = [
  'KIPP IKN',
  'OBLIQUE',
  'LAYERS',
  'FLY-OVER',
  'ORBIT',
  'ORBIT',
  'SURVEY',
  'ORDER',
  'WIDE',
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const damp = (lambda: number, dt: number) => (dt > 0 ? 1 - Math.exp(-lambda * dt) : 1);

function hexToVec3(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

const GROUND_POINTS_VERT = `
${IKN_SHARED_GLSL}
uniform float uDpr;
uniform float uPtSize;
varying vec3 vCol;
void main() {
  vec2 w = position.xz;
  float h = H(w);
  float e = 0.06;
  vec2 g = vec2(H(w + vec2(e, 0.0)) - h, H(w + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float gd = gridDist(w);
  float lit;
  vec3 col = layerColour(h, n, w, gd, lit);
  vec2 d = w - uHill;
  float glow = uHillAmp * exp(-dot(d, d) / 2.6);
  col += uFg * glow * 0.55;
  vec4 mv = modelViewMatrix * vec4(w.x, h + 0.004, w.y, 1.0);
  float depthFade = 1.0 - smoothstep(uFade.x, uFade.y, -mv.z);
  vCol = col * edgeFade(w) * depthFade * (1.0 - uDim);
  gl_Position = projectionMatrix * mv;
  float s = uPtSize * uDpr * (13.0 / -mv.z);
  gl_PointSize = clamp(s * (1.0 + glow * 0.5), 1.0 * uDpr, 3.3 * uDpr);
}
`;

const CITY_POINTS_VERT = `
${IKN_SHARED_GLSL}
uniform float uDpr;
uniform float uPtSize;
attribute float aWeight;
varying vec3 vCol;
void main() {
  vec2 w = position.xz;
  float yOff = position.y;
  float gh = H(w);
  float totalH = gh + yOff;
  float e = 0.08;
  vec2 g = vec2(H(w + vec2(e, 0.0)) - gh, H(w + vec2(0.0, e)) - gh) / e;
  // Blend architectural upright normal with terrain slope so Garuda & Kemenko catch sun cleanly
  vec3 n = normalize(vec3(-g.x * 0.4 + sign(w.x) * 0.25, 0.85, -g.y * 0.4 + 0.35));
  float gd = gridDist(w);
  float lit;
  vec3 col = layerColour(totalH, n, w, gd, lit);
  // Subtle height boost so Istana Garuda crown and upper Kemenko terraces read unmistakably
  float archLift = 0.62 + 0.58 * clamp(yOff / 1.9, 0.0, 1.0);
  col = mix(col, mix(uFg, uAccent, uCitrus * 0.78), 0.32) * aWeight * archLift;

  vec2 d = w - uHill;
  float glow = uHillAmp * exp(-dot(d, d) / 3.2);
  col += mix(uFg, uAccent, uCitrus * 0.5) * glow * 0.48;

  vec4 mv = modelViewMatrix * vec4(w.x, totalH + 0.012, w.y, 1.0);
  float depthFade = 1.0 - smoothstep(uFade.x, uFade.y, -mv.z);
  vCol = col * edgeFade(w) * depthFade * (1.0 - uDim);
  gl_Position = projectionMatrix * mv;
  float s = (uPtSize * 1.12) * uDpr * (13.0 / -mv.z);
  gl_PointSize = clamp(s * (0.88 + 0.26 * aWeight + glow * 0.4), 1.15 * uDpr, 3.8 * uDpr);
}
`;

const POINTS_FRAG = `
precision highp float;
varying vec3 vCol;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = 1.0 - smoothstep(0.55, 1.0, r);
  if (a < 0.02) discard;
  gl_FragColor = vec4(vCol * a, 1.0);
}
`;

const CITY_LINES_VERT = `
${IKN_SHARED_GLSL}
attribute float aWeight;
varying vec3 vCol;
varying float vAlpha;
void main() {
  vec2 w = position.xz;
  float yOff = position.y;
  float gh = H(w);
  float totalH = gh + yOff;
  float gd = gridDist(w);
  vec3 baseCol = mix(uFg * 0.72, uAccent, uCitrus * 0.68);
  baseCol = mix(baseCol, uFg, uComfort * exp(-gd * gd * 0.6) * 0.6);

  vec2 d = w - uHill;
  float glow = uHillAmp * exp(-dot(d, d) / 3.4);
  baseCol += uFg * glow * 0.35;

  vec4 mv = modelViewMatrix * vec4(w.x, totalH + 0.014, w.y, 1.0);
  float depthFade = 1.0 - smoothstep(uFade.x, uFade.y, -mv.z);
  float lineStrength = mix(0.24, 0.54, uRoast) * aWeight;
  vCol = baseCol;
  vAlpha = clamp(lineStrength * edgeFade(w) * depthFade * (1.0 - uDim), 0.0, 0.85);
  gl_Position = projectionMatrix * mv;
}
`;

const CITY_LINES_FRAG = `
precision highp float;
varying vec3 vCol;
varying float vAlpha;
void main() {
  if (vAlpha < 0.01) discard;
  gl_FragColor = vec4(vCol, vAlpha);
}
`;

const MESH_VERT = `
${IKN_SHARED_GLSL}
varying vec3 vN;
varying vec2 vW;
varying float vH;
varying float vDepth;
void main() {
  vec2 w = position.xz;
  float h = H(w);
  float e = 0.06;
  vec2 g = vec2(H(w + vec2(e, 0.0)) - h, H(w + vec2(0.0, e)) - h) / e;
  vN = normalize(vec3(-g.x, 1.0, -g.y));
  vW = w;
  vH = h;
  vec4 mv = modelViewMatrix * vec4(w.x, h, w.y, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const MESH_FRAG = `
precision highp float;
${IKN_SHARED_GLSL}
varying vec3 vN;
varying vec2 vW;
varying float vH;
varying float vDepth;
uniform float uInterval;

float isoLine(float v, float widthPx) {
  float fw = max(fwidth(v), 1e-5);
  float d = abs(v - floor(v + 0.5));
  float l = 1.0 - smoothstep(widthPx * fw * 0.5, widthPx * fw * 0.5 + fw * 1.1, d);
  return l * (1.0 - smoothstep(0.25, 0.6, fw));
}

void main() {
  float fade = edgeFade(vW) * (1.0 - smoothstep(uFade.x, uFade.y, vDepth));
  float lv = vH / uInterval;
  float minor = isoLine(lv, 1.0);
  float major = isoLine(lv / 5.0, 1.9);
  float gd = gridDist(vW);
  float lit;
  vec3 tint = layerColour(vH, normalize(vN), vW, gd, lit);

  vec3 body = uBg + uFg * (0.012 + 0.020 * clamp((vH + 1.0) / 3.2, 0.0, 1.0)) * uRoast;
  body += uAccent * (lit * lit * lit) * 0.075 * uCitrus;

  float lineAmt = mix(0.08, 1.0, uRoast);
  vec3 lineCol = mix(uFg, tint, 0.55 * uCitrus);
  vec3 col = body;
  col += lineCol * (minor * 0.17 + major * 0.42) * lineAmt;

  // Real IKN arterial boulevards, plaza nodes & corridor distance bands
  float corridor = 1.0 - smoothstep(0.02, 0.055, gd);
  float fwd = max(fwidth(gd), 1e-5);
  float bd = abs(fract(gd / 1.1 + 0.5) - 0.5) * 1.1;
  float band = 1.0 - smoothstep(fwd * 0.5, fwd * 1.5, bd);
  float bandAmt = band * exp(-gd * 0.24);
  float node = 0.0;
  for (int i = 0; i < 8; i++) {
    float dn = length(vW - uNode[i]);
    node = max(node, 1.0 - smoothstep(0.10, 0.17, dn));
  }
  col += uFg * (corridor * 0.92 + node * 1.0 + bandAmt * 0.15) * uComfort;

  col = col * fade + uBg * (1.0 - fade);
  gl_FragColor = vec4(mix(col, uBg, uDim), 1.0);
}
`;

const PIN_VERT = `
uniform float uDpr;
attribute float aSize;
attribute float aAmt;
attribute float aHot;
varying float vAmt;
varying float vHot;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vAmt = aAmt;
  vHot = aHot;
  gl_PointSize = aAmt < 0.01 ? 0.0 : min(uDpr * 150.0 * (13.0 / -mv.z), 480.0) * aSize;
}
`;

const PIN_FRAG = `
precision highp float;
uniform float uTime;
uniform vec3 uAccent;
uniform vec3 uFg;
varying float vAmt;
varying float vHot;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float sp = mix(0.3, 0.55, vHot);
  float ph = fract(uTime * sp);
  float ph2 = fract(uTime * sp + 0.5);
  float ring1 = (1.0 - smoothstep(0.0, 0.05, abs(r - ph))) * (1.0 - ph);
  float ring2 = (1.0 - smoothstep(0.0, 0.05, abs(r - ph2))) * (1.0 - ph2);
  float steady = (1.0 - smoothstep(0.0, 0.05, abs(r - 0.36))) * (1.0 - vHot) * 0.75;
  float core = 1.0 - smoothstep(0.045, 0.085, r);
  float glow = exp(-r * r * 22.0) * 0.55;
  float a = core * 1.4 + (ring1 + ring2) * mix(0.35, 0.85, vHot) + glow * mix(0.45, 1.0, vHot) + steady;
  if (r > 1.0 || a < 0.01) discard;
  gl_FragColor = vec4(mix(uFg * 0.92, uAccent, vHot) * a * vAmt, 1.0);
}
`;

function formatLat(worldZ: number) {
  const lat = IKN_ORIGIN.lat - worldZ * 0.0022;
  return `${Math.abs(lat).toFixed(4)}° ${lat < 0 ? 'S' : 'N'}`;
}

function formatLon(worldX: number) {
  const lon = IKN_ORIGIN.lon + worldX * 0.0026;
  return `${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`;
}

function formatElev(worldH: number) {
  return `${Math.round(IKN_ORIGIN.elev + worldH * 14)} M`;
}

export function NusantaraStage({
  layers,
  rankedRows,
  focusedId,
  formFocused,
  hasOrder = false,
}: NusantaraStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coordsRef = useRef<HTMLElement | null>(null);
  const latRef = useRef<HTMLSpanElement | null>(null);
  const lonRef = useRef<HTMLSpanElement | null>(null);
  const elevRef = useRef<HTMLSpanElement | null>(null);
  const gradeRef = useRef<HTMLSpanElement | null>(null);
  const viewRef = useRef<HTMLSpanElement | null>(null);
  const tagRef = useRef<HTMLDivElement | null>(null);
  const tagBodyRef = useRef<HTMLSpanElement | null>(null);
  const tagIdRef = useRef<HTMLElement | null>(null);
  const tagScoreRef = useRef<HTMLElement | null>(null);
  const tagCoordRef = useRef<HTMLElement | null>(null);

  const stateRef = useRef({
    layers,
    rankedRows,
    focusedId,
    formFocused,
  });
  const staticRedrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { layers, rankedRows, focusedId, formFocused };
    staticRedrawRef.current?.();
  }, [layers, rankedRows, focusedId, formFocused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 760;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const styles = getComputedStyle(document.documentElement);
    const bgHex = styles.getPropertyValue('--bg').trim() || '#080706';
    const fgHex = styles.getPropertyValue('--fg').trim() || '#F7F5F0';
    const accentHex = styles.getPropertyValue('--accent').trim() || '#E59A38';

    renderer.setClearColor(bgHex);

    const scene = new THREE.Scene();
    const fov = 40;
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.5, 120);

    const segments = IKN_CORRIDOR_SEGMENTS.map(([a, b, c, d]) => new THREE.Vector4(a, b, c, d));
    const nodes = IKN_CORRIDOR_NODES.map(([nx, nz]) => new THREE.Vector2(nx, nz));

    const bgVec = hexToVec3(bgHex);
    const fgVec = hexToVec3(fgHex);
    const accentVec = hexToVec3(accentHex);

    const uniforms = {
      uTime: { value: 0 },
      uHill: { value: new THREE.Vector2(0.4, -1.6) },
      uHillAmp: { value: reducedMotion ? 1 : 0 },
      uRoast: { value: stateRef.current.layers.roast ? 1 : 0 },
      uCitrus: { value: stateRef.current.layers.citrus ? 1 : 0 },
      uComfort: { value: stateRef.current.layers.comfort ? 1 : 0 },
      uSunDir: { value: new THREE.Vector3(0.6, 0.5, 0.4) },
      uBg: { value: bgVec },
      uFg: { value: fgVec },
      uAccent: { value: accentVec },
      uSeg: { value: segments },
      uNode: { value: nodes },
      uDpr: { value: 1 },
      uPtSize: { value: 1.5 },
      uInterval: { value: 0.18 },
      uFade: { value: new THREE.Vector2(22, 46) },
      uDim: { value: 0 },
    };

    // 1. Ground KIPP IKN terrain point cloud (~145k desktop / ~85k mobile)
    const targetGroundPts = isMobile ? 85000 : 145000;
    const ratio = IKN_TERRAIN.extentX / IKN_TERRAIN.extentZ;
    const cols = Math.round(Math.sqrt(targetGroundPts * ratio));
    const rows = Math.round(targetGroundPts / cols);
    const totalGroundPts = cols * rows;
    const dx = (IKN_TERRAIN.extentX * 2) / cols;
    const dz = (IKN_TERRAIN.extentZ * 2) / rows;
    const rand = mulberry32(9);

    const groundPositions = new Float32Array(totalGroundPts * 3);
    let ptr = 0;
    for (let rz = 0; rz < rows; rz++) {
      for (let cx = 0; cx < cols; cx++) {
        groundPositions[ptr++] = -IKN_TERRAIN.extentX + (cx + 0.5 + (rand() - 0.5) * 0.7) * dx;
        groundPositions[ptr++] = 0;
        groundPositions[ptr++] = -IKN_TERRAIN.extentZ + (rz + 0.5 + (rand() - 0.5) * 0.7) * dz;
      }
    }
    for (let i = totalGroundPts - 1; i > 0; i--) {
      const j = (rand() * (i + 1)) | 0;
      const i3 = i * 3;
      const j3 = j * 3;
      const tx = groundPositions[i3];
      const tz = groundPositions[i3 + 2];
      groundPositions[i3] = groundPositions[j3];
      groundPositions[i3 + 2] = groundPositions[j3 + 2];
      groundPositions[j3] = tx;
      groundPositions[j3 + 2] = tz;
    }

    const groundPtsGeo = new THREE.BufferGeometry();
    groundPtsGeo.setAttribute('position', new THREE.BufferAttribute(groundPositions, 3));
    groundPtsGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

    const groundPtsMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: GROUND_POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const groundPtsMesh = new THREE.Points(groundPtsGeo, groundPtsMat);
    groundPtsMesh.frustumCulled = false;
    scene.add(groundPtsMesh);

    // 2. Displaced KIPP IKN topographic mesh with shader-drawn 5M / 25M iso-lines
    const segX = isMobile ? 200 : 360;
    const segZ = Math.round(segX * (IKN_TERRAIN.extentZ / IKN_TERRAIN.extentX));
    const planeGeo = new THREE.PlaneGeometry(
      IKN_TERRAIN.extentX * 2,
      IKN_TERRAIN.extentZ * 2,
      segX,
      segZ
    );
    planeGeo.rotateX(-Math.PI / 2);

    const planeMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: MESH_VERT,
      fragmentShader: MESH_FRAG,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 2,
    });
    const terrainMesh = new THREE.Mesh(planeGeo, planeMat);
    terrainMesh.frustumCulled = false;
    scene.add(terrainMesh);

    // 3. IKN Architectural LiDAR Point-Cloud & Structural Contours (Istana Garuda, Istana Negara, Kemenko, Embung)
    const city = buildIknCityGeometry(isMobile);
    const totalCityPts = city.pointWeights.length;

    const cityPtsGeo = new THREE.BufferGeometry();
    cityPtsGeo.setAttribute('position', new THREE.BufferAttribute(city.pointPositions, 3));
    cityPtsGeo.setAttribute('aWeight', new THREE.BufferAttribute(city.pointWeights, 1));
    cityPtsGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

    const cityPtsMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: CITY_POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cityPtsMesh = new THREE.Points(cityPtsGeo, cityPtsMat);
    cityPtsMesh.frustumCulled = false;
    scene.add(cityPtsMesh);

    const cityLinesGeo = new THREE.BufferGeometry();
    cityLinesGeo.setAttribute('position', new THREE.BufferAttribute(city.linePositions, 3));
    cityLinesGeo.setAttribute('aWeight', new THREE.BufferAttribute(city.lineWeights, 1));
    cityLinesGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

    const cityLinesMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: CITY_LINES_VERT,
      fragmentShader: CITY_LINES_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cityLinesMesh = new THREE.LineSegments(cityLinesGeo, cityLinesMat);
    cityLinesMesh.frustumCulled = false;
    scene.add(cityLinesMesh);

    // 4. 3D Pulsing Beacon Pins + Vertical Leader Lines (top 3 ranked + active focus)
    const pinCount = 4;
    const pinGeo = new THREE.BufferGeometry();
    const pinPos = new THREE.BufferAttribute(new Float32Array(pinCount * 3), 3);
    const pinSize = new THREE.BufferAttribute(new Float32Array(pinCount), 1);
    const pinAmt = new THREE.BufferAttribute(new Float32Array(pinCount), 1);
    const pinHot = new THREE.BufferAttribute(new Float32Array(pinCount), 1);
    pinGeo.setAttribute('position', pinPos);
    pinGeo.setAttribute('aSize', pinSize);
    pinGeo.setAttribute('aAmt', pinAmt);
    pinGeo.setAttribute('aHot', pinHot);

    const pinMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uDpr: uniforms.uDpr,
        uAccent: uniforms.uAccent,
        uFg: uniforms.uFg,
      },
      vertexShader: PIN_VERT,
      fragmentShader: PIN_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    const pinPoints = new THREE.Points(pinGeo, pinMat);
    pinPoints.frustumCulled = false;
    scene.add(pinPoints);

    const stemGeo = new THREE.BufferGeometry();
    const stemPos = new THREE.BufferAttribute(new Float32Array(pinCount * 2 * 3), 3);
    const stemCol = new THREE.BufferAttribute(new Float32Array(pinCount * 2 * 3), 3);
    stemGeo.setAttribute('position', stemPos);
    stemGeo.setAttribute('color', stemCol);
    const stemMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stemLines = new THREE.LineSegments(stemGeo, stemMat);
    stemLines.frustumCulled = false;
    scene.add(stemLines);

    const pinSlots = Array.from({ length: pinCount }, () => ({
      id: '' as string,
      x: 5.8,
      y: 0,
      z: 1.6,
      amt: 0,
      hot: 0,
      size: 0.62,
      placed: false,
    }));

    // 5. 9-Waypoint Catmull-Rom Scroll Camera framed specifically around KIPP IKN:
    // Waypoint 0 (Hero): Iconic 3/4 aerial view down Sumbu Kebangsaan toward Istana Garuda wings (shifted into open right half on desktop!)
    // Waypoint 1-2 (Layers): Sweeps west past Kemenko terraces & Istana Negara oval
    // Waypoint 3 (Fly-Over): Low dramatic glide down Sumbu Kebangsaan toward Istana Garuda
    // Waypoint 4-5 (Menu Orbit): Orbits active drink beacon in Kawasan Legislatif / KIPP
    // Waypoint 6 (Survey): High cartographic plan view of entire KIPP IKN grid
    // Waypoint 7 (Order): Calm dimmed backdrop framing right side behind pickup form
    // Waypoint 8 (Wide): Sweeping dusk panorama of Nusantara
    const WAYPOINT_COUNT = 9;
    const makeWaypoints = (wide: boolean): number[][] => {
      const heroShiftX = wide ? -2.1 : 0;
      return [
        [0.64, 0.24, 0.92, heroShiftX, 0.35, -0.8, 0, 0, 0],
        [0.44, -0.18, 0.88, wide ? -1.4 : 0, 0.35, -1.0, 0, 0, 0],
        [0.36, -0.52, 0.84, wide ? -0.6 : 0, 0.35, -1.2, 0, 0, 0.25],
        [0.24, 0.08, 0.68, 0.0, 0.55, -2.1, 0, 0, 0.72],
        [0.52, -0.32, 0.62, 0, 0.25, 0, 1, 0, 1],
        [0.58, 0.85, 0.66, 0, 0.25, 0, 1, 0, 1],
        [1.08, 0.42, 1.28, 0, 0.1, -0.4, 0.25, 0, 1],
        [0.62, -0.25, 1.15, wide ? 2.2 : 0, 0.3, -1.0, 0, 0.36, 1],
        [0.42, 0.18, 1.24, 0, 0.35, -1.2, 0, 0.12, 1],
      ];
    };

    let waypoints = makeWaypoints(window.innerWidth / Math.max(window.innerHeight, 1) > 1.15);
    let baseDist = 15;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let quality = 1;
    let sizeW = window.innerWidth;
    let sizeH = window.innerHeight;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      sizeW = Math.max(1, Math.round(rect.width));
      sizeH = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(dpr);
      renderer.setSize(sizeW, sizeH, false);
      camera.aspect = sizeW / sizeH;
      camera.updateProjectionMatrix();
      uniforms.uDpr.value = dpr;
      baseDist = (sizeW / sizeH < 1 ? 13.5 : 11.2) / (2 * Math.tan((fov * Math.PI) / 360));
      waypoints = makeWaypoints(sizeW / sizeH > 1.15);
    };
    resize();

    const scrollAnchors = new Float64Array(WAYPOINT_COUNT);
    const getTop = (el: Element | null) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);
    const getH = (el: Element | null) => (el ? (el as HTMLElement).offsetHeight : 0);

    const measureAnchors = () => {
      const vh = window.innerHeight;
      const maxScroll = Math.max(WAYPOINT_COUNT, document.documentElement.scrollHeight - vh);
      const elLayers = document.getElementById('layers');
      const elGap = document.querySelector('.terrain-window');
      const elRank = document.querySelector('.menu-board');
      const elCraft = document.getElementById('craft');
      const elOrder = document.getElementById('order');

      const raw = [
        0,
        getTop(elLayers) - vh * 0.05,
        getTop(elLayers) + getH(elLayers) - vh * 0.62,
        getTop(elGap) + getH(elGap) * 0.5 - vh * 0.5,
        getTop(elRank) - vh * 0.85,
        getTop(elRank) + getH(elRank) - vh * 0.4,
        getTop(elCraft) + getH(elCraft) * 0.5 - vh * 0.5,
        getTop(elOrder) + getH(elOrder) * 0.5 - vh * 0.5,
        maxScroll,
      ];

      for (let i = 0; i < WAYPOINT_COUNT; i++) {
        scrollAnchors[i] =
          i === 0 ? 0 : clamp(raw[i], scrollAnchors[i - 1] + 1, maxScroll - (WAYPOINT_COUNT - 1 - i));
      }
    };
    measureAnchors();

    const scrollProgress = (scrollY: number) => {
      if (reducedMotion) return 0;
      for (let i = 0; i < WAYPOINT_COUNT - 1; i++) {
        if (scrollY < scrollAnchors[i + 1]) {
          return i + clamp((scrollY - scrollAnchors[i]) / (scrollAnchors[i + 1] - scrollAnchors[i]), 0, 1);
        }
      }
      return WAYPOINT_COUNT - 1;
    };

    const targetPose = new Float64Array(WAYPOINT_COUNT);
    const smoothPose = new Float64Array(WAYPOINT_COUNT);
    let poseInitialized = false;

    const evalCatmullRom = (u: number) => {
      const idx = Math.min(WAYPOINT_COUNT - 2, Math.floor(u));
      const t = u - idx;
      const t2 = t * t;
      const t3 = t2 * t;
      const p0 = waypoints[Math.max(0, idx - 1)];
      const p1 = waypoints[idx];
      const p2 = waypoints[idx + 1];
      const p3 = waypoints[Math.min(WAYPOINT_COUNT - 1, idx + 2)];
      for (let k = 0; k < WAYPOINT_COUNT; k++) {
        targetPose[k] =
          0.5 *
          (2 * p1[k] +
            (-p0[k] + p2[k]) * t +
            (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
            (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      }
      targetPose[0] = clamp(targetPose[0], 0.18, 1.44);
      for (let k = 6; k < 9; k++) targetPose[k] = clamp(targetPose[k], 0, 1);
    };

    const ptrState = { nx: 0, ny: 0, rx: 0, ry: 0, idle: 3, t: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      ptrState.idle = 0;
      ptrState.rx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      ptrState.ry = 1 - (e.clientY / Math.max(window.innerHeight, 1)) * 2;
    };

    let isHud = false;
    let isSwapping = false;
    let swapTimer: ReturnType<typeof setTimeout> | undefined;

    const updateHudPosition = () => {
      const el = coordsRef.current;
      if (!el) return;
      const shouldHud = window.scrollY > window.innerHeight * 0.55;
      if (shouldHud !== isHud && !isSwapping) {
        isSwapping = true;
        el.classList.add('swap');
        swapTimer = setTimeout(() => {
          isHud = shouldHud;
          el.classList.toggle('hud', shouldHud);
          el.classList.remove('swap');
          isSwapping = false;
          updateHudPosition();
        }, 250);
      }
    };
    updateHudPosition();

    const OPEN_TAGS = new Set(['HTML', 'BODY', 'MAIN', 'SECTION', 'FOOTER']);
    const isClearPoint = (px: number, py: number) => {
      if (px < 0 || py < 0 || px > sizeW || py > window.innerHeight) return false;
      const hit = document.elementFromPoint(px, py);
      if (!hit || OPEN_TAGS.has(hit.tagName) || hit.id === 'content-deck') return true;
      return !hit.closest(
        'h1,h2,h3,p,a,button,label,input,select,.chip,.window-caption,.taste-row,.taste-legend,.menu-board,.stats,.pours-row,.order-panel,.steps,.nav-bar,.menu-panel,.footer-cols,.legal,.soft-backdrop,.ikn-telemetry,.order-dock'
      );
    };

    const lookAtTarget = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hitPt = new THREE.Vector3();
    const projPt = new THREE.Vector3();
    const hillTarget = new THREE.Vector2(0.4, -1.6);
    const STEM_HEIGHT = 1.45;

    let activeSlotIdx = 0;
    let lastHudUpdate = -1;
    let tagVisible = false;
    let lastTime = performance.now();
    let slowFrames = 0;
    let fastFrames = 0;
    let tabVisible = !document.hidden;

    const renderFrame = (timeSec: number, dt: number) => {
      const { layers: activeLayers, rankedRows: rowsNow, focusedId: curFocus, formFocused: dimForm } =
        stateRef.current;

      ptrState.t += dt;
      ptrState.idle += dt;
      if (ptrState.idle > 2.6 && !reducedMotion) {
        ptrState.rx = Math.sin(ptrState.t * 0.42) * 0.48;
        ptrState.ry = Math.sin(ptrState.t * 0.28 + 1.1) * 0.34;
      }
      const pLerp = damp(6, dt);
      ptrState.nx += (ptrState.rx - ptrState.nx) * pLerp;
      ptrState.ny += (ptrState.ry - ptrState.ny) * pLerp;

      uniforms.uTime.value = timeSec;

      const lLerp = reducedMotion ? 1 : damp(5, dt);
      uniforms.uRoast.value += ((activeLayers.roast ? 1 : 0) - uniforms.uRoast.value) * lLerp;
      uniforms.uCitrus.value += ((activeLayers.citrus ? 1 : 0) - uniforms.uCitrus.value) * lLerp;
      uniforms.uComfort.value += ((activeLayers.comfort ? 1 : 0) - uniforms.uComfort.value) * lLerp;

      // Sweeping golden sunset azimuth across Istana Garuda & Sumbu Kebangsaan
      const sunAz = 2.15 + Math.sin(timeSec * 0.06) * 0.65;
      const sunEl = 0.44;
      uniforms.uSunDir.value.set(
        Math.cos(sunAz) * Math.cos(sunEl),
        Math.sin(sunEl),
        Math.sin(sunAz) * Math.cos(sunEl)
      );

      const uScroll = scrollProgress(window.scrollY);
      evalCatmullRom(uScroll);
      const camLerp = poseInitialized ? damp(3.2, dt) : 1;
      poseInitialized = true;
      for (let k = 0; k < WAYPOINT_COUNT; k++) {
        smoothPose[k] += (targetPose[k] - smoothPose[k]) * camLerp;
      }

      uniforms.uDim.value += (smoothPose[7] + (dimForm ? 0.14 : 0) - uniforms.uDim.value) * damp(4, dt);

      const topThree = rowsNow.slice(0, 3);
      const rowMap = new Map(rowsNow.map((r) => [r.id, r]));
      const activeId = curFocus && rowMap.has(curFocus) ? curFocus : topThree[0]?.id ?? null;

      pinSlots[0].id = topThree[0]?.id ?? '';
      pinSlots[1].id = topThree[1]?.id ?? '';
      pinSlots[2].id = topThree[2]?.id ?? '';
      pinSlots[3].id =
        curFocus && !topThree.some((r) => r.id === curFocus) && rowMap.has(curFocus) ? curFocus : '';

      const hillVec = uniforms.uHill.value;
      const posLerp = damp(2.6, dt);
      const visLerp = damp(5, dt);

      for (let i = 0; i < pinCount; i++) {
        const slot = pinSlots[i];
        const row = slot.id ? rowMap.get(slot.id) : undefined;
        const targetAmt = row ? (i === 0 || i === 3 ? 1 : smoothPose[8]) : 0;

        if (row) {
          const tx = row.x + Math.sin(timeSec * 0.09 + i * 2.1 + 1) * 0.22;
          const tz = row.z + Math.sin(timeSec * 0.067 + i * 1.3) * 0.2;
          if (!slot.placed) {
            slot.x = tx;
            slot.z = tz;
            slot.placed = true;
          }
          slot.x += (tx - slot.x) * posLerp;
          slot.z += (tz - slot.z) * posLerp;
        }

        const isHot = row && row.id === activeId ? 1 : 0;
        if (isHot) activeSlotIdx = i;

        slot.amt += (targetAmt - slot.amt) * visLerp;
        slot.hot += (isHot - slot.hot) * visLerp;
        slot.size += ((isHot ? 1 : 0.62) - slot.size) * visLerp;
        slot.y = totalHeightIknCpu(slot.x, slot.z, hillVec.x, hillVec.y, uniforms.uHillAmp.value) + 0.06;

        pinPos.setXYZ(i, slot.x, slot.y, slot.z);
        pinSize.setX(i, slot.size);
        pinAmt.setX(i, slot.amt);
        pinHot.setX(i, slot.hot);

        const stemH = STEM_HEIGHT * (0.55 + 0.45 * slot.hot);
        stemPos.setXYZ(i * 2, slot.x, slot.y, slot.z);
        stemPos.setXYZ(i * 2 + 1, slot.x, slot.y + stemH, slot.z);

        const cr = lerp(fgVec.x * 0.55, accentVec.x * 0.92, slot.hot) * slot.amt;
        const cg = lerp(fgVec.y * 0.55, accentVec.y * 0.92, slot.hot) * slot.amt;
        const cb = lerp(fgVec.z * 0.55, accentVec.z * 0.92, slot.hot) * slot.amt;
        stemCol.setXYZ(i * 2, cr, cg, cb);
        stemCol.setXYZ(i * 2 + 1, cr * 0.15, cg * 0.15, cb * 0.15);
      }

      pinPos.needsUpdate = true;
      pinSize.needsUpdate = true;
      pinAmt.needsUpdate = true;
      pinHot.needsUpdate = true;
      stemPos.needsUpdate = true;
      stemCol.needsUpdate = true;

      const activeSlot = pinSlots[activeSlotIdx];
      const pitch = smoothPose[0] + ptrState.ny * 0.025;
      const yaw = smoothPose[1] + ptrState.nx * 0.05;
      const dist = baseDist * smoothPose[2];

      lookAtTarget.set(
        lerp(smoothPose[3], activeSlot.x, smoothPose[6]),
        lerp(smoothPose[4], activeSlot.y, smoothPose[6]),
        lerp(smoothPose[5], activeSlot.z, smoothPose[6])
      );

      camera.position.set(
        lookAtTarget.x + dist * Math.sin(yaw) * Math.cos(pitch),
        lookAtTarget.y + dist * Math.sin(pitch),
        lookAtTarget.z + dist * Math.cos(yaw) * Math.cos(pitch)
      );
      camera.position.y = Math.max(
        camera.position.y,
        baseHeightIknCpu(camera.position.x, camera.position.z) + 1.4
      );
      camera.lookAt(lookAtTarget);
      camera.updateMatrixWorld();

      uniforms.uFade.value.set(dist + 8, dist + 34);

      const hillLerp = damp(9, dt);
      ndc.set(ptrState.rx, ptrState.ry);
      raycaster.setFromCamera(ndc, camera);
      const ro = raycaster.ray.origin;
      const rd = raycaster.ray.direction;
      if (rd.y < -0.02) {
        let estY = 0;
        for (let iter = 0; iter < 3; iter++) {
          const tRay = (estY - ro.y) / rd.y;
          hitPt.set(ro.x + rd.x * tRay, estY, ro.z + rd.z * tRay);
          estY = baseHeightIknCpu(hitPt.x, hitPt.z);
        }
        hillTarget.set(
          clamp(hitPt.x, -IKN_TERRAIN.extentX + 2, IKN_TERRAIN.extentX - 2),
          clamp(hitPt.z, -IKN_TERRAIN.extentZ + 2, IKN_TERRAIN.extentZ - 2)
        );
      }
      hillVec.x += (hillTarget.x - hillVec.x) * hillLerp;
      hillVec.y += (hillTarget.y - hillVec.y) * hillLerp;
      uniforms.uHillAmp.value += (1 - uniforms.uHillAmp.value) * damp(2.2, dt);

      const qFrac = clamp((quality - 0.5) / 0.5, 0, 1);
      groundPtsGeo.setDrawRange(0, Math.floor(totalGroundPts * (0.45 + 0.55 * qFrac)));
      cityPtsGeo.setDrawRange(0, Math.floor(totalCityPts * (0.6 + 0.4 * qFrac)));

      projPt.set(activeSlot.x, activeSlot.y + STEM_HEIGHT, activeSlot.z).project(camera);
      const sx = (projPt.x * 0.5 + 0.5) * sizeW;
      const sy = (-projPt.y * 0.5 + 0.5) * sizeH;

      if (timeSec - lastHudUpdate > 0.06 || timeSec === 0) {
        lastHudUpdate = timeSec;
        const hx = hillVec.x;
        const hz = hillVec.y;
        const hh = totalHeightIknCpu(hx, hz, hx, hz, uniforms.uHillAmp.value);
        const dHx = totalHeightIknCpu(hx + 0.08, hz, hx, hz, uniforms.uHillAmp.value) - hh;
        const dHz = totalHeightIknCpu(hx, hz + 0.08, hx, hz, uniforms.uHillAmp.value) - hh;
        const gradeDeg = Math.atan(Math.hypot(dHx, dHz) / 0.08) * (180 / Math.PI) * 0.45;
        const modeIdx = clamp(Math.round(uScroll), 0, VIEW_MODES.length - 1);
        const viewLabel =
          VIEW_MODES[modeIdx] + ((modeIdx === 4 || modeIdx === 5) && activeId ? ` ${activeId}` : '');

        if (latRef.current) latRef.current.textContent = formatLat(hz);
        if (lonRef.current) lonRef.current.textContent = formatLon(hx);
        if (elevRef.current) elevRef.current.textContent = formatElev(hh);
        if (gradeRef.current) gradeRef.current.textContent = `${gradeDeg.toFixed(1)}°`;
        if (viewRef.current) viewRef.current.textContent = viewLabel;

        const activeRow = activeId ? rowMap.get(activeId) : undefined;
        if (activeRow) {
          if (tagIdRef.current) {
            tagIdRef.current.textContent = `${activeRow.id} · ${activeRow.name.toUpperCase()}`;
          }
          if (tagScoreRef.current) {
            const pTxt = activeRow.ice
              ? `ICE ${activeRow.ice}K`
              : activeRow.hot
                ? `HOT ${activeRow.hot}K`
                : `${activeRow.price ?? 0}K`;
            tagScoreRef.current.textContent = `SCORE ${activeRow.score || '–'} · ${pTxt}`;
          }
          if (tagCoordRef.current) {
            tagCoordRef.current.textContent = `${formatLat(activeSlot.z)}  ${formatLon(activeSlot.x)}`;
          }
        }

        const tagEl = tagRef.current;
        const tagBodyEl = tagBodyRef.current;
        if (tagEl && tagBodyEl && activeRow) {
          const flip = sx > sizeW - 220;
          const bw = tagBodyEl.offsetWidth || 150;
          const bh = tagBodyEl.offsetHeight || 52;
          const bx = flip ? sx - 14 - bw : sx + 14;
          const by = sy - 6 - bh;
          const hudRect = coordsRef.current?.getBoundingClientRect();
          const hitsHud =
            !!hudRect &&
            bx < hudRect.right + 8 &&
            bx + bw > hudRect.left - 8 &&
            by < hudRect.bottom + 8 &&
            by + bh > hudRect.top - 8;

          tagVisible =
            !hitsHud &&
            projPt.z < 1 &&
            isClearPoint(sx, sy) &&
            isClearPoint(bx + 2, by + 2) &&
            isClearPoint(bx + bw - 2, by + 2) &&
            isClearPoint(bx + 2, by + bh - 2) &&
            isClearPoint(bx + bw - 2, by + bh - 2) &&
            isClearPoint(bx + bw / 2, by + bh / 2);

          tagEl.classList.toggle('flip', flip);
        } else {
          tagVisible = false;
        }
      }

      if (tagRef.current) {
        tagRef.current.style.opacity = tagVisible ? '1' : '0';
        tagRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }

      renderer.render(scene, camera);
    };

    staticRedrawRef.current = () => {
      if (reducedMotion) renderFrame(0, 0);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      measureAnchors();
      if (reducedMotion) renderFrame(0, 0);
    });
    resizeObserver.observe(document.body);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      lastTime = performance.now();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', updateHudPosition, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    let rafId = 0;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!tabVisible) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const ms = dt * 1000;
      if (ms > 26) {
        slowFrames++;
        fastFrames = 0;
      } else if (ms < 14) {
        fastFrames++;
        slowFrames = Math.max(0, slowFrames - 1);
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }
      const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (slowFrames > 60 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.5);
        quality = Math.max(0.5, quality - 0.25);
        slowFrames = 0;
        resize();
      } else if (fastFrames > 240 && dpr < maxDpr) {
        dpr = Math.min(maxDpr, dpr + 0.5);
        quality = Math.min(1, quality + 0.25);
        fastFrames = 0;
        resize();
      }

      renderFrame(now / 1000, dt);
    };

    if (reducedMotion) {
      requestAnimationFrame(() => renderFrame(0, 0));
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      staticRedrawRef.current = null;
      cancelAnimationFrame(rafId);
      if (swapTimer) clearTimeout(swapTimer);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', updateHudPosition);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      groundPtsGeo.dispose();
      groundPtsMat.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      cityPtsGeo.dispose();
      cityPtsMat.dispose();
      cityLinesGeo.dispose();
      cityLinesMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="ikn-stage" aria-hidden="true" />

      {/* Live KIPP IKN Map Coordinates HUD */}
      <aside
        ref={coordsRef}
        className={`ikn-telemetry ${hasOrder ? 'has-dock' : ''}`}
        id="ikn-telemetry"
        aria-label="KIPP IKN Nusantara terrain coordinates under the pointer"
      >
        <div className="ikn-telemetry-grid">
          <span className="k">LAT</span>
          <span className="v" ref={latRef}>
            0.9667° S
          </span>
          <span className="k">LON</span>
          <span className="v" ref={lonRef}>
            116.7000° E
          </span>
          <span className="k">ELEV</span>
          <span className="v" ref={elevRef}>
            84 M
          </span>
          <span className="k">GRADE</span>
          <span className="v" ref={gradeRef}>
            0.0°
          </span>
          <span className="k">VIEW</span>
          <span className="v v-view" ref={viewRef}>
            KIPP IKN
          </span>
        </div>
      </aside>

      {/* Screen-Projected 3D Terrain Beacon Callout */}
      <div ref={tagRef} className="beacon-callout" id="beacon-callout" aria-hidden="true">
        <span className="tag-line" />
        <span ref={tagBodyRef} className="tag-body">
          <b ref={tagIdRef}>N-03 · MONT BLANC</b>
          <i ref={tagScoreRef}>SCORE 97 · ICE 28K</i>
          <em ref={tagCoordRef}>0.9667° S  116.7000° E</em>
        </span>
      </div>
    </>
  );
}
