// Assembles the café and exposes the small helper API (ctx) that the area builders use.
import * as THREE from 'three';
import { makeTextures } from './textures.js';
import { makeMaterials } from './materials.js';
import { Batch, M } from './builder.js';
import { Leaves } from './leaves.js';
import { mulberry } from '../utils/rng.js';
import { buildArchitecture } from './architecture.js';
import { buildHall, buildCounter, buildReading, buildGarden, buildArt, buildPhoto, buildPersonal, buildHidden, buildVines } from './areas.js';
import { drawSketch } from './sketches.js';
import { C } from '../config/palette.js';

export const PHOTO_DIMS = [[640, 640], [1280, 853], [959, 1257], [960, 1280], [1159, 1280], [974, 1280], [1280, 712], [1124, 1280]];

function alchemistCover() {
  // Original cover design (title only; not a reproduction of any edition)
  const c = document.createElement('canvas'); c.width = 400; c.height = 600; const g = c.getContext('2d');
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, 400, 600); g.strokeStyle = '#a9904e'; g.lineWidth = 3; g.strokeRect(22, 22, 356, 556);
  g.strokeStyle = '#c9a85a'; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 18; a += 0.05) { const r = 8 + a * 7; const x = 200 + Math.cos(a) * r, y = 200 + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let i = 0; i < 16; i++) { g.save(); g.translate(200, 200); g.rotate((i / 16) * 6.28); g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -178); g.stroke(); g.restore(); }
  g.fillStyle = '#7a6208'; g.font = '700 84px Vazirmatn, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('کیمیاگر', 200, 460);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { texture: t, canvas: c };
}
function gardenView() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#f7e7b8'); gr.addColorStop(0.45, '#cfd89a'); gr.addColorStop(1, '#5d7d3b'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const r = mulberry(7); for (let i = 0; i < 70; i++) { g.fillStyle = ['#4d7035aa', '#7d9a52aa', '#a8bf6aaa'][i % 3]; g.beginPath(); g.ellipse(r() * 256, 80 + r() * 176, 8 + r() * 18, 14 + r() * 24, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildWorld(scene) {
  const T = makeTextures(); const mats = makeMaterials(T);
  const root = new THREE.Group(); scene.add(root);
  const timeU = { value: 0 }; const rnd = mulberry(2024);
  const loader = new THREE.TextureLoader();
  const cover = alchemistCover();
  const ctx = {
    T, mats, root, rnd, Batch, batch: new Batch(mats), leaves: new Leaves(T, timeU), time: timeU,
    hits: [], hitGroup: new THREE.Group(), flames: [], glows: [], lights: {}, steams: [], blobs: [], photoMats: [],
    alchemistCover: cover.texture, alchemistCoverCanvas: cover.canvas, gardenView: gardenView(),
  };
  root.add(ctx.hitGroup);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  ctx.hit = (x, y, z, r, id, area) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), hitMat); m.position.set(x, y, z); m.userData = { id, area }; ctx.hitGroup.add(m); ctx.hits.push(m); return m; };
  ctx.loadTexture = (url) => { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const glowMat = new THREE.SpriteMaterial({ map: T.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ffc27a' });
  ctx.glowSprite = (x, y, z, size, op = 0.6) => { const m = glowMat.clone(); m.opacity = op * 0.7; const s = new THREE.Sprite(m); s.position.set(x, y, z); s.scale.setScalar(size); s.userData.base = op * 0.7; root.add(s); ctx.glows.push(s); return s; };
  const flameMat = new THREE.SpriteMaterial({ map: T.flame, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  ctx.flame = (x, y, z) => { const s = new THREE.Sprite(flameMat); s.position.set(x, y, z); s.scale.set(0.05, 0.1, 1); s.userData.ph = rnd() * 9; root.add(s); ctx.flames.push(s); ctx.glowSprite(x, y, z, 0.38, 0.5); return s; };
  ctx.blob = (x, z, size, op) => ctx.blobs.push({ x, z, size });
  ctx.light = (name, color, intensity, x, y, z) => { const l = new THREE.PointLight(color, intensity, 9, 2); l.position.set(x, y, z); l.userData.base = intensity; root.add(l); ctx.lights[name] = l; return l; };
  ctx.sketchTex = (k) => { const c = document.createElement('canvas'); c.width = 300; c.height = 400; drawSketch(c, k); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  ctx.frame = (x, y, z, w, h, tex, ry = 0, hitId = null) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.03), new THREE.MeshStandardMaterial({ color: '#8a5a30', roughness: 0.7 })); g.add(fr);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: '#f4eee0' })); pl.position.z = 0.017; g.add(pl); root.add(g); return g;
  };
  ctx.photoFrame = (i, x, y, z, ry) => {
    const [pw, ph] = PHOTO_DIMS[i], h = 0.5, w = h * (pw / ph), mw = Math.min(w, 0.62);
    const tex = ctx.loadTexture(`${import.meta.env.BASE_URL}assets/images/photo-${i + 1}-t.jpg`);
    const g = ctx.frame(x, y, z, mw === w ? w : mw, mw === w ? h : mw / (pw / ph), tex, ry);
    ctx.hit(x + Math.sin(ry) * 0.08, y, z + Math.cos(ry) * 0.08, 0.32, `photo:${i}`, 'photo'); return g;
  };
  const steamMat = new THREE.SpriteMaterial({ map: T.glow, color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false });
  ctx.steam = (x, y, z) => { for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(steamMat.clone()); s.position.set(x, y, z); s.scale.setScalar(0.07); s.userData = { x, y, z, ph: i / 3 }; root.add(s); ctx.steams.push(s); } };

  buildArchitecture(ctx);
  buildHall(ctx); buildCounter(ctx); buildReading(ctx); buildGarden(ctx); buildArt(ctx); buildPhoto(ctx); buildPersonal(ctx); buildHidden(ctx); buildVines(ctx);
  ctx.batch.flush(root); root.add(ctx.leaves.build());

  // blob shadows: one InstancedMesh for all of them
  const bm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: T.blob, transparent: true, depthWrite: false, opacity: 0.55 }), ctx.blobs.length);
  ctx.blobs.forEach((b, i) => bm.setMatrixAt(i, M(b.x, 0.011, b.z, 0, 0, 0, b.size, 1, b.size))); root.add(bm);

  // lights: warm sky/ground fill + one directional "late-afternoon" key; no real-time shadows
  scene.add(new THREE.HemisphereLight('#fff0d2', '#8f9a62', 1.4));
  const sun = new THREE.DirectionalLight('#ffd6a0', 1.5); sun.position.set(-4, 7, 6); scene.add(sun); ctx.sun = sun;
  const fill = new THREE.DirectionalLight('#ffe8c8', 0.5); fill.position.set(5, 3, -4); scene.add(fill);
  return ctx;
}
