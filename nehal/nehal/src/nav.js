// Camera rig: guided movement between waypoints + free look (drag), with inertia. No joystick.
import * as THREE from 'three';
import { clamp, easeInOut } from './utils/rng.js';

const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
export const poseOf = (pos, look) => { const dx = look[0] - pos[0], dy = look[1] - pos[1], dz = look[2] - pos[2]; return { pos: new THREE.Vector3(...pos), yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }; };

export class Rig {
  constructor(camera, dom, { onTap }) {
    this.cam = camera; this.dom = dom; this.onTap = onTap; this.yaw = 0; this.pitch = 0; this.vel = { x: 0, y: 0 };
    this.tween = null; this.locked = false; this.drag = null; this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    camera.rotation.order = 'YXZ';
    dom.addEventListener('pointerdown', (e) => { if (this.locked || this.tween) { this.down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; return; } dom.setPointerCapture(e.pointerId); this.drag = { x: e.clientX, y: e.clientY }; this.down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; this.vel.x = this.vel.y = 0; });
    dom.addEventListener('pointermove', (e) => { if (!this.drag) return; const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y; this.drag = { x: e.clientX, y: e.clientY }; this.down.moved += Math.abs(dx) + Math.abs(dy);
      const s = 0.0042; this.yaw += dx * s; this.pitch = clamp(this.pitch + dy * s, -0.85, 0.75); this.vel.x = dx * s * 60; this.vel.y = dy * s * 60; });
    const up = (e) => { const d = this.down; this.drag = null; this.down = null; if (d && d.moved < 10 && performance.now() - d.t < 600) this.onTap(e.clientX, e.clientY); };
    dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', () => { this.drag = null; this.down = null; });
  }
  snap(pos, look) { const p = poseOf(pos, look); this.cam.position.copy(p.pos); this.yaw = p.yaw; this.pitch = p.pitch; this.apply(); }
  goTo(pos, look, dur = 1.9) {
    const p = poseOf(pos, look); if (this.reduced) dur = 0.01;
    return new Promise((res) => { this.tween = { t: 0, dur, from: { pos: this.cam.position.clone(), yaw: this.yaw, pitch: this.pitch }, to: p, res }; });
  }
  update(dt) {
    if (this.tween) {
      const tw = this.tween; tw.t += dt; const k = easeInOut(Math.min(1, tw.t / tw.dur));
      this.cam.position.lerpVectors(tw.from.pos, tw.to.pos, k); this.yaw = tw.from.yaw + angDiff(tw.from.yaw, tw.to.yaw) * k; this.pitch = tw.from.pitch + (tw.to.pitch - tw.from.pitch) * k;
      if (tw.t >= tw.dur) { this.tween = null; tw.res(); }
    } else if (!this.drag && (Math.abs(this.vel.x) > 0.001 || Math.abs(this.vel.y) > 0.001)) {
      this.yaw += this.vel.x * dt; this.pitch = clamp(this.pitch + this.vel.y * dt, -0.85, 0.75); const f = Math.pow(0.02, dt); this.vel.x *= f; this.vel.y *= f;
    }
    this.apply();
  }
  apply() { this.cam.rotation.set(this.pitch, this.yaw, 0); }
  resize(w, h) { this.cam.aspect = w / h; const a = w / h; this.cam.fov = a < 1 ? clamp(74 + (1 - a) * 18, 74, 84) : 66; this.cam.updateProjectionMatrix(); }
}
