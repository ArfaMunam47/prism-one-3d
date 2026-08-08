import * as THREE from 'three';
 
// Builds a procedural pair of AR smart glasses with separable parts for the exploded view.
// Returns { group, parts } where parts is a named map of meshes with .homePosition set.
 
export function buildGlasses(){
  const group = new THREE.Group();
  const parts = {};
 
  const titanium = new THREE.MeshPhysicalMaterial({
    color: 0xc7cad1,
    metalness: 1.0,
    roughness: 0.28,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    reflectivity: 1.0
  });
 
  const darkMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1a1b1f,
    metalness: 0.9,
    roughness: 0.35,
    clearcoat: 0.4
  });
 
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a5bd8,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.85,
    thickness: 0.3,
    transparent: true,
    opacity: 0.55,
    ior: 1.5,
    clearcoat: 1.0
  });
 
  const emissiveBlue = new THREE.MeshStandardMaterial({
    color: 0x3a6ff7, emissive: 0x3a6ff7, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2
  });
 
  // ---- Lens rims (torus) ----
  const rimGeo = new THREE.TorusGeometry(0.62, 0.06, 24, 48);
  const leftRim = new THREE.Mesh(rimGeo, titanium);
  leftRim.position.set(-0.78, 0, 0);
  const rightRim = new THREE.Mesh(rimGeo, titanium);
  rightRim.position.set(0.78, 0, 0);
  [leftRim, rightRim].forEach(m => { m.homePosition = m.position.clone(); group.add(m); });
  parts.frame = { meshes: [leftRim, rightRim] };
 
  // ---- Lenses (glass discs) ----
  const lensGeo = new THREE.CircleGeometry(0.56, 48);
  const leftLens = new THREE.Mesh(lensGeo, lensMat);
  leftLens.position.set(-0.78, 0, 0.02);
  const rightLens = new THREE.Mesh(lensGeo, lensMat);
  rightLens.position.set(0.78, 0, 0.02);
  [leftLens, rightLens].forEach(m => { m.homePosition = m.position.clone(); group.add(m); });
  parts.lens = { meshes: [leftLens, rightLens] };
 
  // ---- Bridge ----
  const bridgeGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.36, 16);
  const bridge = new THREE.Mesh(bridgeGeo, titanium);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.05, 0.05);
  bridge.homePosition = bridge.position.clone();
  group.add(bridge);
  parts.frame.meshes.push(bridge);
 
  // ---- Temples (arms) ----
  const templeGeo = new THREE.BoxGeometry(1.1, 0.06, 0.05);
  const leftTemple = new THREE.Mesh(templeGeo, darkMetal);
  leftTemple.position.set(-1.4, 0, -0.5);
  leftTemple.rotation.y = 0.5;
  const rightTemple = new THREE.Mesh(templeGeo, darkMetal);
  rightTemple.position.set(1.4, 0, -0.5);
  rightTemple.rotation.y = -0.5;
  [leftTemple, rightTemple].forEach(m => { m.homePosition = m.position.clone(); m.homeRotationY = m.rotation.y; group.add(m); });
  parts.frame.meshes.push(leftTemple, rightTemple);
 
  // ---- Micro display module (on rim, top of right lens) ----
  const displayGeo = new THREE.BoxGeometry(0.22, 0.08, 0.05);
  const displayMesh = new THREE.Mesh(displayGeo, emissiveBlue);
  displayMesh.position.set(0.78, 0.5, 0.05);
  displayMesh.homePosition = displayMesh.position.clone();
  group.add(displayMesh);
  parts.display = { meshes: [displayMesh] };
 
  // ---- Micro projector (tiny cylinder near hinge) ----
  const projGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12);
  const projMesh = new THREE.Mesh(projGeo, darkMetal);
  projMesh.rotation.z = Math.PI / 2;
  projMesh.position.set(1.15, 0.42, 0.02);
  projMesh.homePosition = projMesh.position.clone();
  group.add(projMesh);
  parts.projector = { meshes: [projMesh] };
 
  // ---- AI chip (small flat box hidden in temple) ----
  const chipGeo = new THREE.BoxGeometry(0.16, 0.03, 0.1);
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0d, emissive: 0x3a6ff7, emissiveIntensity: 0.4, metalness: 0.6, roughness: 0.4 });
  const chipMesh = new THREE.Mesh(chipGeo, chipMat);
  chipMesh.position.set(-1.3, 0, -0.4);
  chipMesh.homePosition = chipMesh.position.clone();
  group.add(chipMesh);
  parts.chip = { meshes: [chipMesh] };
 
  // ---- Camera (tiny sphere lens on front left rim) ----
  const camGeo = new THREE.SphereGeometry(0.045, 16, 16);
  const camMat = new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0.8, roughness: 0.15, emissive: 0x111111 });
  const camMesh = new THREE.Mesh(camGeo, camMat);
  camMesh.position.set(-1.3, 0.28, 0.08);
  camMesh.homePosition = camMesh.position.clone();
  group.add(camMesh);
  parts.camera = { meshes: [camMesh] };
 
  // ---- Microphones (tiny dots along bottom rim) ----
  const micGeo = new THREE.SphereGeometry(0.025, 10, 10);
  const micMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.7, roughness: 0.3 });
  const mic1 = new THREE.Mesh(micGeo, micMat); mic1.position.set(-0.2, -0.25, 0.05);
  const mic2 = new THREE.Mesh(micGeo, micMat); mic2.position.set(0.2, -0.25, 0.05);
  [mic1, mic2].forEach(m => { m.homePosition = m.position.clone(); group.add(m); });
  parts.mic = { meshes: [mic1, mic2] };
 
  // ---- Battery (in temple tip) ----
  const battGeo = new THREE.CapsuleGeometry(0.05, 0.3, 4, 8);
  const battMat = new THREE.MeshStandardMaterial({ color: 0x151517, metalness: 0.5, roughness: 0.5 });
  const leftBatt = new THREE.Mesh(battGeo, battMat);
  leftBatt.rotation.z = Math.PI / 2;
  leftBatt.position.set(-1.75, 0, -0.75);
  const rightBatt = new THREE.Mesh(battGeo, battMat);
  rightBatt.rotation.z = Math.PI / 2;
  rightBatt.position.set(1.75, 0, -0.75);
  [leftBatt, rightBatt].forEach(m => { m.homePosition = m.position.clone(); group.add(m); });
  parts.battery = { meshes: [leftBatt, rightBatt] };
 
  // ---- Speakers (flat ovals near ear tips) ----
  const spkGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16);
  const spkMat = new THREE.MeshStandardMaterial({ color: 0x1e1f22, metalness: 0.6, roughness: 0.4 });
  const leftSpk = new THREE.Mesh(spkGeo, spkMat);
  leftSpk.rotation.x = Math.PI / 2;
  leftSpk.position.set(-1.85, 0, -0.9);
  const rightSpk = new THREE.Mesh(spkGeo, spkMat);
  rightSpk.rotation.x = Math.PI / 2;
  rightSpk.position.set(1.85, 0, -0.9);
  [leftSpk, rightSpk].forEach(m => { m.homePosition = m.position.clone(); group.add(m); });
  parts.speaker = { meshes: [leftSpk, rightSpk] };
 
  // Holographic ring around the product (hero)
  const ringGeo = new THREE.TorusGeometry(1.9, 0.006, 8, 128);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x3a6ff7, transparent: true, opacity: 0.35 });
  const holoRing = new THREE.Mesh(ringGeo, ringMat);
  holoRing.rotation.x = Math.PI / 2.1;
  group.add(holoRing);
  parts.holoRing = { meshes: [holoRing] };
 
  const ringGeo2 = new THREE.TorusGeometry(2.3, 0.004, 8, 128);
  const holoRing2 = new THREE.Mesh(ringGeo2, ringMat.clone());
  holoRing2.material.opacity = 0.2;
  holoRing2.rotation.x = Math.PI / 2.4;
  holoRing2.rotation.y = 0.3;
  group.add(holoRing2);
  parts.holoRing.meshes.push(holoRing2);
 
  group.scale.setScalar(1.15);
 
  return { group, parts };
}