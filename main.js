import * as THREE from 'three';
import { buildGlasses } from './glasses.js';
import { buildBackground } from './background.js';
import { buildParticles } from './particles.js';
import { initInteractions } from './interactions.js';
 
// ---------------- RENDERER / SCENE / CAMERA ----------------
const canvas = document.getElementById('webgl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
 
const scene = new THREE.Scene();
const bgScene = new THREE.Scene();
const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
 
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 6.5);
 
// ---------------- LIGHTING ----------------
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);
 
const rimLight = new THREE.DirectionalLight(0x5b8bff, 2.4);
rimLight.position.set(-4, 2, -3);
scene.add(rimLight);
 
const fillLight = new THREE.PointLight(0x3a6ff7, 3, 12);
fillLight.position.set(0, -1.5, 3);
scene.add(fillLight);
 
const ambient = new THREE.AmbientLight(0x404050, 0.6);
scene.add(ambient);
 
// Environment for reflections
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x000000);
const envGeo = new THREE.SphereGeometry(6, 16, 16);
const envMat1 = new THREE.MeshBasicMaterial({ color: 0x3a6ff7, side: THREE.BackSide });
const envSphere = new THREE.Mesh(envGeo, envMat1);
envScene.add(envSphere);
const envLight1 = new THREE.PointLight(0xffffff, 4, 10); envLight1.position.set(2,2,2); envScene.add(envLight1);
const envTex = pmrem.fromScene(envScene, 0.04).texture;
scene.environment = envTex;
 
// ---------------- BACKGROUND SHADER ----------------
const { mesh: bgMesh, mat: bgMat } = buildBackground();
bgScene.add(bgMesh);
 
// ---------------- PARTICLES ----------------
const { points: particles, mat: particleMat } = buildParticles(500);
scene.add(particles);
 
// ---------------- GLASSES ----------------
const { group: glasses, parts } = buildGlasses();
scene.add(glasses);
 
// ---------------- SCROLL PROGRESS SETUP ----------------
const scrollContent = document.getElementById('scroll-content');
const sections = Array.from(document.querySelectorAll('.section'));
let scrollProgress = 0; // 0 -> 1 across whole page
let targetScrollProgress = 0;
 
function getMaxScroll(){
  return document.documentElement.scrollHeight - window.innerHeight;
}
 
function updateScrollProgress(){
  const max = getMaxScroll();
  targetScrollProgress = max > 0 ? window.scrollY / max : 0;
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();
 
// ---------------- MOUSE PARALLAX ----------------
const mouse = new THREE.Vector2(0.5, 0.5);
const mouseTarget = new THREE.Vector2(0.5, 0.5);
window.addEventListener('mousemove', (e) => {
  mouseTarget.x = e.clientX / window.innerWidth;
  mouseTarget.y = e.clientY / window.innerHeight;
});
 
// ---------------- SECTION INDEX MAP ----------------
const sectionIds = sections.map(s => s.id);
const sectionCount = sectionIds.length;
 
function sectionProgress(index){
  // returns 0->1 progress local to a section band based on global scroll progress
  const band = 1 / sectionCount;
  const start = index * band;
  const local = (scrollProgress - start) / band;
  return THREE.MathUtils.clamp(local, 0, 1);
}
 
// Camera choreography per section (approx keyframes)
// index-based path: hero(0) reveal(1) exploded(2) ai(3) world(4) gestures(5) lifestyle(6) features(7) configure(8) specs(9) testimonials(10) faq(11) final(12)
function applyCameraChoreography(){
  const idxReveal = sectionIds.indexOf('reveal');
  const idxExploded = sectionIds.indexOf('exploded');
  const idxAi = sectionIds.indexOf('ai');
  const idxWorld = sectionIds.indexOf('world');
  const idxGestures = sectionIds.indexOf('gestures');
  const idxFinal = sectionIds.indexOf('final-cta');
 
  const heroP = sectionProgress(0);
  const revealP = sectionProgress(idxReveal);
  const explodedP = sectionProgress(idxExploded);
  const aiP = sectionProgress(idxAi);
  const worldP = sectionProgress(idxWorld);
  const finalP = sectionProgress(idxFinal);
 
  // Base rotation: continuous slow spin
  const t = performance.now() * 0.0001;
  glasses.rotation.y = t * 2 + scrollProgress * Math.PI * 1.4;
 
  // Hero: camera orbit slightly
  const heroAngle = heroP * 0.6;
  let camX = Math.sin(heroAngle) * 1.2;
  let camY = 0.2 + Math.sin(scrollProgress * Math.PI * 2) * 0.05;
  let camZ = 6.5 - revealP * 1.8;
 
  // Reveal section: push camera closer, slight tilt for detail shots
  camZ -= revealP * 0.6;
  camY += revealP * 0.15;
 
  // Exploded view: separate parts
  const explodeAmt = explodedP;
  Object.entries(parts).forEach(([key, part]) => {
    if(key === 'holoRing') return;
    part.meshes.forEach((m, i) => {
      if(!m.homePosition) return;
      const dir = m.homePosition.clone().normalize();
      if(dir.lengthSq() < 0.0001) dir.set(0,0,1);
      const distMap = { lens: 0.8, display: 1.3, projector: 1.1, chip: 1.5, camera: 1.0, mic: 0.6, battery: 1.8, speaker: 1.6, frame: 0 };
      const extra = distMap[key] !== undefined ? distMap[key] : 1.0;
      m.position.copy(m.homePosition).addScaledVector(dir, explodeAmt * extra);
      if(m.homeRotationY !== undefined){
        m.rotation.y = m.homeRotationY + explodeAmt * 0.3;
      }
    });
  });
  camZ += explodedP * 1.5;
  camX += explodedP * 0.3;
 
  // AI section: shift glasses left, camera pulls back a touch
  const aiShift = aiP;
  glasses.position.x = THREE.MathUtils.lerp(glasses.position.x, -1.1 * aiShift, 1);
  camX += aiShift * 0.4;
 
  // World section: reset position, gentle drift
  const worldShift = worldP;
  glasses.position.x = THREE.MathUtils.lerp(-1.1 * aiP, 0, worldShift) * (1 - worldShift) + (worldShift > 0 ? 0 : glasses.position.x);
  if(worldShift > 0){ glasses.position.x = THREE.MathUtils.lerp(-1.1, 0, worldShift); }
 
  // Final CTA: float upward, camera rises, background brighter
  camY += finalP * 0.8;
  glasses.position.y = finalP * 1.4;
  camZ -= finalP * 0.4;
 
  // beyond world section, keep glasses centered
  const idxAfterWorld = sectionIds.indexOf('gestures');
  if(sectionProgress(idxAfterWorld) > 0 && finalP <= 0){
    glasses.position.x = THREE.MathUtils.lerp(glasses.position.x, 0, 0.15);
  }
 
  targetCam.set(camX, camY, camZ);
  bgMat.uniforms.uScroll.value = scrollProgress;
 
  // dim glasses appear only within first ~9 sections; fade out slightly during static content sections
  const staticStart = sectionIds.indexOf('features');
  const staticBandStart = staticStart / sectionCount;
  let fadeOut = 1.0;
  if(scrollProgress > staticBandStart){
    fadeOut = THREE.MathUtils.clamp(1 - (scrollProgress - staticBandStart) * 6, 0, 1);
  }
  const finalStart = sectionIds.indexOf('final-cta') / sectionCount;
  if(scrollProgress > finalStart - 0.02){
    fadeOut = THREE.MathUtils.clamp((scrollProgress - (finalStart - 0.02)) * 8, 0, 1);
  }
  glasses.visible = fadeOut > 0.01;
  glasses.scale.setScalar(1.15 * THREE.MathUtils.lerp(0.7, 1, fadeOut));
}
 
const targetCam = new THREE.Vector3(0, 0.2, 6.5);
 
// ---------------- SECTION IN-VIEW OBSERVER ----------------
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.35 });
sections.forEach(s => io.observe(s));
 
// reveal hero immediately
requestAnimationFrame(() => {
  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('in'), 200 + i * 150);
  });
});
 
// exploded labels show progressively
const eLabels = document.querySelectorAll('.e-label');
function updateExplodedLabels(){
  const idx = sectionIds.indexOf('exploded');
  const p = sectionProgress(idx);
  eLabels.forEach((el, i) => {
    const threshold = i / eLabels.length;
    if(p > threshold + 0.05) el.classList.add('show'); else el.classList.remove('show');
  });
}
 
// specs bars animate on view
const specSection = document.getElementById('specs');
let specsAnimated = false;
const specIo = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting && !specsAnimated){
      specsAnimated = true;
      document.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.w + '%';
      });
    }
  });
}, { threshold: 0.3 });
if(specSection) specIo.observe(specSection);
 
// ---------------- RESIZE ----------------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
 
// ---------------- CLOCK / ANIMATE ----------------
const clock = new THREE.Clock();
 
function animate(){
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const elapsed = clock.getElapsedTime();
 
  scrollProgress += (targetScrollProgress - scrollProgress) * 0.08;
  mouse.x += (mouseTarget.x - mouse.x) * 0.05;
  mouse.y += (mouseTarget.y - mouse.y) * 0.05;
 
  applyCameraChoreography();
  updateExplodedLabels();
 
  // camera parallax from mouse
  const parallaxX = (mouse.x - 0.5) * 0.6;
  const parallaxY = (mouse.y - 0.5) * -0.4;
 
  camera.position.x += (targetCam.x + parallaxX - camera.position.x) * 0.06;
  camera.position.y += (targetCam.y + parallaxY - camera.position.y) * 0.06;
  camera.position.z += (targetCam.z - camera.position.z) * 0.06;
  camera.lookAt(0, 0.1, 0);
 
  bgMat.uniforms.uTime.value = elapsed;
  bgMat.uniforms.uMouse.value.set(mouse.x, 1 - mouse.y);
  particleMat.uniforms.uTime.value = elapsed;
 
  // holo ring subtle spin
  if(parts.holoRing){
    parts.holoRing.meshes[0].rotation.z += dt * 0.15;
    parts.holoRing.meshes[1].rotation.z -= dt * 0.1;
  }
 
  renderer.autoClear = false;
  renderer.clear();
  renderer.render(bgScene, bgCamera);
  renderer.render(scene, camera);
}
 
// ---------------- LOADER ----------------
const loader = document.getElementById('loader');
const loaderFill = document.querySelector('.loader-fill');
const loaderPct = document.querySelector('.loader-pct');
let progress = 0;
const loadInterval = setInterval(() => {
  progress += Math.random() * 18;
  if(progress >= 100){
    progress = 100;
    clearInterval(loadInterval);
    setTimeout(() => loader.classList.add('hidden'), 400);
  }
  loaderFill.style.width = progress + '%';
  loaderPct.textContent = Math.floor(progress) + '%';
}, 180);
 
animate();
initInteractions();