// PRISM ONE - Combined JavaScript (no ES modules required)
// This file combines all modules to work without a server

// ==================== BACKGROUND SHADER ====================
function buildBackground() {
  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) }
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uScroll;
      uniform vec2 uMouse;

      float hash(vec2 p){
        return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123);
      }
      float noise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p);
        float a = hash(i);
        float b = hash(i + vec2(1.0,0.0));
        float c = hash(i + vec2(0.0,1.0));
        float d = hash(i + vec2(1.0,1.0));
        vec2 u = f*f*(3.0-2.0*f);
        return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
      }

      void main(){
        vec2 uv = vUv;
        vec2 centered = uv - 0.5;
        centered.x *= 1.77;

        float t = uTime * 0.05;

        // base dark gradient
        vec3 col = mix(vec3(0.02,0.02,0.03), vec3(0.035,0.04,0.05), uv.y);

        // moving soft blue glow blobs
        vec2 m = (uMouse - 0.5) * 0.4;
        float d1 = length(centered - vec2(sin(t*1.3)*0.5 + m.x, cos(t*1.1)*0.3 + m.y*0.5));
        float d2 = length(centered - vec2(cos(t*0.8)*0.6, sin(t*0.6)*0.4));
        float glow1 = smoothstep(0.9, 0.0, d1) * 0.35;
        float glow2 = smoothstep(0.7, 0.0, d2) * 0.18;
        col += vec3(0.22, 0.32, 0.75) * glow1;
        col += vec3(0.15, 0.2, 0.5) * glow2;

        // scroll-based hue shift toward warmer highlight deep in experience
        col += vec3(0.05, 0.03, 0.0) * smoothstep(0.5, 1.0, uScroll) * 0.4;

        // subtle noise grain
        float n = noise(uv * 400.0 + uTime * 2.0) * 0.02;
        col += n;

        // light rays
        float angle = atan(centered.y, centered.x);
        float ray = pow(abs(sin(angle * 8.0 + uTime * 0.15)), 12.0);
        float rayFall = smoothstep(1.0, 0.1, length(centered));
        col += vec3(0.2, 0.28, 0.6) * ray * rayFall * 0.25;

        // vignette
        float vig = smoothstep(1.1, 0.3, length(centered));
        col *= mix(0.55, 1.0, vig);

        // fine grid lines
        vec2 gridUv = uv * vec2(40.0, 22.0);
        vec2 gridF = abs(fract(gridUv - 0.5) - 0.5) / fwidth(gridUv);
        float gridLine = 1.0 - min(min(gridF.x, gridF.y), 1.0);
        col += vec3(0.15, 0.18, 0.3) * gridLine * 0.04;

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;

  return { mesh, mat };
}

// ==================== PARTICLES ====================
function buildParticles(count = 600) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const offsets = new Float32Array(count);

  for(let i = 0; i < count; i++){
    positions[i*3] = (Math.random() - 0.5) * 14;
    positions[i*3+1] = (Math.random() - 0.5) * 8;
    positions[i*3+2] = (Math.random() - 0.5) * 10 - 2;
    speeds[i] = 0.05 + Math.random() * 0.15;
    offsets[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x5b8bff) }
    },
    vertexShader: `
      attribute float aSpeed;
      attribute float aOffset;
      uniform float uTime;
      varying float vAlpha;
      void main(){
        vec3 p = position;
        p.y += sin(uTime * aSpeed + aOffset) * 0.6;
        p.x += cos(uTime * aSpeed * 0.6 + aOffset) * 0.4;
        vAlpha = 0.4 + 0.4 * sin(uTime * aSpeed * 2.0 + aOffset);
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (14.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float alpha = smoothstep(0.5, 0.0, d) * vAlpha;
        gl_FragColor = vec4(uColor, alpha * 0.6);
      }
    `
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, mat };
}

// ==================== GLASSES ====================
function buildGlasses() {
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

// ==================== INTERACTIONS ====================
function initInteractions() {
  initCursor();
  initMagnetic();
  initTilt();
  initAccordion();
  initConfigurator();
  initWorldScenes();
  initGestures();
  initMobileMenu();
  initToasts();
  initModals();
  initCart();
  initNewsletter();
  initFooterLinks();
  initGlassesReaction();
}

function initCursor() {
  const cursor = document.getElementById('cursor');
  if (!cursor || window.matchMedia('(max-width: 900px)').matches) return;
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function loop() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  }
  loop();

  const hoverables = document.querySelectorAll('a, button, .tilt-card, .swatch, .pill');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
  });
}

function initMagnetic() {
  const buttons = document.querySelectorAll('.magnetic');
  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0,0)';
    });
  });
}

function initTilt() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateX(${-py * 8}deg) rotateY(${px * 8}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
}

function initAccordion() {
  const items = document.querySelectorAll('.acc-item');
  items.forEach(item => {
    const head = item.querySelector('.acc-head');
    head.addEventListener('click', () => {
      const wasActive = item.classList.contains('active');
      items.forEach(i => i.classList.remove('active'));
      if (!wasActive) item.classList.add('active');
    });
  });
}

function initConfigurator() {
  const swatches = document.querySelectorAll('#frameSwatches .swatch');
  const glassesPreview = document.getElementById('configGlasses');
  const lensBtns = document.querySelectorAll('#lensOptions .pill');
  const accBtns = document.querySelectorAll('#accOptions .pill');
  const caseBtns = document.querySelectorAll('#caseOptions .pill');
  const priceEl = document.querySelector('.config-price');

  let basePrice = 1299;

  swatches.forEach(sw => {
    sw.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      if (glassesPreview) glassesPreview.style.borderColor = sw.dataset.color;
    });
  });

  lensBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lensBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lensType = btn.dataset.lens;
      if (glassesPreview) {
        if (lensType === 'tinted') glassesPreview.style.filter = 'brightness(0.8) sepia(0.3)';
        else if (lensType === 'mirror') glassesPreview.style.filter = 'brightness(1.3) saturate(1.4)';
        else glassesPreview.style.filter = 'none';
      }
    });
  });

  accBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      recalcPrice();
    });
  });

  caseBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      caseBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      recalcPrice();
    });
  });

  function recalcPrice() {
    let total = basePrice;
    accBtns.forEach(btn => { if (btn.classList.contains('active')) total += 79; });
    const activeCase = document.querySelector('#caseOptions .pill.active');
    if (activeCase && activeCase.dataset.case === 'leather') total += 49;
    priceEl.textContent = '$' + total.toLocaleString();
  }
}

function initWorldScenes() {
  const scenes = document.querySelectorAll('.world-scene');
  scenes.forEach(s => {
    s.addEventListener('click', () => {
      scenes.forEach(x => x.classList.remove('active'));
      s.classList.add('active');
    });
  });

  // auto-cycle
  let idx = 0;
  setInterval(() => {
    idx = (idx + 1) % scenes.length;
    scenes.forEach(x => x.classList.remove('active'));
    scenes[idx].classList.add('active');
  }, 3200);
}

function initGestures() {
  const items = document.querySelectorAll('.gesture-item');
  items.forEach(item => {
    item.addEventListener('mouseenter', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  let idx = 0;
  setInterval(() => {
    if (document.querySelector('.gesture-item:hover')) return;
    idx = (idx + 1) % items.length;
    items.forEach(i => i.classList.remove('active'));
    items[idx].classList.add('active');
  }, 2400);
}

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
    nav.style.position = 'fixed';
    nav.style.top = '70px';
    nav.style.left = '0';
    nav.style.width = '100%';
    nav.style.flexDirection = 'column';
    nav.style.background = 'rgba(6,6,8,0.95)';
    nav.style.padding = '2rem';
    nav.style.gap = '1.2rem';
  });
}

// ==================== UI HELPERS (toasts / modals / cart / newsletter) ====================
function showToast(msg, type) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast' + (type === 'success' ? ' success' : '');
  toast.innerHTML = (type === 'success' ? '✓ ' : '✦ ') + msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}

let cartCount = 0;
function updateCartBadge() {
  const count = document.getElementById('cartCount');
  if (!count) return;
  count.textContent = cartCount;
  count.classList.remove('pop');
  void count.offsetWidth;
  count.classList.add('pop');
}

function initCart() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  badge.addEventListener('click', () => {
    if (cartCount === 0) {
      showToast('Your cart is empty — add a PRISM ONE to get started', 'info');
    } else {
      showToast('Cart has ' + cartCount + ' item' + (cartCount > 1 ? 's' : '') + ' — checkout coming soon', 'info');
    }
  });
}

function initToasts() {
  // Pre-order buttons
  document.querySelectorAll('.hero-ctas .btn-primary, #final-cta .btn-primary').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById('preorderModal');
      if (modal) modal.classList.add('open');
    });
  });

  // Watch Experience buttons
  document.querySelectorAll('.hero-ctas .btn-ghost').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById('videoModal');
      if (modal) modal.classList.add('open');
    });
  });

  // Add to Cart button
  const addBtn = document.querySelector('#configure .btn.full');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      cartCount++;
      updateCartBadge();
      // read config
      const frame = document.querySelector('#frameSwatches .swatch.active');
      const lens = document.querySelector('#lensOptions .pill.active');
      const price = document.querySelector('.config-price');
      const frameColor = frame ? frame.dataset.color : '#1a1a1e';
      const lensType = lens ? lens.dataset.lens : 'clear';
      glassesPreviewColor = frameColor;
      glassesPreviewLens = lensType;
      showToast('PRISM ONE (' + (lensType || 'clear') + ' lens) added to cart — ' + (price ? price.textContent : '$1,299'), 'success');
    });
  }

  // Book Demo button
  const demoBtns = document.querySelectorAll('#final-cta .btn-ghost');
  demoBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (i === 0) showToast('Demo booked! Our team will reach out within 24 hours.', 'success');
      else if (i === 1) {
        const learn = document.getElementById('features');
        if (learn) learn.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// config state shared with cart
let glassesPreviewColor = '#1a1a1e';
let glassesPreviewLens = 'clear';

function initModals() {
  const modals = document.querySelectorAll('.modal-overlay');
  const closeBtns = document.querySelectorAll('[data-close]');
  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modals.forEach(m => m.classList.remove('open'));
    });
  });
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  });

  const confirmBtn = document.getElementById('confirmPreorder');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const email = document.getElementById('preorderEmail');
      const val = email ? email.value.trim() : '';
      if (val && val.includes('@')) {
        showToast('Pre-order confirmed! We emailed ' + val, 'success');
        document.getElementById('preorderModal').classList.remove('open');
        if (email) email.value = '';
      } else {
        showToast('Please enter a valid email address', 'info');
      }
    });
  }
}

function initNewsletter() {
  const input = document.querySelector('.newsletter-input input');
  const subBtn = document.querySelector('.footer-newsletter .btn');
  if (!input || !subBtn) return;
  function subscribe() {
    const val = input.value.trim();
    if (val && val.includes('@')) {
      showToast('Subscribed! Welcome to the PRISM ONE inner circle.', 'success');
      input.value = '';
    } else {
      showToast('Please enter a valid email to subscribe', 'info');
    }
  }
  subBtn.addEventListener('click', subscribe);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') subscribe(); });
}

function initFooterLinks() {
  document.querySelectorAll('.footer-col a[href="#"], .social-icons a').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('This link is coming soon — thanks for exploring!', 'info');
    });
  });
}

function initGlassesReaction() {
  // tilt the product toward the cursor in the hero (DOM side effect handled in 3D loop)
  // Track proximity for subtle lean
  window._prismLean = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    window._prismLean.x += (nx - window._prismLean.x) * 0.1;
    window._prismLean.y += (ny - window._prismLean.y) * 0.1;
  });
}

// ==================== MAIN APP ====================
function init() {
  if (!window.THREE) {
    console.error('Three.js failed to load');
    return;
  }

  const THREE = window.THREE;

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
  const envLight1 = new THREE.PointLight(0xffffff, 4, 10); envLight1.position.set(2, 2, 2); envScene.add(envLight1);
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

  function getMaxScroll() {
    return document.documentElement.scrollHeight - window.innerHeight;
  }

  function updateScrollProgress() {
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

  // -------- DRAG TO ROTATE GLASSES --------
  let isDragging = false;
  let dragRotY = 0;
  let dragRotX = 0;
  let lastPointer = { x: 0, y: 0 };
  const canvasEl = document.getElementById('webgl');
  canvasEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    lastPointer = { x: e.clientX, y: e.clientY };
    dragRotY += dx * 0.008;
    dragRotX += dy * 0.004;
    dragRotX = THREE.MathUtils.clamp(dragRotX, -0.8, 0.8);
  });
  window.addEventListener('pointerup', () => { isDragging = false; });

  // ---------------- SECTION INDEX MAP ----------------
  const sectionIds = sections.map(s => s.id);
  const sectionCount = sectionIds.length;

  function sectionProgress(index) {
    // returns 0->1 progress local to a section band based on global scroll progress
    const band = 1 / sectionCount;
    const start = index * band;
    const local = (scrollProgress - start) / band;
    return THREE.MathUtils.clamp(local, 0, 1);
  }

  // Camera choreography per section (approx keyframes)
  function applyCameraChoreography() {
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

// Base rotation: continuous slow spin + user drag
    const t = performance.now() * 0.0001;
    glasses.rotation.y = t * 2 + scrollProgress * Math.PI * 1.4 + dragRotY;
    glasses.rotation.x = dragRotX;

    // Glasses react to cursor: subtle lean / tilt toward mouse
    const lean = window._prismLean || { x: 0, y: 0 };
    glasses.rotation.x += (lean.y * 0.25 - glasses.rotation.x) * 0.05 + Math.sin(t * 0.5) * 0.02;
    glasses.rotation.z = lean.x * 0.18;
    const heroZone = 1 - revealP;
    glasses.position.y = heroZone * (lean.y * -0.15) + finalP * 1.4;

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
      if (key === 'holoRing') return;
      part.meshes.forEach((m, i) => {
        if (!m.homePosition) return;
        const dir = m.homePosition.clone().normalize();
        if (dir.lengthSq() < 0.0001) dir.set(0, 0, 1);
        const distMap = { lens: 0.8, display: 1.3, projector: 1.1, chip: 1.5, camera: 1.0, mic: 0.6, battery: 1.8, speaker: 1.6, frame: 0 };
        const extra = distMap[key] !== undefined ? distMap[key] : 1.0;
        m.position.copy(m.homePosition).addScaledVector(dir, explodeAmt * extra);
        if (m.homeRotationY !== undefined) {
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
    if (worldShift > 0) { glasses.position.x = THREE.MathUtils.lerp(-1.1, 0, worldShift); }

    // Final CTA: float upward, camera rises, background brighter
    camY += finalP * 0.8;
    glasses.position.y = finalP * 1.4;
    camZ -= finalP * 0.4;

    // beyond world section, keep glasses centered
    const idxAfterWorld = sectionIds.indexOf('gestures');
    if (sectionProgress(idxAfterWorld) > 0 && finalP <= 0) {
      glasses.position.x = THREE.MathUtils.lerp(glasses.position.x, 0, 0.15);
    }

    targetCam.set(camX, camY, camZ);
    bgMat.uniforms.uScroll.value = scrollProgress;

    // dim glasses appear only within first ~9 sections; fade out slightly during static content sections
    const staticStart = sectionIds.indexOf('features');
    const staticBandStart = staticStart / sectionCount;
    let fadeOut = 1.0;
    if (scrollProgress > staticBandStart) {
      fadeOut = THREE.MathUtils.clamp(1 - (scrollProgress - staticBandStart) * 6, 0, 1);
    }
    const finalStart = sectionIds.indexOf('final-cta') / sectionCount;
    if (scrollProgress > finalStart - 0.02) {
      fadeOut = THREE.MathUtils.clamp((scrollProgress - (finalStart - 0.02)) * 8, 0, 1);
    }
    glasses.visible = fadeOut > 0.01;
    glasses.scale.setScalar(1.15 * THREE.MathUtils.lerp(0.7, 1, fadeOut));
  }

  const targetCam = new THREE.Vector3(0, 0.2, 6.5);

  // ---------------- SECTION IN-VIEW OBSERVER ----------------
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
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
  function updateExplodedLabels() {
    const idx = sectionIds.indexOf('exploded');
    const p = sectionProgress(idx);
    eLabels.forEach((el, i) => {
      const threshold = i / eLabels.length;
      if (p > threshold + 0.05) el.classList.add('show'); else el.classList.remove('show');
    });
  }

  // specs bars animate on view
  const specSection = document.getElementById('specs');
  let specsAnimated = false;
  const specIo = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !specsAnimated) {
        specsAnimated = true;
        document.querySelectorAll('.bar-fill').forEach(bar => {
          bar.style.width = bar.dataset.w + '%';
        });
      }
    });
  }, { threshold: 0.3 });
  if (specSection) specIo.observe(specSection);

  // ---------------- RESIZE ----------------
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------------- CLOCK / ANIMATE ----------------
  const clock = new THREE.Clock();

  function animate() {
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
    if (parts.holoRing) {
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
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadInterval);
      setTimeout(() => loader.classList.add('hidden'), 400);
    }
    loaderFill.style.width = progress + '%';
    loaderPct.textContent = Math.floor(progress) + '%';
  }, 180);

  animate();
  initInteractions();
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for Three.js to load from CDN
    setTimeout(init, 100);
  });
} else {
  setTimeout(init, 100);
}
