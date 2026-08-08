import * as THREE from 'three';
 
// Fullscreen animated shader gradient background with light rays and grid.
export function buildBackground(){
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