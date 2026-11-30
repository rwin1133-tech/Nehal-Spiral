import './styles.css';
import * as THREE from 'three';
import { buildWorld } from './world/world.js';
import { createFifi } from './characters/fifi.js';
import { Rig } from './nav.js';
import { AudioEngine } from './audio/engine.js';
import { WP, CLOSE } from './config/waypoints.js';
import { AREAS, FIFI, MENU, OTHER_BOOKS, GARDEN_MESSAGES, SYMBOLIC_PLANTS, ALCHEMIST } from './config/content.js';
import { state, set, discover } from './state/store.js';
import { createOrder, orderStatus, remainingMs, announce, collect, formatRemaining } from './state/order.js';
import * as UI from './ui/ui.js';
import { drawSketch } from './world/sketches.js';
import { PHOTO_DIMS } from './world/world.js';

const q = new URLSearchParams(location.search); const DEBUG = q.has('debug');
const $ = (s) => document.querySelector(s);

async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('400 20px Vazirmatn'), document.fonts.load('700 60px Vazirmatn')]), new Promise((r) => setTimeout(r, 2500))]); } catch { /* fallback font is acceptable */ }
  const canvas = $('#c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  const scene = new THREE.Scene(); { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#d9d5b0'); gr.addColorStop(0.55, '#f1dfb0'); gr.addColorStop(1, '#f7e6bf'); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; } scene.fog = new THREE.Fog('#ead9b0', 26, 60);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 80);
  const ctx = buildWorld(scene);
  const fifi = createFifi(); fifi.group.position.set(4.95, 1.037, -2.9); fifi.group.rotation.y = -Math.PI / 2; fifi.group.scale.setScalar(1.2); scene.add(fifi.group);
  const audio = new AudioEngine(state.audio);

  // ---------------- quality (adaptive, automatic)
  const TIERS = [{ pr: 1, leaf: 0.45, lights: 1 }, { pr: 1.5, leaf: 0.75, lights: 3 }, { pr: 2, leaf: 1, lights: 5 }];
  let tier = (navigator.maxTouchPoints > 0 ? 1 : 2); if ((navigator.hardwareConcurrency || 8) <= 4) tier = Math.min(tier, 1);
  if (q.has('q')) tier = +q.get('q');
  const order = ['counter', 'personal', 'reading', 'shop', 'hidden'];
  function applyTier() { const t = TIERS[tier]; renderer.setPixelRatio(Math.min(devicePixelRatio, t.pr)); ctx.leaves.setDensity(t.leaf); order.forEach((n, i) => { if (ctx.lights[n]) ctx.lights[n].visible = i < t.lights; }); resize(); }
  const rig = new Rig(camera, canvas, { onTap: (x, y) => tap(x, y) });
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); rig.resize(w, h); }
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));

  // ---------------- waypoint markers: floating, haloed green spirals (tappable) + a faint floor glow
  const markers = {};
  const spiralTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const h = g.createRadialGradient(128, 128, 10, 128, 128, 128); h.addColorStop(0, 'rgba(190,235,120,0.55)'); h.addColorStop(0.45, 'rgba(150,205,90,0.22)'); h.addColorStop(1, 'rgba(120,180,70,0)'); g.fillStyle = h; g.fillRect(0, 0, 256, 256);
    g.lineCap = 'round'; g.shadowColor = 'rgba(190,245,120,0.95)'; g.shadowBlur = 14; g.strokeStyle = '#e4f7b0'; g.lineWidth = 7; g.beginPath();
    for (let a = 0; a <= Math.PI * 5; a += 0.04) { const r = 6 + a * 7.2, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const floorMat = new THREE.MeshBasicMaterial({ map: ctx.T.glow, color: '#d4f0a0', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  function makeMarker(key, mx, mz, hitId) { const g = new THREE.Group(); g.position.set(mx, 0, mz);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), floorMat); fl.position.y = 0.02; g.add(fl);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: spiralTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 })); sp.scale.setScalar(0.95); sp.position.y = 1.35; sp.userData.ph = Math.random() * 6; g.add(sp);
    scene.add(g); ctx.hit(mx, 1.35, mz, 0.7, hitId, null); ctx.hit(mx, 0.35, mz, 0.7, hitId, null); g.userData.sp = sp; markers[key] = g; }
  Object.entries(WP).forEach(([id, w]) => { if (w.marker) makeMarker(id, w.marker[0], w.marker[2], `go:${id}`); });
  makeMarker('envelope', 3.05, -16.2, 'go:envelope'); // in the hidden garden: points at the letter
  makeMarker('vines', 3.6, -11.9, 'go:vines'); // the vine curtain: one tap opens it and walks you in
  function markerOn(id) { if (id === 'envelope') return state.hiddenOpen && state.area === 'hidden'; if (id === 'vines') return !state.hiddenOpen; return id !== state.area && (id !== 'hidden' || state.hiddenOpen); }
  function refreshMarkers() { Object.entries(markers).forEach(([id, m]) => { m.visible = markerOn(id); }); ctx.hits.forEach((h) => { if (h.userData.id.startsWith('go:')) h.userData.off = !markerOn(h.userData.id.slice(3)); }); }

  // ---------------- travel
  let busy = false;
  async function travel(id, dur) {
    if (busy || !WP[id]) return; busy = true; const w = WP[id]; const d = camera.position.distanceTo(new THREE.Vector3(...w.pos));
    UI.hideSay(); const DOOR = [3.6, 1.55, -11.7];
    if ((id === 'hidden' && state.area !== 'hidden') || (state.area === 'hidden' && id !== 'hidden')) { // always pass through the doorway, never through the wall
      const into = id === 'hidden'; await rig.goTo(DOOR, into ? [3.6, 1.0, -15] : [3.6, 1.2, -8], 1.1); }
    const p = rig.goTo(w.pos, w.look, dur ?? Math.min(3.4, 1.5 + d * 0.22));
    state.area = id; audio.setArea(id); fifi.attention = id === 'counter'; refreshMarkers(); setTimeout(() => UI.areaHint(AREAS[id]), 500);
    await p; busy = false; set({ area: id });
  }
  async function closeup(key) { const c = CLOSE[key]; busy = true; await rig.goTo(c.pos, c.look, 1.5); busy = false; }
  async function backFromCloseup() { busy = true; const w = WP[state.area]; await rig.goTo(w.pos, w.look, 1.3); busy = false; }

  // ---------------- order flow
  const dessertName = (o) => (o.dessert ? MENU.find((m) => m.id === o.dessert)?.name : null);
  function startOrder() {
    UI.say(FIFI.counter, 4500); setTimeout(() => UI.openMenu((drink, dessert) => {
      state.order = null; set({ order: createOrder(drink.id, dessert?.id, Date.now()) }); audio.tap();
      UI.say(FIFI.ordered(drink.name), 3800, () => UI.say(FIFI.explore, 8000)); tickOrder();
    }, null), 1500);
  }
  // The finished order appears on the counter; tapping it (or Fifi) takes it, and it disappears.
  let trayShown = false, trayHit = null, trayVanish = null, trayExtra = [];
  function showTray(o) {
    if (trayShown) return; trayShown = true;
    const t = ctx.tray; t.clear(); t.scale.setScalar(1); t.position.set(4.95, 1.04, -3.55); const d = MENU.find((m) => m.id === o.drink);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 20), new THREE.MeshStandardMaterial({ color: '#5b3a20', roughness: 0.7 })); tray.position.y = 0.01; t.add(tray);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.075, 14), new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.4 })); cup.position.set(-0.05, 0.055, 0); t.add(cup);
    const liq = new THREE.Mesh(new THREE.CircleGeometry(0.044, 14), new THREE.MeshBasicMaterial({ color: d.color })); liq.rotation.x = -Math.PI / 2; liq.position.set(-0.05, 0.091, 0); t.add(liq);
    if (o.dessert) { const ds = MENU.find((m) => m.id === o.dessert); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 14), new THREE.MeshStandardMaterial({ color: ds.color })); p.position.set(0.09, 0.03, 0.02); t.add(p); }
    const before = ctx.steams.length; ctx.steam(t.position.x - 0.05, t.position.y + 0.13, t.position.z); trayExtra = ctx.steams.slice(before);
    const glow = ctx.glowSprite(t.position.x, t.position.y + 0.1, t.position.z, 0.7, 0.5); if (glow) trayExtra.push(glow);
    t.visible = true; trayHit = ctx.hit(t.position.x, t.position.y + 0.12, t.position.z, 0.3, 'tray', 'counter');
  }
  function removeTray() {
    ctx.tray.visible = false; ctx.tray.clear(); trayShown = false; trayVanish = null;
    trayExtra.forEach((x) => { x.parent?.remove(x); const i = ctx.steams.indexOf(x); if (i >= 0) ctx.steams.splice(i, 1); }); trayExtra = [];
    if (trayHit) { trayHit.parent?.remove(trayHit); const i = ctx.hits.indexOf(trayHit); if (i >= 0) ctx.hits.splice(i, 1); trayHit = null; }
  }
  function collectOrder() {
    const o = state.order; if (orderStatus(o, Date.now()) !== 'ready') return;
    set({ order: collect(o, Date.now()) }); UI.setChip(null); audio.tap();
    if (trayHit) trayHit.userData.off = true; trayExtra.forEach((x) => { x.visible = false; }); trayVanish = { t: 0 }; UI.say(FIFI.collected, 5000);
  }
  function tickOrder() {
    const o = state.order, now = Date.now(); const st = orderStatus(o, now);
    if (st === 'none' || st === 'collected') { UI.setChip(null); return; }
    if (st === 'preparing') { UI.setChip(`سفارش در راه است · ${formatRemaining(remainingMs(o, now))}`, false, () => travel('counter')); return; }
    if (!o.announced) { state.order = announce(o); set({ order: state.order }); audio.chime(); UI.say(FIFI.ready, state.area === 'counter' ? 6000 : 5000); }
    showTray(state.order);
    UI.setChip('سفارشت آماده است', true, () => travel('counter'));
  }
  function fifiTap() {
    const o = state.order, st = orderStatus(o, Date.now()); audio.tap();
    if (st === 'preparing') return UI.say(FIFI.waiting, 4200);
    if (st === 'ready') return collectOrder();
    startOrder();
  }

  // ---------------- interactions
  const gardenShown = new Set();
  function rippleWater() { ctx.waterKick = 1; audio.tap(); }
  function growSeed() { state.seed = Math.min(3, (state.seed || 0) + 1); set({ seed: state.seed }); ctx.seedStages.forEach((g, i) => { g.visible = i === state.seed; }); audio.tap(); }
  async function withOverlay(key, node, after) { audio.duck(true); await closeup(key); UI.openOverlay(node, async () => { audio.duck(false); after?.(); await backFromCloseup(); }); }
  const HANDLERS = {
    fifi: fifiTap,
    alchemist: () => { audio.tap(); withOverlay('alchemist', UI.bookWithCover(ctx.alchemistCoverCanvas, ALCHEMIST.pages, audio)); },
    notebook: () => { discover('notebook'); audio.page(); withOverlay('notebook', UI.notebook(audio)); },
    sketchbook: () => { audio.page(); const studio = UI.paintStudio(audio); audio.duck(true); closeup('sketchbook').then(() => UI.openOverlay(studio, async () => { studio.cancel(); audio.duck(false); await backFromCloseup(); })); },
    tray: () => collectOrder(),
    camera: () => { audio.tap(); UI.openOverlay(UI.viewer(PHOTO_DIMS.map((_, i) => `./assets/images/photo-${i + 1}.jpg`), 0)); },
    seed: growSeed, water: rippleWater,
    vines: () => { ctx.hidden.visible = true; if (!state.hiddenOpen) { set({ hiddenOpen: true }); ctx.vineOpen = 0.001; audio.paper(); refreshMarkers(); } setTimeout(() => travel('hidden'), 700); },
    envelope: () => { discover('letter'); audio.paper(); audio.duck(true); closeup('envelope').then(() => { const scene = UI.letterScene(audio); UI.openOverlay(scene, async () => { scene.cancel(); audio.duck(false); await backFromCloseup(); }); }); },
  };
  function interact(id) {
    if (id.startsWith('plant:')) { audio.tap(); const p = SYMBOLIC_PLANTS.find((x) => x.id === id.slice(6)); return UI.openOverlay(UI.card(p.name, p.text)); }
    if (id.startsWith('book:')) { audio.page(); return UI.openOverlay(UI.card('', OTHER_BOOKS[+id.slice(5)])); }
    if (id.startsWith('photo:')) { audio.tap(); return UI.openOverlay(UI.viewer(PHOTO_DIMS.map((_, i) => `./assets/images/photo-${i + 1}.jpg`), +id.slice(6))); }
    if (id.startsWith('garden:')) { audio.tap(); return UI.openOverlay(UI.card('', GARDEN_MESSAGES[+id.slice(7) % GARDEN_MESSAGES.length])); }
    HANDLERS[id]?.();
  }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function tap(x, y) {
    if (!state.entered || busy || UI.overlayOpen()) return;
    v2.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(v2, camera);
    const hits = ray.intersectObjects(ctx.hits.filter((h) => !h.userData.off), false); if (!hits.length) return;
    const top = hits.find((h) => /^(go:|vines$|tray$|envelope$)/.test(h.object.userData.id)) || hits[0]; const { id, area } = top.object.userData;
    if (id === 'go:vines') return interact('vines');
    if (id === 'go:envelope') return interact('envelope');
    if (id.startsWith('go:')) return travel(id.slice(3));
    if (area && area !== state.area) return travel(area); // first tap walks you there; second tap uses the object
    interact(id);
  }

  // ---------------- entrance sequence
  const intro = $('#intro'), enter = $('#enter'), skip = $('#skip');
  function begin() { $('#hud').hidden = false; refreshMarkers(); UI.initSound(audio); state.entered = true; tickOrder(); }
  async function enterCafe() {
    enter.hidden = true; skip.hidden = true; audio.start(); audio.setArea('entrance'); audio.door(); intro.classList.add('gone');
    await rig.goTo([0, 1.62, 2.4], [0, 2.0, -2], 3.4);
    set({ area: 'hall' }); state.area = 'hall'; audio.setArea('hall'); begin(); await rig.goTo(WP.hall.pos, WP.hall.look, 2.6); UI.areaHint(AREAS.hall); setTimeout(() => UI.say(FIFI.welcome, 6500), 700);
  }
  function skipIntro() { enter.hidden = true; skip.hidden = true; audio.start(); intro.classList.add('gone'); rig.snap(WP.hall.pos, WP.hall.look); state.area = 'hall'; audio.setArea('hall'); begin(); UI.areaHint(AREAS.hall); setTimeout(() => UI.say(FIFI.welcome, 6500), 900); }
  let stageB = false; function reveal() { if (stageB) return; stageB = true; intro.classList.add('reveal'); setTimeout(() => { enter.hidden = false; }, 1600); }
  if (state.hiddenOpen) ctx.hidden.visible = true; // restored from a previous visit: the garden must be built visible, not just flagged open
  rig.snap(WP.entrance.pos, WP.entrance.look); applyTier();
  skip.hidden = false; skip.onclick = (e) => { e.stopPropagation(); skipIntro(); }; enter.onclick = enterCafe; intro.addEventListener('pointerdown', () => reveal());
  setTimeout(reveal, 3600);
  if (q.get('wp')) { const id = q.get('wp'); intro.classList.add('gone'); state.entered = true; state.area = id; rig.snap(WP[id].pos, WP[id].look); begin(); if (q.has('open')) { ctx.hidden.visible = true; state.hiddenOpen = true; refreshMarkers(); } }

  // ---------------- main loop
  let last = performance.now(), t = 0, acc = 0, frames = 0, slowWins = 0, fastWins = 0, orderTimer = 0; const fps = DEBUG ? Object.assign(document.createElement('div'), { style: 'position:fixed;bottom:4px;left:4px;z-index:99;font:11px monospace;color:#000;background:#fff8;padding:2px 4px' }) : null; if (fps) document.body.append(fps);
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (document.hidden) return; t += dt; ctx.time.value = t;
    ctx.flames.forEach((f) => { const k = 1 + Math.sin(t * 9 + f.userData.ph) * 0.1 + Math.sin(t * 17 + f.userData.ph * 2) * 0.06; f.scale.set(0.05 * (1 + (k - 1) * 0.5), 0.1 * k, 1); });
    Object.values(ctx.lights).forEach((l, i) => { l.intensity = l.userData.base * (1 + Math.sin(t * 6 + i * 2) * 0.03 + Math.sin(t * 13 + i) * 0.02); });
    ctx.steams.forEach((s) => { const p = (t * 0.25 + s.userData.ph) % 1; s.position.set(s.userData.x + Math.sin(t + s.userData.ph * 6) * 0.01, s.userData.y + p * 0.14, s.userData.z); s.scale.setScalar(0.05 + p * 0.07); s.material.opacity = 0.14 * Math.sin(p * Math.PI); });
    ctx.T.gobo.offset.set(Math.sin(t * 0.09) * 0.03, Math.cos(t * 0.07) * 0.03);
    if (ctx.water) { ctx.waterKick = Math.max(0, (ctx.waterKick || 0) - dt * 0.8); ctx.water.scale.setScalar(1 + Math.sin(t * 2) * 0.01 + ctx.waterKick * Math.sin(t * 22) * 0.03); }
    if (ctx.vineOpen > 0 && ctx.vineOpen < 1) { ctx.vineOpen = Math.min(1, ctx.vineOpen + dt * 0.6); } if (state.hiddenOpen && !ctx.vineOpen) ctx.vineOpen = 1;
    ctx.vineCurtain.children.forEach((s, i) => { const o = ctx.vineOpen || 0, e = o * o * (3 - 2 * o); s.position.x = s.userData.x0 + s.userData.side * e * 1.0 * (0.8 + (i % 4) * 0.1); s.scale.set(1 - e * 0.6, 1, 1); s.rotation.z = s.userData.restRot + Math.sin(t * 0.8 + i) * 0.03 + s.userData.side * e * 0.1; });
    Object.values(markers).forEach((m) => { const sp = m.userData.sp; sp.position.y = 1.35 + Math.sin(t * 1.4 + sp.userData.ph) * 0.07; sp.material.rotation = t * 0.5 + sp.userData.ph; const k = 0.95 * (1 + Math.sin(t * 2 + sp.userData.ph) * 0.06); sp.scale.setScalar(k); });
    if (trayVanish) { trayVanish.t += dt; const k = Math.max(0, 1 - trayVanish.t / 0.9), e = k * k; ctx.tray.scale.setScalar(Math.max(0.001, e)); ctx.tray.position.y = 1.04 + (1 - k) * 0.22; if (k <= 0) removeTray(); }
    fifi.update(dt, camera); rig.update(dt);
    if ((orderTimer += dt) > 0.25) { orderTimer = 0; tickOrder(); }
    renderer.render(scene, camera);
    // adaptive quality: measure real frame times; step down quickly, step up only after sustained headroom
    acc += dt; frames++; if (frames >= 120) { const avg = acc / frames; acc = 0; frames = 0; if (!q.has('q')) { if (avg > 0.034 && tier > 0) { tier--; applyTier(); } else if (avg < 0.0175 && tier < 2 && ++fastWins > 3) { tier++; fastWins = 0; applyTier(); } if (avg <= 0.034) slowWins = 0; } if (fps) fps.textContent = `${(1 / avg).toFixed(0)}fps tier${tier} calls${renderer.info.render.calls} tris${renderer.info.render.triangles}`; }
  }
  requestAnimationFrame(frame);
  $('#loader').style.opacity = 0; setTimeout(() => $('#loader').remove(), 900);
  if (DEBUG) window.__nehal = { rig, ctx, state, travel, interact, camera, scene, renderer, fifi, audio, UI, WP };
}
boot().catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:0;display:grid;place-items:center;font-family:Vazirmatn,sans-serif;padding:24px;text-align:center">این مرورگر نتوانست نهال را باز کند. لطفاً مرورگر دیگری امتحان کن.</p>'); });
