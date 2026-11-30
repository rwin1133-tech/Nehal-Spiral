// Reusable pieces (all geometry goes into the shared Batch, so a table costs no extra draw calls).
import * as THREE from 'three';
import { M, taperedTube, curveOf } from './builder.js';
import { C } from '../config/palette.js';

const rot = (geo, rx = 0, ry = 0, rz = 0) => { const g = geo.clone(); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g; };
const mul = (base, local) => base.clone().multiply(local);

export function chair(b, x, z, ry, cushion = C.pink, y0 = 0) {
  const base = M(x, y0, z, 0, ry, 0);
  b.add(new THREE.CylinderGeometry(0.21, 0.2, 0.045, 14), 'wood', mul(base, M(0, 0.45, 0)), '#ffffff', 1.5);
  b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 14), 'cushion', mul(base, M(0, 0.495, 0)), cushion);
  for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.CylinderGeometry(0.014, 0.02, 0.45, 6), 'wood', mul(base, M(lx * 0.15, 0.225, lz * 0.15, -lz * 0.09, 0, lx * 0.09)), '#ffffff');
  const arc = Math.PI * 0.82, phi = arc / 2 + Math.PI / 2;
  for (const yy of [0.62, 0.7, 0.78]) b.add(rot(new THREE.TorusGeometry(0.215, 0.017, 5, 14, arc), Math.PI / 2, phi), 'wood', mul(base, M(0, yy, 0)), '#ffffff');
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.014, 0.016, 0.34, 5), 'wood', mul(base, M(s * 0.15, 0.62, -0.15)), '#ffffff');
}

export function roundTable(b, x, z, r = 0.55, h = 0.76, y0 = 0) {
  b.add(new THREE.CylinderGeometry(r, r, 0.05, 28), 'wood', M(x, y0 + h, z), '#ffffff', 1.6);
  b.add(new THREE.TorusGeometry(r, 0.012, 4, 28), 'wood', M(x, y0 + h + 0.025, z, Math.PI / 2), '#8a5a30');
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4, dx = Math.cos(a), dz = Math.sin(a), s = 0.55 + 0.45 * ((i * 37) % 5) / 5;
    b.add(taperedTube(curveOf([[dx * 0.04, h - 0.02, dz * 0.04], [dx * 0.12, h * 0.55, dz * 0.12], [dx * 0.3 * s, 0.14, dz * 0.3 * s], [dx * 0.5 * s, 0.0, dz * 0.5 * s]]), 0.06, 0.022, 6, 12), 'wood', M(x, y0, z), '#ffffff');
  }
}

export function pot(b, x, y, z, r = 0.12, h = 0.16, color = '#b9693f') {
  b.add(new THREE.CylinderGeometry(r, r * 0.72, h, 12), 'ceramic', M(x, y + h / 2, z), color);
  b.add(new THREE.CylinderGeometry(r * 0.94, r * 0.94, 0.02, 12), 'plain', M(x, y + h - 0.01, z), '#4a3426');
}
export function cup(b, x, y, z, color = '#efe6d2') {
  b.add(new THREE.CylinderGeometry(0.045, 0.034, 0.06, 12), 'ceramic', M(x, y + 0.03, z), color);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.004, 12), 'plain', M(x, y + 0.058, z), '#3a2216');
  b.add(new THREE.TorusGeometry(0.02, 0.006, 4, 8, Math.PI), 'ceramic', M(x + 0.05, y + 0.03, z, 0, 0, -Math.PI / 2), color);
  b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.006, 14), 'ceramic', M(x, y + 0.003, z), color);
}
export function candle(ctx, x, y, z, h = 0.12, flame = true) {
  ctx.batch.add(new THREE.CylinderGeometry(0.022, 0.024, h, 8), 'ceramic', M(x, y + h / 2, z), '#f3ead2');
  if (flame) ctx.flame(x, y + h + 0.035, z);
}
export function lantern(ctx, x, y, z, s = 1) {
  const b = ctx.batch;
  b.add(new THREE.BoxGeometry(0.2 * s, 0.025, 0.2 * s), 'plain', M(x, y + 0.0125, z), '#2d2a24');
  b.add(new THREE.BoxGeometry(0.17 * s, 0.3 * s, 0.17 * s), 'glow', M(x, y + 0.18 * s, z), '#ffd89a');
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new THREE.BoxGeometry(0.014, 0.34 * s, 0.014), 'plain', M(x + dx * 0.09 * s, y + 0.19 * s, z + dz * 0.09 * s), '#2d2a24');
  b.add(new THREE.ConeGeometry(0.13 * s, 0.1 * s, 4), 'plain', M(x, y + 0.4 * s, z, 0, Math.PI / 4), '#2d2a24');
  b.add(new THREE.TorusGeometry(0.05 * s, 0.006, 4, 10, Math.PI), 'plain', M(x, y + 0.45 * s, z), '#2d2a24');
  ctx.glowSprite(x, y + 0.2 * s, z, 1.1 * s, 0.7);
}

// Books of varied size/colour in a row; returns positions so special books can be placed.
export const BOOK_COLORS = ['#6f8a4a', '#c98f8d', '#d8c28a', '#e8dcc0', '#8a6644', '#4f6b45', '#b5776b', '#cdb88f', '#9aa86a', '#7a5a3a'];
export function bookRow(ctx, x, y, z, count, axis = 'x', dir = 1, maxH = 0.3) {
  let o = 0; const out = [];
  for (let i = 0; i < count; i++) {
    const w = 0.035 + ctx.rnd() * 0.04, h = maxH * (0.72 + ctx.rnd() * 0.28), d = 0.17 + ctx.rnd() * 0.05, tilt = ctx.rnd() > 0.93 ? (ctx.rnd() - 0.5) * 0.5 : 0;
    const col = BOOK_COLORS[(ctx.rnd() * BOOK_COLORS.length) | 0]; const p = o + w / 2; o += w + 0.004;
    const px = axis === 'x' ? x + dir * p : x, pz = axis === 'z' ? z + dir * p : z;
    ctx.batch.add(new THREE.BoxGeometry(axis === 'x' ? w : d, h, axis === 'x' ? d : w), 'plain', M(px, y + h / 2, pz, 0, 0, tilt), col);
    out.push({ x: px, z: pz, w, h });
  }
  return { length: o, books: out };
}
export const place = M;
