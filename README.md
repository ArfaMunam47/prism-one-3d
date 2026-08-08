# 🕶️ PRISM ONE — See Beyond Reality

> **AI-Powered AR Glasses | Premium 3D Web Experience**

A cutting-edge product showcase featuring **real-time 3D rendering**, **custom GLSL shaders**, and **immersive scroll-driven animations** built with Three.js.

---

## 🎯 About

**PRISM ONE** pushes the boundaries of web-based 3D graphics with advanced Three.js techniques, physically-based rendering, and interactive product visualization.

### ✨ Key Highlights
- 🎨 **Real-time 3D Product** — Interactive glasses model with 12+ components
- 🌟 **Custom Shaders** — GLSL-powered backgrounds & particle systems  
- 🎬 **Scroll Animations** — Camera choreography & exploded views
- 🎯 **Interactive Controls** — Drag to rotate, mouse parallax, reactive positioning
- 💎 **Premium Effects** — Holographic rings, PBR materials, 500+ particles

---

## 🚀 Quick Start

### Prerequisites
- Modern browser with WebGL support (Chrome, Firefox, Safari, Edge)
- Python 3.x OR VS Code Live Server extension

### Option 1: Easy Way (Windows)
```bash
Double-click start-server.bat
# Opens automatically at http://localhost:8000
```

### Option 2: Manual Server
```bash
cd c:\Users\nn\OneDrive\Desktop\glasses
python serve.py
# Visit http://localhost:8000
```

### Option 3: VS Code Live Server
1. Install "Live Server" extension
2. Right-click `index.html` → "Open with Live Server"

---

## 🎨 Premium 3D Features

### 🎭 Interactive 3D Model
**12+ Individual Components:**
- Lens Rims (titanium torus)
- Lenses (glass with transmission & IOR)
- Bridge & Temples (aerospace titanium)
- Display Module (emissive blue)
- Micro Projector & AI Chip
- Camera, Microphones, Battery, Speakers
- **2 Rotating Holographic Rings**

### 🌟 Advanced Rendering
- **PBR Materials** — Metalness, roughness, clearcoat, transmission
- **ACES Tone Mapping** — Cinematic color grading
- **Environment Mapping** — Real-time reflections
- **Three-Point Lighting** — Studio-quality illumination

### 🎬 Scroll-Driven Camera
- **Hero** — Slow rotation + mouse-reactive tilt
- **Reveal** — Camera push-in for details
- **Exploded View** — Dynamic part separation
- **AI Section** — Lateral camera shift
- **Final CTA** — Upward float animation

### 🎯 Interactive Controls
- **Drag to Rotate** — 360° product rotation
- **Mouse Parallax** — Cursor-following camera
- **Magnetic Buttons** — Cursor-attraction effect
- **3D Tilt Cards** — Perspective transforms
- **Custom Cursor** — Animated dot & ring

### 🔮 Visual Effects
- **500 Animated Particles** — Sinusoidal motion with custom shaders
- **Holographic Rings** — Dual rotating torus geometries
- **Dynamic Background** — Noise grain, light rays, mouse-reactive glow
- **Vignette & Grid** — Cinematic focus overlays

---

## 🛠️ Tech Stack

| Technology | Usage |
|------------|-------|
| **Three.js r160** | 3D graphics engine |
| **WebGL 2.0** | Hardware-accelerated rendering |
| **GLSL Shaders** | Custom vertex/fragment shaders |
| **ES6 JavaScript** | Modern architecture |
| **CSS3** | Advanced animations |

### Key APIs
- `THREE.ShaderMaterial` — Custom shader effects
- `THREE.MeshPhysicalMaterial` — PBR materials
- `THREE.PMREMGenerator` — Environment maps
- `IntersectionObserver` — Scroll animations
- Pointer Events API — Touch & mouse input

---

## 📁 Project Structure

```
glasses/
├── index.html          # 11-section product showcase
├── app.js              # Three.js engine (1012 lines)
├── style.css           # Premium styling & animations
├── serve.py            # Python HTTP server
├── server.js           # Node.js alternative
├── start-server.bat    # Windows quick-start
└── favicon.svg         # PRISM ONE logo
```

---

## 🎯 Interactive Features

### 3D Interactions
- ✅ Drag to rotate glasses 360°
- ✅ Mouse tracking with smooth lerp
- ✅ Scroll parallax & camera choreography
- ✅ Product leans toward cursor

### UI Interactions
- ✅ Magnetic buttons
- ✅ 3D tilt cards
- ✅ Accordion FAQ
- ✅ Product configurator
- ✅ Toast notifications
- ✅ Modal windows
- ✅ Cart system
- ✅ Newsletter signup

---

## 🎨 Design System

**Colors:** Primary Blue `#3a6ff7` | Glow `#5b8bff` | Titanium `#c7cad1` | Deep Black `#060608`

**Typography:** Manrope (headings) + Inter (body)

**Effects:** Glassmorphism, neon glows, noise texture, grid patterns

---

## ⚡ Performance

- **60 FPS** on modern hardware
- **500 particles** with optimized shaders
- **~2K triangles** in glasses model
- **15-20 draw calls** per frame
- **< 2s** load time on broadband

### Optimizations
- Pixel ratio capping (2x max)
- Buffer geometries for particles
- Delta-time animations
- Passive scroll listeners
- Single render loop

---

## 🌐 Browser Support

✅ Chrome 90+ | ✅ Firefox 88+ | ✅ Safari 14+ | ✅ Edge 90+

**Requires:** WebGL 2.0, ES6, CSS Custom Properties, Pointer Events, Intersection Observer

---

## 🚀 Future Enhancements

- [ ] WebXR AR preview
- [ ] GLTF/GLB model export
- [ ] Physics simulation
- [ ] HDR environment maps
- [ ] Post-processing (bloom, DOF)
- [ ] Skeletal animation
- [ ] Interactive particle physics
- [ ] LOD system

---

## 📝 License

Premium 3D web experience demonstration. All rights reserved.

---

<div align="center">

**PRISM ONE** — See Beyond Reality

*Three.js r160 | WebGL 2.0 | Custom GLSL | Pure Performance*

</div>