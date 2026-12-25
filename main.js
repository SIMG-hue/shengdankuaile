import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060f);
scene.fog = new THREE.FogExp2(0x05060f, 0.012);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  600
);
const DEFAULT_CAM = new THREE.Vector3(0, 10, 26);
const DEFAULT_TARGET = new THREE.Vector3(0, 5, 0);
camera.position.copy(DEFAULT_CAM);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(DEFAULT_TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = false;
controls.minDistance = 12;
controls.maxDistance = 46;
controls.minPolarAngle = Math.PI * 0.18;
controls.maxPolarAngle = Math.PI * 0.49;

/* ---------- 灯光 ---------- */
scene.add(new THREE.AmbientLight(0x3a4060, 1.1));

const plazaLight = new THREE.PointLight(0xffb45e, 55, 60, 2);
plazaLight.position.set(0, 8, 0);
scene.add(plazaLight);

const moonLight = new THREE.DirectionalLight(0x8fa6ff, 0.35);
moonLight.position.set(-20, 30, 10);
scene.add(moonLight);

/* ---------- 大广场 ---------- */
const plaza = new THREE.Group();

// 广场地面
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(19, 72),
  new THREE.MeshStandardMaterial({
    color: 0x2b2418,
    roughness: 0.92,
    metalness: 0.05
  })
);
ground.rotation.x = -Math.PI / 2;
plaza.add(ground);

// 广场外圈台阶
const ringMat = new THREE.MeshStandardMaterial({
  color: 0x3a3020,
  roughness: 0.85
});
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(19 + i * 0.8, 19.8 + i * 0.8, 72),
    ringMat
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.05 * i;
  plaza.add(ring);
}

// 广场地面发光纹理圈（增强中心氛围）
const glowRing = new THREE.Mesh(
  new THREE.RingGeometry(5.2, 6.0, 64),
  new THREE.MeshBasicMaterial({
    color: 0xffb45e,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide
  })
);
glowRing.rotation.x = -Math.PI / 2;
glowRing.position.y = 0.02;
plaza.add(glowRing);

// 环形灯柱
const lampGroup = new THREE.Group();
const lampCount = 14;
for (let i = 0; i < lampCount; i++) {
  const a = (i / lampCount) * Math.PI * 2;
  const r = 15.5;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r;

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x1d1a14, roughness: 0.7 })
  );
  pole.position.set(x, 1.6, z);
  lampGroup.add(pole);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd28a })
  );
  bulb.position.set(x, 3.3, z);
  lampGroup.add(bulb);
}
plaza.add(lampGroup);

// 广场中心底座
const base = new THREE.Mesh(
  new THREE.CylinderGeometry(4.2, 4.6, 0.5, 48),
  new THREE.MeshStandardMaterial({ color: 0x4a3a22, roughness: 0.7 })
);
base.position.y = 0.25;
plaza.add(base);

scene.add(plaza);

/* ---------- 圣诞树（放大 1.5 倍） ---------- */
const treeGroup = new THREE.Group();

const TREE_H = 9.2;
const TREE_R = 3.1;

// 树干
const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.45, 0.6, 1.6, 16),
  new THREE.MeshStandardMaterial({ color: 0x4a2c17, roughness: 0.9 })
);
trunk.position.y = 0.8;
treeGroup.add(trunk);

// 三层树冠（圆锥）
const foliageMat = new THREE.MeshStandardMaterial({
  color: 0x14502f,
  roughness: 0.85,
  emissive: 0x06180e,
  emissiveIntensity: 0.6
});

const layers = [
  { y: 3.0, h: 4.2, r: 3.1 },
  { y: 5.6, h: 3.6, r: 2.5 },
  { y: 7.9, h: 3.2, r: 1.9 }
];
layers.forEach((l) => {
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(l.r, l.h, 28),
    foliageMat
  );
  cone.position.y = l.y;
  treeGroup.add(cone);
});

// 树顶星
const star = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.5, 0),
  new THREE.MeshBasicMaterial({ color: 0xfff0b0 })
);
star.position.y = TREE_H + 0.75;
treeGroup.add(star);

// 树身彩灯粒子
const BULB_COUNT = 260;
const bulbPos = new Float32Array(BULB_COUNT * 3);
for (let i = 0; i < BULB_COUNT; i++) {
  const t = i / BULB_COUNT;
  const y = 1.0 + t * (TREE_H - 0.6);
  const maxR = TREE_R * (1 - t * 0.86);
  const r = maxR * (0.82 + Math.random() * 0.18);
  const a = Math.random() * Math.PI * 2;
  bulbPos[i * 3] = Math.cos(a) * r;
  bulbPos[i * 3 + 1] = y;
  bulbPos[i * 3 + 2] = Math.sin(a) * r;
}
const bulbGeo = new THREE.BufferGeometry();
bulbGeo.setAttribute('position', new THREE.BufferAttribute(bulbPos, 3));
const bulbMat = new THREE.PointsMaterial({
  color: 0xffe1a0,
  size: 0.17,
  transparent: true,
  opacity: 0,
  depthWrite: false
});
const bulbs = new THREE.Points(bulbGeo, bulbMat);
treeGroup.add(bulbs);

// 树周光晕
const treeHalo = new THREE.PointLight(0xffb45e, 0, 24, 2);
treeHalo.position.y = TREE_H * 0.6;
treeGroup.add(treeHalo);

treeGroup.scale.setScalar(1.5); // 放大 1.5 倍
treeGroup.position.y = 0.45;
scene.add(treeGroup);

/* ---------- 星空 ---------- */
const starFieldGeo = new THREE.BufferGeometry();
const STAR_COUNT = 700;
const starPos = new Float32Array(STAR_COUNT * 3);
for (let i = 0; i < STAR_COUNT; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 160;
  starPos[i * 3 + 1] = 18 + Math.random() * 55;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 160;
}
starFieldGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starFieldMat = new THREE.PointsMaterial({
  color: 0xbfd0ff,
  size: 0.16,
  transparent: true,
  opacity: 0.7,
  depthWrite: false
});
scene.add(new THREE.Points(starFieldGeo, starFieldMat));

/* ---------- 橘黄色烟花 +「圣诞快乐」拼字 ---------- */
const FW_COUNT = 1400;
const fwPos = new Float32Array(FW_COUNT * 3);
const fwCol = new Float32Array(FW_COUNT * 3);
const fwGeo = new THREE.BufferGeometry();
fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));

const fwMat = new THREE.PointsMaterial({
  size: 0.16,
  vertexColors: true,
  transparent: true,
  opacity: 0,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const fwPoints = new THREE.Points(fwGeo, fwMat);
scene.add(fwPoints);

// 使用 Canvas 采样「圣诞快乐」字形
function sampleTextPoints(text, count) {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 128px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2);

  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const pts = [];
  for (let y = 0; y < c.height; y += 2) {
    for (let x = 0; x < c.width; x += 2) {
      if (data[(y * c.width + x) * 4] > 200) {
        pts.push([(x - c.width / 2) / 46, (c.height / 2 - y) / 46]);
      }
    }
  }
  const out = [];
  for (let i = 0; i < count; i++) {
    const p = pts[Math.floor(Math.random() * pts.length)];
    out.push([
      p[0] + (Math.random() - 0.5) * 0.12,
      p[1] + (Math.random() - 0.5) * 0.12
    ]);
  }
  return out;
}

// 橘黄系配色
function orangeColor() {
  const c = new THREE.Color();
  const hue = 0.07 + Math.random() * 0.07; // 橘黄到金黄
  c.setHSL(hue, 1, 0.55 + Math.random() * 0.18);
  return c;
}

let fwActive = false;
let fwStart = 0;
const FW_DURATION = 4600;

function launchFireworks() {
  const targets = sampleTextPoints('圣诞快乐', FW_COUNT);
  const baseY = 14.5;

  for (let i = 0; i < FW_COUNT; i++) {
    const [tx, ty] = targets[i];
    // 初始位置：从广场中心上方一点炸开
    fwPos[i * 3] = tx * 0.2 + (Math.random() - 0.5) * 0.8;
    fwPos[i * 3 + 1] = baseY - 3 + Math.random() * 2;
    fwPos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;

    const col = orangeColor();
    fwCol[i * 3] = col.r;
    fwCol[i * 3 + 1] = col.g;
    fwCol[i * 3 + 2] = col.b;
  }

  fwGeo.attributes.position.needsUpdate = true;
  fwGeo.attributes.color.needsUpdate = true;

  fwMat.opacity = 1;
  fwActive = true;
  fwStart = performance.now();

  // 保存目标点，用于插值形成文字
  window.__fwTargets = targets.map(([tx, ty]) => [
    tx,
    baseY + ty + 2.5,
    (Math.random() - 0.5) * 0.6
  ]);
}

document.querySelector('#btnFire').onclick = () => {
  if (fwActive) return;
  launchFireworks();
};

/* ---------- 按钮交互 ---------- */
let treeLit = false;

document.querySelector('#btnLight').onclick = () => {
  treeLit = !treeLit;
  const btn = document.querySelector('#btnLight');
  btn.classList.toggle('active', treeLit);

  if (treeLit) {
    bulbMat.opacity = 1;
    star.material.color.set(0xfff4c2);
    treeHalo.intensity = 80;
    plazaLight.intensity = 75;
  } else {
    bulbMat.opacity = 0;
    star.material.color.set(0x8a7a50);
    treeHalo.intensity = 0;
    plazaLight.intensity = 45;
  }
};

document.querySelector('#btnReset').onclick = () => {
  camera.position.copy(DEFAULT_CAM);
  controls.target.copy(DEFAULT_TARGET);
  controls.update();
};

/* ---------- 动画循环 ---------- */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  // 树顶星缓慢旋转
  star.rotation.y = t * 0.8;
  star.rotation.x = t * 0.4;

  // 彩灯轻微呼吸
  if (treeLit) {
    bulbMat.size = 0.17 + Math.sin(t * 2.2) * 0.02;
  }

  // 烟花向文字目标位置扩散
  if (fwActive) {
    const elapsed = performance.now() - fwStart;
    const p = Math.min(elapsed / 1200, 1);
    const ease = 1 - Math.pow(1 - p, 3);

    const targets = window.__fwTargets;
    for (let i = 0; i < FW_COUNT; i++) {
      const [tx, ty, tz] = targets[i];
      const ix = fwPos[i * 3];
      const iy = fwPos[i * 3 + 1];
      const iz = fwPos[i * 3 + 2];

      // 用初始值和目标值做一次插值
      const bx = ix + (tx - ix) * ease;
      const by = iy + (ty - iy) * ease;
      const bz = iz + (tz - iz) * ease;

      fwPos[i * 3] = bx;
      fwPos[i * 3 + 1] = by + Math.sin(t * 1.5 + i) * 0.02;
      fwPos[i * 3 + 2] = bz;
    }
    fwGeo.attributes.position.needsUpdate = true;

    // 文字停留一段时间后淡出
    if (elapsed > 2600) {
      fwMat.opacity = Math.max(0, 1 - (elapsed - 2600) / (FW_DURATION - 2600));
    }

    if (elapsed > FW_DURATION) {
      fwActive = false;
      fwMat.opacity = 0;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

/* ---------- 自适应 ---------- */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});