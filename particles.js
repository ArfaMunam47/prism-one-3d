import * as THREE from 'three';
 
export function buildParticles(count = 600){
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