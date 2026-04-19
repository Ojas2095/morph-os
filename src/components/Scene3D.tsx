"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, shaderMaterial } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import type { OSTheme } from "@/lib/types";

// Custom Procedural GLSL Shader Material
const LiquidBlobMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorA: new THREE.Color("#4f46e5"), // Indigo
    uColorB: new THREE.Color("#ec4899"), // Pink
    uColorC: new THREE.Color("#06b6d4"), // Cyan
  },
  // VERTEX SHADER
  `
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying float vNoise;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) {
      const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute( permute( permute(
                 i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
               + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
    }

    void main() {
      vUv = uv;
      vNormal = normal;
      float noiseFreq = 1.5;
      float noiseAmp = 0.4;
      vec3 noisePos = vec3(position.x * noiseFreq + uTime * 0.5, position.y * noiseFreq + uTime * 0.3, position.z * noiseFreq);
      vNoise = snoise(noisePos) * noiseAmp;
      vec3 newPosition = position + normal * vNoise;
      vPosition = newPosition;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
    }
  `,
  // FRAGMENT SHADER
  `
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;
    
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying float vNoise;

    void main() {
      float mixFactorA = smoothstep(-0.4, 0.4, vNoise);
      float mixFactorB = vUv.y + sin(vUv.x * 10.0 + uTime) * 0.1;
      
      vec3 colorMix = mix(uColorA, uColorB, mixFactorA);
      colorMix = mix(colorMix, uColorC, smoothstep(0.2, 0.8, mixFactorB));

      vec3 viewDirection = normalize(cameraPosition - vPosition);
      float fresnel = dot(viewDirection, vNormal);
      fresnel = clamp(1.0 - fresnel, 0.0, 1.0);
      fresnel = pow(fresnel, 3.0); 

      vec3 finalColor = colorMix + (uColorC * fresnel * 2.0); 
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
);

import { extend } from "@react-three/fiber";
extend({ LiquidBlobMaterial });

type CustomMaterialType = any;

const SentientBlob = ({ theme }: { theme?: OSTheme }) => {
  const materialRef = useRef<any>(null);

  // Smooth color interpolation via useFrame
  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uTime = clock.getElapsedTime() * 0.8;
      
      // Interpolate colors smoothly, with fallbacks
      const cA = theme?.colorA || "#4f46e5";
      const cB = theme?.colorB || "#ec4899";
      const cC = theme?.colorC || "#06b6d4";
      
      materialRef.current.uColorA.lerp(new THREE.Color(cA), 0.05);
      materialRef.current.uColorB.lerp(new THREE.Color(cB), 0.05);
      materialRef.current.uColorC.lerp(new THREE.Color(cC), 0.05);
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={0.5}>
      <mesh scale={2.8}>
        <icosahedronGeometry args={[1, 128]} />
        <liquidBlobMaterial ref={materialRef} transparent={true} />
      </mesh>
    </Float>
  );
};

export default function Scene3D({ theme }: { theme?: OSTheme }) {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
        <SentientBlob theme={theme} />
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={1} fade speed={1} />
        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.2} mipmapBlur intensity={2.5} luminanceSmoothing={0.9} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      liquidBlobMaterial: CustomMaterialType;
    }
  }
}
