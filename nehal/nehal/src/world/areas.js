// Every destination in the café. Interactive spots are registered with ctx.hit(...) (invisible, generous touch targets).
import * as THREE from 'three';
import { M, taperedTube, curveOf, arcBand } from './builder.js';
import { chair, roundTable, pot, cup, candle, lantern, bookRow } from './furniture.js';
import { drawSketch } from './sketches.js';
import { SYMBOLIC_PLANTS } from '../config/content.js';
import { C } from '../config/palette.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mulM = (a, b) => a.clone().multiply(b);

// ---------------------------------------------------------------- hall furniture
export function buildHall(ctx) {
  const { batch: b, rnd, leaves } = ctx;
  const sets = [[-2.6, -3.1, 0.2], [2.2, -4.9, 2.0], [-3.5, -6.4, 1.1], [3.5, -7.6, 0.4]];
  sets.forEach(([x, z, a], i) => {
    roundTable(b, x, z, 0.52);
    chair(b, x + Math.cos(a) * 0.82, z + Math.sin(a) * 0.82, -a + Math.PI / 2 + Math.PI, i % 2 ? '#8f9a58' : '#7d8a45');
    chair(b, x - Math.cos(a) * 0.82, z - Math.sin(a) * 0.82, -a + Math.PI / 2, '#a3ad6c');
    ctx.blob(x, z, 1.7, 0.4);
    if (i !== 3) { candle(ctx, x - 0.05, 0.785, z + 0.05, 0.1); cup(b, x + 0.2, 0.785, z - 0.1); }
    else { pot(b, x, 0.785, z, 0.07, 0.1, '#e4d6b8'); leaves.cluster('leafOvalLight', x, 0.9, z, 0.12, 6, 0.2, rnd); }
  });
  // plants around the walls / edges for density and variation
  const spots = [[-6.8, -1.2, 'leafFinger', 1.2], [6.9, -0.8, 'leafOval', 0.9], [-6.9, -6.1, 'leafFern', 1.1], [-1.2, -1.0, 'leafOvalLight', 0.55], [1.6, -0.9, 'leafFern', 0.5], [-2.0, -12.4, 'leafFinger', 1.0], [1.6, -12.5, 'leafOval', 0.9], [-7.0, -12.3, 'leafHeart', 0.9], [6.9, -9.2, 'leafFinger', 1.0], [-5.2, -7.0, 'leafFinger', 1.3], [-5.0, -10.9, 'leafOval', 1.1]];
  spots.forEach(([x, z, kind, s]) => { pot(b, x, 0, z, 0.2 * s, 0.3 * s, ['#b9693f', '#e4d6b8', '#a58b6a'][(rnd() * 3) | 0]); leaves.cluster(kind, x, 0.35 * s, z, 0.3 * s, 18 + ((rnd() * 10) | 0), 0.45 * s + 0.2, rnd, '#ffffff', '#dfe8c0', 1.8); ctx.blob(x, z, 0.8 * s, 0.35); });
  // root tendrils on the floor around the tree (from the reference)
  for (let i = 0; i < 5; i++) { const a = rnd() * 6.28, d = 1.4 + rnd() * 1.4; b.add(taperedTube(curveOf([[Math.cos(a) * 0.9, 0.09, -6 + Math.sin(a) * 0.9], [Math.cos(a + 0.2) * (0.9 + d * 0.5), 0.06, -6 + Math.sin(a + 0.2) * (0.9 + d * 0.5)], [Math.cos(a + 0.1) * (0.9 + d), 0.03, -6 + Math.sin(a + 0.1) * (0.9 + d)]]), 0.09, 0.04, 6, 10), 'bark', M()); }
  ctx.blob(0, -6, 3.0, 0.4);
  // round wall niches with candles (reference): back wall and right wall
  for (const [x, y, z, ry] of [[-3.6, 2.1, -12.82, 0], [-1.3, 1.5, -12.82, 0]]) {
    b.add(new THREE.TorusGeometry(0.42, 0.05, 6, 24), 'wood', M(x, y, z + 0.02, 0, ry), '#ffffff', 1.3);
    b.add(new THREE.CircleGeometry(0.4, 20), 'olive', M(x, y, z + 0.01), '#ffffff');
    candle(ctx, x - 0.08, y - 0.25, z + 0.12, 0.1); candle(ctx, x + 0.08, y - 0.25, z + 0.12, 0.14);
    b.add(new THREE.BoxGeometry(0.7, 0.03, 0.22), 'wood', M(x, y - 0.27, z + 0.12), '#ffffff'); ctx.glowSprite(x, y - 0.1, z + 0.14, 1.2, 0.55);
  }
}

// ---------------------------------------------------------------- counter + pink dome + plant shop
export function buildCounter(ctx) {
  const { batch: b, rnd, leaves, T } = ctx;
  const cx = 7.0, cz = -3.0, R = 2.3, a0 = Math.PI - 0.62, a1 = Math.PI + 0.62;
  const body = new THREE.CylinderGeometry(R, R, 1.0, 28, 1, true, -Math.PI / 2 - 0.62, 1.24); body.translate(0, 0.5, 0);
  b.add(body, 'slats', M(cx, 0, cz), '#ffffff', 3);
  b.add(arcBand(1.62, R + 0.1, a0, a1, 1.0, 28), 'wood', M(cx, 0.03, cz), '#ffffff', 1);
  const lip = new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.07, 28, 1, true, -Math.PI / 2 - 0.62, 1.24); lip.translate(0, 1.0, 0);
  b.add(lip, 'wood', M(cx, 0, cz), '#ffffff', 2);
  // end caps / back bar along the wall
  b.add(new THREE.BoxGeometry(0.55, 0.9, 3.6), 'wood', M(7.2, 0.45, cz), '#ffffff', 2);
  b.add(new THREE.BoxGeometry(0.6, 0.05, 3.7), 'wood', M(7.2, 0.92, cz), '#ffffff', 2);
  // espresso machine, grinder, cups
  b.add(new THREE.BoxGeometry(0.4, 0.34, 0.62), 'copper', M(7.18, 1.12, cz + 0.5), '#c58a54'); b.add(new THREE.BoxGeometry(0.4, 0.06, 0.62), 'plain', M(7.18, 1.3, cz + 0.5), '#3a2b20');
  b.add(new THREE.CylinderGeometry(0.07, 0.09, 0.3, 10), 'plain', M(7.2, 1.07, cz - 0.4), '#3a3a34');
  for (let i = 0; i < 5; i++) cup(b, 7.12, 0.95, cz - 0.9 - i * 0.12);
  // shelves with jars + plants (copper pendants hang from the dome)
  for (const y of [1.65, 2.1]) b.add(new THREE.BoxGeometry(0.28, 0.04, 2.2), 'wood', M(7.35, y, cz - 0.2), '#ffffff', 2);
  for (let i = 0; i < 9; i++) { const z = cz - 1.1 + i * 0.25; b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16 + rnd() * 0.08, 8), 'ceramic', M(7.35, 1.75, z), ['#e4d6b8', '#a58b6a', '#d9b0a8'][i % 3]); }
  leaves.cluster('leafHeart', 7.3, 2.25, cz + 0.6, 0.18, 10, 0.2, rnd, '#ffffff', '#d8e6b0', 1); leaves.cluster('leafOval', 7.3, 2.2, cz - 0.7, 0.18, 8, 0.2, rnd);
  // chalkboard in an arched frame
  const board = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.9), ctx.mats.chalk); board.position.set(7.42, 2.55, cz - 1.3); board.rotation.y = -Math.PI / 2; ctx.root.add(board);
  b.add(new THREE.BoxGeometry(0.05, 1.0, 0.72), 'wood', M(7.47, 2.55, cz - 1.3), '#4a3426');
  // pink dome canopy
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.5, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: T.pinkPlaster, side: THREE.DoubleSide, roughness: 0.85, emissive: '#b88078', emissiveIntensity: 0.5 }));
  dome.scale.set(1, 0.42, 1); dome.position.set(7.5, 3.08, cz); ctx.root.add(dome);
  b.add(new THREE.TorusGeometry(2.5, 0.05, 6, 40), 'wood', M(7.5, 3.08, cz, Math.PI / 2, 0, 0), '#ffffff', 2);
  for (const dz of [-1.0, 0, 1.0]) { const px = 6.2 + (dz === 0 ? 0 : 0.3), pz = cz + dz * 0.9;
    b.add(new THREE.CylinderGeometry(0.004, 0.004, 0.5, 3), 'plain', M(px, 3.05, pz), '#2d2a24'); b.add(new THREE.ConeGeometry(0.13, 0.11, 14, 1, true), 'copper', M(px, 2.72, pz), '#c58a54');
    b.add(new THREE.SphereGeometry(0.035, 8, 6), 'glow', M(px, 2.68, pz), '#ffe2a0'); ctx.glowSprite(px, 2.66, pz, 0.8, 0.8); }
  ctx.light('counter', 0xffc27a, 7, 6.1, 2.4, cz);
  // stool + round pink rug (reference), blob shadows
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 14), 'wood', M(3.9, 0.74, -4.1), '#ffffff', 1.5);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.CylinderGeometry(0.012, 0.018, 0.74, 5), 'wood', M(3.9 + dx * 0.11, 0.37, -4.1 + dz * 0.11, dz * 0.06, 0, -dx * 0.06), '#ffffff');
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshStandardMaterial({ map: T.rug, transparent: true, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(3.2, 0.012, -1.3); ctx.root.add(rug);
  ctx.blob(4.8, cz, 3.0, 0.4);
  // tray shown when the order is collected (hidden until then)
  ctx.tray = new THREE.Group(); ctx.tray.position.set(4.95, 1.04, -3.55); ctx.tray.visible = false; ctx.root.add(ctx.tray);
  ctx.hit(4.95, 1.25, -2.9, 0.55, 'fifi', 'counter');

  // ---- plant shop: arched casework on the right wall with six symbolic plants
  const sz = -6.1;
  b.add(new THREE.BoxGeometry(0.5, 2.7, 0.1), 'wood', M(7.2, 1.35, sz - 1.05), '#ffffff', 1.5); b.add(new THREE.BoxGeometry(0.5, 2.7, 0.1), 'wood', M(7.2, 1.35, sz + 1.05), '#ffffff', 1.5);
  b.add(new THREE.BoxGeometry(0.5, 0.1, 2.2), 'wood', M(7.2, 2.75, sz), '#ffffff', 1.5);
  b.add(new THREE.PlaneGeometry(2.0, 2.7), 'olive', M(7.45, 1.35, sz, 0, -Math.PI / 2), '#ffffff');
  SYMBOLIC_PLANTS.forEach((pl, i) => {
    const row = Math.floor(i / 2), col = i % 2, y = 0.62 + row * 0.8, z = sz - 0.48 + col * 0.96;
    if (col === 0) b.add(new THREE.BoxGeometry(0.42, 0.04, 2.05), 'wood', M(7.22, y - 0.02, sz), '#ffffff', 1.5);
    pot(b, 7.2, y, z, 0.1, 0.14, ['#e4d6b8', '#d9b0a8', '#a58b6a'][i % 3]);
    const kindTex = { fern: 'leafFern', sprout: 'leafOvalLight', ficus: 'leafOval', pothos: 'leafHeart', seed: 'leafOvalLight', sapling: 'leafFinger' }[pl.kind];
    leaves.cluster(kindTex, 7.2, y + 0.2, z, pl.kind === 'seed' ? 0.04 : 0.13, pl.kind === 'seed' ? 3 : 12, pl.kind === 'seed' ? 0.12 : 0.22, rnd, '#ffffff', '#dfe8c0', 1.4);
    ctx.hit(7.1, y + 0.2, z, 0.3, `plant:${pl.id}`, 'shop');
  });
  ctx.light('shop', 0xffd9a0, 3.5, 6.6, 2.2, sz);
}

// ---------------------------------------------------------------- reading corner (root shelf, The Alchemist)
export function buildReading(ctx) {
  const { batch: b, rnd, leaves, T } = ctx;
  const x = -7.28, zc = -3.6;
  // root-tree uprights + shelf planks
  for (const z of [-2.2, -5.0]) { const s = z < zc ? -1 : 1;
    b.add(taperedTube(curveOf([[-7.25, 0, z], [-7.1, 1.0, z - s * 0.05], [-7.3, 2.0, z + s * 0.05], [-7.15, 3.2, z]]), 0.14, 0.05, 8, 20, 0.8), 'bark', M());
    for (let r = 0; r < 3; r++) b.add(taperedTube(curveOf([[-7.2, 0.5, z], [-6.7 + r * 0.2, 0.1, z + s * (0.4 + r * 0.3)], [-6.0 + r * 0.3, 0, z + s * (0.8 + r * 0.5)]]), 0.07, 0.015, 6, 10), 'bark', M()); }
  b.add(taperedTube(curveOf([[-7.3, 3.2, -2.2], [-7.2, 3.5, -3.6], [-7.3, 3.2, -5.0]]), 0.05, 0.05, 6, 10), 'bark', M());
  const ys = [0.45, 0.95, 1.45, 1.95, 2.45];
  ys.forEach((y, i) => { b.add(new THREE.BoxGeometry(0.34, 0.035, 2.75), 'wood', M(-7.3, y, zc), '#ffffff', 2);
    const sp = { z0: -2.35 };
    let z = -2.35; const row = bookRow(ctx, -7.33, y + 0.018, z, 0, 'z', -1); // placeholder to keep API simple
    // books: fill the row with gaps like a real shelf
    let cur = -2.38; while (cur > -4.95) { if (rnd() > 0.88) cur -= 0.12 + rnd() * 0.12; const w = 0.035 + rnd() * 0.04, h = 0.2 + rnd() * 0.12, d = 0.17 + rnd() * 0.05;
      b.add(new THREE.BoxGeometry(d, h, w), 'plain', M(-7.3 + 0.0, y + 0.018 + h / 2, cur - w / 2, 0, 0, rnd() > 0.95 ? 0.25 : 0), ['#6f8a4a', '#c98f8d', '#d8c28a', '#e8dcc0', '#8a6644', '#4f6b45', '#b5776b', '#cdb88f', '#9aa86a'][(rnd() * 9) | 0]); cur -= w + 0.004; } });
  // The Alchemist: cover facing the room, leaning on the 3rd shelf, subtly lit
  ctx.alchemist = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshStandardMaterial({ map: ctx.alchemistCover, roughness: 0.7 }));
  ctx.alchemist.position.set(-7.12, 1.45 + 0.018 + 0.16, -3.55); ctx.alchemist.rotation.set(-0.12, Math.PI / 2, 0); ctx.root.add(ctx.alchemist);
  ctx.glowSprite(-7.05, 1.75, -3.55, 0.7, 0.35);
  ctx.hit(-7.0, 1.75, -3.55, 0.28, 'alchemist', 'reading');
  // other books to discover (leaning, with tiny messages)
  [[-4.25, 0.95], [-2.9, 1.95], [-4.6, 2.45], [-3.1, 0.45]].forEach(([z, y], i) => { b.add(new THREE.BoxGeometry(0.15, 0.27, 0.05), 'plain', M(-7.12, y + 0.17, z, -0.14, 0, 0), ['#b5776b', '#4f6b45', '#cdb88f', '#6f8a4a'][i]); ctx.hit(-7.0, y + 0.2, z, 0.22, `book:${i}`, 'reading'); });
  // armchair + floor lamp + side table
  const ax = -5.3, az = -5.7, ry = Math.PI / 2 + 0.5, base = M(ax, 0, az, 0, ry, 0);
  b.add(new THREE.CylinderGeometry(0.42, 0.4, 0.22, 16), 'cushion', mulM(base, M(0, 0.32, 0)), '#8a9a55');
  b.add(new THREE.CylinderGeometry(0.43, 0.43, 0.58, 16, 1, true, Math.PI * 0.35, Math.PI * 1.3), 'cushion', mulM(base, M(0, 0.62, 0)), '#7d8a45');
  for (const s of [-1, 1]) b.add(new THREE.CapsuleGeometry(0.07, 0.35, 4, 8), 'cushion', mulM(base, M(s * 0.38, 0.55, 0.05, Math.PI / 2)), '#7d8a45');
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.CylinderGeometry(0.02, 0.016, 0.2, 6), 'wood', mulM(base, M(dx * 0.28, 0.1, dz * 0.28)), '#ffffff');
  b.add(new THREE.SphereGeometry(0.12, 10, 8), 'cushion', mulM(base, M(0.12, 0.52, 0.08)), '#d3a09a');
  ctx.blob(ax, az, 1.2, 0.4);
  const lx = -6.2, lz = -6.7;
  b.add(new THREE.CylinderGeometry(0.014, 0.014, 1.5, 6), 'wood', M(lx, 0.75, lz), '#4a3426'); b.add(new THREE.CylinderGeometry(0.14, 0.1, 0.02, 12), 'wood', M(lx, 0.01, lz), '#4a3426');
  b.add(new THREE.CylinderGeometry(0.1, 0.19, 0.24, 14, 1, true), 'glow', M(lx, 1.58, lz), '#ffd8a0'); ctx.glowSprite(lx, 1.55, lz, 1.4, 0.55);
  ctx.light('reading', 0xffc98a, 6, lx + 0.2, 1.5, lz);
  roundTable(b, -6.5, -5.35, 0.28, 0.5); cup(b, -6.5, 0.525, -5.35); candle(ctx, -6.62, 0.525, -5.25, 0.08);
}

// ---------------------------------------------------------------- indoor garden
export function buildGarden(ctx) {
  const { batch: b, rnd, leaves } = ctx;
  // curved stepping-stone path
  for (let i = 0; i < 13; i++) { const t = i / 12, x = 0.3 + Math.sin(t * 3.0) * 1.1, z = -7.2 - t * 5.0; b.add(new THREE.CylinderGeometry(0.3 + rnd() * 0.12, 0.32 + rnd() * 0.1, 0.05, 9), 'plain', M(x, 0.025, z, 0, rnd() * 3, 0, 1, 1, 0.8 + rnd() * 0.3), ['#a8a08c', '#b5ad98', '#9b937f'][i % 3]); }
  // planter beds (stone rim) with varied plants
  [[-2.0, -11.0, 1.2], [2.3, -10.2, 0.9], [-0.9, -12.2, 0.8]].forEach(([x, z, r], i) => {
    b.add(new THREE.CylinderGeometry(r, r + 0.04, 0.3, 18), 'plain', M(x, 0.15, z), '#aaa28d'); b.add(new THREE.CylinderGeometry(r - 0.06, r - 0.06, 0.02, 18), 'plain', M(x, 0.31, z), '#4a3426');
    const kinds = ['leafFern', 'leafOval', 'leafFinger', 'leafHeart'];
    for (let k = 0; k < 4; k++) leaves.cluster(kinds[(i + k) % 4], x + (rnd() - 0.5) * r * 1.2, 0.3, z + (rnd() - 0.5) * r * 1.2, 0.35, 16, 0.5 + rnd() * 0.3, rnd, '#ffffff', '#d9e6b4', 1.8);
    leaves.cluster('petals', x, 0.55, z, r * 0.8, 6, 0.14, rnd); ctx.blob(x, z, r * 2.6, 0.3); ctx.hit(x, 0.8, z, r * 0.8, `garden:${i}`, 'garden'); });
  // bench
  const bx = 0.4, bz = -12.1;
  b.add(new THREE.BoxGeometry(1.3, 0.06, 0.4), 'wood', M(bx, 0.45, bz), '#ffffff', 1.5); b.add(new THREE.BoxGeometry(1.3, 0.34, 0.05), 'wood', M(bx, 0.75, bz - 0.2, -0.12), '#ffffff', 1.5);
  for (const s of [-1, 1]) b.add(taperedTube(curveOf([[bx + s * 0.55, 0.45, bz], [bx + s * 0.6, 0.2, bz + 0.05], [bx + s * 0.65, 0, bz + 0.1]]), 0.04, 0.025, 5, 8), 'wood', M());
  ctx.blob(bx, bz, 1.8, 0.35);
  // water feature: small stone basin with gently moving surface
  const wx = -1.5, wz = -9.6;
  b.add(new THREE.CylinderGeometry(0.5, 0.42, 0.28, 16), 'plain', M(wx, 0.14, wz), '#a8a08c');
  ctx.water = new THREE.Mesh(new THREE.CircleGeometry(0.44, 24), new THREE.MeshStandardMaterial({ color: '#6f958c', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.85 })); ctx.water.rotation.x = -Math.PI / 2; ctx.water.position.set(wx, 0.27, wz); ctx.root.add(ctx.water);
  ctx.hit(wx, 0.4, wz, 0.5, 'water', 'garden');
  // growing seed pot (seed -> sprout -> sapling -> small tree), no points, no goal
  const sx = 1.9, sz = -9.3; pot(b, sx, 0, sz, 0.17, 0.22, '#b9693f');
  ctx.seedStages = [0, 1, 2, 3].map((s) => { const g = new THREE.Group(); g.position.set(sx, 0.22, sz); g.visible = s === 0; ctx.root.add(g); return g; });
  { const g0 = ctx.seedStages[0]; const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: '#7a5a3a' })); m.position.set(0, 0.01, 0); g0.add(m); }
  for (let s = 1; s <= 3; s++) { const g = ctx.seedStages[s]; const h = [0.12, 0.28, 0.55][s - 1];
    const st = new THREE.Mesh(taperedTube(curveOf([[0, 0, 0], [0.01, h * 0.5, 0.01], [0, h, 0]]), 0.008 * s, 0.004 * s, 5, 6), new THREE.MeshStandardMaterial({ color: '#6b8a45' })); g.add(st);
    for (let k = 0; k < 2 + s * 3; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1 + s * 0.04, 0.1 + s * 0.04), new THREE.MeshStandardMaterial({ map: ctx.T.leafOvalLight, alphaTest: 0.45, side: THREE.DoubleSide })); l.geometry.translate(0, 0.05, 0);
      l.position.set(0, h * (0.5 + 0.5 * (k / (2 + s * 3))), 0); l.rotation.set(-0.8, (k / (2 + s * 3)) * 6.28, 0); g.add(l); } }
  ctx.hit(sx, 0.45, sz, 0.4, 'seed', 'garden');
}

// ---------------------------------------------------------------- art corner
export function buildArt(ctx) {
  const { batch: b, rnd, leaves, T } = ctx; const dx = -4.7, dz = -12.3;
  b.add(new THREE.BoxGeometry(1.5, 0.05, 0.7), 'wood', M(dx, 0.76, dz), '#ffffff', 1.5);
  for (const s of [-1, 1]) { b.add(taperedTube(curveOf([[dx + s * 0.65, 0.74, dz - 0.25], [dx + s * 0.72, 0.4, dz - 0.28], [dx + s * 0.78, 0, dz - 0.3]]), 0.04, 0.03, 5, 8), 'wood', M()); b.add(taperedTube(curveOf([[dx + s * 0.65, 0.74, dz + 0.25], [dx + s * 0.72, 0.4, dz + 0.28], [dx + s * 0.78, 0, dz + 0.3]]), 0.04, 0.03, 5, 8), 'wood', M()); }
  chair(b, dx + 0.2, dz + 0.95, Math.PI, '#8f9a58'); ctx.blob(dx, dz, 2.2, 0.35);
  // open sketchbook (tap target)
  b.add(new THREE.BoxGeometry(0.2, 0.012, 0.28), 'paper', M(dx - 0.35, 0.79, dz + 0.05, 0, 0.1, 0.03)); b.add(new THREE.BoxGeometry(0.2, 0.012, 0.28), 'paper', M(dx - 0.15, 0.79, dz + 0.05, 0, 0.1, -0.03));
  b.add(new THREE.BoxGeometry(0.44, 0.008, 0.31), 'plain', M(dx - 0.25, 0.783, dz + 0.05, 0, 0.1, 0), '#6f6a4a');
  ctx.hit(dx - 0.25, 0.9, dz + 0.05, 0.32, 'sketchbook', 'art');
  // pencil jar, watercolour palette, brushes, loose paper
  b.add(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 10), 'ceramic', M(dx + 0.3, 0.84, dz - 0.15), '#c9b48a');
  for (let i = 0; i < 6; i++) b.add(new THREE.CylinderGeometry(0.004, 0.004, 0.17, 4), 'plain', M(dx + 0.3 + (rnd() - 0.5) * 0.05, 0.95, dz - 0.15 + (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.4, 0, (rnd() - 0.5) * 0.4), ['#c98f8d', '#7d8a45', '#e0a24f', '#8a6644'][i % 4]);
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.012, 16), 'wood', M(dx + 0.55, 0.79, dz + 0.1), '#ddd0b0');
  ['#c98f8d', '#7d8a45', '#e0a24f', '#6f8f9a', '#8a6644'].forEach((c, i) => b.add(new THREE.CylinderGeometry(0.016, 0.016, 0.006, 8), 'plain', M(dx + 0.55 + Math.cos(i * 1.2) * 0.07, 0.8, dz + 0.1 + Math.sin(i * 1.2) * 0.07), c));
  b.add(new THREE.BoxGeometry(0.22, 0.003, 0.3), 'paper', M(dx + 0.1, 0.787, dz + 0.2, 0, 0.5, 0));
  pot(b, dx - 0.6, 0.785, dz - 0.18, 0.06, 0.09, '#e4d6b8'); leaves.cluster('leafOvalLight', dx - 0.6, 0.9, dz - 0.18, 0.1, 6, 0.2, rnd);
  // framed neutral sketches on the wall
  [[-5.95, 1.95, 0], [-5.25, 2.08, 1], [-4.55, 1.92, 2]].forEach(([x, y, k]) => ctx.frame(x, y, -12.84, 0.34, 0.44, ctx.sketchTex(k + 1), 0, null));
}

// ---------------------------------------------------------------- photography corner (her real photos, unfiltered)
export function buildPhoto(ctx) {
  const { batch: b, rnd, leaves } = ctx; const tx = 6.2, tz = -11.7;
  b.add(new THREE.BoxGeometry(1.0, 0.05, 0.62), 'wood', M(tx, 0.74, tz), '#ffffff', 1.5);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.CylinderGeometry(0.03, 0.02, 0.74, 6), 'wood', M(tx + sx * 0.44, 0.37, tz + sz * 0.26), '#ffffff');
  ctx.blob(tx, tz, 1.8, 0.35);
  // vintage camera
  b.add(new THREE.BoxGeometry(0.17, 0.1, 0.07), 'plain', M(tx - 0.1, 0.82, tz + 0.05, 0, 0.3, 0), '#2b2824'); b.add(new THREE.BoxGeometry(0.17, 0.035, 0.07), 'copper', M(tx - 0.1, 0.885, tz + 0.05, 0, 0.3, 0), '#d8cdb0');
  b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.05, 12), 'plain', M(tx - 0.07, 0.82, tz + 0.1, Math.PI / 2, 0.3, 0), '#1f1d1a'); b.add(new THREE.CircleGeometry(0.026, 12), 'glow', M(tx - 0.06, 0.82, tz + 0.126, 0, 0.3, 0), '#506a78');
  ctx.hit(tx - 0.1, 0.95, tz + 0.05, 0.32, 'camera', 'photo');
  candle(ctx, tx + 0.3, 0.765, tz - 0.1, 0.1); pot(b, tx + 0.35, 0.765, tz + 0.12, 0.06, 0.09, '#e4d6b8'); leaves.cluster('leafFern', tx + 0.35, 0.87, tz + 0.12, 0.08, 7, 0.2, rnd);
  chair(b, tx - 0.1, tz + 0.95, Math.PI, '#d9b0a8');
  // gallery wall: all eight photographs
  const slots = [[5.2, 2.3, -12.85, 0], [5.75, 1.65, -12.85, 1], [6.3, 2.35, -12.85, 2], [6.85, 1.7, -12.85, 3], [7.0, 2.4, -11.5, 4, -Math.PI / 2], [7.42, 1.7, -10.9, 5, -Math.PI / 2], [7.42, 2.4, -10.3, 6, -Math.PI / 2], [7.42, 1.75, -9.6, 7, -Math.PI / 2]];
  slots.forEach(([x, y, z, i, ry = 0]) => ctx.photoFrame(i, x, y, z, ry));
}

// ---------------------------------------------------------------- personal table (round window, notebook, coffee, candle)
export function buildPersonal(ctx) {
  const { batch: b, rnd, leaves } = ctx; const tx = -6.5, tz = -9.0;
  // round window on the left wall (frame + garden view)
  b.add(new THREE.TorusGeometry(0.85, 0.07, 8, 32), 'wood', M(-7.45, 1.75, tz, 0, Math.PI / 2), '#ffffff', 1.5);
  const view = new THREE.Mesh(new THREE.CircleGeometry(0.84, 28), new THREE.MeshBasicMaterial({ map: ctx.gardenView })); view.position.set(-7.465, 1.75, tz); view.rotation.y = Math.PI / 2; ctx.root.add(view);
  ctx.glowSprite(-7.2, 1.75, tz, 2.6, 0.22);
  roundTable(b, tx, tz, 0.42, 0.72); ctx.blob(tx, tz, 1.5, 0.4);
  chair(b, tx + 0.8, tz, -Math.PI / 2, '#d3a09a'); chair(b, tx + 0.15, tz + 0.8, Math.PI, '#d9b0a8');
  // open notebook (the poem lives here)
  b.add(new THREE.BoxGeometry(0.2, 0.012, 0.26), 'paper', M(tx + 0.02, 0.737, tz + 0.1, 0, 0.4, 0.04)); b.add(new THREE.BoxGeometry(0.2, 0.012, 0.26), 'paper', M(tx + 0.02, 0.737, tz + 0.1, 0, 0.4 + 0.0, 0), '#efe4c8');
  b.add(new THREE.BoxGeometry(0.43, 0.008, 0.28), 'plain', M(tx + 0.02, 0.73, tz + 0.1, 0, 0.4, 0), '#7a5a3a');
  ctx.hit(tx + 0.02, 0.85, tz + 0.1, 0.3, 'notebook', 'personal');
  // coffee, candle, small flower
  cup(b, tx - 0.22, 0.745, tz - 0.12, '#efe6d2'); ctx.steam(tx - 0.22, 0.82, tz - 0.12);
  candle(ctx, tx + 0.22, 0.745, tz - 0.2, 0.1); ctx.glowSprite(tx + 0.22, 0.9, tz - 0.2, 0.9, 0.6);
  b.add(new THREE.CylinderGeometry(0.018, 0.024, 0.11, 8), 'ceramic', M(tx - 0.05, 0.8, tz - 0.3), '#c9d6c8'); leaves.cluster('petals', tx - 0.05, 0.9, tz - 0.3, 0.03, 3, 0.07, rnd);
  ctx.light('personal', 0xffc27a, 4, tx + 0.2, 1.1, tz);
  // plant screen so the corner is discovered, not announced
  for (const [x, z, k] of [[-5.5, -7.6, 'leafFinger'], [-5.4, -10.4, 'leafOval'], [-6.3, -7.7, 'leafFern']]) { pot(b, x, 0, z, 0.22, 0.34, '#a58b6a'); leaves.cluster(k, x, 0.4, z, 0.32, 26, 0.7, rnd, '#ffffff', '#cfe0a8', 2.6); }
}

// ---------------------------------------------------------------- hidden garden (behind the vines, back wall x=3.6)
export function buildHidden(ctx) {
  const { rnd, leaves, T, mats } = ctx;
  const { Batch } = ctx; const b = new Batch(mats); const g = new THREE.Group(); g.visible = false; ctx.hidden = g; ctx.root.add(g);
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), new THREE.MeshStandardMaterial({ color: '#5f7a3a', roughness: 1 })); gm.rotation.x = -Math.PI / 2; gm.position.set(0, 0.005, -16.5); g.add(gm);
  b.add(new THREE.BoxGeometry(0.3, 4.4, 7), 'plaster', M(-6.1, 2.2, -16.5), '#ffffff', 0.3); b.add(new THREE.BoxGeometry(0.3, 4.4, 7), 'plaster', M(6.1, 2.2, -16.5), '#ffffff', 0.3); b.add(new THREE.BoxGeometry(12.5, 4.4, 0.3), 'plaster', M(0, 2.2, -20.1), '#ffffff', 0.3);
  for (let i = 0; i < 12; i++) { const s = i < 4 ? -5.8 : i < 8 ? 5.8 : 0, z = s === 0 ? -19.8 : -14 - rnd() * 5.5, x = s === 0 ? -5 + (i - 8) * 2.6 : s; leaves.cluster('leafHeart', x, 1.2 + rnd() * 2.2, z, 0.9, 40, 0.38, rnd, '#8fb05a', '#c9dd96', 2.2); }
  for (let i = 0; i < 12; i++) { const t = i / 11, x = 3.6 + Math.sin(t * 3.4) * 0.7, z = -13.7 - t * 3.2; b.add(new THREE.CylinderGeometry(0.28 + rnd() * 0.08, 0.3, 0.05, 9), 'plain', M(x, 0.03, z, 0, rnd() * 3), ['#a8a08c', '#b5ad98'][i % 2]); }
  const bx = 3.0, bz = -16.7; b.add(new THREE.BoxGeometry(1.2, 0.06, 0.4), 'wood', M(bx, 0.45, bz), '#ffffff', 1.5); b.add(new THREE.BoxGeometry(1.2, 0.3, 0.05), 'wood', M(bx, 0.72, bz - 0.2, -0.1), '#ffffff', 1.5);
  for (const s of [-1, 1]) b.add(taperedTube(curveOf([[bx + s * 0.5, 0.45, bz], [bx + s * 0.55, 0.2, bz], [bx + s * 0.6, 0, bz + 0.05]]), 0.04, 0.025, 5, 8), 'wood', M());
  // small tree
  b.add(taperedTube(curveOf([[0.8, 0, -17.8], [0.95, 1.2, -17.7], [0.7, 2.3, -17.8], [0.85, 3.3, -17.8]]), 0.2, 0.06, 8, 18), 'bark', M());
  [[0.85, 3.3, -17.8], [0.3, 3.0, -17.6], [1.5, 3.1, -17.9]].forEach((p) => leaves.cluster('leafOval', p[0], p[1], p[2], 0.9, 50, 0.4, rnd, '#8fb05a', '#d6e5a0', 0.9));
  lantern(ctx, 4.6, 0, -15.6, 1.2); lantern(ctx, 2.0, 0, -15.0, 1.0);
  ctx.light('hidden', 0xffc98a, 6, 3.4, 1.4, -16.2);
  for (const [x, z] of [[1.5, -14.2], [5.5, -16.0], [5.2, -18.8], [1.0, -19.2], [-1.0, -16]]) { pot(b, x, 0, z, 0.18, 0.26, '#b9693f'); leaves.cluster('leafFern', x, 0.3, z, 0.3, 20, 0.6, rnd); }
  // sun patch + shaft: the "warm sunlight" of the reference, in one soft light
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: T.gobo, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffd9a0' })); sun.rotation.x = -Math.PI / 2; sun.position.set(3.2, 0.02, -16.4); g.add(sun); ctx.sun2 = sun;
  // ----- lush garden: ivy mats on every wall, planter beds, fairy lights, a little table
  const wallIvy = (x, z, ry, along, n) => { for (let i = 0; i < n; i++) { const u = (rnd() - 0.5) * along, y = 0.25 + Math.pow(rnd(), 0.85) * 3.9; const px = ry === 0 || Math.abs(ry) > 3 ? x + u : x, pz = ry === 0 || Math.abs(ry) > 3 ? z : z + u;
    if (Math.abs(ry) > 3 && Math.abs(px - 3.6) < 0.8 && y < 2.4) continue; leaves.add('leafHeart', px, y, pz, 0.26 + rnd() * 0.22, ry + (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.4, ['#8fb05a', '#a9c46f', '#6f9446', '#4f7a3a'][i % 4]); } };
  wallIvy(0, -19.93, 0, 11.6, 700); wallIvy(-5.93, -16.5, Math.PI / 2, 6.6, 380); wallIvy(5.93, -16.5, -Math.PI / 2, 6.6, 380); wallIvy(0, -13.12, Math.PI, 11.6, 320);
  [[-5.2, -15, 0], [-5.2, -18.2, 1], [5.25, -15, 2], [5.25, -18.2, 3], [-2.2, -19.35, 4], [2.4, -19.35, 5]].forEach(([x, z, i]) => { const side = i < 4;
    b.add(new THREE.BoxGeometry(side ? 0.8 : 1.7, 0.45, side ? 1.9 : 0.7), 'plaster', M(x, 0.225, z), '#d8c9a0');
    leaves.cluster(['leafFern', 'leafOvalLight', 'leafOval', 'leafHeart'][i % 4], x, 0.62, z, side ? 0.8 : 0.85, 30, 0.4, rnd, '#ffffff', '#dfe8c0', 1.3); leaves.cluster('petals', x, 0.8, z, 0.6, 16, 0.16, rnd); });
  for (let i = 0; i < 16; i++) leaves.cluster(['leafOvalLight', 'leafFern'][i % 2], (rnd() - 0.5) * 9.5, 0.12, -14.5 - rnd() * 5, 0.5, 8, 0.3, rnd, '#9fc070', '#d9e6b4', 0.4);
  for (let k = 0; k <= 24; k++) { const x = -5.8 + k * 0.48, y = 3.45 - Math.sin(k / 24 * Math.PI) * 0.5; b.add(new THREE.SphereGeometry(0.035, 8, 6), 'glow', M(x, y, -15.3), '#ffe2a0'); if (k % 3 === 0) ctx.glowSprite(x, y, -15.3, 0.55, 0.7); }
  b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 16), 'wood', M(1.7, 0.72, -17.3), '#ffffff', 1.5); b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.7, 8), 'wood', M(1.7, 0.36, -17.3), '#ffffff'); cup(b, 1.82, 0.74, -17.25, '#efe6d2'); candle(ctx, 1.58, 0.74, -17.35, 0.12);
  const wrap = new THREE.Group(); b.flush(wrap); g.add(wrap);
  // the envelope: a natural object on the bench, not a button
  const env = new THREE.Group(); env.position.set(bx + 0.05, 0.495, bz + 0.02); env.rotation.y = 0.5;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.006, 0.13), new THREE.MeshStandardMaterial({ color: '#e5d6b0', roughness: 1 })); env.add(body);
  const flap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.07, 3), new THREE.MeshStandardMaterial({ color: '#d9c79b', roughness: 1 })); flap.rotation.set(Math.PI / 2 * 0 , 0, Math.PI); flap.rotation.x = Math.PI / 2; flap.scale.set(1, 0.02, 1); flap.position.set(0, 0.005, -0.03); flap.rotation.y = Math.PI / 6 * 0; env.add(flap);
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.014, 10), new THREE.MeshStandardMaterial({ color: '#9c5a4c' })); seal.rotation.x = -Math.PI / 2; seal.position.set(0, 0.008, 0.0); env.add(seal);
  env.scale.setScalar(1.9); const eg = ctx.glowSprite(bx + 0.05, 0.62, bz, 1.1, 0.9); g.add(env); ctx.envelope = env; ctx.hit(bx + 0.05, 0.6, bz, 0.34, 'envelope', 'hidden');
}

// ---------------------------------------------------------------- vine curtain over the hidden doorway
export function buildVines(ctx) {
  const { rnd, leaves, batch: b } = ctx; const g = new THREE.Group(); ctx.vineCurtain = g; ctx.root.add(g);
  const mat = new THREE.MeshStandardMaterial({ color: '#4d6b36', roughness: 1 }); const leafMat = new THREE.MeshStandardMaterial({ map: ctx.T.leafHeart, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
  for (let i = 0; i < 16; i++) { const side = i < 8 ? -1 : 1, x = 3.6 + (((i % 8) / 7) - 0.5) * 1.5, len = 1.8 + rnd() * 0.5;
    const strand = new THREE.Group(); strand.position.set(x, 2.35, -12.78); strand.userData.side = side; strand.userData.x0 = x; strand.userData.restRot = (rnd() - 0.5) * 0.05;
    strand.add(new THREE.Mesh(taperedTube(curveOf([[0, 0, 0], [0.03, -len * 0.5, 0.02], [-0.02, -len, 0]]), 0.012, 0.007, 4, 8), mat));
    for (let j = 0; j < 8; j++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), leafMat); l.position.set((rnd() - 0.5) * 0.12, -0.15 - j * (len / 8.5), 0.03 + (rnd() - 0.5) * 0.04); l.rotation.set(0.1, rnd() * 6, rnd() * 0.6); strand.add(l); }
    g.add(strand); }
  ctx.hit(3.6, 1.3, -12.5, 1.25, 'vines', null);
}
