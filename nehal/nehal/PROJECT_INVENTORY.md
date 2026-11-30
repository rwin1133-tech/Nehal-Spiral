# PROJECT_INVENTORY.md — readiness report (2026-11-29)

## Available now
| Asset | File | State |
|---|---|---|
| Brand logo | `public/assets/brand/nehal-logo.png` (from `references/originals/logo_original.jpg`) | Extracted, transparent, unaltered. **Low-res source (~700 px)** |
| Architecture reference sheet | `references/originals/arch_reference_sheet.jpg` | Reviewed |
| Brand card | `references/originals/brand_business_card.jpg` | Reviewed (palette, tagline «بذری از نور، در باغ جان شما»); contact info NOT used |
| 8 mood photos (hers) | `references/originals/mood_*.jpg`, `fifi_photo.jpg` | Reviewed; permitted for references / Photography Corner |
| Fifi reference | `references/originals/fifi_photo.jpg` | Reviewed (K.4) |
| Ambient audio ×3 | `public/assets/audio/*.mp3` (5.4 MB total, seamless crossfaded loops) | Encoded. Attribution in CREDITS.md |
| Persian font | Vazirmatn 33.0.3 (OFL), 3 weights, self-hosted | Verified rendering |
| Exact poem & letter | `src/config/content.js` | Copied verbatim from the brief, tested in `tests/` |
| Dev environment | Node 22, Vite 8.4.0, three 0.187.0, vitest 5.1.2 | Installed |

## Not available / not invented
- Door, page-turn, tap, order-ready sounds: **synthesized with Web Audio** (soft, labelled synthetic). Replace via the audio manifest.
- Her sketches / paintings: **none supplied** → the sketchbook shows neutral botanical line art, labelled not hers.
- Higher-res logo, extra Fifi photos: **requested, optional**.
- Real-device test results: **none possible here**.

## Remaining blockers (none stop work) / assumptions
1. Logo is low-res (works for entrance size; replaceable).
2. Fifi likeness is partial (K.4).
3. Wall-script from the reference sheet needs your confirmation before use.
4. The 3 ambience tracks' author names are taken from their filenames (Alex Jauk, SoundsForYou, Yurasoop); please confirm exact attribution wording.
5. Plant shop interpreted as the niche next to the counter (K.2).

## Decision
Ready. Implementation proceeds with Option D.
