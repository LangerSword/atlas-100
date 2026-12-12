// 081–100 — three.js mechanics
export const list = [
{
  n: 81, slug: 'terrain-flyover', title: 'Terrain Flyover', blurb: 'A noise field becomes ground. The fog decides how far ahead you can see.',
  tags: ['three', 'shader', 'terrain'], pal: ['#141A17', '#E3EAE0', '#9DB3A2', '#CBB894'], pair: 'gs', chrome: 'side', kind: '3d',
  script: `
const TV = \`
uniform float uT;
varying float vH;
varying vec3 vN;
varying float vD;
float hs(vec2 p){ return fract(sin(dot(p, vec2(41.37, 289.13))) * 43758.5453); }
float nz(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x);
  float b = mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x);
  return mix(a, b, f.y);
}
float ht(vec2 p){
  vec2 q = p * 0.036 + vec2(0.0, uT * 0.1);
  float v = 0.0, a = 1.0;
  for (int i = 0; i < 4; i++) { v += nz(q) * a; q *= 2.03; a *= 0.5; }
  float f = v / 1.87;
  float rid = 1.0 - abs(nz(q * 3.7) * 2.0 - 1.0);
  return (f * f * 0.95 + f * 0.3) * 7.6 - 2.2 + rid * 0.55;
}
void main(){
  float e = 0.7;
  vec2 q = position.xz;
  float h0 = ht(q);
  float hx = ht(q + vec2(e, 0.0));
  float hz = ht(q + vec2(0.0, e));
  vN = normalize(vec3(-(hx - h0) / e, 1.0, -(hz - h0) / e));
  vH = h0;
  vec4 mv = modelViewMatrix * vec4(position.x, h0, position.z, 1.0);
  vD = -mv.z;
  gl_Position = projectionMatrix * mv;
}\`;
const TF = \`
uniform vec3 uFog, uLow, uHigh, uSun;
varying float vH;
varying vec3 vN;
varying float vD;
void main(){
  vec3 col = mix(uLow, uHigh, smoothstep(-2.2, 4.8, vH));
  float lam = clamp(dot(normalize(vN), uSun), 0.0, 1.0);
  col *= 0.46 + 1.0 * lam;
  float fg = 1.0 - exp(-pow(vD * 0.024, 1.7));
  gl_FragColor = vec4(mix(col, uFog, clamp(fg, 0.0, 1.0)), 1.0);
}\`;
const NN = 110, SZ = 170, vp = [], ix = [];
for (let j = 0; j <= NN; j++) for (let i = 0; i <= NN; i++) vp.push((i / NN - 0.5) * SZ, 0, (j / NN - 0.5) * SZ);
for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) { const a = j * (NN + 1) + i; ix.push(a, a + NN + 1, a + 1, a + 1, a + NN + 1, a + NN + 2); }
const TG = new THREE.BufferGeometry();
TG.setAttribute('position', new THREE.Float32BufferAttribute(vp, 3));
TG.setIndex(ix);
const TU = {
  uT: { value: 0 }, uFog: { value: C('#141A17') }, uLow: { value: C('#4C5A47') },
  uHigh: { value: C('#DCE0C6') }, uSun: { value: new THREE.Vector3(-0.54, 0.52, 0.46).normalize() },
};
scene.add(new THREE.Mesh(TG, new THREE.ShaderMaterial({ vertexShader: TV, fragmentShader: TF, uniforms: TU })));
scene.background = C('#141A17');
camera.position.set(0, 3.4, 10);
function draw(t, dt) {
  TU.uT.value = t;
  camera.position.x = lerp(camera.position.x, P.nx * 4.2, 0.05);
  camera.position.y = lerp(camera.position.y, 4.2 + P.ny * 2.2, 0.05);
  camera.lookAt(camera.position.x * 0.35, 1.4 + P.ny * 0.5, -30);
  camera.rotation.z = -P.nx * 0.07;
}`,
},
{
  n: 82, slug: 'brick-tower', title: 'Brick Tower', blurb: 'Two hundred bricks fall into a tower, hold for a breath, then rebuild.',
  tags: ['three', 'instancing', 'animation'], pal: ['#0C0B16', '#F4F1EA', '#FF6B3C', '#3F7DFF'], pair: 'gs', chrome: 'bar', kind: '3d',
  script: `
const AU = Math.PI * 2;
const CA = C('#FF6B3C'), CB = C('#3F7DFF'), CC = C('#F4F1EA'), CD = C('#2A2740');
const bricks = [];
const geo = new THREE.BoxGeometry(0.46, 0.26, 0.46);
const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.12, flatShading: true });
const mesh = new THREE.InstancedMesh(geo, mat, 360);
mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(mesh);
const grp = new THREE.Group(); scene.add(grp);
scene.background = C('#0C0B16'); scene.fog = new THREE.FogExp2('#0C0B16', 0.035);
scene.add(new THREE.HemisphereLight('#8892C0', '#0C0B16', 1.5));
const key = new THREE.DirectionalLight('#FFF1E2', 2.4); key.position.set(3, 6, 4); scene.add(key);
const rim = new THREE.PointLight('#3F7DFF', 26, 14); rim.position.set(-3, 0.6, -3); scene.add(rim);
camera.position.set(0, 1.9, 9.6); camera.lookAt(0, 0.75, 0);
const dummy = new THREE.Object3D();
let cyc = 0, span = 0;
function stack() {
  bricks.length = 0;
  const levels = 22;
  for (let y = 0; y < levels; y++) {
    const n = 9 + (y % 3);
    const rad = 2.05 - y * 0.062 + 0.16 * Math.sin(y * 0.4);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * AU * 0.78 + y * 0.34;
      const odd = (y + k) % 11 === 0;
      bricks.push({
        x: Math.cos(a) * rad, y: y * 0.25 - 2.1, z: Math.sin(a) * rad,
        rot: a, d: y * 0.2 - 1.6 + rnd(0.25), col: odd ? CC : (y % 2 ? CA : CB),
      });
    }
  }
  span = levels * 0.2 + 6.2;
  mesh.count = bricks.length;
  bricks.forEach((b, i) => mesh.setColorAt(i, b.col || CD));
  mesh.instanceColor.needsUpdate = true;
}
function draw(t, dt) {
  const tt = t - cyc;
  if (tt > span) { cyc = t; }
  const k = t - cyc;
  for (let i = 0; i < bricks.length; i++) {
    const b = bricks[i];
    const p = cl((k - b.d) / 0.62, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    const fall = (1 - p) * (1 - p) * 1.7;
    const pop = p < 0.001 ? 0.001 : 0.55 + 0.45 * e;
    dummy.position.set(b.x, b.y + fall, b.z);
    dummy.rotation.set(b.rot * (1 - p) * 0.6, b.rot + (1 - p) * 4.0, (1 - p) * 0.9);
    dummy.scale.setScalar(pop);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  grp.rotation.y = Math.sin(t * 0.22) * 0.5 + P.nx * 0.7;
  grp.rotation.x = -P.ny * 0.18;
  grp.rotation.z = Math.sin(t * 0.17) * 0.04;
  rim.position.set(Math.sin(t * 0.8) * 3.4, 0.4 + Math.sin(t * 0.5), Math.cos(t * 0.8) * 3.4);
}
stack();
__init = function () { stack(); };`,
},
{
  n: 83, slug: 'point-sphere', title: 'Dot Sphere', blurb: 'Fourteen thousand points on a sphere. Touch it and the surface shivers.',
  tags: ['three', 'points', 'quiet'], pal: ['#EFEDE7', '#141414', '#8C8579', '#B4552D'], pair: 'sg', chrome: 'corner', kind: '3d',
  script: `
scene.background = C('#EFEDE7');
const AU = Math.PI * 2;
const NUM = 14000;
const rp = new Float32Array(NUM * 3), ph = new Float32Array(NUM);
const ga = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < NUM; i++) {
  const y = 1 - (i / (NUM - 1)) * 2;
  const rr = Math.sqrt(Math.max(0, 1 - y * y));
  const a = ga * i;
  rp[i * 3] = Math.cos(a) * rr; rp[i * 3 + 1] = y; rp[i * 3 + 2] = Math.sin(a) * rr;
  ph[i] = rnd(AU);
}
const PG = new THREE.BufferGeometry();
PG.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
PG.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1));
const U = { uT: { value: 0 }, uKick: { value: 0 }, uPx: { value: 16 }, uCol: { value: C('#141414') }, uAcc: { value: C('#B4552D') } };
const PV = \`
uniform float uT, uKick, uPx;
attribute float aPh;
varying float vS;
varying float vK;
void main(){
  vec3 d = normalize(position);
  float ripple = sin(d.y * 16.0 + uT * 1.2 + aPh * 0.12) * 0.018;
  float punch = uKick * sin(6.2831 * (1.0 - abs(d.y)) * 2.5 - uT * 3.2) * 0.1;
  vec4 mv = modelViewMatrix * vec4(d * (2.15 + ripple + punch), 1.0);
  vS = smoothstep(-0.7, 0.9, dot(d, normalize(vec3(-0.5, 0.75, 0.6))));
  vK = uKick;
  gl_PointSize = uPx / -mv.z * (0.75 + 0.5 * vS);
  gl_Position = projectionMatrix * mv;
}\`;
const PF = \`
uniform vec3 uCol, uAcc;
varying float vS;
varying float vK;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.35, d);
  vec3 col = mix(uCol, uAcc, clamp(vK * 1.4 - vS * 0.2, 0.0, 1.0));
  gl_FragColor = vec4(col, a * (0.2 + 0.8 * vS));
}\`;
const pts = new THREE.Points(PG, new THREE.ShaderMaterial({
  uniforms: U, vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false,
}));
scene.add(pts);
const ring = new THREE.LineLoop(
  new THREE.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, i) => new THREE.Vector3(Math.cos(i / 128 * AU) * 2.55, 0, Math.sin(i / 128 * AU) * 2.55))),
  new THREE.LineBasicMaterial({ color: C('#8C8579'), transparent: true, opacity: 0.5 })
);
ring.rotation.x = 0.42;
scene.add(ring);
let kick = 0, spin = 0;
__pd = function () { kick = 1; };
function draw(t, dt) {
  kick = Math.max(0, kick - dt * 0.75);
  U.uT.value = t; U.uKick.value = kick;
  U.uPx.value = Math.min(2, window.devicePixelRatio || 1) * (H * 0.052);
  spin += dt * 0.06;
  pts.rotation.y = lerp(pts.rotation.y, spin + P.nx * 1.3, 0.07);
  pts.rotation.x = lerp(pts.rotation.x, -P.ny * 0.9, 0.07);
  ring.rotation.y = pts.rotation.y * 0.4;
  camera.position.z = 6 - kick * 0.35;
}`,
},
{
  n: 84, slug: 'wire-tunnel', title: 'Wire Tunnel', blurb: 'Forty rings, one line buffer. Steer with the cursor and it turns to follow.',
  tags: ['three', 'lines', 'motion'], pal: ['#15021F', '#F7EBFF', '#FF2D95', '#22E0FF'], pair: 'ms', chrome: 'bar', kind: '3d',
  script: `
const AU = Math.PI * 2;
scene.background = C('#15021F'); scene.fog = new THREE.FogExp2('#15021F', 0.052);
const RINGS = 44, SIDES = 18, LEN = 62, STEP = LEN / RINGS;
const SEG = RINGS * SIDES + (RINGS - 1) * (SIDES / 2);
const pos = new Float32Array(SEG * 6), col = new Float32Array(SEG * 6);
const cA = C('#FF2D95'), cB = C('#22E0FF'), cW = C('#F7EBFF');
for (let r = 0; r < RINGS; r++) {
  for (let s = 0; s < SIDES; s++) {
    const i = (r * SIDES + s) * 6;
    const c = r % 3 === 0 ? cW : (r % 2 ? cA : cB);
    col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b;
    col[i + 3] = c.r; col[i + 4] = c.g; col[i + 5] = c.b;
  }
  if (r < RINGS - 1) for (let s = 0; s < SIDES / 2; s++) {
    const i = (RINGS * SIDES + r * (SIDES / 2) + s) * 6;
    const c = s % 2 ? cB : cA;
    for (let k = 0; k < 2; k++) { col[i + k * 3] = c.r; col[i + k * 3 + 1] = c.g; col[i + k * 3 + 2] = c.b; }
  }
}
const LG = new THREE.BufferGeometry();
LG.setAttribute('position', new THREE.BufferAttribute(pos, 3));
LG.setAttribute('color', new THREE.BufferAttribute(col, 3));
const line = new THREE.LineSegments(LG, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92 }));
line.frustumCulled = false;
scene.add(line);
let boost = 0, sx = 0, sy = 0;
__pd = function () { boost = 1; };
function draw(t, dt) {
  boost = Math.max(0, boost - dt * 1.1);
  const sp = 15 + boost * 26;
  const a = LG.attributes.position.array;
  sx = lerp(sx, P.nx * 1.1, 0.06); sy = lerp(sy, P.ny * 0.7, 0.06);
  const shift = (t * sp) % LEN;
  let o = 0;
  for (let r = 0; r < RINGS; r++) {
    const z = 2.4 - ((r * STEP + shift) % LEN);
    const tw = z * 0.085 + t * 0.3;
    const rad = 1.9 + 0.42 * Math.sin(z * 0.13 + t * 0.7) + boost * 0.35;
    const ox = Math.sin(z * 0.11 + t * 0.5) * 0.42 + sx;
    const oy = Math.cos(z * 0.09 - t * 0.4) * 0.42 + sy;
    for (let s = 0; s <= SIDES; s++) {
      const an = (s / SIDES) * AU + tw;
      const x = ox + Math.cos(an) * rad, y = oy + Math.sin(an) * rad;
      if (s < SIDES) {
        a[o++] = x; a[o++] = y; a[o++] = z;
        const an2 = ((s + 1) / SIDES) * AU + tw;
        a[o++] = ox + Math.cos(an2) * rad; a[o++] = oy + Math.sin(an2) * rad; a[o++] = z;
      }
      if (r < RINGS - 1 && s < SIDES && s % 2 === 0) {
        const z2 = z - STEP;
        if (z2 < -LEN + 1.2) {
          a[o++] = x; a[o++] = y; a[o++] = z;
          a[o++] = x; a[o++] = y; a[o++] = z;
        } else {
          const rad2 = 1.9 + 0.42 * Math.sin(z2 * 0.13 + t * 0.7) + boost * 0.35;
          const ox2 = Math.sin(z2 * 0.11 + t * 0.5) * 0.42 + sx;
          const oy2 = Math.cos(z2 * 0.09 - t * 0.4) * 0.42 + sy;
          const tw2 = z2 * 0.085 + t * 0.3;
          a[o++] = x; a[o++] = y; a[o++] = z;
          a[o++] = ox2 + Math.cos(an + (tw2 - tw)) * rad2;
          a[o++] = oy2 + Math.sin(an + (tw2 - tw)) * rad2;
          a[o++] = z2;
        }
      }
    }
  }
  LG.attributes.position.needsUpdate = true;
  line.rotation.z = Math.sin(t * 0.25) * 0.16;
  camera.position.z = 6 - boost * 0.7;
}`,
},
{
  n: 85, slug: 'spiral-galaxy', title: 'Spiral Galaxy', blurb: 'Twenty-six thousand stars on two arms, each turning at its own speed.',
  tags: ['three', 'points', 'space'], pal: ['#05030D', '#F6EFE3', '#FFB86B', '#8B9BFF'], pair: 'gs', chrome: 'corner', kind: '3d',
  script: `
scene.background = C('#05030D');
const NUM = 26000;
const ap = new Float32Array(NUM * 3), aR = new Float32Array(NUM), aTh = new Float32Array(NUM);
const aY = new Float32Array(NUM), aS = new Float32Array(NUM), acol = new Float32Array(NUM * 3);
const cCore = C('#F6EFE3'), cArm = C('#FFB86B'), cEdge = C('#8B9BFF'), tmp = new THREE.Color();
for (let i = 0; i < NUM; i++) {
  const r = Math.pow(rnd(1), 0.62) * 5.6 + 0.06;
  const arm = i % 2;
  const jitter = rnd(0.5, -0.5) * Math.pow(r * 0.19, 1.05);
  const th = arm * Math.PI + r * 1.15 + jitter;
  aR[i] = r; aTh[i] = th;
  aY[i] = rnd(0.5, -0.5) * Math.exp(-r * 0.5) * 1.5 + rnd(0.08, -0.08);
  aS[i] = r < 0.5 ? rnd(2.6, 1.2) : rnd(1.5, 0.5);
  const k = cl(r / 5.6, 0, 1);
  tmp.copy(cCore).lerp(cArm, Math.min(1, k * 2.2)).lerp(cEdge, Math.max(0, k - 0.45) * 1.6);
  acol[i * 3] = tmp.r; acol[i * 3 + 1] = tmp.g; acol[i * 3 + 2] = tmp.b;
}
const GG = new THREE.BufferGeometry();
GG.setAttribute('position', new THREE.BufferAttribute(ap, 3));
GG.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
GG.setAttribute('aTh', new THREE.BufferAttribute(aTh, 1));
GG.setAttribute('aY', new THREE.BufferAttribute(aY, 1));
GG.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
GG.setAttribute('aCol', new THREE.BufferAttribute(acol, 3));
const GU = { uT: { value: 0 }, uSc: { value: 30 } };
const GV = \`
uniform float uT, uSc;
attribute float aR, aTh, aY, aS;
attribute vec3 aCol;
varying vec3 vC;
void main(){
  float ang = aTh + uT * 0.62 / (aR + 0.8);
  vec4 mv = modelViewMatrix * vec4(cos(ang) * aR, aY, sin(ang) * aR, 1.0);
  gl_PointSize = aS * uSc / -mv.z;
  vC = aCol;
  gl_Position = projectionMatrix * mv;
}\`;
const GF = \`
varying vec3 vC;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d);
  gl_FragColor = vec4(vC, a * a * 0.9);
}\`;
const gal = new THREE.Points(GG, new THREE.ShaderMaterial({
  uniforms: GU, vertexShader: GV, fragmentShader: GF, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false,
}));
gal.frustumCulled = false;
gal.rotation.x = -0.98;
scene.add(gal);
const halo = new THREE.Mesh(
  new THREE.SphereGeometry(0.13, 24, 16),
  new THREE.MeshBasicMaterial({ color: C('#F6EFE3'), transparent: true, opacity: 0.55 })
);
scene.add(halo);
let spin = 0;
function draw(t, dt) {
  GU.uT.value = t * (1 + (P.down ? 4 : 0));
  GU.uSc.value = Math.min(2, window.devicePixelRatio || 1) * (H * 0.075);
  spin += dt * 0.045;
  gal.rotation.y = spin + P.nx * 0.7;
  gal.rotation.x = lerp(gal.rotation.x, -0.98 + P.ny * 0.65, 0.07);
  halo.position.set(0, 0, 0);
  camera.position.z = 6.4;
}`,
},
{
  n: 86, slug: 'letter-cloud', title: 'Letter Cloud', blurb: 'Two hundred and forty letters orbit in a sphere and turn to face you.',
  tags: ['three', 'type', 'instancing'], pal: ['#F6F2E9', '#181C24', '#E2543A', '#2B6BE0'], pair: 'ms', chrome: 'corner', kind: '3d',
  script: `const AU = Math.PI * 2; scene.background = C('#F6F2E9');
const AT = document.createElement('canvas'); AT.width = 512; AT.height = 256; const ax = AT.getContext('2d');
ax.fillStyle = '#000'; ax.fillRect(0, 0, 512, 256);
ax.fillStyle = '#fff'; ax.font = 'bold 52px "JetBrains Mono", monospace'; ax.textAlign = 'center'; ax.textBaseline = 'middle';
const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ+-/012345';
for (let i = 0; i < 32; i++) ax.fillText(AB[i], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34);
const tex = new THREE.CanvasTexture(AT); tex.anisotropy = 4;
const NUM = 240, cInk = C('#181C24'), cRed = C('#E2543A'), cBlue = C('#2B6BE0');
const chars = new Float32Array(NUM), sizes = new Float32Array(NUM), cols = new Float32Array(NUM * 3), ltr = [];
for (let i = 0; i < NUM; i++) {
  const y = rnd(1, -1), a = rnd(AU), rr = Math.sqrt(1 - y * y), c = i % 17 === 0 ? cRed : (i % 23 === 0 ? cBlue : cInk);
  const r = 1.1 + Math.pow(rnd(1), 0.7) * 1.4; chars[i] = Math.floor(rnd(32)); sizes[i] = rnd(0.3, 0.11);
  cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  ltr.push({ d: new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr).normalize(), r, push: 0 });
}
const base = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = base.index;
geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
const aPos = new THREE.InstancedBufferAttribute(new Float32Array(NUM * 3), 3);
aPos.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aPos', aPos);
geo.setAttribute('aChar', new THREE.InstancedBufferAttribute(chars, 1));
geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(cols, 3));
geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(sizes, 1)); geo.instanceCount = NUM;
const LV = \`
uniform sampler2D uMap;
attribute vec3 aPos, aCol;
attribute float aChar, aSize;
varying vec2 vUv;
varying vec3 vC;
varying float vFade;
void main(){
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 wp = aPos + right * position.x * aSize + up * position.y * aSize;
  vUv = vec2((mod(aChar, 8.0) + uv.x) / 8.0, (3.0 - floor(aChar / 8.0) + uv.y) / 4.0);
  vC = aCol;
  vFade = clamp((length(aPos) - 1.1) / 2.6, 0.0, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}\`;
const LF = \`
uniform sampler2D uMap;
varying vec2 vUv;
varying vec3 vC;
varying float vFade;
void main(){
  if (texture2D(uMap, vUv).r < 0.42) discard;
  gl_FragColor = vec4(vC, 0.92 - vFade * 0.42);
}\`;
const cloud = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uMap: { value: tex } }, vertexShader: LV, fragmentShader: LF, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
cloud.frustumCulled = false; cloud.renderOrder = 2; scene.add(cloud);
const rr = [];
for (let i = 0; i < 96; i++) rr.push(new THREE.Vector3(Math.cos(i / 96 * AU) * 2.72, 0, Math.sin(i / 96 * AU) * 2.72));
const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rr), new THREE.LineBasicMaterial({ color: C('#2B6BE0'), transparent: true, opacity: 0.25 }));
ring.rotation.x = 0.35; scene.add(ring);
const vv = new THREE.Vector3();
function draw(t, dt) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(P.ny * 0.45, t * 0.16 + P.nx * 0.85, 0, 'YXZ'));
  ring.rotation.y = t * 0.16 + P.nx * 0.85;
  const arr = aPos.array;
  for (let i = 0; i < NUM; i++) {
    const L = ltr[i];
    vv.copy(L.d).applyQuaternion(q).multiplyScalar(L.r + L.push);
    const pr = vv.clone().project(camera);
    const near = pr.z < 1 ? cl(1 - Math.hypot(pr.x - P.nx, pr.y - P.ny) / 0.4, 0, 1) : 0;
    L.push = lerp(L.push, near * 1.5, 0.12);
    arr[i * 3] = vv.x; arr[i * 3 + 1] = vv.y; arr[i * 3 + 2] = vv.z;
  }
  aPos.needsUpdate = true;
  camera.position.z = 6.4;
  camera.lookAt(0, -0.55, 0);
}`,
},
{
  n: 87, slug: 'dusk-shell', title: 'Dusk Shell', blurb: 'One sphere, one shader. The sun sets where you point and the stars come out.',
  tags: ['three', 'shader', 'sky'], pal: ['#1C1026', '#FFEFE2', '#FF8A3D', '#5B4BFF'], pair: 'sg', chrome: 'side', kind: '3d',
  script: `
const AU = Math.PI * 2;
scene.background = C('#1C1026');
const SU = {
  uSun: { value: new THREE.Vector3(0.15, 0.02, -1).normalize() },
  uNight: { value: 0 }, uT: { value: 0 },
  uHor: { value: C('#FF8A3D') }, uZen: { value: C('#1B1440') },
  uMid: { value: C('#5B4BFF') }, uGround: { value: C('#160D1F') },
};
const SV = \`
varying vec3 vD;
void main(){
  vD = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}\`;
const SF = \`
uniform vec3 uSun, uHor, uZen, uMid, uGround;
uniform float uNight, uT;
varying vec3 vD;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nz(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main(){
  vec3 d = normalize(vD);
  float e = d.y;
  float up = clamp(e, 0.0, 1.0);
  vec3 sky = mix(uHor, uZen, pow(up, 0.42));
  sky = mix(sky, uMid, smoothstep(0.0, 0.55, up) * (1.0 - uNight * 0.35));
  sky = mix(sky, uGround, smoothstep(0.012, -0.06, e));
  float s = max(dot(d, uSun), 0.0);
  sky += uHor * pow(s, 6.0) * 0.45 * (1.0 - uNight * 0.6);
  sky += vec3(1.0, 0.86, 0.65) * pow(s, 260.0) * 1.9;
  sky += vec3(1.0, 0.95, 0.85) * smoothstep(0.99955, 0.99985, s) * 2.4;
  float cl = nz(vec2(d.x, d.z) * 3.4 / max(abs(e) + 0.09, 0.09) + vec2(uT * 0.02, 0.0));
  cl = smoothstep(0.45, 0.9, cl) * smoothstep(0.55, 0.02, abs(e - 0.07)) * (0.55 - uNight * 0.4) * smoothstep(-0.03, 0.04, e + 0.04);
  sky = mix(sky, mix(vec3(1.0, 0.45, 0.28), vec3(0.5, 0.3, 0.55), up), cl);
  vec2 sp = vec2(atan(d.z, d.x), asin(clamp(e, -1.0, 1.0))) * 26.0;
  vec2 ci = floor(sp), cf = fract(sp) - 0.5;
  float star = step(0.972, hs(ci)) * smoothstep(0.34, 0.0, length(cf));
  star *= smoothstep(0.02, 0.3, e) * (0.35 + 0.65 * uNight) * (0.7 + 0.3 * sin(uT * 2.2 + hs(ci + 3.0) * 30.0));
  sky += vec3(0.95, 0.96, 1.0) * star;
  gl_FragColor = vec4(sky, 1.0);
}\`;
scene.add(new THREE.Mesh(new THREE.SphereGeometry(70, 64, 40), new THREE.ShaderMaterial({ uniforms: SU, vertexShader: SV, fragmentShader: SF, side: THREE.BackSide })));
camera.position.set(0, 0, 0);
camera.rotation.order = 'YXZ';
let sunx = 0.2, suny = 0.02;
function draw(t, dt) {
  const drift = P.moved ? 0 : Math.sin(t * 0.09) * 0.25;
  sunx = lerp(sunx, P.nx * 0.85 + drift, 0.045);
  suny = lerp(suny, 0.03 + Math.max(0, P.ny) * 0.55 - Math.max(0, -P.ny) * 0.03, 0.045);
  SU.uSun.value.set(sunx, suny, -1).normalize();
  SU.uT.value = t;
  SU.uNight.value = lerp(SU.uNight.value, cl((P.ny + 0.4) / 0.8, 0, 1), 0.04);
  camera.rotation.y = lerp(camera.rotation.y, -P.nx * 0.65 - drift * 0.4, 0.05);
  camera.rotation.x = lerp(camera.rotation.x, P.ny * 0.3, 0.05);
}`,
},
{
  n: 88, slug: 'voxel-painter', title: 'Voxel Painter', blurb: 'Click the grid to stack cubes. When the plot is full it wipes itself clean.',
  tags: ['three', 'voxel', 'interactive'], pal: ['#101418', '#F0F4F8', '#FFC857', '#3DDC97'], pair: 'gs', chrome: 'bar', kind: '3d',
  script: `
scene.background = C('#101418'); scene.fog = new THREE.FogExp2('#101418', 0.05);
const CELLS = 11, SP = 0.62, CAP = CELLS * CELLS * 9; const hs = new Uint8Array(CELLS * CELLS);
const boxes = new THREE.BoxGeometry(SP * 0.94, SP * 0.94, SP * 0.94);
const bmat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1, flatShading: true });
const vox = new THREE.InstancedMesh(boxes, bmat, CAP); vox.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
vox.count = 0; scene.add(vox); scene.add(new THREE.HemisphereLight('#8FB4D8', '#0A0C10', 1.6));
const sun = new THREE.DirectionalLight('#FFF0D0', 2.2); sun.position.set(4, 8, 3); scene.add(sun);
const lp = [], half = (CELLS * SP) / 2;
for (let i = 0; i <= CELLS; i++) {
  const p = -half + i * SP; lp.push(-half, 0, p, half, 0, p, p, 0, -half, p, 0, half);
}
const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: C('#3DDC97'), transparent: true, opacity: 0.22 })));
const cur = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(SP, SP, SP)), new THREE.LineBasicMaterial({ color: C('#FFC857') }));
scene.add(cur);
const dummy = new THREE.Object3D(), rc = new THREE.Raycaster(), ndc = new THREE.Vector2(0, 0);
const planeY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
const cA = C('#FFC857'), cB = C('#3DDC97'), cC = C('#F0F4F8');
let used = 0, cool = 0, hx = 0, hz = 0, hover = false;
function seed() {
  for (let i = 0; i < CELLS * CELLS; i++) hs[i] = 0;
  used = 0; vox.count = 0;
  for (let ex = 0; ex < 4; ex++) for (let ez = 0; ez < 4; ez++) {
    if (ex + ez > 4) continue;
    push(3 + ex, 3 + ez, Math.max(1, 4 - ex - ez));
  }
}
function push(x, z, h) {
  if (x < 0 || z < 0 || x >= CELLS || z >= CELLS || used >= CAP) return;
  const i = z * CELLS + x;
  for (let k = hs[i]; k < h; k++) {
    dummy.position.set((x + 0.5) * SP - half, (k + 0.5) * SP, (z + 0.5) * SP - half);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    vox.setMatrixAt(used, dummy.matrix);
    vox.setColorAt(used, (k % 3 === 2) ? cC : (k % 2 ? cA : cB));
    used++;
  }
  hs[i] = h;
  vox.count = used;
  vox.instanceMatrix.needsUpdate = true;
  if (vox.instanceColor) vox.instanceColor.needsUpdate = true;
}
scene.add(new THREE.AmbientLight('#ffffff', 0.35));
camera.position.set(0, 5.2, 5.8);
function draw(t, dt) {
  camera.lookAt(0, 0.9, 0);
  camera.position.x = P.nx * 1.9;
  camera.position.y = 5.0 + P.ny * 1.6;
  camera.updateMatrixWorld();
  ndc.set(P.nx, P.ny);
  rc.setFromCamera(ndc, camera);
  hover = !!rc.ray.intersectPlane(planeY, hit);
  if (hover) {
    hx = cl(Math.floor((hit.x + half) / SP), 0, CELLS - 1);
    hz = cl(Math.floor((hit.z + half) / SP), 0, CELLS - 1);
    cur.position.set((hx + 0.5) * SP - half, (hs[hz * CELLS + hx] + 0.5) * SP, (hz + 0.5) * SP - half);
  }
  cur.visible = hover;
  cool -= dt;
  if (hover && P.down && cool < 0) {
    push(hx, hz, hs[hz * CELLS + hx] + 1);
    cool = 0.1;
  }
  if (used >= CAP - 4) { seed(); cool = 0.5; }
  vox.rotation.y = lerp(vox.rotation.y, P.nx * 0.18, 0.04);
}
seed();`,
},
{
  n: 89, slug: 'geometry-corridor', title: 'Geometry Corridor', blurb: 'No textures, only beams: eighteen modules of columns and lintels, endlessly recycled.',
  tags: ['three', 'architecture', 'quiet'], pal: ['#121110', '#EDE7DB', '#A79C8E', '#D9B98A'], pair: 'sg', chrome: 'side', kind: '3d',
  script: `
scene.background = C('#121110');
scene.fog = new THREE.FogExp2('#121110', 0.05);
const M = 18, GAP = 3.4, TOTAL = M * GAP;
const unit = new THREE.BoxGeometry(1, 1, 1);
const mat = new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0.02, flatShading: true });
const parts = new THREE.InstancedMesh(unit, mat, M * 6);
parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(parts);
const warm = C('#EDE7DB'), stone = C('#A79C8E'), sand = C('#D9B98A');
for (let i = 0; i < M; i++) {
  for (let k = 0; k < 6; k++) parts.setColorAt(i * 6 + k, k === 2 || k === 5 ? sand : (k < 2 ? warm : stone));
}
scene.add(new THREE.HemisphereLight('#5C544A', '#121110', 1.9));
const lamp = new THREE.PointLight('#FFE3B0', 9, 22); lamp.position.set(0, 2.6, -6); scene.add(lamp);
const fill = new THREE.DirectionalLight('#CFC4B2', 0.9); fill.position.set(-2, 3, 2); scene.add(fill);
camera.position.set(0, 1.55, 2.2);
const dummy = new THREE.Object3D();
function put(i, x, y, z, sx, sy, sz, rx) {
  dummy.position.set(x, y, z);
  dummy.scale.set(sx, sy, sz);
  dummy.rotation.set(0, rx || 0, 0);
  dummy.updateMatrix();
  parts.setMatrixAt(i, dummy.matrix);
}
function draw(t, dt) {
  for (let i = 0; i < M; i++) {
    const z = 3 - ((i * GAP + t * 3.6) % TOTAL);
    const wob = Math.sin(z * 0.3 + t * 0.6) * 0.06;
    const b = i * 6;
    put(b, -2.45 + wob, 1.55, z, 0.32, 3.1, 0.5);
    put(b + 1, 2.45 + wob, 1.55, z, 0.32, 3.1, 0.5);
    put(b + 2, 0, 3.18, z, 5.3, 0.26, 0.62);
    put(b + 3, 0, 0.015, z, 4.8, 0.03, 0.44);
    put(b + 4, -1.62 + wob, 2.62, z, 0.1, 0.5, 0.36);
    put(b + 5, 1.62 + wob, 2.62, z, 0.1, 0.5, 0.36);
  }
  parts.instanceMatrix.needsUpdate = true;
  camera.position.x = lerp(camera.position.x, P.nx * 0.95, 0.05);
  camera.position.y = lerp(camera.position.y, 1.55 + P.ny * 0.4, 0.05);
  camera.lookAt(camera.position.x * 0.5, 1.5 + P.ny * 0.5, -18);
  camera.rotation.z = -P.nx * 0.05;
  lamp.position.z = 3 - ((t * 3.6) % TOTAL);
}`,
},
{
  n: 90, slug: 'sine-lattice', title: 'Sine Lattice', blurb: 'Three hundred small cubes riding a field of two crossing sines. The cursor dents it.',
  tags: ['three', 'instancing', 'quiet'], pal: ['#0A0F16', '#D7E3F0', '#6F8FB5', '#AFC6DC'], pair: 'ms', chrome: 'bar', kind: '3d',
  script: `
scene.background = C('#0A0F16');
const COLS = 26, ROWS = 16, SP = 0.52, N = COLS * ROWS;
const geo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
const mat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.35, flatShading: true });
const lat = new THREE.InstancedMesh(geo, mat, N);
lat.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(lat);
const cLow = C('#6F8FB5'), cHigh = C('#D7E3F0'), cHot = C('#AFC6DC');
for (let i = 0; i < N; i++) lat.setColorAt(i, i % 11 === 0 ? cHot : (i % 3 ? cLow : cHigh));
scene.add(new THREE.HemisphereLight('#A9C3E0', '#0A0F16', 1.3));
const key = new THREE.DirectionalLight('#EAF2FF', 1.7); key.position.set(-3, 5, 4); scene.add(key);
const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(0, 0);
const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
const dummy = new THREE.Object3D();
let mark = -99, markZ = -99;
camera.position.set(0, 3.5, 5.4);
function draw(t, dt) {
  camera.lookAt(0, 0.15, -0.8);
  camera.updateMatrixWorld();
  ndc.set(P.nx, P.ny);
  rc.setFromCamera(ndc, camera);
  if (rc.ray.intersectPlane(pl, hit)) { mark = hit.x; markZ = hit.z; }
  const ox = -(COLS - 1) * SP / 2, oz = -(ROWS - 1) * SP / 2;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c;
    const x = ox + c * SP, z = oz + r * SP;
    let y = Math.sin(x * 0.62 + t * 1.1) * 0.34 + Math.cos(z * 0.55 - t * 0.85) * 0.3;
    const d = Math.hypot(x - mark, z - markZ);
    y -= Math.exp(-d * d * 0.9) * 0.85;
    y += Math.sin(t * 2.4 + i * 0.02) * 0.02;
    const s = 0.72 + y * 0.5;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(cl(s, 0.4, 1.5));
    dummy.rotation.set(y * 0.7, t * 0.2 + i, 0);
    dummy.updateMatrix();
    lat.setMatrixAt(i, dummy.matrix);
  }
  lat.instanceMatrix.needsUpdate = true;
  lat.rotation.y = lerp(lat.rotation.y, P.nx * 0.12, 0.05);
  camera.position.x = P.nx * 1.5;
  camera.position.y = 3.3 + P.ny * 1.0;
}`,
},
{
  n: 91, slug: 'knot-two-lights', title: 'Knot, Two Lights', blurb: 'A metal torus knot lit by one warm and one cold lamp, both chasing the cursor.',
  tags: ['three', 'lighting', 'material'], pal: ['#08090C', '#FFF4E6', '#FF3D00', '#00D1FF'], pair: 'gs', chrome: 'corner', kind: '3d',
  script: `
scene.background = C('#08090C');
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.4, 0.42, 300, 40, 2, 3),
  new THREE.MeshStandardMaterial({ color: C('#2B2A2F'), metalness: 0.72, roughness: 0.16 })
);
scene.add(knot);
scene.add(new THREE.AmbientLight('#FFFFFF', 0.1));
const warm = new THREE.PointLight('#FF3D00', 90, 22, 2);
const cold = new THREE.PointLight('#00D1FF', 90, 22, 2);
scene.add(warm); scene.add(cold);
const fill = new THREE.PointLight('#FFF4E6', 16, 26); scene.add(fill);
const rim = new THREE.DirectionalLight('#FFF4E6', 0.55); rim.position.set(0, 3, -4); scene.add(rim);
let ax = 0, ay = 1.2;
function draw(t, dt) {
  ax = lerp(ax, P.nx * 1.5, 0.06);
  ay = lerp(ay, -P.ny * 1.9 + 0.4, 0.06);
  warm.position.set(Math.cos(t * 0.7 + ax) * 3.4, Math.sin(t * 1.1 + ay) * 2.6, Math.sin(t * 0.7 + ax) * 3.0);
  cold.position.set(Math.cos(-t * 0.9 + ax + 2.4) * 3.2, Math.sin(-t * 0.6 + ay) * 2.9, Math.sin(-t * 0.9 + ax + 2.4) * 3.2);
  knot.rotation.y = t * 0.24 + P.nx * 0.7;
  knot.rotation.x = Math.sin(t * 0.18) * 0.32 - P.ny * 0.5;
  knot.rotation.z = t * 0.07;
  fill.position.set(P.nx * 4.5, 3.2, -3.4);
  knot.scale.setScalar(1 + Math.sin(t * 1.4) * 0.012 + (P.down ? 0.06 : 0));
  camera.position.z = 6.2;
  camera.lookAt(0, 0, 0);
}`,
},
{
  n: 92, slug: 'boxed-type', title: 'Boxed Type', blurb: 'A word sampled into a grid, extruded into boxes, turning slowly in space.',
  tags: ['three', 'type', 'voxel'], pal: ['#F1EFE9', '#191A1C', '#9C3B22', '#4B4A46'], pair: 'sg', chrome: 'bar', kind: '3d',
  script: `
const AU = Math.PI * 2;
scene.background = C('#F1EFE9');
const tc = document.createElement('canvas'); tc.width = 400; tc.height = 120;
const tx = tc.getContext('2d');
tx.fillStyle = '#000'; tx.fillRect(0, 0, 400, 120);
tx.fillStyle = '#fff'; tx.font = '400 96px "Instrument Serif", Georgia, serif';
tx.textAlign = 'center'; tx.textBaseline = 'middle';
tx.fillText('ATLAS', 200, 66);
const px = tx.getImageData(0, 0, 400, 120).data;
const STEP = 3, COLS = Math.floor(400 / STEP), ROWS = Math.floor(120 / STEP);
const G = 0.03, LAYERS = 4;
const cells = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const i = ((r * STEP + 1) * 400 + (c * STEP + 1)) * 4;
  if (px[i] > 128) cells.push([c, r]);
}
const ink = C('#191A1C'), mid = C('#3A3C40'), red = C('#9C3B22');
const COUNT = cells.length * LAYERS;
const geo = new THREE.BoxGeometry(1, 1, 1);
const mat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.05, flatShading: true });
const word = new THREE.InstancedMesh(geo, mat, COUNT);
const dummy = new THREE.Object3D();
let k = 0;
for (let li = 0; li < LAYERS; li++) {
  for (let i = 0; i < cells.length; i++) {
    dummy.position.set((cells[i][0] - COLS / 2 + 0.5) * G, (ROWS / 2 - cells[i][1] - 0.5) * G, (li - (LAYERS - 1) / 2) * G * 2.4);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(G * 0.95, G * 0.95, G * 2.35);
    dummy.updateMatrix();
    word.setMatrixAt(k, dummy.matrix);
    word.setColorAt(k, li === LAYERS - 1 ? (Math.random() < 0.05 ? red : ink) : (li === 0 ? red : mid));
    k++;
  }
}
scene.add(word);
scene.add(new THREE.HemisphereLight('#FFFFFF', '#B9B4AA', 2.2));
const key2 = new THREE.DirectionalLight('#FFFFFF', 1.8); key2.position.set(-3, 5, 6); scene.add(key2);
const lr = new THREE.DirectionalLight('#9C3B22', 0.6); lr.position.set(4, -2, 2); scene.add(lr);
const grp = new THREE.Group();
scene.add(grp);
grp.add(word);
function draw(t, dt) {
  grp.rotation.y = Math.sin(t * 0.32) * 0.3 + P.nx * 0.62;
  grp.rotation.x = -P.ny * 0.34 + Math.sin(t * 0.21) * 0.05;
  grp.position.y = Math.sin(t * 0.5) * 0.05;
  word.position.z = -0.35;
  camera.position.z = 4.6;
  camera.lookAt(0, 0, 0);
}`,
},
{
  n: 93, slug: 'gravity-wells', title: 'Gravity Wells', blurb: 'Nine thousand particles fall toward three moving wells. The cursor is a fourth.',
  tags: ['three', 'simulation', 'points'], pal: ['#04030A', '#EFE9FF', '#B388FF', '#FF7AB6'], pair: 'ms', chrome: 'corner', kind: '3d',
  script: `
const AU = Math.PI * 2; scene.background = C('#04030A'); const NUM = 9000;
const pp = new Float32Array(NUM * 3), vv = new Float32Array(NUM * 3), cc = new Float32Array(NUM * 3);
const rate = new Float32Array(NUM);
function spawn(i, outer) {
  const a = rnd(AU), r = outer ? rnd(5.8, 4.6) : 0.9 + Math.pow(rnd(1), 0.75) * 4.3;
  pp[i * 3] = Math.cos(a) * r; pp[i * 3 + 1] = rnd(0.28, -0.28) * (1.1 - r * 0.12); pp[i * 3 + 2] = Math.sin(a) * r;
  const sp = Math.sqrt(2.05 / (r + 0.3));
  vv[i * 3] = -Math.sin(a) * sp; vv[i * 3 + 1] = rnd(0.02, -0.02); vv[i * 3 + 2] = Math.cos(a) * sp;
  rate[i] = rnd(1);
}
for (let i = 0; i < NUM; i++) { spawn(i, false); rate[i] = rnd(1); }
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
const mat = new THREE.PointsMaterial({ size: 0.026, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
const cloud = new THREE.Points(geo, mat); cloud.frustumCulled = false; scene.add(cloud);
const wells = [
  { m: 0.95, r: 1.05, sp: 0.5, ph: 0, c: '#B388FF' },
  { m: 0.72, r: 2.45, sp: -0.34, ph: 2.2, c: '#FF7AB6' },
  { m: 0.55, r: 3.7, sp: 0.22, ph: 4.1, c: '#EFE9FF' },
];
const marks = wells.map((w) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: C(w.c) }));
  scene.add(m); return m; });
const ptrMark = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: C('#EFE9FF') }));
scene.add(ptrMark); const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(0, 0);
const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
const cFast = C('#FF7AB6'), cSlow = C('#B388FF'), cCore = C('#EFE9FF'), tmpc = new THREE.Color();
const wx = new Float32Array(4), wy = new Float32Array(4), wz = new Float32Array(4);
camera.position.set(0, 7.2, 7.6);
function draw(t, dt) {
  camera.lookAt(0, 0, 0); camera.position.x = P.nx * 1.6; camera.updateMatrixWorld(); ndc.set(P.nx, P.ny);
  rc.setFromCamera(ndc, camera); const onPlane = rc.ray.intersectPlane(pl, hit);
  for (let w = 0; w < 3; w++) {
    const W = wells[w]; wx[w] = Math.cos(t * W.sp + W.ph) * W.r; wz[w] = Math.sin(t * W.sp + W.ph) * W.r;
    wy[w] = Math.sin(t * 0.7 + W.ph) * 0.35;
    marks[w].position.set(wx[w], wy[w], wz[w]);
  }
  wx[3] = onPlane ? hit.x : 0; wy[3] = 0.25; wz[3] = onPlane ? hit.z : 0;
  ptrMark.position.set(wx[3], wy[3], wz[3]);
  const step = Math.min(dt, 0.033) * 1.9;
  for (let i = 0; i < NUM; i++) {
    const o = i * 3;
    let ax = 0, ay = 0, az = 0;
    for (let w = 0; w < 4; w++) {
      const m = w === 3 ? 0.45 : wells[w].m;
      const dx = wx[w] - pp[o], dy = wy[w] - pp[o + 1], dz = wz[w] - pp[o + 2];
      const d2 = dx * dx + dy * dy + dz * dz + 0.05;
      const f = m / (d2 * Math.sqrt(d2));
      ax += dx * f; ay += dy * f; az += dz * f;
    }
    vv[o] += ax * step; vv[o + 1] += ay * step; vv[o + 2] += az * step;
    vv[o] *= 0.9995; vv[o + 1] *= 0.9995; vv[o + 2] *= 0.9995;
    pp[o] += vv[o] * step; pp[o + 1] += vv[o + 1] * step; pp[o + 2] += vv[o + 2] * step;
    const rx = pp[o], ry = pp[o + 1], rz = pp[o + 2];
    const far = rx * rx + ry * ry + rz * rz;
    let eaten = false;
    for (let w = 0; w < 4; w++) {
      const dx = rx - wx[w], dy = ry - wy[w], dz = rz - wz[w];
      if (dx * dx + dy * dy + dz * dz < 0.035) { eaten = true; break; }
    }
    if (eaten || far > 46) spawn(i, true);
    const sp = Math.sqrt(vv[o] * vv[o] + vv[o + 1] * vv[o + 1] + vv[o + 2] * vv[o + 2]);
    tmpc.copy(cSlow).lerp(cFast, cl((sp - 0.35) * 1.5, 0, 1)).multiplyScalar(0.35 + Math.min(1.6, sp));
    cc[o] = tmpc.r; cc[o + 1] = tmpc.g; cc[o + 2] = tmpc.b;
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.color.needsUpdate = true;
  mat.size = 0.026 + Math.sin(t * 3) * 0.002;
}`,
},
{
  n: 94, slug: 'night-blocks', title: 'Night Blocks', blurb: 'An eighth of a city, generated once and lit by its own windows.',
  tags: ['three', 'procedural', 'city'], pal: ['#0B0F1A', '#EAF0FF', '#FF5E5B', '#4ADEC8'], pair: 'gs', chrome: 'bar', kind: '3d',
  script: `
scene.background = C('#0B0F1A');
scene.fog = new THREE.FogExp2('#0B0F1A', 0.052);
let sv = 20261213;
const rn = () => { sv = (sv * 1664525 + 1013904223) % 4294967296; return sv / 4294967296; };
const wc = document.createElement('canvas'); wc.width = 32; wc.height = 64;
const wx = wc.getContext('2d');
wx.fillStyle = '#0A0E18'; wx.fillRect(0, 0, 32, 64);
for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) {
  if (rn() < 0.45) continue;
  wx.fillStyle = ['#FFE1A8', '#FFC46B', '#BFE3FF', '#FF9B8A'][Math.floor(rn() * 4)];
  wx.fillRect(x * 5 + 1, y * 4 + 1, 3, 2);
}
const wt = new THREE.CanvasTexture(wc);
wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
const mat = new THREE.MeshStandardMaterial({ map: wt, emissive: C('#FFFFFF'), emissiveMap: wt, emissiveIntensity: 1.05, roughness: 0.86, metalness: 0.08 });
const geo = new THREE.BoxGeometry(1, 1, 1);
const GX = 8, CELL = 1.24;
const bmax = GX * GX * 3;
const city = new THREE.InstancedMesh(geo, mat, bmax);
city.count = 0;
scene.add(city);
const dummy = new THREE.Object3D(), tint = new THREE.Color();
const lots = [];
for (let gx = 0; gx < GX; gx++) for (let gz = 0; gz < GX; gz++) {
  const cx = (gx - (GX - 1) / 2) * CELL, cz = (gz - (GX - 1) / 2) * CELL;
  const n = 1 + Math.floor(rn() * 3);
  const core = 1 - Math.min(1, Math.hypot(cx, cz) / 6.2);
  for (let b = 0; b < n; b++) {
    const w = 0.34 + rn() * 0.28, d = 0.34 + rn() * 0.28;
    const h = 0.5 + rn() * (1.1 + core * 2.9);
    lots.push({
      x: cx + (rn() - 0.5) * 0.62, z: cz + (rn() - 0.5) * 0.62, w, d, h,
      dl: Math.hypot(cx, cz) * 0.09 + rn() * 0.2, hue: rn(),
    });
  }
}
const grp = new THREE.Group(); scene.add(grp); grp.add(city);
scene.add(new THREE.HemisphereLight('#39496B', '#070A12', 0.9));
const moon = new THREE.DirectionalLight('#B9CDFF', 0.7); moon.position.set(-4, 7, 3); scene.add(moon);
const street = new THREE.PointLight('#FF5E5B', 26, 16); street.position.set(0, 0.4, 0); scene.add(street);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: C('#080B12'), roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01;
scene.add(ground);
camera.position.set(0, 3.6, 8.9);
function draw(t, dt) {
  let k = 0;
  for (const L of lots) {
    const p = cl((t - L.dl) / 0.95, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    const hy = Math.max(0.001, L.h * e);
    dummy.position.set(L.x, hy / 2, L.z);
    dummy.scale.set(L.w, hy, L.d);
    dummy.updateMatrix();
    city.setMatrixAt(k, dummy.matrix);
    tint.setHSL(0.58 - L.hue * 0.05, 0.22, 0.34 + L.hue * 0.2);
    if (L.hue > 0.9) tint.setHex(0x2E3A4A);
    city.setColorAt(k, tint);
    k++;
  }
  city.count = k;
  city.instanceMatrix.needsUpdate = true;
  if (city.instanceColor) city.instanceColor.needsUpdate = true;
  grp.rotation.y = Math.sin(t * 0.12) * 0.35 + P.nx * 0.55;
  camera.position.y = 3.5 + P.ny * 1.6;
  camera.lookAt(0, 1.1, 0);
}`,
},
{
  n: 95, slug: 'wave-table', title: 'Wave Table', blurb: 'A taught mesh that holds every drop you give it. The wireframe shows the maths.',
  tags: ['three', 'geometry', 'quiet'], pal: ['#0B0D0F', '#E8E5DC', '#9FA9B2', '#C9A16B'], pair: 'sg', chrome: 'side', kind: '3d',
  script: `
scene.background = C('#0B0D0F'); scene.fog = new THREE.FogExp2('#0B0D0F', 0.052);
const GX = 56, GZ = 34, SPAN = 20, DEPTH = 12; const N = (GX + 1) * (GZ + 1);
const cur = new Float32Array(N), prv = new Float32Array(N), nxt = new Float32Array(N);
const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
for (let j = 0; j <= GZ; j++) for (let i = 0; i <= GX; i++) {
  const o = (j * (GX + 1) + i) * 3; pos[o] = (i / GX - 0.5) * SPAN; pos[o + 1] = 0;
  pos[o + 2] = (j / GZ - 0.5) * DEPTH;
}
const idx = [];
for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) {
  const a = j * (GX + 1) + i; idx.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1);
}
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
const skin = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: C('#0B0D0F'), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
scene.add(skin);
const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, wireframe: true, transparent: true, opacity: 0.6 }));
wire.frustumCulled = false; scene.add(wire);
const cWarm = C('#C9A16B'), cCool = C('#9FA9B2'), cInk = C('#E8E5DC'), tc = new THREE.Color();
const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(); let lastCell = -1;
function drop(wx2, wz2, amp) {
  const i = Math.round((wx2 / SPAN + 0.5) * GX), j = Math.round((wz2 / DEPTH + 0.5) * GZ);
  if (i < 2 || j < 2 || i > GX - 2 || j > GZ - 2) return;
  const o = j * (GX + 1) + i;
  if (o === lastCell) return;
  lastCell = o;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) cur[o + dj * (GX + 1) + di] -= amp;
}
camera.position.set(0, 2.7, 6.6);
for (const [ix2, jz2, am] of [[GX * 0.5, GZ * 0.5, 1.1], [GX * 0.3, GZ * 0.62, 0.7], [GX * 0.7, GZ * 0.38, 0.6]]) {
  const o = Math.round(jz2) * (GX + 1) + Math.round(ix2);
  for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) cur[o + dj * (GX + 1) + di] -= am / (1 + Math.abs(di) + Math.abs(dj));
}
let autoDrop = 0;
function draw(t, dt) {
  const c2 = 0.42;
  autoDrop -= dt;
  if (autoDrop < 0) {
    autoDrop = 1.7;
    const o = Math.round(rnd(GZ - 4, 4)) * (GX + 1) + Math.round(rnd(GX - 4, 4));
    cur[o] -= 0.55;
  }
  for (let j = 1; j < GZ; j++) for (let i = 1; i < GX; i++) {
    const o = j * (GX + 1) + i;
    const lap = (cur[o - 1] + cur[o + 1] + cur[o - GX - 1] + cur[o + GX + 1]) * 0.25 - cur[o];
    nxt[o] = cur[o] + (cur[o] - prv[o]) * 0.9985 + lap * c2;
  }
  for (let j = 1; j < GZ; j++) for (let i = 1; i < GX; i++) {
    const o = j * (GX + 1) + i;
    prv[o] = cur[o]; cur[o] = nxt[o];
  }
  camera.lookAt(0, -0.5, -2.0);
  camera.updateMatrixWorld();
  ndc.set(P.nx, P.ny);
  rc.setFromCamera(ndc, camera);
  if (rc.ray.intersectPlane(pl, hit)) drop(hit.x, hit.z, P.down ? 0.6 : 0.16);
  for (let k = 0; k < N; k++) {
    const o = k * 3, h = cur[k];
    pos[o + 1] = h;
    const a = Math.min(1, Math.abs(h) * 2.4);
    tc.copy(cCool).lerp(h > 0 ? cInk : cWarm, a);
    col[o] = tc.r; col[o + 1] = tc.g; col[o + 2] = tc.b;
  }
  geo.attributes.position.needsUpdate = true;
  geo.attributes.color.needsUpdate = true;
  camera.position.x = P.nx * 1.2;
  camera.position.y = 2.6 + P.ny * 0.7;
}`,
},
{
  n: 96, slug: 'orbit-trails', title: 'Orbit Trails', blurb: 'One star, seven planets, each drawing the ellipse it will never leave.',
  tags: ['three', 'orbits', 'motion'], pal: ['#070A12', '#FFF6E9', '#FFD166', '#5BC0EB'], pair: 'gs', chrome: 'corner', kind: '3d',
  script: `
const AU = Math.PI * 2;
scene.background = C('#070A12');
const star = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), new THREE.MeshBasicMaterial({ color: C('#FFF6E9') }));
scene.add(star);
const gc = document.createElement('canvas'); gc.width = gc.height = 128;
const gx = gc.getContext('2d');
const gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
gr.addColorStop(0, 'rgba(255,250,235,1)');
gr.addColorStop(0.22, 'rgba(255,214,140,0.5)');
gr.addColorStop(1, 'rgba(255,170,60,0)');
gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
glow.scale.set(3.6, 3.6, 1);
scene.add(glow);
scene.add(new THREE.PointLight('#FFD166', 30, 20));
const DEF = [
  { a: 0.86, e: 0.05, inc: 0.02, sp: 2.5, s: 0.055, c: '#FFD166' },
  { a: 1.22, e: 0.12, inc: 0.09, sp: 1.75, s: 0.085, c: '#5BC0EB' },
  { a: 1.68, e: 0.03, inc: 0.05, sp: 1.25, s: 0.07, c: '#FFF6E9' },
  { a: 2.15, e: 0.18, inc: 0.13, sp: 0.92, s: 0.1, c: '#FF8A6B' },
  { a: 2.72, e: 0.08, inc: 0.07, sp: 0.66, s: 0.12, c: '#8E9BFF' },
  { a: 3.35, e: 0.2, inc: 0.16, sp: 0.45, s: 0.09, c: '#9EE8C8' },
  { a: 4.1, e: 0.1, inc: 0.1, sp: 0.31, s: 0.13, c: '#D9C2FF' },
];
const planets = DEF.map((d, i) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(d.s, 20, 14), new THREE.MeshStandardMaterial({ color: C(d.c), roughness: 0.55, metalness: 0.1 }));
  scene.add(m);
  const orbPts = [];
  for (let k = 0; k <= 128; k++) {
    const an = (k / 128) * AU;
    const x = Math.cos(an) * d.a, z = Math.sin(an) * d.a * (1 - d.e);
    orbPts.push(new THREE.Vector3(x, z * Math.sin(d.inc), z * Math.cos(d.inc)));
  }
  scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(orbPts), new THREE.LineBasicMaterial({ color: C(d.c), transparent: true, opacity: 0.16 })));
  const trail = new Float32Array(300 * 3);
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(trail, 3));
  tg.setDrawRange(0, 0);
  const tl = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: C(d.c), transparent: true, opacity: 0.55 }));
  tl.frustumCulled = false;
  scene.add(tl);
  return { d, m, trail, tg, n: 0, ph: i * 1.7 };
});
camera.position.set(0, 5.4, 8.4);
let rate = 1;
function draw(t, dt) {
  rate = lerp(rate, P.down ? 0.12 : (P.moved ? 0.35 + (P.nx + 1) * 1.5 : 1), 0.06);
  for (const P2 of planets) {
    const d = P2.d;
    const an = t * d.sp * rate + P2.ph;
    const x = Math.cos(an) * d.a, z = Math.sin(an) * d.a * (1 - d.e);
    const y = z * Math.sin(d.inc), zz = z * Math.cos(d.inc);
    P2.m.position.set(x, y, zz);
    const a = P2.trail;
    if (P2.n < 300) P2.n++;
    a.copyWithin(3, 0, (P2.n - 1) * 3);
    a[0] = x; a[1] = y; a[2] = zz;
    P2.tg.setDrawRange(0, P2.n);
    P2.tg.attributes.position.needsUpdate = true;
  }
  glow.position.set(0, 0, 0);
  camera.position.x = P.nx * 2.2;
  camera.position.y = 5.2 + P.ny * 2.6;
  camera.lookAt(0, 0, 0);
}`,
},
{
  n: 97, slug: 'shimmer-band', title: 'Shimmer Band', blurb: 'Five waves summed in a shader. The glitter path follows the light you place.',
  tags: ['three', 'shader', 'water'], pal: ['#0D1117', '#DCE2E6', '#7E97A8', '#E9DDC4'], pair: 'sm', chrome: 'side', kind: '3d',
  script: `
scene.background = C('#0D1117');
scene.fog = new THREE.FogExp2('#0D1117', 0.055);
const WU = {
  uT: { value: 0 }, uSun: { value: new THREE.Vector3(-0.25, 0.24, -1) },
  uDeep: { value: C('#0B1016') }, uSky: { value: C('#5E7789') }, uGlint: { value: C('#E9DDC4') },
};
const WV = \`
uniform float uT;
varying vec3 vW;
varying vec3 vN;
void main(){
  vec3 p = position;
  float h = 0.0;
  vec2 g = vec2(0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float ang = 0.6 + fi * 1.31;
    vec2 dir = vec2(cos(ang), sin(ang));
    float len = 3.1 + fi * 1.7;
    float k = 6.2831 / len;
    float amp = 0.11 / (1.0 + fi * 0.85);
    float sp = 0.9 + fi * 0.27;
    float ph = k * dot(dir, p.xz) - uT * sp * k * 3.0;
    h += amp * sin(ph);
    g += amp * k * dir * cos(ph);
  }
  p.y += h;
  vN = normalize(vec3(-g.x, 1.0, -g.y));
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}\`;
const WF = \`
uniform float uT;
uniform vec3 uSun, uDeep, uSky, uGlint;
varying vec3 vW;
varying vec3 vN;
float hs(vec2 p){ return fract(sin(dot(p, vec2(21.7, 91.3))) * 43758.5453); }
void main(){
  vec3 N = normalize(vN);
  vec2 rip = vec2(sin(vW.x * 9.0 + uT * 1.6), cos(vW.z * 8.0 - uT * 1.2)) * 0.018;
  N = normalize(N + vec3(rip.x, 0.0, rip.y));
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uSun);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 380.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);
  float band = exp(-pow((vW.x + 1.6) / 2.6, 2.0));
  float grain = hs(floor(vW.xz * 26.0) + floor(uT * 7.0));
  vec3 col = mix(uDeep, uSky, fres * 0.85 + 0.06);
  col += uGlint * spec * (0.5 + 9.0 * band) * (0.75 + grain * 0.7);
  col += uGlint * pow(max(dot(N, V), 0.0), 22.0) * 0.03;
  float fade = smoothstep(38.0, 12.0, length(vW.xz));
  gl_FragColor = vec4(col, 1.0);
  gl_FragColor.rgb = mix(vec3(0.05, 0.07, 0.09), gl_FragColor.rgb, 0.35 + 0.65 * fade);
}\`;
const water = new THREE.Mesh(new THREE.PlaneGeometry(70, 70, 150, 150), new THREE.ShaderMaterial({ uniforms: WU, vertexShader: WV, fragmentShader: WF }));
water.rotation.x = -Math.PI / 2;
water.position.z = -12;
scene.add(water);
camera.position.set(0, 1.55, 5.4);
let sx = -0.25;
function draw(t, dt) {
  WU.uT.value = t;
  sx = lerp(sx, P.nx * 0.9, 0.05);
  WU.uSun.value.set(sx * 0.55, 0.2 + Math.max(0, P.ny) * 0.3, -1).normalize();
  water.position.x = sx * 0.8;
  camera.position.y = 1.45 + P.ny * 0.55;
  camera.lookAt(sx * 1.2, 0.05 + P.ny * 0.25, -22);
}`,
},
{
  n: 98, slug: 'mirror-fan', title: 'Mirror Fan', blurb: 'One wedge of shapes, reflected nine times around an axis. Click to change the count.',
  tags: ['three', 'symmetry', 'colour'], pal: ['#0D0611', '#FFEFF7', '#FF4FA3', '#4FE0C9'], pair: 'ms', chrome: 'bar', kind: '3d',
  script: `
const AU = Math.PI * 2;
scene.background = C('#0D0611');
const cA = C('#FF4FA3'), cB = C('#4FE0C9'), cW = C('#FFEFF7');
const geo = new THREE.OctahedronGeometry(0.2, 0);
const mat = new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.45, flatShading: true });
const CAP = 140;
const fan = new THREE.InstancedMesh(geo, mat, CAP);
fan.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
fan.count = 0;
scene.add(fan);
scene.add(new THREE.AmbientLight('#FFFFFF', 0.35));
const l1 = new THREE.PointLight('#FF4FA3', 70, 16); l1.position.set(-3, 2, 3); scene.add(l1);
const l2 = new THREE.PointLight('#4FE0C9', 70, 16); l2.position.set(3, -2, 2); scene.add(l2);
const dummy = new THREE.Object3D();
const grp = new THREE.Group(); scene.add(grp); grp.add(fan);
let K = 9, items = [];
const MOTIF = [[0.5, 0.0, 0.85], [0.95, 0.14, 0.55], [1.5, 0.0, 2.1], [2.3, 0.4, 1.3], [2.3, -0.4, 1.3], [3.0, 0.0, 1.45], [3.2, 0.5, 0.8], [3.2, -0.5, 0.8], [3.85, 0.22, 0.62], [3.85, -0.22, 0.62], [1.85, 0.28, 0.7], [1.85, -0.28, 0.7]];
function seed() {
  items = [];
  K = 7 + Math.floor(rnd(5));
  const half = (Math.PI / K) * 0.82;
  const src = MOTIF.map((m, i) => {
    const u = m[0] + rnd(0.14, -0.14), lim = Math.min(u * Math.tan(half), 1.0);
    return {
      u, y: cl((m[1] + rnd(0.1, -0.1)), -lim, lim), z: rnd(0.5, -0.5),
      s: m[2] * rnd(1.1, 0.88), r: rnd(1.0, 0.1), ph: rnd(AU),
      c: i % 3 === 0 ? cB : (i % 5 === 0 ? cW : cA),
    };
  });
  for (let k = 0; k < K; k++) {
    const ang = (k / K) * AU, mir = k % 2 ? -1 : 1;
    const co = Math.cos(ang), si = Math.sin(ang);
    for (const s of src) {
      const ly = s.y * mir;
      items.push({ x: s.u * co - ly * si, y: s.u * si + ly * co, z: s.z, s: s.s, r: s.r, ph: s.ph, c: s.c });
    }
  }
  fan.count = Math.min(CAP, items.length);
  items.forEach((it, i) => fan.setColorAt(i, it.c));
  if (fan.instanceColor) fan.instanceColor.needsUpdate = true;
}
let spin = 0;
__pd = function () { seed(); };
function draw(t, dt) {
  spin += dt * 0.09;
  for (let i = 0; i < fan.count; i++) {
    const it = items[i];
    const a = it.ph + t * 0.5;
    dummy.position.set(it.x + Math.cos(a) * it.r * 0.06, it.y + Math.sin(a) * it.r * 0.06, it.z);
    dummy.rotation.set(a * 0.4, a * 0.6, a + it.ph);
    dummy.scale.setScalar(it.s * (0.86 + 0.14 * Math.sin(t * 1.3 + it.ph)));
    dummy.updateMatrix();
    fan.setMatrixAt(i, dummy.matrix);
  }
  fan.instanceMatrix.needsUpdate = true;
  grp.rotation.z = spin + P.nx * 0.22;
  grp.rotation.y = -P.ny * 0.35;
  grp.scale.setScalar(1 + (P.down ? 0.04 : 0) + Math.sin(t * 0.7) * 0.015);
  camera.position.z = 9.4 - Math.abs(P.nx) * 0.6;
  camera.lookAt(0, 0, 0);
}
seed();`,
},
{
  n: 99, slug: 'metaball-ray', title: 'Metaball Ray', blurb: 'Five blobs, smooth-min, one ray per pixel. The field is solved sixty times a frame.',
  tags: ['three', 'raymarch', 'shader'], pal: ['#0B0B0C', '#F0EDE6', '#BEB8AB', '#7E796F'], pair: 'sg', chrome: 'side', kind: '3d',
  script: `
scene.background = C('#0B0B0C');
const MU = {
  uT: { value: 0 }, uAspect: { value: 1.6 }, uP: { value: new THREE.Vector2() },
  uInk: { value: C('#F0EDE6') }, uDim: { value: C('#7E796F') },
};
const MV = \`
varying vec2 vUv;
void main(){
  vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`;
const MF = \`
uniform float uT, uAspect; uniform vec2 uP; uniform vec3 uInk, uDim; varying vec2 vUv;
float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h);
}
float map(vec3 p){
  float d = 1e5;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec3 c = vec3(sin(uT * (0.5 + fi * 0.13) + fi * 2.1) * 1.05,
                  cos(uT * (0.42 + fi * 0.19) + fi * 1.3) * 0.72,
                  sin(uT * (0.33 + fi * 0.11) + fi * 3.7) * 0.85);
    d = smin(d, length(p - c) - (0.46 + 0.1 * sin(uT * 0.9 + fi)), 0.46);
  }
  return d;
}
vec3 nrm(vec3 p){
  vec2 e = vec2(0.0016, 0.0);
  return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx)));
}
void main(){
  vec2 q = vUv * 2.0 - 1.0; q.x *= uAspect; float yaw = uP.x * 0.7, pit = uP.y * 0.45;
  vec3 ro = vec3(0.0, 0.0, 5.2); vec3 rd = normalize(vec3(q, -2.35));
  mat3 ry = mat3(cos(yaw), 0.0, sin(yaw), 0.0, 1.0, 0.0, -sin(yaw), 0.0, cos(yaw));
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(pit), -sin(pit), 0.0, sin(pit), cos(pit));
  ro = ry * rx * ro; rd = ry * rx * rd; float d = 0.0; bool hit = false;
  for (int i = 0; i < 46; i++) {
    vec3 p = ro + rd * d; float s = map(p);
    if (s < 0.0016) { hit = true; break; }
    if (d > 11.0) break;
    d += s * 0.92;
  }
  vec3 col = mix(vec3(0.043, 0.043, 0.047), vec3(0.09, 0.085, 0.08), smoothstep(-0.9, 1.0, vUv.y));
  if (hit) {
    vec3 p = ro + rd * d;
    vec3 n = nrm(p);
    vec3 L = normalize(vec3(-0.55, 0.7, 0.75));
    float lam = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), -rd), 0.0), 46.0);
    float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    vec3 base = mix(uDim, uInk, lam * 0.9 + 0.08);
    col = base + vec3(1.0) * spec * 0.5 + uInk * fres * 0.18;
    col *= 0.965 + 0.035 * sin(p.y * 18.0 - uT * 1.2);
  }
  col *= 1.0 - 0.28 * pow(length(vUv - 0.5) * 1.42, 2.4);
  gl_FragColor = vec4(col, 1.0);
}\`;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: MU, vertexShader: MV, fragmentShader: MF, depthTest: false, depthWrite: false }));
quad.frustumCulled = false;
quad.renderOrder = -1;
scene.add(quad);
let sx = 0, sy = 0;
function draw(t, dt) {
  sx = lerp(sx, P.nx, 0.05); sy = lerp(sy, P.ny, 0.05);
  MU.uT.value = t;
  MU.uP.value.set(sx, sy);
  const gr = 24 * Math.PI / 180;
  quad.scale.set(2 * 5.2 * Math.tan(gr) * camera.aspect, 2 * 5.2 * Math.tan(gr), 1);
  quad.position.set(0, 0, 5.2 - 6);
}`,
},
{
  n: 100, slug: 'billboard-drift', title: 'Billboard Drift', blurb: 'Four hundred quads that always face the camera, blown around by a curl field.',
  tags: ['three', 'particles', 'billboard'], pal: ['#10131A', '#FFF0F5', '#FF9BB3', '#7CFFCB'], pair: 'gs', chrome: 'corner', kind: '3d',
  script: `
const AU = Math.PI * 2; scene.background = C('#10131A'); const NUM = 420;
const base = new THREE.PlaneGeometry(1, 1); const geo = new THREE.InstancedBufferGeometry(); geo.index = base.index;
geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
const aPos = new THREE.InstancedBufferAttribute(new Float32Array(NUM * 3), 3);
const aSize = new Float32Array(NUM), aCol = new Float32Array(NUM * 3);
const px = new Float32Array(NUM), py = new Float32Array(NUM), pz = new Float32Array(NUM);
const vx = new Float32Array(NUM), vy = new Float32Array(NUM), vz = new Float32Array(NUM);
const cA = C('#FF9BB3'), cB = C('#7CFFCB'), cC = C('#FFF0F5');
for (let i = 0; i < NUM; i++) {
  px[i] = rnd(4.6, -4.6); py[i] = rnd(3.2, -3.2); pz[i] = rnd(2.6, -3.4);
  vx[i] = rnd(0.2, -0.2); vy[i] = rnd(0.2, -0.2); vz[i] = rnd(0.1, -0.1);
  aSize[i] = i % 7 === 0 ? rnd(0.62, 0.3) : rnd(0.24, 0.05); const c = i % 5 === 0 ? cB : (i % 3 === 0 ? cC : cA);
  aCol[i * 3] = c.r; aCol[i * 3 + 1] = c.g; aCol[i * 3 + 2] = c.b;
}
aPos.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aPos', aPos);
geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(aSize, 1));
geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(aCol, 3)); geo.instanceCount = NUM;
const BV = \`
attribute vec3 aPos; attribute vec3 aCol; attribute float aSize;
varying vec2 vUv;
varying vec3 vC;
void main(){
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 wp = aPos + right * position.x * aSize + up * position.y * aSize;
  vUv = uv;
  vC = aCol;
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}\`;
const BF = \`
varying vec2 vUv;
varying vec3 vC;
void main(){
  float d = length(vUv - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d);
  vec3 col = mix(vC, vec3(1.0), pow(a, 6.0) * 0.7);
  gl_FragColor = vec4(col * a, a * 0.72);
}\`;
const dust = new THREE.Mesh(geo, new THREE.ShaderMaterial({
  vertexShader: BV, fragmentShader: BF, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
}));
dust.frustumCulled = false;
scene.add(dust);
const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(0, 0);
const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
let mx = 0, my = 0;
function draw(t, dt) {
  ndc.set(P.nx, P.ny);
  rc.setFromCamera(ndc, camera);
  if (rc.ray.intersectPlane(pl, hit)) { mx = hit.x; my = hit.y; }
  const arr = aPos.array;
  for (let i = 0; i < NUM; i++) {
    const ax2 = Math.sin(py[i] * 0.75 + t * 0.5) * Math.cos(pz[i] * 0.5 - t * 0.3) * 1.15;
    const ay2 = Math.cos(px[i] * 0.66 - t * 0.4) * Math.sin(pz[i] * 0.61 + t * 0.22) * 1.0;
    vx[i] += ax2 * dt * 2.2; vy[i] += ay2 * dt * 2.2;
    const dx = mx - px[i], dy = my - py[i], dd = dx * dx + dy * dy + 0.4;
    const pull = (P.down ? 5.5 : 1.7) / dd;
    vx[i] += dx * pull * dt; vy[i] += dy * pull * dt;
    vx[i] *= 0.985; vy[i] *= 0.985; vz[i] *= 0.99;
    px[i] += vx[i] * dt; py[i] += vy[i] * dt; pz[i] += vz[i] * dt;
    if (px[i] > 5) px[i] -= 10; else if (px[i] < -5) px[i] += 10;
    if (py[i] > 3.6) py[i] -= 7.2; else if (py[i] < -3.6) py[i] += 7.2;
    if (pz[i] > 2.8) pz[i] -= 6.2; else if (pz[i] < -3.4) pz[i] += 6.2;
    arr[i * 3] = px[i]; arr[i * 3 + 1] = py[i]; arr[i * 3 + 2] = pz[i];
  }
  aPos.needsUpdate = true;
  camera.position.x = P.nx * 0.8;
  camera.lookAt(0, 0, 0);
}`,
},
];
