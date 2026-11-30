// Procedural textures, drawn once at start-up on small canvases. No external image dependency.
import * as THREE from 'three';
import { mulberry } from '../utils/rng.js';
import { C } from '../config/palette.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(canvas, { repeat = true, srgb = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso; return t;
}
function blotches(g, w, h, base, rnd, n, rMin, rMax, alpha, colors) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = rMin + rnd() * (rMax - rMin);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const col = colors[(rnd() * colors.length) | 0];
    gr.addColorStop(0, col + alpha); gr.addColorStop(1, col + '00');
    g.fillStyle = gr;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  }
}
const a2 = (v) => Math.round(v * 255).toString(16).padStart(2, '0');

export function makeTextures() {
  const T = {};
  // Plaster: warm, mottled, slightly irregular
  { const c = cv(512, 512), g = c.getContext('2d'), r = mulberry(11);
    blotches(g, 512, 512, C.plaster, r, 140, 30, 110, a2(0.22), ['#a3ad6c', '#c2cb8d', '#98a363', '#bcc585']);
    const d = g.getImageData(0, 0, 512, 512); for (let i = 0; i < d.data.length; i += 4) { const n = (r() - 0.5) * 9; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0);
    T.plaster = tex(c); }
  // Olive plaster (inside arch reveal)
  { const c = cv(256, 256), g = c.getContext('2d'), r = mulberry(12);
    blotches(g, 256, 256, '#6f7d3d', r, 80, 20, 70, a2(0.3), ['#808f4a', '#5f6f34', '#8d9a58']); T.olivePlaster = tex(c); }
  // Pink dome plaster
  { const c = cv(256, 256), g = c.getContext('2d'), r = mulberry(13);
    blotches(g, 256, 256, C.pinkDust, r, 80, 20, 70, a2(0.3), ['#e0b3ac', '#c0807f', '#d8a39d']); T.pinkPlaster = tex(c); }
  // Wood grain (horizontal streaks)
  { const c = cv(512, 512), g = c.getContext('2d'), r = mulberry(21);
    g.fillStyle = C.wood; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) { const y = r() * 512, h = 1 + r() * 4, l = 80 + r() * 432, x = r() * 512;
      g.fillStyle = (r() > 0.5 ? C.woodDark : C.woodLight) + a2(0.08 + r() * 0.16);
      for (const ox of [-512, 0]) g.fillRect(x + ox, y, l, h); }
    for (let i = 0; i < 6; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = C.woodDark + a2(0.35); g.lineWidth = 1.2;
      for (let k = 1; k < 5; k++) { g.beginPath(); g.ellipse(x, y, 10 * k, 3 * k, 0, 0, 7); g.stroke(); } }
    T.wood = tex(c); }
  // Slats for counter (vertical)
  { const c = cv(256, 256), g = c.getContext('2d'), r = mulberry(22);
    g.fillStyle = '#6a4425'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) { g.fillStyle = (i % 2 ? '#573720' : '#6e4a2a'); g.fillRect(i * 16, 0, 14, 256);
      for (let k = 0; k < 14; k++) { g.fillStyle = C.woodDark + a2(0.1); g.fillRect(i * 16 + r() * 14, 0, 1, 256); } g.fillStyle = '#2a190caa'; g.fillRect(i * 16 + 14, 0, 2, 256); }
    T.slats = tex(c); }
  // Stamped concrete floor
  { const c = cv(512, 512), g = c.getContext('2d'), r = mulberry(31);
    blotches(g, 512, 512, '#a99b82', r, 120, 30, 110, a2(0.25), ['#968a72', '#b8ac94', '#9f9379']);
    g.strokeStyle = '#7d705a66'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
    T.floor = tex(c); }
  // Bark
  { const c = cv(256, 512), g = c.getContext('2d'), r = mulberry(41);
    g.fillStyle = '#6a4a30'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 90; i++) { const x = r() * 256, w = 2 + r() * 8; g.fillStyle = (r() > 0.5 ? '#4b3322' : '#8a6644') + a2(0.35); g.fillRect(x, 0, w, 512); }
    for (let i = 0; i < 60; i++) { g.fillStyle = '#3a291c55'; g.fillRect(r() * 256, r() * 512, 10 + r() * 30, 2); }
    T.bark = tex(c); }
  // Glow / blob / flame sprites
  { const c = cv(128, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#fff3c8ff'); gr.addColorStop(0.25, '#ffcf85aa'); gr.addColorStop(1, '#ffb05500'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); T.glow = tex(c, { repeat: false }); }
  { const c = cv(128, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#000000aa'); gr.addColorStop(0.6, '#00000040'); gr.addColorStop(1, '#00000000'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); T.blob = tex(c, { repeat: false }); }
  { const c = cv(64, 128), g = c.getContext('2d'); g.translate(32, 64);
    const gr = g.createRadialGradient(0, 14, 2, 0, 6, 40); gr.addColorStop(0, '#fffbe6ff'); gr.addColorStop(0.35, '#ffd27aff'); gr.addColorStop(1, '#ff8a2a00');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, -56); g.bezierCurveTo(26, -18, 22, 30, 0, 44); g.bezierCurveTo(-22, 30, -26, -18, 0, -56); g.fill(); T.flame = tex(c, { repeat: false }); }
  // Leaf-shadow gobo (dappled light): bright blobs on transparent
  { const c = cv(512, 512), g = c.getContext('2d'), r = mulberry(51);
    g.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, rad = 5 + r() * 17;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, '#fff2cfcc'); gr.addColorStop(1, '#fff2cf00'); g.fillStyle = gr;
      for (const ox of [-512, 0]) for (const oy of [-512, 0]) g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); }
    T.gobo = tex(c); }
  // Leaf shadow cast on wall: dark soft leaf shapes
  { const c = cv(512, 512), g = c.getContext('2d'), r = mulberry(52);
    for (let i = 0; i < 90; i++) { g.save(); g.translate(r() * 512, r() * 512); g.rotate(r() * 6.28); g.fillStyle = '#4a3a1f' + a2(0.18 + r() * 0.2);
      g.beginPath(); g.ellipse(0, 0, 4 + r() * 9, 10 + r() * 14, 0, 0, 7); g.fill(); g.restore(); }
    g.strokeStyle = '#4a3a1f33'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(r() * 512, 0); g.quadraticCurveTo(r() * 512, 256, r() * 512, 512); g.stroke(); }
    T.leafShadow = tex(c); }
  // Leaf species atlas-less single textures (alpha)
  const leaf = (draw, w = 128, h = 128) => { const c = cv(w, h), g = c.getContext('2d'); draw(g, w, h); return tex(c, { repeat: false }); };
  const blade = (g, x, y, len, wid, rot, fill, vein) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = fill; g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(wid, -len * 0.25, wid * 0.8, -len * 0.75, 0, -len); g.bezierCurveTo(-wid * 0.8, -len * 0.75, -wid, -len * 0.25, 0, 0); g.fill();
    g.strokeStyle = vein; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len * 0.92); g.stroke(); g.restore(); };
  T.leafOval = leaf((g, w, h) => { blade(g, w / 2, h - 6, h - 12, 30, 0, '#5f7f3d', '#a9c27a'); });
  T.leafOvalLight = leaf((g, w, h) => { blade(g, w / 2, h - 6, h - 12, 30, 0, '#86a152', '#c9dca0'); });
  T.leafHeart = leaf((g, w, h) => { g.fillStyle = '#6c9140'; g.beginPath(); g.moveTo(64, 118); g.bezierCurveTo(10, 80, 12, 24, 52, 24); g.bezierCurveTo(60, 24, 64, 34, 64, 40); g.bezierCurveTo(64, 34, 68, 24, 76, 24); g.bezierCurveTo(116, 24, 118, 80, 64, 118); g.fill();
    g.strokeStyle = '#b9d38a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(64, 118); g.lineTo(64, 40); g.stroke(); });
  T.leafFinger = leaf((g, w, h) => { for (let i = -3; i <= 3; i++) blade(g, 64, 120, 90 - Math.abs(i) * 9, 9, i * 0.38, '#3f6b36', '#8cb26a'); });
  T.leafFern = leaf((g, w, h) => { g.strokeStyle = '#4e7a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 124); g.quadraticCurveTo(62, 60, 70, 6); g.stroke();
    for (let i = 0; i < 16; i++) { const y = 118 - i * 7, l = 34 - i * 1.5; blade(g, 64 + (i * 0.4), y, l, 6, -1.2, '#5a8a40', '#5a8a40'); blade(g, 64 + (i * 0.4), y, l, 6, 1.2, '#5a8a40', '#5a8a40'); } });
  T.petals = leaf((g, w, h) => { g.fillStyle = '#e6b8b3'; for (let i = 0; i < 5; i++) { g.save(); g.translate(64, 64); g.rotate((i / 5) * 6.28); g.beginPath(); g.ellipse(0, -20, 11, 20, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f2d98a'; g.beginPath(); g.arc(64, 64, 8, 0, 7); g.fill(); });
  // Rug (pink round)
  { const c = cv(256, 256), g = c.getContext('2d'); [['#d9a6a0', 128], ['#efe0d2', 104], ['#d9a6a0', 84], ['#efe0d2', 60], ['#c98f8d', 40]].forEach(([col, r]) => { g.fillStyle = col; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); }); T.rug = tex(c, { repeat: false }); }
  // Chalkboard menu
  { const c = cv(256, 384), g = c.getContext('2d'); g.fillStyle = '#2a2d27'; g.fillRect(0, 0, 256, 384);
    g.strokeStyle = '#ece4cf99'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(40, 80 + i * 32); g.lineTo(i % 3 ? 190 : 150, 80 + i * 32 + (i % 2)); g.stroke(); }
    g.fillStyle = '#ece4cfcc'; g.beginPath(); g.arc(128, 40, 6, 0, 7); g.fill(); T.chalk = tex(c, { repeat: false }); }
  // Paper (letter / notebook)
  { const c = cv(256, 256), g = c.getContext('2d'), r = mulberry(61); blotches(g, 256, 256, '#f2e8cf', r, 60, 20, 70, a2(0.25), ['#e6d9b8', '#f8f1de']); T.paper = tex(c); }
  return T;
}
