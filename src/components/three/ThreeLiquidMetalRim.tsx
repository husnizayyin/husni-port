'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const LIQUID_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const LIQUID_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float angle = atan(p.y, p.x);
    float wave = sin(angle * 3.0 + uTime * 1.4) * 0.5 + 0.5;
    float sheen = cos(angle * 2.0 - uTime * 1.9 + length(p) * 2.4) * 0.5 + 0.5;

    vec3 chrome = vec3(0.92, 0.94, 0.98);
    vec3 pink = vec3(0.96, 0.48, 0.72);
    vec3 blue = vec3(0.38, 0.65, 0.98);
    vec3 lime = vec3(0.68, 0.98, 0.12);

    vec3 col = mix(blue, pink, wave);
    col = mix(col, chrome, pow(sheen, 2.0) * 0.75);
    col = mix(col, lime, smoothstep(0.82, 1.0, wave * sheen) * 0.45);

    gl_FragColor = vec4(col, 0.92);
  }
`;

export function ThreeLiquidMetalRim({
  children,
}: {
  children: React.ReactNode;
}) {
  const canvasHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 110);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = { uTime: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      vertexShader: LIQUID_VERT,
      fragmentShader: LIQUID_FRAG,
      uniforms,
      transparent: true,
    });
    const geo = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geo, mat));

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    obs.observe(container);

    const onResize = () => {
      if (!container) return;
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 110);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      uniforms.uTime.value = (now - start) * 0.001;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[20px] p-[1.8px] shadow-xl">
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
