// Guided movement: every destination is a camera pose. `marker` is the soft floor glow the visitor can tap.
export const WP = {
  entrance: { pos: [0, 1.65, 8.4], look: [0, 3.0, 0], marker: null },
  hall: { pos: [0, 1.62, -1.0], look: [0, 1.9, -6], marker: [0, 0.02, -0.4] },
  counter: { pos: [2.9, 1.55, -2.5], look: [5.0, 1.15, -2.9], marker: [3.1, 0.02, -1.9] },
  shop: { pos: [4.1, 1.55, -5.9], look: [7.4, 1.3, -6.0], marker: [4.3, 0.02, -5.4] },
  reading: { pos: [-4.2, 1.5, -3.6], look: [-7.3, 1.4, -3.6], marker: [-4.4, 0.02, -3.0] },
  garden: { pos: [0.3, 1.45, -8.4], look: [2.0, 1.0, -11.9], marker: [0.3, 0.02, -8.0] },
  art: { pos: [-3.0, 1.5, -10.3], look: [-4.6, 1.0, -12.4], marker: [-3.1, 0.02, -9.9] },
  photo: { pos: [4.5, 1.5, -9.8], look: [6.4, 1.3, -12.0], marker: [4.6, 0.02, -9.4] },
  personal: { pos: [-4.3, 1.35, -8.9], look: [-6.5, 0.85, -9.0], marker: [-4.2, 0.02, -8.5] },
  hidden: { pos: [3.6, 1.55, -14.3], look: [3.4, 0.8, -17.0], marker: [3.6, 0.02, -13.6] },
};
// Close-ups used by object interactions
export const CLOSE = {
  alchemist: { pos: [-5.9, 1.62, -3.55], look: [-7.15, 1.62, -3.55] },
  notebook: { pos: [-5.9, 1.25, -8.75], look: [-6.48, 0.74, -8.9] },
  envelope: { pos: [3.35, 0.95, -15.7], look: [3.05, 0.49, -16.7] },
  sketchbook: { pos: [-4.4, 1.25, -11.4], look: [-4.95, 0.78, -12.25] },
};
