import * as THREE from 'three';
export function makeMaterials(T) {
  const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, ...o });
  return {
    plaster: std({ map: T.plaster }), olive: std({ map: T.olivePlaster, side: THREE.DoubleSide }), pink: std({ map: T.pinkPlaster, side: THREE.DoubleSide, roughness: 0.85 }),
    wood: std({ map: T.wood, roughness: 0.62 }), slats: std({ map: T.slats, roughness: 0.7 }), floor: std({ map: T.floor, roughness: 0.78 }),
    bark: std({ map: T.bark, roughness: 1 }), plain: std({ side: THREE.DoubleSide }), cushion: std({ roughness: 1 }),
    copper: std({ metalness: 0.75, roughness: 0.32 }), ceramic: std({ roughness: 0.35 }), paper: std({ map: T.paper, side: THREE.DoubleSide }),
    chalk: new THREE.MeshStandardMaterial({ map: T.chalk, roughness: 1 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true }),
  };
}
