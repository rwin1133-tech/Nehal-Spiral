// Instanced leaf cards with a cheap vertex sway. One InstancedMesh per species (few draw calls, lots of foliage).
import * as THREE from 'three';
import { M } from './builder.js';

export class Leaves {
  constructor(T, timeUniform) {
    this.T = T; this.time = timeUniform; this.lists = new Map();
    this.geo = new THREE.PlaneGeometry(1, 1); this.geo.translate(0, 0.5, 0);
    this.group = new THREE.Group(); this.meshes = [];
    this._c = new THREE.Color();
  }
  add(kind, x, y, z, size, ry, tilt, color = '#ffffff') {
    if (!this.lists.has(kind)) this.lists.set(kind, []);
    this.lists.get(kind).push({ m: M(x, y, z, tilt, ry, (Math.sin(x * 7 + z * 3) * 0.3), size, size, size), color });
  }
  // A cloud of leaves around (cx,cy,cz). Leaves point outward and up, like a real shrub.
  cluster(kind, cx, cy, cz, radius, n, size, rnd, tintA = '#ffffff', tintB = '#d8e8b8', flatten = 1) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * radius, h = (rnd() - 0.4) * radius * flatten;
      const col = this._c.set(tintA).lerp(new THREE.Color(tintB), rnd()).getStyle();
      this.add(kind, cx + Math.cos(a) * r, cy + h, cz + Math.sin(a) * r, size * (0.7 + rnd() * 0.6), -a + Math.PI / 2 + (rnd() - 0.5) * 0.6, -0.5 - rnd() * 0.7, col);
    }
  }
  build() {
    for (const [kind, list] of this.lists) {
      for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5453) % (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } // deterministic shuffle so setDensity thins evenly
      const tex = this.T[kind]; if (!tex) continue;
      const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 });
      const time = this.time;
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = time;
        sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
          `#include <begin_vertex>
           #ifdef USE_INSTANCING
             vec3 ip = vec3(instanceMatrix[3]);
             float sw = sin(uTime*0.9 + ip.x*1.7 + ip.z*1.3 + ip.y)*0.045;
             transformed.x += sw * position.y; transformed.z += cos(uTime*0.7 + ip.x*1.1)*0.03*position.y;
           #endif`);
      };
      const mesh = new THREE.InstancedMesh(this.geo, mat, list.length);
      mesh.frustumCulled = false; mesh.userData.full = list.length;
      list.forEach((l, i) => { mesh.setMatrixAt(i, l.m); mesh.setColorAt(i, new THREE.Color(l.color)); });
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      this.group.add(mesh); this.meshes.push(mesh);
    }
    return this.group;
  }
  // Quality scaling: draw only a fraction of leaves (instances are shuffled so it thins evenly)
  setDensity(f) { this.meshes.forEach((m) => { m.count = Math.max(1, Math.floor(m.userData.full * f)); }); }
}
