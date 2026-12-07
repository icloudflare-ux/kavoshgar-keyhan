import * as THREE from 'three';

// Fictional craft, with its nose along local +X (the visitor's flight direction).
export function buildAlienShip() {
  const ship = new THREE.Group();
  const alloy = new THREE.MeshStandardMaterial({ color: '#899197', metalness: .48, roughness: .57 });
  const dark = new THREE.MeshStandardMaterial({ color: '#252b30', metalness: .4, roughness: .64 });
  const trim = new THREE.MeshStandardMaterial({ color: '#697075', metalness: .6, roughness: .45 });
  const cyan = new THREE.MeshBasicMaterial({ color: '#9ab9c3' });
  const amber = new THREE.MeshBasicMaterial({ color: '#ba8f63' });
  function part(geometry: THREE.BufferGeometry, material: THREE.Material, position: number[], scale = [1, 1, 1], parent = ship) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]); parent.add(mesh); return mesh;
  }
  part(new THREE.SphereGeometry(1, 40, 24), alloy, [0, 0, 0], [1.12, .19, .38]);
  part(new THREE.SphereGeometry(1, 32, 20), dark, [-.12, -.13, 0], [.8, .12, .31]);
  // Swept wings, with thickness and separately outlined armor panels.
  for (const side of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(.43, .2 * side); shape.lineTo(-.7, 1.02 * side);
    shape.lineTo(-.94, .94 * side); shape.lineTo(-.65, .18 * side); shape.closePath();
    const wing = part(new THREE.ExtrudeGeometry(shape, { depth: .045, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 1, steps: 1 }), alloy, [0, -.025, 0]);
    wing.rotation.x = Math.PI / 2;
    for (let n = 0; n < 4; n++) {
      const rib = part(new THREE.BoxGeometry(.21, .012, .018), trim, [-.37 - n * .1, .035, side * (.39 + n * .12)]);
      rib.rotation.y = side * -.55;
    }
    part(new THREE.SphereGeometry(.014, 10, 8), side < 0 ? amber : cyan, [-.76, .01, side * .91]);
  }
  const engines = new THREE.Group(); ship.add(engines);
  const plumes = new THREE.Group(); ship.add(plumes);
  for (const side of [-1, 1]) {
    const z = side * .44;
    const nacelle = part(new THREE.CylinderGeometry(.12, .15, .65, 24), dark, [-.56, -.02, z], [1, 1, 1], engines);
    nacelle.rotation.z = Math.PI / 2;
    const nozzle = part(new THREE.TorusGeometry(.11, .027, 8, 24), trim, [-.9, -.02, z]); nozzle.rotation.y = Math.PI / 2;
    const core = part(new THREE.CircleGeometry(.09, 24), cyan, [-.918, -.02, z]); core.rotation.y = -Math.PI / 2;
    const flame = part(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshBasicMaterial({ color: '#8eaaca', transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending }), [-1.1, -.02, z], [.17, .045, .045], plumes);
    flame.userData.plume = true;
  }
  // Recessed service panels, radiator fins, fasteners and a dorsal antenna.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      part(new THREE.BoxGeometry(.022, .018, .12), dark, [-.66 + i * .035, .135, side * .23]);
    }
    for (let i = 0; i < 7; i++) {
      const panel = part(new THREE.BoxGeometry(.105, .009, .075), i % 2 ? dark : alloy, [-.65 + i * .20, .15, side * .255]);
      panel.rotation.x = side * .15;
      part(new THREE.SphereGeometry(.006, 6, 4), trim, [-.69 + i * .20, .164, side * .28]);
    }
  }
  part(new THREE.CylinderGeometry(.007, .012, .24, 8), dark, [-.62, .30, 0]);
  part(new THREE.BoxGeometry(.10, .013, .015), trim, [-.62, .42, 0]);
  // Cabin floor, flight consoles and three seated, front-facing alien crew.
  part(new THREE.BoxGeometry(.75, .04, .49), dark, [.23, .18, 0]);
  for (const [x, z] of [[.48, 0], [.05, -.16], [.05, .16]]) {
    part(new THREE.BoxGeometry(.12, .17, .12), dark, [x - .06, .28, z]);
    const suit = new THREE.MeshStandardMaterial({ color: '#294e61', roughness: .6 });
    part(new THREE.SphereGeometry(1, 12, 10), suit, [x, .29, z], [.061, .10, .055]);
    const skin = new THREE.MeshStandardMaterial({ color: '#879489', emissive: '#202722', emissiveIntensity: .12, roughness: .7 });
    part(new THREE.SphereGeometry(1, 20, 16), skin, [x + .012, .435, z], [.057, .073, .055]);
    for (const eyeSide of [-1, 1]) {
      part(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: '#08171c' }), [x + .074, .45, z + eyeSide * .034], [.015, .032, .022]);
      part(new THREE.SphereGeometry(.0025, 6, 6), new THREE.MeshBasicMaterial({ color: '#829493' }), [x + .088, .46, z + eyeSide * .034]);
      const arm = part(new THREE.CylinderGeometry(.014, .016, .10, 8), suit, [x + .065, .29, z + eyeSide * .055]); arm.rotation.z = .8;
    }
    part(new THREE.BoxGeometry(.07, .02, .09), cyan, [x + .12, .25, z]);
  }
  // Low-opacity glazing keeps the crew visible; framing makes the cabin read as glass.
  part(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshStandardMaterial({ color: '#9aaeb5', metalness: .12, roughness: .1, transparent: true, opacity: .16, depthWrite: false }), [.25, .27, 0], [.65, .34, .32]);
  for (const x of [-.28, .68]) {
    const frame = part(new THREE.TorusGeometry(.25, .012, 6, 40), trim, [x, .25, 0], [1, 1, 1]);
    frame.rotation.y = Math.PI / 2; frame.scale.set(1, .85, 1);
  }
  for (let n = 0; n < 8; n++) {
    part(new THREE.BoxGeometry(.035, .012, .06), n % 3 ? dark : cyan, [-.75 + n * .17, .19, .285]);
    part(new THREE.BoxGeometry(.035, .012, .06), dark, [-.75 + n * .17, .19, -.285]);
  }
  return { ship, plumes };
}
