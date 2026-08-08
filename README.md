# PRISM ONE — See Beyond Reality

> **AI-Powered AR Glasses | Premium 3D Web Experience**

A cutting-edge product showcase website featuring real-time 3D rendering, advanced WebGL shaders, and immersive interactive experiences built with Three.js.

---

## 🎯 About

**PRISM ONE** is a premium AI-powered augmented reality glasses product page that pushes the boundaries of web-based 3D graphics. This project demonstrates advanced Three.js techniques including physically-based rendering, custom GLSL shaders, scroll-driven animations, and interactive 3D product visualization.

### Key Highlights
- **Real-time 3D Product Rendering** — Fully interactive 3D glasses model with 12+ individual components
- **Advanced Shader Effects** — Custom GLSL shaders for dynamic backgrounds, particles, and lighting
- **Scroll-Driven Animations** — Camera choreography and exploded view triggered by scroll position
- **Interactive 3D Controls** — Drag to rotate, mouse parallax, and reactive product positioning
- **Premium Visual Effects** — Holographic rings, particle systems, and PBR materials

---

## ✨ Premium 3D Features

### 🎨 Advanced Rendering Pipeline
- **Physically-Based Rendering (PBR)** — Realistic material properties with metalness, roughness, clearcoat, and transmission
- **ACES Filmic Tone Mapping** — Cinematic color grading for lifelike visuals
- **High-Performance WebGL** — Optimized renderer with antialiasing and pixel ratio scaling
- **Environment Mapping** — Real-time reflections using PMREM generator

### 🌟 Custom GLSL Shaders
- **Dynamic Background Shader** — Animated gradient with noise grain, light rays, and mouse-reactive glow
- **Particle System Shader** — 500+ floating particles with custom vertex/fragment shaders
- **Holographic Effects** — Transparent rings with additive blending and opacity animation
- **Real-time Uniforms** — Time-based, scroll-based, and mouse-based shader parameters

### 🎭 Interactive 3D Product Model
The glasses model consists of **12+ individual meshes**:
- **Lens Rims** — Titanium torus geometry with metallic finish
- **Lenses** — Glass-like materials with transmission, IOR, and clearcoat
- **Bridge & Temples** — Aerospace-grade titanium frame components
- **Display Module** — Emissive blue micro-display
- **Micro Projector** — Precision-engineered projection system
- **AI Chip** — Hidden computing unit with subtle glow
- **Camera** — High-resolution sensor with metallic finish
- **Microphones** — Discrete audio capture points
- **Battery** — Power system in temple tips
- **Speakers** — Spatial audio drivers
- **Holographic Rings** — Two rotating torus geometries for visual flair

### 🎬 Scroll-Driven Camera Choreography
- **Hero Section** — Slow rotation with mouse-reactive tilt
- **Product Reveal** — Camera push-in for detail shots
- **Exploded View** — Dynamic part separation with distance mapping
- **AI Section** — Lateral camera shift and product repositioning
- **World Scenes** — Gentle drift and reset animations
- **Final CTA** — Upward float with rising camera angle

### 🎯 Interactive Controls
- **Drag to Rotate** — Full 360° product rotation with pointer events
- **Mouse Parallax** — Subtle camera movement following cursor
- **Cursor Reaction** — Product leans toward mouse position
- **Hover Effects** — Magnetic buttons and 3D tilt cards
- **Custom Cursor** — Animated dot and ring with blend modes

### 💡 Lighting & Atmosphere
- **Three-Point Lighting** — Key, rim, and fill lights for studio-quality illumination
- **Dynamic Point Lights** — Colored accent lights with distance attenuation
- **Ambient Illumination** — Soft global lighting for natural shadows
- **Scroll-Based Intensity** — Background brightness responds to scroll position

### 🔮 Visual Effects
- **Particle System** — 500 animated particles with sinusoidal motion
- **Holographic Rings** — Dual rotating rings with independent speeds
- **Noise Grain** — Film-like texture overlay for premium feel
- **Light Rays** — Procedural radial light streaks
- **Vignette** — Edge darkening for cinematic focus
- **Grid Overlay** — Subtle perspective grid lines

---

## 🚀 Quick Start

### Prerequisites
- Modern web browser with WebGL support (Chrome, Firefox, Safari, Edge)
- Python 3.x (for local server) OR VS Code with Live Server extension

### Option 1: Easy Way (Windows)
1. Double-click `start-server.bat`
2. Website opens automatically at `http://localhost:8000`

### Option 2: Manual Server
```bash
# Navigate to project directory
cd c:\Users\nn\OneDrive\Desktop\glasses

# Start Python server
python serve.py

# Open browser to http://localhost:8000
```

### Option 3: VS Code Live Server
1. Install "Live Server" extension
2. Right-click `index.html` → "Open with Live Server"

---

## 🛠️ Technical Stack

### Core Technologies
- **Three.js r160** — 3D graphics library
- **WebGL 2.0** — Hardware-accelerated rendering
- **GLSL Shaders** — Custom vertex and fragment shaders
- **ES6 JavaScript** — Modern module-based architecture

### Key Libraries & APIs
- `THREE.WebGLRenderer` — High-performance rendering
- `THREE.ShaderMaterial` — Custom shader effects
- `THREE.MeshPhysicalMaterial` — PBR material system
- `THREE.PMREMGenerator` — Environment map generation
- `IntersectionObserver` — Scroll-based animations
- `requestAnimationFrame` — Smooth 60fps animation loop

### Browser APIs
- Pointer Events API — Touch and mouse input
- Canvas 2D/WebGL — Rendering context
- CSS Custom Properties — Dynamic styling
- CSS Animations — UI transitions

---

## 📁 Project Structure

```
glasses/
├── index.html          # Main HTML with 11 sections
├── app.js              # Combined Three.js application (1012 lines)
├── style.css           # Premium styling with animations
├── serve.py            # Python HTTP server
├── server.js           # Node.js server alternative
├── start-server.bat    # Windows quick-start script
├── favicon.svg         # PRISM ONE logo
└── README.md           # This file
```

### Architecture
- **Single-File 3D Engine** — All Three.js code consolidated in `app.js`
- **Modular Functions** — Separate builders for background, particles, and glasses
- **Component-Based Materials** — Reusable PBR material definitions
- **Scroll State Machine** — Section-based progress tracking
- **Event-Driven Interactions** — Modular initialization system

---

## 🎨 3D Scene Breakdown

### Scene Graph
```
Scene
├── Background Mesh (fullscreen quad with shader)
├── Particles (500 points with custom shader)
└── Glasses Group
    ├── Frame (rims, bridge, temples)
    ├── Lenses (left & right)
    ├── Display Module
    ├── Micro Projector
    ├── AI Chip
    ├── Camera
    ├── Microphones
    ├── Batteries
    ├── Speakers
    └── Holographic Rings (x2)
```

### Camera System
- **PerspectiveCamera** — 40° FOV for natural perspective
- **Orbital Movement** — Smooth camera transitions between sections
- **Parallax Offset** — Mouse-driven camera displacement
- **Look-At Target** — Centered on product with vertical offset

### Animation Timeline
1. **Loader** — Progress bar with percentage counter
2. **Hero** — Continuous rotation + mouse lean
3. **Reveal** — Camera push-in for detail
4. **Exploded** — Part separation animation
5. **AI** — Lateral shift and reset
6. **World** — Gentle drift
7. **Gestures** — Centered composition
8. **Final CTA** — Upward float

---

## 🎯 Interactive Features

### 3D Interactions
- **Drag Rotation** — Click and drag to rotate glasses 360°
- **Mouse Tracking** — Product follows cursor with smooth lerp
- **Scroll Parallax** — Background and camera respond to scroll
- **Section Transitions** — Animated camera choreography

### UI Interactions
- **Magnetic Buttons** — Cursor-attraction effect
- **3D Tilt Cards** — Perspective transform on hover
- **Accordion FAQ** — Smooth expand/collapse
- **Configurator** — Real-time color and lens switching
- **Toast Notifications** — Animated feedback messages
- **Modal Windows** — Pre-order and video modals
- **Cart System** — Add-to-cart with badge counter
- **Newsletter Signup** — Email validation and feedback

---

## 🎨 Design System

### Color Palette
- **Primary Blue** — `#3a6ff7` (brand color)
- **Glow Blue** — `#5b8bff` (highlights and effects)
- **Titanium** — `#c7cad1` (metallic accents)
- **Deep Black** — `#060608` (background)
- **Off-White** — `#f4f5f7` (text)

### Typography
- **Manrope** — Primary font (headings, UI)
- **Inter** — Secondary font (body text)
- **Weights** — 200 to 800
- **Letter Spacing** — Tight for headings, wide for labels

### Visual Effects
- **Glassmorphism** — Translucent panels with blur
- **Neon Glow** — Text shadows and box shadows
- **Gradient Accents** — Blue-to-blue-glow transitions
- **Noise Texture** — Subtle grain overlay
- **Grid Patterns** — Perspective grid lines

---

## 🎮 Performance Optimization

### Rendering Optimizations
- **Pixel Ratio Capping** — Limited to 2x for performance
- **Frustum Culling** — Disabled for background/particles
- **Render Order** — Background rendered first
- **Buffer Geometries** — Efficient particle storage
- **Shader Optimization** — Minimal uniform updates

### Animation Optimizations
- **Delta Time** — Frame-rate independent animations
- **Lerp Smoothing** — Smooth interpolation for all movements
- **Passive Listeners** — Non-blocking scroll events
- **Request Animation Frame** — Synced to display refresh
- **Intersection Observer** — Efficient visibility detection

### Memory Management
- **Geometry Reuse** — Shared geometries where possible
- **Material Instancing** — Shared material references
- **Event Cleanup** — Proper listener management
- **Single Render Loop** — One animation loop for all updates

---

## 🌐 Browser Compatibility

### Supported Browsers
- ✅ Chrome 90+ (recommended)
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Required Features
- WebGL 2.0 support
- ES6 JavaScript (classes, arrow functions, destructuring)
- CSS Custom Properties
- Pointer Events API
- Intersection Observer API

---

## 📊 Performance Metrics

### Target Performance
- **Frame Rate** — 60 FPS on modern hardware
- **Load Time** — < 2 seconds on broadband
- **Particle Count** — 500 animated points
- **Poly Count** — ~2,000 triangles (glasses model)
- **Draw Calls** — ~15-20 per frame

### Optimization Techniques
- Single combined JavaScript file (no module loading overhead)
- CDN-hosted Three.js (cached across sites)
- Minimal DOM manipulation
- GPU-accelerated CSS transforms
- Efficient shader code

---

## 🎓 Learning Resources

### Three.js Concepts Used
- [Shader Materials](https://threejs.org/docs/#api/en/materials/ShaderMaterial)
- [MeshPhysicalMaterial](https://threejs.org/docs/#api/en/materials/MeshPhysicalMaterial)
- [BufferGeometry](https://threejs.org/docs/#api/en/core/BufferGeometry)
- [PMREMGenerator](https://threejs.org/docs/#api/en/extras/PMREMGenerator)
- [Raycasting](https://threejs.org/docs/#api/en/core/Raycaster)

### GLSL Techniques
- Noise functions (hash-based)
- Smoothstep interpolation
- Additive blending
- Point sprites
- Uniform animations

---

## 🚀 Future Enhancements

### Potential 3D Features
- [ ] **AR Preview** — WebXR integration for device camera
- [ ] **Model Export** — GLTF/GLB export from configurator
- [ ] **Physics Simulation** — Realistic cloth and material physics
- [ ] **Advanced Lighting** — HDR environment maps
- [ ] **Post-Processing** — Bloom, depth of field, motion blur
- [ ] **Skeletal Animation** — Articulated frame movement
- [ ] **Particle Physics** — Interactive particle systems
- [ ] **Shader Variants** — Multiple material presets
- [ ] **Level of Detail** — Automatic LOD switching
- [ ] **Instanced Rendering** — Multiple product variants

---

## 📝 License

This project is a premium 3D web experience demonstration. All rights reserved.

---

## 👨‍💻 Development

### Built With
- **Three.js r160** — 3D graphics engine
- **Custom GLSL** — Shader programming
- **Vanilla JavaScript** — No frameworks, pure performance
- **CSS3** — Advanced animations and effects

### Code Architecture
- **Modular Functions** — Separate concerns for maintainability
- **Event-Driven** — Reactive UI updates
- **State Management** — Centralized scroll and interaction state
- **Performance-First** — Optimized render loop

---

## 🎯 Experience It

**See the future of AR glasses in your browser.**

Open `index.html` through a local server and experience:
- Real-time 3D product rendering
- Scroll-driven camera animations
- Interactive product customization
- Premium visual effects
- Smooth 60fps performance

---

<div align="center">

**PRISM ONE** — See Beyond Reality

*Built with Three.js | Powered by WebGL | Designed for the Future*

</div>