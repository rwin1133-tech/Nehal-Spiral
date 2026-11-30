// Fifi: procedural, stylized likeness based on the founder's photograph (white body, black/dark cap over the head and
// nape, dark flank patch, dark-tipped ears with pink inner ears, slim build, looking up toward the light).
// UNKNOWN from the photo (not invented as facts): front of face, eye colour, tail, belly. See ASSET_MANIFEST.md.
// Modular: replace createFifi() with a GLB loader returning the same interface.
import * as THREE from 'three';

export function createFifi() {
  const white = new THREE.MeshPhysicalMaterial({ color: '#f6efe0', roughness: 0.95, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color('#fff3da') });
  const dark = new THREE.MeshPhysicalMaterial({ color: '#2c231e', roughness: 0.95, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color('#6a5545') });
  const pink = new THREE.MeshStandardMaterial({ color: '#e7a79c', roughness: 0.8 });
  const eyeM = new THREE.MeshStandardMaterial({ color: '#a8a04a', roughness: 0.3 });
  const pupil = new THREE.MeshBasicMaterial({ color: '#1a1512' });
  const S = new THREE.SphereGeometry(1, 20, 14);
  const el = (mat, sx, sy, sz, x, y, z, parent) => { const m = new THREE.Mesh(S, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };

  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body);
  const torso = el(white, 0.08, 0.15, 0.088, 0, 0.155, -0.025, body); torso.rotation.x = -0.18;
  el(white, 0.085, 0.08, 0.115, 0.066, 0.082, -0.045, body); el(white, 0.085, 0.08, 0.115, -0.066, 0.082, -0.045, body); // haunches
  el(white, 0.072, 0.1, 0.068, 0, 0.235, 0.03, body); // chest / neck
  // dark patches (shoulder/flank on one side, saddle on the back): slightly proud of the body surface
  const flank = el(dark, 0.058, 0.085, 0.09, -0.062, 0.14, -0.04, body); flank.rotation.z = 0.2;
  const saddle = el(dark, 0.07, 0.07, 0.06, 0, 0.19, -0.085, body); saddle.scale.y = 0.06 + 0.07; saddle.rotation.x = -0.35;
  // legs
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.085, 4, 8), white); l.position.set(s * 0.036, 0.075, 0.078); body.add(l); el(white, 0.03, 0.016, 0.036, s * 0.036, 0.014, 0.094, body); }
  // tail (segment chain so it can sway)
  const tailRoot = new THREE.Group(); tailRoot.position.set(0.02, 0.03, -0.13); body.add(tailRoot); const segs = []; let parent = tailRoot;
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(0, 0, -0.03 * (i ? 1 : 0.4)); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.014 - i * 0.0006, 0.03, 3, 6), white); m.rotation.x = Math.PI / 2; g.add(m); parent.add(g); g.rotation.y = 0.18; segs.push(g); parent = g; }
  // head
  const head = new THREE.Group(); head.position.set(0, 0.318, 0.045); root.add(head);
  el(white, 0.064, 0.056, 0.058, 0, 0, 0, head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, 1.25), dark); cap.scale.set(0.0665, 0.0585, 0.0605); cap.rotation.x = -0.55; head.add(cap);
  el(white, 0.034, 0.027, 0.032, 0, -0.012, 0.045, head); // muzzle
  el(pink, 0.008, 0.006, 0.006, 0, -0.002, 0.075, head); // nose
  const cheek = el(dark, 0.014, 0.012, 0.012, -0.045, 0.004, 0.032, head); cheek.rotation.z = 0.3; // dark mark beside the eye (visible in the photo)
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.028, 0.012, 0.047); const ball = new THREE.Mesh(S, eyeM); ball.scale.set(0.011, 0.011, 0.007); e.add(ball); const p = new THREE.Mesh(S, pupil); p.scale.set(0.0035, 0.009, 0.004); p.position.z = 0.004; e.add(p); head.add(e); eyes.push(e); }
  const ears = []; for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.04, 0.046, -0.006); e.rotation.set(-0.1, 0, -s * 0.28);
    const o = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.062, 4), dark); o.scale.z = 0.45; o.position.y = 0.025; e.add(o);
    const i = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.046, 4), pink); i.scale.z = 0.3; i.position.set(0, 0.021, 0.0075); e.add(i); head.add(e); ears.push(e); }
  // whiskers
  const wm = new THREE.LineBasicMaterial({ color: '#f4efe4', transparent: true, opacity: 0.7 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const gp = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(s * 0.02, -0.01, 0.06), new THREE.Vector3(s * 0.085, -0.008 + (k - 1) * 0.014, 0.055)]); head.add(new THREE.Line(gp, wm)); }

  // ---- behaviour: stillness first; slow breathing, rare blinks, tail drift, occasional ear flick, gaze toward the visitor
  let t = 0, nextBlink = 2.5, blinkT = -1, nextEar = 6, earT = -1, earSide = 0, yaw = 0, pitch = -0.35, lookAmt = 0; const target = new THREE.Vector3(); const wp = new THREE.Vector3();
  return {
    group: root, head,
    attention: false, // set true while the visitor is near / interacting
    update(dt, cam) {
      t += dt;
      body.scale.y = 1 + Math.sin(t * 1.7) * 0.012; torso.scale.x = 0.085 * (1 + Math.sin(t * 1.7) * 0.01);
      nextBlink -= dt; if (nextBlink < 0) { blinkT = 0; nextBlink = 3 + Math.random() * 4; }
      let k = 1; if (blinkT >= 0) { blinkT += dt; k = Math.abs(blinkT - 0.07) / 0.07; if (blinkT > 0.14) { blinkT = -1; k = 1; } } eyes.forEach((e) => { e.scale.y = Math.max(0.1, Math.min(1, k)); });
      nextEar -= dt; if (nextEar < 0) { earT = 0; earSide = Math.random() > 0.5 ? 1 : 0; nextEar = 5 + Math.random() * 9; }
      if (earT >= 0) { earT += dt; ears[earSide].rotation.z += Math.sin(earT * 30) * 0.02 * (earT < 0.3 ? 1 : 0); if (earT > 0.35) earT = -1; }
      segs.forEach((s, i) => { s.rotation.y = 0.18 + Math.sin(t * 0.9 + i * 0.55) * 0.07 * (1 + i * 0.15); s.rotation.x = Math.sin(t * 0.6 + i) * 0.03; });
      // gaze: toward the camera when attended, otherwise drift up toward the light (as in the reference photo)
      wp.setFromMatrixPosition(head.matrixWorld);
      let ty = 0.35, tp = -0.38; // idle: look up and slightly aside
      if (this.attention && cam) { target.copy(cam.position).sub(wp); const local = target.applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()).invert()); ty = Math.max(-1.0, Math.min(1.0, Math.atan2(local.x, local.z))); tp = Math.max(-0.5, Math.min(0.35, -Math.atan2(local.y, Math.hypot(local.x, local.z)))); }
      yaw += (ty - yaw) * Math.min(1, dt * 1.6); pitch += (tp - pitch) * Math.min(1, dt * 1.6);
      head.rotation.set(pitch, yaw, Math.sin(t * 0.4) * 0.02);
    },
  };
}
