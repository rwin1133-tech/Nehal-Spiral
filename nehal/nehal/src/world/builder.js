// Geometry helpers. Everything static is merged per material to keep draw calls low on phones.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  _e.set(rx, ry, rz); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}

export class Batch {
  constructor(materials) { this.materials = materials; this.parts = new Map(); }
  add(geo, key, matrix, color = '#ffffff', uvScale = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (matrix) g.applyMatrix4(matrix);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (uvScale !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvScale, uv.getY(i) * uvScale); }
    const c = new THREE.Color(color); const n = g.attributes.position.count; const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!this.parts.has(key)) this.parts.set(key, []);
    this.parts.get(key).push(g); return this;
  }
  flush(parent) {
    for (const [key, list] of this.parts) {
      const geo = mergeGeometries(list, false); const mesh = new THREE.Mesh(geo, this.materials[key]);
      mesh.name = `batch:${key}`; mesh.frustumCulled = true; parent.add(mesh); list.forEach((g) => g.dispose());
    }
    this.parts.clear(); return parent;
  }
}

// Tube with varying radius, used for trunks, roots, branches, vines.
export function taperedTube(curve, r0, r1, radial = 8, segs = 20, power = 1) {
  const pts = curve.getSpacedPoints(segs), fr = curve.computeFrenetFrames(segs, false);
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, r = r0 + (r1 - r0) * Math.pow(t, power);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2, n = fr.normals[i], b = fr.binormals[i];
      const nx = Math.cos(a) * n.x + Math.sin(a) * b.x, ny = Math.cos(a) * n.y + Math.sin(a) * b.y, nz = Math.cos(a) * n.z + Math.sin(a) * b.z;
      pos.push(pts[i].x + nx * r, pts[i].y + ny * r, pts[i].z + nz * r); nor.push(nx, ny, nz); uv.push(j / radial, t * curve.getLength() * 0.6);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
export const curveOf = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);

// Flat band between two radii over an angular range (counter top, rugs, paths)
export function arcBand(r0, r1, a0, a1, y = 0, seg = 32) {
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) { const a = a0 + ((a1 - a0) * i) / seg, c = Math.cos(a), s = Math.sin(a);
    pos.push(c * r0, y, s * r0, c * r1, y, s * r1); nor.push(0, 1, 0, 0, 1, 0); uv.push(i / seg * 4, 0, i / seg * 4, 1); }
  for (let i = 0; i < seg; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// Vertical curved wall (outer face) over an angular range
export function arcWall(r, a0, a1, h, seg = 32, inward = false) {
  const g = new THREE.CylinderGeometry(r, r, h, seg, 1, true, a0, a1 - a0); g.translate(0, h / 2, 0); if (inward) g.scale(-1, 1, 1); return g;
}
export const wallOpeningShape = (halfProfile) => {
  // halfProfile: [x,y] points from bottom-right up to the apex (x=0). Returns closed polyline (CCW) of the whole arch.
  const right = halfProfile.map(([x, y]) => new THREE.Vector2(x, y));
  const left = [...halfProfile].reverse().map(([x, y]) => new THREE.Vector2(-x, y));
  const spline = new THREE.SplineCurve([...right, ...left.slice(1)]);
  return spline.getPoints(80);
};
