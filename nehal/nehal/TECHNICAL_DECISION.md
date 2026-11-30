# TECHNICAL_DECISION.md — Nehāl (نهال)

Status: **Approved (Option D). Confirmed decisions + reference review added in §K. Implementation complete for first delivery; see PROJECT_STATUS.md.**
Date: 2026-11-29

---

## 0. Read this first (what I need from you)

**Blocking / important gaps in what was supplied**

1. **The Nehāl logo was not supplied.** The brief says "the original Nehāl logo above the entrance", but no logo file is attached. I will not redraw it. Without the file, the entrance shows a clearly marked placeholder.
2. **No architectural reference images were supplied** (the wooden entrance arch, the pink curved plant-shop structure, the counter, shelves). The 8 attached images are atmospheric photographs: a leaf-filled wallet, a green room with window light, *The Alchemist* with a cherry-print bookmark and a yellow mug, a café terrace with folding wooden chairs, a book stack with a gramophone speaker and pothos, a mirror reflecting a garden, rain on a persimmon tree, and a white/black/orange cat at a window. They define **palette and mood** very well (olive green walls, raking sunlight, cream, terracotta, a single yellow accent). They do **not** define the entrance or counter geometry. I need those images, or a description, to match the entrance "faithfully".
3. **Are the 8 photos hers?** If yes, the brief's rule applies: use them as-is in the Photography Corner, no filters, no false attribution. I will not label any as hers until you confirm. If they are only your mood references, they stay out of the café.
4. **Is the cat photo Fifi?** The brief says no photo of Fifi exists. The last image shows a mostly white cat with black and orange patches, which matches the description (white + yellow + a little black). I will not assume it is her. If it is, I can match markings closely; if not, Fifi stays an original character.
5. **Music licensing.** `Ramin_Karami_-_Aks_320.mp3` is a commercial, copyrighted recording. GitHub Pages on the Free plan requires a **public** repository, so the file would be publicly downloadable. Options: (a) ship it and accept the risk, (b) use only the three ambience tracks publicly and keep the song out of the repo, or (c) host privately. I recommend (b) for the public build and loading the song from a local file on her device if you want it. Your call. The three ambience files look like Pixabay downloads (royalty-free under the Pixabay Content License), but I could not reach Pixabay to confirm the license for each file, so I will record them as "license unverified" in the manifest until you confirm.

**Decision I need:** approve the architecture in §3, or tell me what to change.

---

## A. Available Capabilities (verified by actually doing it)

| Capability | Status | Evidence |
|---|---|---|
| Create/edit multi-file projects | **Direct** | Spike project created |
| Shell, Node 22.23, npm 10.9, Python 3.13, git | **Direct** | Versions printed |
| Install npm packages | **Direct** (npm registry reachable) | `npm i` of three, vite, vazirmatn succeeded |
| Local dev/preview server, production build | **Direct** | `vite build` and `vite preview` ran |
| Headless Chromium + Playwright, screenshots, console-error capture | **Direct** | Screenshot at 390×844 @2x, 0 console errors |
| WebGL2 in headless Chromium | **Direct, but software-rendered** (SwiftShader/llvmpipe) | Renderer string confirms CPU rasterizer |
| ffmpeg/ffprobe, ImageMagick | **Direct** | Probed the 4 mp3s |
| View images | **Direct** | |
| GitHub via `gh`/git | **Preinstalled**; publishing needs your repo/credentials | |
| Fetch official docs | **Partial.** WebFetch worked for docs.github.com. The shell cannot reach docs sites. | |
| Blender / 3D modelling | **Unavailable** (not installed; not attempted via pip) | |
| Image or 3D generation | **Unavailable** | No such tool in this session |
| Poly Haven, ambientCG, Sketchfab, Kenney, Pixabay, Google Fonts, CDNs | **Unreachable from the shell** (allowlist: npm registry and a few GitHub hosts only) | All returned no response |
| Real phone testing (Android/iOS), true FPS/GPU/memory/heat | **Unavailable** | Software GPU only. I can verify logic, layout, errors, and rough draw-call counts; I **cannot** measure real mobile FPS. |

**Consequence:** every external 3D model and PBR texture the brief suggests is out of reach for me. The environment must be built from code and from textures I paint procedurally, or from assets you download and give me.

## B. Compared Approaches

Weights: Critical = 3, High = 2, Medium = 1. Scores 1–10, reasoned against the constraints above (no artist, no model downloads, no real-device testing, static hosting).

| Criterion (weight) | A. Three.js + R3F + Drei | B. Engine export (Babylon / PlayCanvas / Godot) | C. 2.5D layered images | D. **Hybrid: vanilla Three.js + DOM/CSS overlays** |
|---|---|---|---|---|
| Visual realism (3) | 6 | 6 | 3 | 6 |
| Mobile performance (3) | 7 | 5 | 10 | 8 |
| Immersion (3) | 9 | 9 | 5 | 9 |
| Touch interaction (3) | 8 | 7 | 9 | 9 |
| Ease of development (2) | 7 | 5 | 7 | 6 |
| Asset integration (2) | 5 | 5 | 2 | 6 |
| Persian text (2) | 7 | 5 | 9 | 10 |
| Audio (2) | 9 | 8 | 9 | 9 |
| GitHub Pages (2) | 10 | 6 | 10 | 10 |
| Initial load (2) | 6 | 4 | 9 | 8 |
| Maintainability (1) | 7 | 5 | 7 | 8 |
| Desktop (1) | 9 | 8 | 8 | 9 |
| **Weighted score** | **7.5** | **6.2** | **7.2** | **8.1** |

**Per-approach notes**

- **A (R3F + Drei).** Good ergonomics, but adds React (~45 KB gz) and a wrapper layer to a mostly imperative camera/animation experience. Drei's `<Text>` (troika) has weak Arabic-script shaping; Persian would still need DOM overlays, so React buys little here. Risk: re-render overhead on phones. Versions checked: r3f 9.8.2, drei 10.7.9, react 19.3.1.
- **B (engine).** Godot's web export is large (tens of MB of wasm) and its threaded builds need COOP/COEP headers that GitHub Pages cannot set. Its RTL/Persian text shaping is also the weakest of all options. Babylon.js 9.38 / PlayCanvas 2.24 are capable, but heavier than needed and give no realism advantage without an artist-made scene.
- **C (2.5D).** Best performance, but it needs finished architectural *artwork* to cut into layers, and I cannot generate or paint that. It also reads as a "static site with parallax", which the brief forbids. Its high score is mostly performance and is hollow without art; I'd only use it for a fallback.
- **D (hybrid).** Real-time 3D for the world, with everything text-heavy (dialogue, menu, notebook, poem, letter) in **DOM/CSS**, where Persian shaping, RTL and line breaking are correct by default.

## C. Selected Architecture — **D: Hybrid**

- **One continuous 3D scene** (Three.js, WebGL2). One café with connected areas, guided tap-to-move between **waypoints** (camera eases between fixed viewpoints, with drag-to-look inside each). No joystick, no free-roam collision problems, which also makes mobile performance predictable.
- **DOM/CSS overlay** for: Fifi's dialogue bubbles, menu, order notification, the page-turning notebook (CSS 3D page flip), the envelope and letter paper, area labels, sound control.
- **Lighting is art-directed, not dynamic:** hemisphere + one warm directional light, baked-looking ambient occlusion painted into vertex colors/textures, a few small point lights for candles (capped), **no real-time shadows on low/medium quality**, one soft blob-shadow per major object.
- **Fifi:** see §E. Everything else is plain static hosting.

## D. Technology Stack (versions verified against the npm registry today)

| Piece | Choice | Version | Why |
|---|---|---|---|
| 3D | three | 0.187.0 | Core renderer; r-series, API breaks between releases, so I will pin the exact version |
| Build | vite | 8.4.0 | Static output, relative `base` for GitHub Pages subpaths |
| Persian font | vazirmatn (self-hosted woff2 from npm) | 33.0.3 | SIL OFL license (embedding allowed); verified rendering in screenshot. Estedad was not checked (not on npm registry list I queried); can evaluate if you prefer a more literary face |
| Tests | vitest | 5.1.2 | Only for timer, order state and poem/letter integrity |
| Animation | none (hand-rolled eased tweens) | — | Avoid adding GSAP (3.15.1) for a handful of tweens |
| Backend / DB / auth | **none** | — | Per brief |

Measured in the spike: a basic Three.js scene bundles to **~131 KB gzipped** of JS (full `import * as THREE`, before tree-shaking work). Vazirmatn adds about 30–60 KB per weight (I will ship 2–3 weights, Latin subset dropped if possible).

> Still to do at implementation start: confirm three r187 APIs against official docs (the docs site is not reachable from my shell, so I will use the package's own type definitions and examples shipped in `node_modules`).

## E. Asset Strategy

| Asset | Preferred method | Alternative | Priority | Realistic quality |
|---|---|---|---|---|
| Main architecture (curved plaster walls, arches) | Procedural geometry (extruded/lathed arches, curved wall segments) with painted plaster textures generated at build time | Flatter 2.5D backdrop for far walls | Critical | Stylized-warm, **not photoreal** |
| Entrance (wooden arch, logo, lanterns) | Custom geometry; **needs your logo + reference** | Marked placeholder logo | Critical | Good once references arrive |
| Furniture (tables, chairs, shelves, counter) | Procedural rounded forms with procedural wood-grain texture | Your downloaded CC0 GLBs | High | Plausible, simple |
| Plants | Procedural leaf-card clusters (varied species via parameters), alpha-tested | Billboards from painted textures | High | Convincing at distance, simpler up close |
| Fifi | See below | | High | |
| Books / props (Alchemist, notebook, camera, sketchbook) | Procedural boxes with canvas-painted covers; **Alchemist cover text original, no reproduced artwork** | Flat image planes | Medium | Fine |
| Decorative objects | Procedural, minimal; only where they earn their place | Skip | Medium | |
| Sketchbook/photography contents | **Her real images only**. If none: neutral procedural botanical line art, **labelled as not hers** | Empty/closed | Medium | |
| Textures | Generated procedurally (canvas noise → plaster, grain, fabric) at build time; ≤1024², KTX2 not needed | Poly Haven/ambientCG textures if you download and send them | High | |

**Fifi (honest options):**
1. **Recommended: procedural 3D cat** from smooth primitives with a fur-patch texture (white, soft yellow, small black patches), animated by moving parts (breathing, blink, ear flick, tail sway, head turn, sit/rest poses; short walk between 2–3 spots). Calm and believable if kept subtle, but it will look stylized, not like a rigged model.
2. **Fallback: layered SVG/2.5D billboard**, animated parts. Lowest risk, less spatial.
3. **Best quality: you supply a licensed cat GLB** (CC0 sources: Kenney, Quaternius, Poly Haven, Sketchfab CC0), which I recolor and animate with Three's `AnimationMixer`. I can't download it myself.

## F. Performance Strategy

- Design budget: ≤ ~150 draw calls, ≤ ~150k triangles visible, ≤ 5 MB textures total, `InstancedMesh` for repeated plants/books/chairs, merged static geometry per area.
- Cap pixel ratio (≤1.5 on Low/Medium, ≤2 on High). Automatic quality: starts at Medium, measures a short frame-time window, steps down/up; shadows only on High. Pause rendering when the tab is hidden or an opaque overlay (notebook/letter) covers the scene.
- Render-on-demand where possible: scene is mostly still, so lower the update rate when nothing is animating.
- Lazy-load: entrance + hall first; hidden garden and plant shop assets after entering.
- `prefers-reduced-motion` respected.
- **Limit:** I cannot measure real phone FPS, heat or memory. I will report draw calls, triangle counts, bundle/asset sizes and software-rendered behavior, and give you a short on-device checklist plus an optional on-screen FPS readout (`?debug`) so you can test on a real phone.

## G. Audio Strategy

Probed the supplied files:

| File | Duration | Size | Use |
|---|---|---|---|
| `Ramin_Karami_-_Aks_320.mp3` | 3:49, stereo | 9.6 MB (embedded cover art) | Background music, **see licensing in §0** |
| `alex_jauk-windy-forest-and-birds-ambience` | 0:30, **mono** | 0.96 MB | Short loop; needs crossfaded loop and used as a layer |
| `yurasoop-nature-ambient` | 2:30 | 4.8 MB | Interior/garden ambience layer |
| `soundsforyou-rain-in-forest-birds-nature` | 6:00 | 11.5 MB | Rain layer (garden/windows); rain won't match a "warm afternoon" unless used quietly/in one area |

- Web Audio API with `GainNode` buses (music / ambience / effects / master). Started **only** after the entrance tap (satisfies autoplay policy). Mute and volume exposed via one discreet control.
- Re-encode with ffmpeg to ~96–128 kbps (mp3/AAC, plus Opus where supported), trimming metadata/cover art. Expected total ≈ 8–9 MB instead of ~27 MB. Ambience files are looped with a crossfade (the 30 s file especially, to avoid an audible seam).
- Per-area mixing: different ambience layers fade in/out by location, with gentle random offsets so loops don't feel repetitive.
- **Not supplied:** door sound, tap/page-turn sounds, order-ready chime, Fifi voice. I can synthesize very soft Web Audio sounds (door creak is the hard one) or you can supply files; I will not claim real recordings exist.
- Pause on tab hide, resume on return.

## H. Deployment Strategy

- Static Vite build → GitHub Pages via a GitHub Actions workflow, `base: './'` so it works under `username.github.io/repo/`.
- Verified from official docs today: published site limit **1 GB**, repo **1 GB recommended**, **100 GB/month soft bandwidth**, **10-minute** deploy timeout. Our target (~15–25 MB total) is far within limits.
- **Free plan Pages requires a public repo** (private repos need Pro/Team). That matters for the song (§0) and for the personal poem/letter, which would be readable in source. If privacy matters, consider an alternate static host with password/unlisted URL, or accept the public repo.
- No backend; order state in memory, optionally mirrored to `localStorage` (timer stores an **absolute end timestamp**, so refresh/background/throttling are handled by comparing to `Date.now()`).

## I. Risks and Limitations

| Risk | Impact | Mitigation |
|---|---|---|
| No logo / architectural references | Entrance can't match "faithfully" | Need files; placeholder meanwhile |
| No Blender, no asset downloads | Environment looks **stylized, not photoreal**; the references' photographic feel won't be reproduced | Strong lighting/colour direction; accept painterly-3D look; optional GLBs from you |
| Software GPU only | No real FPS/heat/memory data; mobile risk is unmeasured | Conservative budgets, adaptive quality, `?debug` FPS overlay, on-device checklist |
| Procedural cat | Less natural than a modelled/rigged cat | Subtle behaviors, stillness; fallback options in §E |
| Music copyright | Public repo exposes the song | §0 options |
| Ambience license unverified | Attribution/terms unknown | Confirm source; record in manifest |
| iOS Safari audio/WebGL quirks | Untestable here | Standard unlock pattern; mark iOS as NOT TESTED in QA |
| Public repo shows personal poem/letter | Privacy of the gift | Your decision (§H) |

## J. Alternatives (for each major limitation)

- Can't reach realism → lean into a warm illustrated-3D look using the palette/light from your photos; or supply CC0 GLB/textures for hero objects only.
- Fifi too crude → SVG billboard fallback, or supplied GLB.
- Real-time 3D too heavy on a given phone → automatically drop to Low (no shadows, fewer plants, 1× pixel ratio); last resort is a pre-rendered static-panorama mode per waypoint (approach C reused as fallback).
- Song can't be public → ambience-only public build; song loads from a local file on her phone or from a private host.

---

## Scope summary

**I can build:** the complete experience as specified: entrance with intro/skip, continuous café scene with tap-to-move waypoints and drag-look, Fifi and counter with the real elapsed-time 60 s order flow, bookshelf with *The Alchemist* (original Persian text), garden, personal table with the exact poem in a page-turning notebook, hidden garden with the exact letter, painting/photography corners, plant shop, layered audio, adaptive quality, content-integrity and timer tests, GitHub Pages deployment, and all required docs.

**I cannot build / verify:** photoreal assets, a professionally rigged cat, real-phone performance numbers, iOS testing, real recorded door/page/chime sounds.

**Needs from you:** logo; entrance/counter/plant-shop reference images; confirm whether the 8 photos are hers and whether the cat is Fifi; music-licensing decision; repo visibility decision; optional GLBs/sounds.

**Recommendation:** approve **Approach D**, with Fifi as procedural 3D (SVG fallback). Send the logo and architectural references first, since they decide how closely Phase 1 can match the entrance.

**Compromises:** stylized look over photorealism; fixed waypoints instead of free walking; a lighter, subtler Fifi.


---

## K. Confirmed decisions and reference review (update 2026-11-29, after your answers)

### K.1 Confirmed by you
- Approach **D (vanilla Three.js + DOM/CSS overlays)** stands.
- All 8 photos are hers and are used as **mood/material/light references**, not literal scenes. They are *not* displayed as her artwork unless in the Photography Corner, where they are used unfiltered (see K.4).
- The cat photo **is Fifi**; she must be recognizable. Character code stays modular (`src/characters/fifi.js`) so a better model can replace it.
- Public repo/poem/letter is fine; no privacy engineering.
- Ramin Karami file: **not used, bundled or referenced** (not copied into the project).
- Three ambience tracks may be used with attribution; credits live in `CREDITS.md` and in the in-experience credits. Audio is addressed through one manifest (`src/config/audio-manifest.js`), so files are replaceable.

### K.2 Architecture references: what I actually see
Source: `references/originals/arch_reference_sheet.jpg` (a phone screenshot of a 4-view concept sheet; useful but low resolution, ~1080 px wide), plus the business card. These look like rendered concept images, not photographs of a built space.

| Element | Observation | How it shapes the build |
|---|---|---|
| **Entrance arch** | A tall, rounded **keyhole/egg arch**: thick pale-oak frame (~15 cm bands, visibly bent), widening at the base into flowing foot-curves; the reveal inside is **olive-green plaster** with **glowing book niches** (3 shelves each side) | Procedural: extruded keyhole outline + inner green reveal + niche shelves with emissive-lit books |
| **Logo placement** | The gold-olive logo mounted on the plaster wall **centered above the arch**, slightly proud of the wall, warm spotlight | Logo plane with soft warm spot, on a cream plaster wall |
| **Facade** | Warm cream plaster with dappled leaf shadows; **a slim tree trained up the left wall**, vines top-right; Persian lines of wall-script at left; lanterns + candles + potted plants at the base; stamped-concrete floor with dappled light | Leaf-shadow texture projected on wall; tree from tube branches + instanced leaves; candle sprites |
| **Counter + plant shop** | The counter is **a curved wooden-slat bar under a soft pink dome canopy** (mushroom-like), copper pendant lamps, chalkboard menu in an arched frame, an **arched niche shelf with plants** beside it, a high stool, a round pink rug | **Interpretation:** the pink dome belongs to the counter; the small plant shop is the arched niche/shelf beside it. This differs slightly from the brief's wording (shop "near" the counter) but fits both |
| **Interior** | **A central living tree** seen through the arch, with a pergola/skylight and vines; fairy lights; round tables with **root-like pedestal legs**; rounded wooden chairs with **dusty-pink cushions**; **circular wall niches** holding candles and plants; a **round window**; a **tree-root bookshelf** growing out of the wall with root tendrils across the floor | Central tree as the café's anchor and navigation landmark; root geometry from `TubeGeometry` along curves |
| **Palette** | Cream plaster, honey/oak wood, olive green, dusty pink, copper, candle gold; warm low light with strong pools of amber | Locked in `src/config/palette.js` |

### K.3 Logo
`references/originals/logo_original.jpg` → extracted to `public/assets/brand/nehal-logo.png` (711×533, transparent background, matte removed, **not redrawn, recolored or altered**). Observed: two interlocking spiral/fiddlehead forms in **olive-gold (~#7a6208)** forming the letter shapes, sage-green leaf accent, luminous yellow centers, a small gold dot, and a calligraphic "نهال" with a seedling at top. **Limitation:** the source is a screenshot at ~700 px. It will look soft if shown larger than ~350 CSS px on a 2× phone. **Please send the original vector/high-res PNG when convenient;** it is a drop-in replacement (same filename).

### K.4 Fifi: what the photo does and doesn't show
`references/originals/fifi_photo.jpg`, backlit, from behind and the side, looking up-right at a window screen. **Observed:**
- Body is **mostly white** (throat, chest, muzzle, front legs, paws).
- A **large dark (black/dark-brown) patch covers the crown and back of the head**, running down the nape; a **second dark patch on the shoulder/flank**.
- A small **dark marking on the cheek beside the eye**.
- Ears are dark-tipped with **translucent warm pink-orange inner ears** (backlight).
- Long pale whiskers; slim, long-necked, athletic build.
- The "yellow" in your description is **not clearly separate in this photo**: the warm orange cast looks like sunlight through the ears and fur edges. I'll use a **very subtle warm tint** on the white fur and will **not invent a separate yellow patch**.
- **Not visible:** the front of the face, eye color, nose, tail, belly. I will not invent those; they'll be kept neutral (pink nose, soft amber-green eyes shown only at low detail) and flagged as assumptions in the manifest.

**Honest limit:** procedural geometry can match **color distribution, silhouette and gesture** (white body, dark cap over the head, flank patch, dark-tipped ears, slim build, upward-looking pose). It **cannot** reproduce her exact facial identity. If you send 1–2 more photos (front face; full body from the side; tail), resemblance improves a lot. The first Fifi is an honest stylized likeness, labelled as such, and replaceable.

### K.5 Does the plan still make sense?
Yes, with four adjustments:
1. **Entrance geometry changes** from a plain arch to the keyhole arch with green reveal and niches (K.2).
2. **Central tree** becomes the main landmark (visible from the entrance, anchors orientation).
3. **Counter gets the pink dome**; plant shop becomes the niche/shelf next to it.
4. Fifi's first pose is **sitting, looking up toward light**, matching the photo.

**Conflicts to be aware of (not silently ignored):**
- The reference renders have photographic realism that procedural 3D will not reach. I'll target the same *composition, palette and light*, not the same fidelity.
- The reference sheet contains Persian wall-script. Parts are small and I can't verify exact wording from a screenshot. I'll only reuse lines I can read with confidence **and list them for your confirmation**, otherwise use the supplied project texts.
- The business card shows contact details (phone, URL, Instagram, a Tehran Book Fair stand address). **I will not reproduce any contact information.** The phone looks like a placeholder.
