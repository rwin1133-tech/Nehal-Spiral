// Shell of the café: courtyard, keyhole entrance, hall, skylight, central tree. Coordinates in metres.
// x: left(-)/right(+), y: up, z: +z is the courtyard (visitor start), -z runs into the café.
import * as THREE from 'three';
import { Batch, M, taperedTube, curveOf, wallOpeningShape } from './builder.js';
import { C } from '../config/palette.js';
import { lantern, candle, pot } from './furniture.js';

export const HALL = { x0: -7.5, x1: 7.5, z0: 0, z1: -13, h: 4.4 };

export function wallWithHole(width, height, hole, cx = 0, depth = 0.3, y0 = -0.4) {
  const s = new THREE.Shape(); s.moveTo(-width / 2, y0); s.lineTo(width / 2, y0); s.lineTo(width / 2, height); s.lineTo(-width / 2, height); s.closePath();
  s.holes.push(new THREE.Path(hole.map((p) => new THREE.Vector2(p.x + cx, p.y))));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -depth / 2); return g;
}
export const archProfile = (k = 1) => [[1.2 * k, 0.02], [1.24 * k, 0.9 * k], [1.42 * k, 1.9 * k], [1.4 * k, 2.7 * k], [1.0 * k, 3.35 * k], [0, 3.68 * k]];

export function buildArchitecture(ctx) {
  const { mats, T, rnd, leaves, root } = ctx;
  const b = new Batch(mats);

  // ---------- Ground (courtyard + hall share one stamped-concrete floor) ----------
  b.add(new THREE.PlaneGeometry(18, 24), 'floor', M(0, 0, -1.5, -Math.PI / 2), '#ffffff', 9);

  // ---------- Facade with keyhole arch ----------
  const hole = wallOpeningShape(archProfile());
  b.add(wallWithHole(18, 7.6, hole, 0), 'plaster', M(0, 0, 0), '#ffffff', 0.35);

  // Wooden frame that widens into foot-curves at the base
  const inner = hole, c = new THREE.Vector2(0, 1.7);
  const outer = inner.map((p, i) => {
    const a = inner[Math.max(0, i - 1)], d = inner[Math.min(inner.length - 1, i + 1)];
    let n = new THREE.Vector2(d.y - a.y, -(d.x - a.x)).normalize(); if (n.dot(p.clone().sub(c)) < 0) n.negate();
    const t = 0.15 + 0.12 * Math.max(0, 1 - p.y / 1.5); return p.clone().add(n.multiplyScalar(t));
  });
  const fs = new THREE.Shape([...outer, ...inner.slice().reverse()]);
  const frame = new THREE.ExtrudeGeometry(fs, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 4 }); frame.translate(0, 0, -0.25);
  b.add(frame, 'wood', M(0, 0, 0), '#ffffff', 1.2);

  // Green reveal tunnel with a smaller inner arch (as in the reference)
  const k = 0.84, tun = 1.05, ring = (z, s) => hole.map((p) => new THREE.Vector3(p.x * s, 1.7 + (p.y - 1.7) * s * (p.y < 1.7 ? 1 : 1), z));
  const rA = ring(0.14, 1), rB = ring(-tun, k);
  const pos = [], idx = [];
  rA.forEach((p) => pos.push(p.x, p.y, p.z)); rB.forEach((p) => pos.push(p.x, p.y, p.z));
  const n = rA.length; for (let i = 0; i < n - 1; i++) idx.push(i, i + n, i + 1, i + 1, i + n, i + n + 1);
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setIndex(idx); tg.computeVertexNormals();
  const uvs = []; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) uvs.push((i / n) * 3, r); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  b.add(tg, 'olive', M(), '#ffffff', 1);
  const innerFrame = new THREE.Shape([...outer.map((p) => p.clone().multiplyScalar(0.84).add(new THREE.Vector2(0, 0.27))), ...inner.map((p) => p.clone().multiplyScalar(0.84).add(new THREE.Vector2(0, 0.27))).reverse()]);
  const f2 = new THREE.ExtrudeGeometry(innerFrame, { depth: 0.2, bevelEnabled: false, curveSegments: 4 }); f2.translate(0, 0, -tun - 0.1);
  b.add(f2, 'wood', M(), '#ffffff', 1.2);
  // Lit book niches on both sides of the reveal
  for (const sx of [-1, 1]) for (const y of [1.0, 1.75, 2.5]) {
    const hw = (y < 1.9 ? 1.3 : y < 2.6 ? 1.3 : 1.1) * 1.0;
    b.add(new THREE.BoxGeometry(0.46, 0.04, 0.7), 'wood', M(sx * (hw - 0.45), y, -0.5));
    for (let i = 0; i < 3; i++) b.add(new THREE.BoxGeometry(0.05 + rnd() * 0.04, 0.27 + rnd() * 0.08, 0.2), 'plain', M(sx * (hw - 0.55) + (i - 1) * 0.09, y + 0.16, -0.45 + (rnd() - 0.5) * 0.3, 0, rnd() * 0.2), ['#9aa86a', '#d8c28a', '#c98f8d', '#e8dcc0', '#6f8a4a'][(rnd() * 5) | 0]);
    ctx.glowSprite(sx * (hw - 0.6), y + 0.25, -0.5, 0.9, 0.5);
  }

  // ---------- Logo (extracted from the original file, not redrawn) ----------
  const logoTex = ctx.loadTexture(`${import.meta.env.BASE_URL}assets/brand/nehal-logo.png`);
  const lw = 2.0, lh = lw * (533 / 711);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(lw * 1.02, lh * 1.02), new THREE.MeshBasicMaterial({ map: logoTex, color: '#000000', transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.position.set(0.03, 4.62 - 0.035, 0.172);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: logoTex, color: '#f3e6c4', transparent: true }));
  logo.position.set(0, 4.62, 0.18); logo.name = 'logo';
  root.add(shadow, logo); ctx.logo = logo;
  ctx.glowSprite(0, 4.62, 0.3, 3.4, 0.55);

  // ---------- Facade dressing: dappled leaf shadows, wall tree, vines ----------
  const ls = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.2), new THREE.MeshBasicMaterial({ map: T.leafShadow, transparent: true, opacity: 0.8, depthWrite: false }));
  T.leafShadow.repeat.set(1.6, 1); ls.position.set(-4.6, 2.9, 0.16); root.add(ls);
  const trunk = curveOf([[-5.8, 0, 0.36], [-5.55, 1.2, 0.34], [-5.95, 2.4, 0.32], [-5.4, 3.6, 0.32], [-5.7, 4.9, 0.3]]);
  b.add(taperedTube(trunk, 0.16, 0.05, 8, 24), 'bark', M());
  const branches = [[[-5.95, 2.3, 0.33], [-6.8, 2.8, 0.34], [-7.7, 3.2, 0.33]], [[-5.45, 3.5, 0.32], [-4.6, 3.9, 0.32], [-3.7, 4.5, 0.3]], [[-5.7, 4.2, 0.3], [-6.6, 4.7, 0.3], [-7.9, 5.2, 0.3]], [[-5.6, 1.3, 0.35], [-6.3, 1.7, 0.35], [-7.2, 1.9, 0.34]]];
  branches.forEach((pts) => { b.add(taperedTube(curveOf(pts), 0.05, 0.015, 6, 12), 'bark', M()); const e = pts[pts.length - 1], m2 = pts[1];
    leaves.cluster('leafOval', m2[0], m2[1], 0.4, 0.55, 14, 0.34, rnd, '#9db36a', '#d6e0a0', 0.8); leaves.cluster('leafOval', e[0], e[1], 0.4, 0.55, 18, 0.36, rnd, '#9db36a', '#d6e0a0', 0.8); });
  leaves.cluster('leafOval', -5.7, 4.6, 0.4, 0.8, 24, 0.36, rnd, '#9db36a', '#d6e0a0', 0.8);
  for (let i = 0; i < 6; i++) { // hanging vines, upper right
    const x = 2.6 + rnd() * 5.6, len = 1.3 + rnd() * 1.8;
    const v = curveOf([[x, 5.7, 0.28], [x + 0.15, 5.7 - len * 0.4, 0.3], [x - 0.1, 5.7 - len * 0.75, 0.3], [x + 0.05, 5.7 - len, 0.3]]);
    b.add(taperedTube(v, 0.016, 0.006, 5, 10), 'bark', M());
    for (let j = 0; j < 9; j++) { const t = (j + 0.4) / 9, p = v.getPoint(t); leaves.add('leafHeart', p.x, p.y - 0.12, p.z + 0.03, 0.22 + rnd() * 0.08, rnd() * 6, -0.2 + rnd() * 0.4, '#9ab86a'); }
  }

  // ---------- Courtyard enclosure & foliage so the outside never shows an edge ----------
  b.add(new THREE.BoxGeometry(0.3, 4.2, 10.6), 'plaster', M(-9.15, 2.1, 5.3), '#ffffff', 0.3);
  b.add(new THREE.BoxGeometry(0.3, 4.2, 10.6), 'plaster', M(9.15, 2.1, 5.3), '#ffffff', 0.3);
  b.add(new THREE.BoxGeometry(18.6, 3.4, 0.3), 'plaster', M(0, 1.7, 10.6), '#ffffff', 0.3);
  for (const [x, z, s] of [[-8.3, 3, 1], [-8.4, 7, 1.1], [8.3, 4, 1], [8.4, 8, 1.1], [-3, 10.1, 1], [3.5, 10.1, 1.2], [0, 10.1, 1]]) leaves.cluster('leafOval', x, 1.3, z, 1.2 * s, 70, 0.5, rnd, '#7f9a52', '#c2d68c', 1.6);

  // ---------- Hall shell ----------
  const { x0, x1, z1, h } = HALL;
  b.add(new THREE.BoxGeometry(0.3, h, -z1), 'plaster', M(x0 - 0.15, h / 2, z1 / 2), '#ffffff', 0.35);
  b.add(new THREE.BoxGeometry(0.3, h, -z1), 'plaster', M(x1 + 0.15, h / 2, z1 / 2), '#ffffff', 0.35);
  // back wall with a small round-topped doorway (x=3.6) hidden behind a vine curtain
  b.add(wallWithHole(x1 - x0 + 0.6, h + 0.2, wallOpeningShape(archProfile(0.57)), 3.6), 'plaster', M(0, 0, z1 - 0.15), '#ffffff', 0.35);
  // Ceiling around a skylight opening (x ±2.7, z -3.2..-8.8)
  const cy = h + 0.05;
  b.add(new THREE.BoxGeometry(15.6, 0.2, 3.2), 'plaster', M(0, cy, -1.6), '#d6dca4');
  b.add(new THREE.BoxGeometry(15.6, 0.2, 4.2), 'plaster', M(0, cy, -10.9), '#d6dca4');
  b.add(new THREE.BoxGeometry(4.9, 0.2, 5.6), 'plaster', M(-5.15, cy, -6), '#d6dca4');
  b.add(new THREE.BoxGeometry(4.9, 0.2, 5.6), 'plaster', M(5.15, cy, -6), '#d6dca4');
  for (let z = -3.4; z > -8.9; z -= 0.62) b.add(new THREE.BoxGeometry(5.8, 0.09, 0.09), 'wood', M(0, cy - 0.1, z), '#ffffff', 2);
  for (let x = -2.4; x <= 2.5; x += 1.2) b.add(new THREE.BoxGeometry(0.12, 0.16, 5.8), 'wood', M(x, cy - 0.12, -6), '#ffffff', 2);
  // pergola vines + fairy lights
  for (let i = 0; i < 14; i++) { const x = (rnd() - 0.5) * 5.2, z = -3.6 - rnd() * 5, len = 0.5 + rnd() * 1.1;
    const v = curveOf([[x, cy - 0.12, z], [x + 0.1, cy - 0.12 - len * 0.5, z], [x - 0.05, cy - 0.12 - len, z + 0.05]]);
    b.add(taperedTube(v, 0.013, 0.006, 4, 6), 'bark', M()); for (let j = 0; j < 5; j++) { const p = v.getPoint(j / 4); leaves.add('leafHeart', p.x, p.y - 0.1, p.z, 0.2, rnd() * 6, 0.1, '#8fae5c'); } }
  const bulbs = new THREE.Group();
  for (let i = 0; i < 26; i++) { const t = i / 25, x = -2.5 + t * 5, z = -3.3 - 0.4 * Math.sin(t * 9), y = cy - 0.35 - Math.abs(Math.sin(t * Math.PI * 4)) * 0.18;
    b.add(new THREE.SphereGeometry(0.022, 6, 5), 'glow', M(x, y, z), '#ffe2a0'); }
  root.add(bulbs);

  // ---------- Central living tree (landmark visible through the arch) ----------
  const tp = [[0, 0, -6], [0.1, 1.2, -6.05], [-0.08, 2.4, -5.95], [0.08, 3.5, -6], [0, 4.7, -6]];
  b.add(taperedTube(curveOf(tp), 0.27, 0.1, 12, 30, 0.6), 'bark', M(), '#ffffff', 1);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3, e = 0.7 + rnd() * 0.8; // buttress roots, broad at the base
    b.add(taperedTube(curveOf([[Math.cos(a) * 0.12, 0.9, -6 + Math.sin(a) * 0.12], [Math.cos(a) * (0.25 + e * 0.35), 0.28, -6 + Math.sin(a) * (0.25 + e * 0.35)], [Math.cos(a) * (0.3 + e), 0.0, -6 + Math.sin(a) * (0.3 + e)]]), 0.15, 0.035, 7, 12, 0.7), 'bark', M()); }
  const crown = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + rnd() * 0.4, y = 2.7 + rnd() * 0.9, r = 1.3 + rnd() * 1.0;
    const pts = [[0, y - 0.2, -6], [Math.cos(a) * r * 0.5, y + 0.35, -6 + Math.sin(a) * r * 0.5], [Math.cos(a) * r, y + 0.8 + rnd() * 0.4, -6 + Math.sin(a) * r]];
    b.add(taperedTube(curveOf(pts), 0.06, 0.015, 6, 10), 'bark', M()); crown.push(pts[2]); }
  crown.forEach((p) => { leaves.cluster('leafOval', p[0], p[1], p[2], 0.95, 70, 0.5, rnd, '#8fb05a', '#d2e29a', 0.8); leaves.cluster('leafOvalLight', p[0] * 0.7, p[1] - 0.3, 0.7 * (p[2] + 6) - 6, 0.8, 30, 0.45, rnd, '#9db36a', '#e0eaa8', 0.8); });
  leaves.cluster('leafOval', 0, 4.4, -6, 1.3, 110, 0.55, rnd, '#8fb05a', '#d2e29a', 0.7);
  ctx.treeTop = new THREE.Vector3(0, 4.7, -6);

  // ---------- Entrance dressing from the reference: lanterns + candles + potted plants along the wall base ----------
  lantern(ctx, -2.7, 0, 1.0, 1.5); lantern(ctx, 2.8, 0, 1.0, 1.3);
  for (const [x, z] of [[-2.3, 0.9], [-2.1, 1.25], [-3.1, 1.2], [2.4, 1.1], [3.2, 0.9], [2.2, 0.75]]) candle(ctx, x, 0, z, 0.1 + rnd() * 0.12);
  for (const [x, z, k, s] of [[-6.2, 1.0, 'leafOval', 1.1], [-3.5, 0.9, 'leafFinger', 1.0], [-2.0, 0.7, 'leafFern', 0.7], [2.2, 0.7, 'leafOval', 0.7], [3.7, 0.9, 'leafFinger', 1.1], [6.6, 1.0, 'leafFern', 1.0], [-7.6, 0.9, 'leafHeart', 1.0], [7.8, 1.0, 'leafOval', 1.1]]) { pot(b, x, 0, z, 0.2 * s, 0.28 * s, ['#b9693f', '#e4d6b8', '#a58b6a'][(rnd() * 3) | 0]); leaves.cluster(k, x, 0.3 * s, z, 0.32 * s, 26, 0.5 * s + 0.2, rnd, '#ffffff', '#dfe8c0', 2); }
  // ivy spilling over the top edge of the facade
  for (let i = 0; i < 260; i++) { const x = (rnd() - 0.5) * 17.5, y = 7.5 - Math.pow(rnd(), 1.8) * 1.5; leaves.add('leafHeart', x, y, 0.22 + rnd() * 0.05, 0.32 + rnd() * 0.16, (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.5, ['#8fb05a', '#a9c46f', '#7da04d'][i % 3]); }

  // ---------- Light pools: dappled sun on the floor (tinted gobo), plus sky shaft ----------
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.6), new THREE.MeshBasicMaterial({ map: T.gobo, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffd9a0' }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0.2, 0.015, -6); T.gobo.repeat.set(2, 2); root.add(pool); ctx.pool = pool;
  const pool2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ map: T.gobo, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffd9a0' }));
  pool2.rotation.x = -Math.PI / 2; pool2.position.set(-1, 0.015, 4.5); root.add(pool2); ctx.pool2 = pool2;
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), new THREE.MeshBasicMaterial({ color: '#ffe1a8', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(-0.6, 2.3, -4.2); shaft.rotation.set(0, 0.5, 0.18); root.add(shaft);

  // ---------- Wall life: dappled leaf shadows + climbing ivy so no wall reads as a blank block ----------
  const shade = (w, h, x, y, z, ry, op = 0.55) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T.leafShadow, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); };
  shade(15, 4.2, 0, 2.2, z1 + 0.02, 0, 0.5); shade(12.5, 4.2, x0 + 0.02, 2.2, -6.5, Math.PI / 2, 0.45); shade(12.5, 4.2, x1 - 0.02, 2.2, -6.5, -Math.PI / 2, 0.45);
  const ivy = (x, y, z, ry, n, spread) => { for (let i = 0; i < n; i++) leaves.add('leafHeart', x + Math.cos(ry) * (rnd() - 0.5) * spread, y + (rnd() - 0.5) * spread * 0.8, z - Math.sin(ry) * (rnd() - 0.5) * spread, 0.3 + rnd() * 0.18, ry + (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.4, ['#8fb05a', '#a9c46f', '#6f9446'][i % 3]); };
  ivy(-1.0, 2.6, z1 + 0.1, 0, 260, 3.6); ivy(-6.2, 2.0, z1 + 0.1, 0, 160, 2.4); ivy(6.3, 3.2, z1 + 0.1, 0, 140, 2.4); ivy(0, 3.9, z1 + 0.1, 0, 220, 8); ivy(-3.4, 1.4, z1 + 0.1, 0, 90, 2); ivy(3.4, 1.2, z1 + 0.1, 0, 90, 2);
  ivy(x0 + 0.1, 3.4, -1.5, Math.PI / 2, 150, 2.6); ivy(x1 - 0.1, 3.5, -8.5, -Math.PI / 2, 150, 2.6); ivy(x0 + 0.1, 2.2, -9, Math.PI / 2, 110, 2.4); ivy(x1 - 0.1, 2.4, -3.5, -Math.PI / 2, 110, 2.4);
  b.flush(root);
}
