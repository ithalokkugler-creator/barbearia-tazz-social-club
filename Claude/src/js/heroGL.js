// WebGL do hero: a foto real do salão começa no escuro e os spots/pendentes
// acendem um a um (posições medidas na foto). Poeira flutua só dentro dos
// feixes de luz, e o cursor é uma lanterna quente com um leve "calor" no ar.
import * as THREE from 'three';
import { gsap } from './core.js';

// Fontes de luz na foto (px na imagem 1360×766): x, y, tipo (0 = spot de trilho, 1 = pendente)
const IMG_W = 1360, IMG_H = 766;
const SPOTS = [
  [175, 58, 0],
  [348, 170, 1],
  [556, 196, 1],
  [652, 140, 0],
  [908, 88, 0],
  [1062, 70, 0],
  [1176, 236, 1],
];
const N = SPOTS.length;

const COMMON = /* glsl */ `
  uniform vec2 uRes;
  uniform vec2 uImg;
  uniform float uSpot[${N}];
  uniform vec3 uSpotPos[${N}];
  vec2 coverUv(vec2 uv) {
    float rs = uRes.x / uRes.y;
    float ri = uImg.x / uImg.y;
    vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (uv - 0.5) * s + 0.5;
  }
  // luz total dos cones num ponto da imagem (p: x 0-1, y 0-1 a partir do topo)
  float conesAt(vec2 p, out float glow) {
    float aspect = uImg.x / uImg.y;
    float light = 0.0;
    glow = 0.0;
    for (int i = 0; i < ${N}; i++) {
      vec3 s = uSpotPos[i];
      float on = uSpot[i];
      vec2 q = p - s.xy;
      q.x *= aspect;
      float below = q.y;
      bool pend = s.z > 0.5;
      float spread = pend ? 0.62 : 0.34;
      float len = pend ? 0.62 : 0.95;
      float w = 0.012 + max(below, 0.0) * spread;
      float cone = smoothstep(w, w * 0.1, abs(q.x)) * smoothstep(0.0, 0.025, below) * smoothstep(len, 0.0, below);
      light += cone * (pend ? 0.75 : 0.55) * on;
      glow += exp(-dot(q, q) / (pend ? 0.0016 : 0.0007)) * on;
    }
    return light;
  }
`;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uMouse;
  uniform float uMouseOn;
  uniform float uTime;
  uniform float uScroll;
  uniform float uAvg;
  varying vec2 vUv;
  ${COMMON}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec2 d = (vUv - uMouse) * vec2(uRes.x / uRes.y, 1.0);
    float ml = smoothstep(0.36, 0.0, length(d)) * uMouseOn;
    vec2 off = (vec2(noise(vUv * 16.0 + uTime * 0.7), noise(vUv * 16.0 + 9.0 - uTime * 0.6)) - 0.5) * 0.006 * ml;
    vec2 iuv = coverUv(vUv) + off;
    vec3 tex = texture2D(uTex, iuv).rgb;
    vec2 p = vec2(iuv.x, 1.0 - iuv.y);
    float glow;
    float light = conesAt(p, glow);
    float lit = clamp(light + ml * 0.9, 0.0, 1.0);
    vec3 dark = tex * 0.26;
    dark = mix(dark, vec3(dot(dark, vec3(0.299, 0.587, 0.114))), 0.3);
    vec3 warm = tex * vec3(1.14, 1.03, 0.9);
    vec3 col = mix(dark, warm, lit);
    col += tex * 0.16 * uAvg;                      // a casa inteira ganha um pouco de luz
    col += vec3(1.0, 0.8, 0.52) * glow * 0.85;      // brilho das lâmpadas
    col += vec3(1.0, 0.78, 0.45) * ml * 0.035;
    vec2 v = vUv - 0.5;
    col *= 1.0 - dot(v, v) * 0.85;
    col *= 1.0 - uScroll * 0.55;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DUST_VERT = /* glsl */ `
  attribute vec3 aSeed;
  uniform float uTime;
  uniform float uPixel;
  uniform vec2 uMouse;
  uniform float uMouseOn;
  varying float vA;
  ${COMMON}
  void main() {
    float t = uTime * (0.012 + aSeed.z * 0.02);
    vec2 pos;
    pos.y = mod(aSeed.y + t, 2.0) - 1.0;
    pos.x = aSeed.x + sin(uTime * 0.25 + aSeed.z * 12.0) * 0.03;
    vec2 uv = pos * 0.5 + 0.5;
    vec2 iuv = coverUv(uv);
    float glow;
    float light = conesAt(vec2(iuv.x, 1.0 - iuv.y), glow);
    vec2 d = (uv - uMouse) * vec2(uRes.x / uRes.y, 1.0);
    float ml = smoothstep(0.3, 0.0, length(d)) * uMouseOn;
    vA = clamp(light * 1.3 + ml * 0.8, 0.0, 1.0) * (0.25 + aSeed.z * 0.55);
    gl_PointSize = (1.2 + aSeed.z * 2.4) * uPixel;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

const DUST_FRAG = /* glsl */ `
  precision highp float;
  varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r) * vA;
    gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a, a);
  }
`;

export function createHeroGL(canvas, src, onReady) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTex: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImg: { value: new THREE.Vector2(IMG_W, IMG_H) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uMouseOn: { value: 0 },
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uAvg: { value: 0 },
    uPixel: { value: dpr },
    uSpot: { value: new Array(N).fill(0) },
    uSpotPos: { value: SPOTS.map(([x, y, t]) => new THREE.Vector3(x / IMG_W, y / IMG_H, t)) },
  };

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false })
  );
  scene.add(plane);

  // Poeira: 700 partículas que só aparecem dentro dos feixes de luz
  const COUNT = 420;
  const seeds = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    seeds[i * 3] = Math.random() * 2 - 1;
    seeds[i * 3 + 1] = Math.random() * 2;
    seeds[i * 3 + 2] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms, vertexShader: DUST_VERT, fragmentShader: DUST_FRAG,
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  // Tamanho
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Mouse
  const target = { x: 0.5, y: 0.5, on: 0 };
  const hero = canvas.closest('.hero');
  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    target.x = (e.clientX - r.left) / r.width;
    target.y = 1 - (e.clientY - r.top) / r.height;
    target.on = e.clientY >= r.top && e.clientY <= r.bottom ? 1 : 0;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => (target.on = 0));

  // Render só quando o hero está visível
  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);

  let ready = false;
  new THREE.TextureLoader().load(src, (tex) => {
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    uniforms.uTex.value = tex;
    uniforms.uImg.value.set(tex.image.width, tex.image.height);
    ready = true;
    renderer.render(scene, camera);
    requestAnimationFrame(() => onReady?.());
  });

  const tick = (time) => {
    if (!ready || !visible || document.hidden) return;
    uniforms.uTime.value = time;
    const m = uniforms.uMouse.value;
    m.x += (target.x - m.x) * 0.08;
    m.y += (target.y - m.y) * 0.08;
    uniforms.uMouseOn.value += (target.on - uniforms.uMouseOn.value) * 0.06;
    const s = uniforms.uSpot.value;
    uniforms.uAvg.value = s.reduce((a, b) => a + b, 0) / N;
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  return {
    lightsOn() {
      const s = uniforms.uSpot.value;
      const order = [4, 0, 2, 5, 1, 3, 6];
      order.forEach((idx, k) => {
        const proxy = { v: 0 };
        gsap.to(proxy, {
          keyframes: [
            { v: 1, duration: 0.05 }, { v: 0.1, duration: 0.07 }, { v: 0.85, duration: 0.05 },
            { v: 0.3, duration: 0.06 }, { v: 1, duration: 0.25 },
          ],
          delay: 0.1 + k * 0.17,
          ease: 'none',
          onUpdate: () => (s[idx] = proxy.v),
        });
      });
    },
    setScroll(p) { uniforms.uScroll.value = p; },
  };
}
