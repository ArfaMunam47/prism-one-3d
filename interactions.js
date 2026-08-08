// Handles all non-3D DOM interactions: custom cursor, magnetic buttons, tilt cards,
// accordion, configurator, world scene switcher, and gesture list cycling.
 
export function initInteractions(){
  initCursor();
  initMagnetic();
  initTilt();
  initAccordion();
  initConfigurator();
  initWorldScenes();
  initGestures();
  initMobileMenu();
}
 
// ---------------- CUSTOM CURSOR ----------------
function initCursor(){
  const cursor = document.getElementById('cursor');
  if(!cursor || window.matchMedia('(max-width: 900px)').matches) return;
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
 
  let mx = window.innerWidth/2, my = window.innerHeight/2;
  let rx = mx, ry = my;
 
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });
 
  function loop(){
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
 
// ---------------- MAGNETIC BUTTONS ----------------
function initMagnetic(){
  const buttons = document.querySelectorAll('.magnetic');
  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width/2;
      const y = e.clientY - rect.top - rect.height/2;
      btn.style.transform = `translate(${x*0.25}px, ${y*0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0,0)';
    });
  });
}
 
// ---------------- TILT CARDS ----------------
function initTilt(){
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateX(${-py*8}deg) rotateY(${px*8}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
}
 
// ---------------- ACCORDION ----------------
function initAccordion(){
  const items = document.querySelectorAll('.acc-item');
  items.forEach(item => {
    const head = item.querySelector('.acc-head');
    head.addEventListener('click', () => {
      const wasActive = item.classList.contains('active');
      items.forEach(i => i.classList.remove('active'));
      if(!wasActive) item.classList.add('active');
    });
  });
}
 
// ---------------- CONFIGURATOR ----------------
function initConfigurator(){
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
      if(glassesPreview) glassesPreview.style.borderColor = sw.dataset.color;
    });
  });
 
  lensBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lensBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lensType = btn.dataset.lens;
      if(glassesPreview){
        if(lensType === 'tinted') glassesPreview.style.filter = 'brightness(0.8) sepia(0.3)';
        else if(lensType === 'mirror') glassesPreview.style.filter = 'brightness(1.3) saturate(1.4)';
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
 
  function recalcPrice(){
    let total = basePrice;
    accBtns.forEach(btn => { if(btn.classList.contains('active')) total += 79; });
    const activeCase = document.querySelector('#caseOptions .pill.active');
    if(activeCase && activeCase.dataset.case === 'leather') total += 49;
    priceEl.textContent = '$' + total.toLocaleString();
  }
}
 
// ---------------- WORLD SCENES ----------------
function initWorldScenes(){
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
 
// ---------------- GESTURES ----------------
function initGestures(){
  const items = document.querySelectorAll('.gesture-item');
  items.forEach(item => {
    item.addEventListener('mouseenter', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
 
  let idx = 0;
  setInterval(() => {
    if(document.querySelector('.gesture-item:hover')) return;
    idx = (idx + 1) % items.length;
    items.forEach(i => i.classList.remove('active'));
    items[idx].classList.add('active');
  }, 2400);
}
 
// ---------------- MOBILE MENU ----------------
function initMobileMenu(){
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if(!toggle || !nav) return;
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