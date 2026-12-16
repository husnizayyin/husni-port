'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const GLYPH_VERT = `
  attribute float aPhase;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReveal;
  varying float vAlpha;
  varying float vHot;

  void main() {
    vec3 pos = position;

    // Radial reveal from center outward
    float radialDist = length(pos.xy * vec2(0.55, 1.0));
    float revealed = smoothstep(radialDist - 0.18, radialDist + 0.05, uReveal * 2.2);

    // 90px-equivalent cursor disturbance ripple
    vec2 toPointer = pos.xy - uPointer;
    float d = length(toPointer);
    float disturb = exp(-d * 3.8);
    pos.xy += normalize(toPointer + vec2(0.0001)) * disturb * 0.22;
    pos.z += disturb * 0.35;

    // Ambient subtle flicker
    float flicker = 0.65 + 0.35 * sin(uTime * 2.4 + aPhase * 18.0);
    vAlpha = revealed * (0.28 + 0.55 * flicker + disturb * 0.5);
    vHot = disturb;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (2.6 + disturb * 3.2) * (4.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const GLYPH_FRAG = `
  precision highp float;
  uniform float uDark;
  varying float vAlpha;
  varying float vHot;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (length(c) > 0.5) discard;
    vec3 baseCol = mix(vec3(0.08, 0.08, 0.08), vec3(0.95, 0.95, 0.95), uDark);
    vec3 lime = vec3(0.68, 0.98, 0.12);
    vec3 col = mix(baseCol, lime, clamp(vHot * 1.15, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(vAlpha, 0.0, 0.95));
  }
`;

export function ThreeFooterGlyphs({ theme }: { theme: 'dark' | 'light' }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 220;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.z = 3.8;

    // Build sculptural dual-wave glyph dot matrix (inspired by Creation of Adam reaching energy)
    const cols = window.innerWidth < 768 ? 52 : 96;
    const rows = window.innerWidth < 768 ? 14 : 20;
    const total = cols * rows;
    const positions = new Float32Array(total * 3);
    const phases = new Float32Array(total);

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const nx = (c / (cols - 1) - 0.5) * 6.4;
        const ny = (r / (rows - 1) - 0.5) * 1.5;
        // Sculpted wave envelope pinching slightly at the center ("fingertips meeting")
        const pinch = 0.35 + 0.65 * Math.min(1, Math.abs(nx) * 0.55);
        const wave = Math.sin(nx * 1.6) * 0.14;
        positions[idx * 3] = nx;
        positions[idx * 3 + 1] = ny * pinch + wave;
        positions[idx * 3 + 2] = Math.cos(nx * 2.1 + ny * 3.0) * 0.12;
        phases[idx] = Math.random();
        idx++;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(99, 99) },
      uReveal: { value: 0 },
      uDark: { value: theme === 'dark' ? 1.0 : 0.0 },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: GLYPH_VERT,
      fragmentShader: GLYPH_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 6.4;
      const ny = (0.5 - (e.clientY - rect.top) / Math.max(1, rect.height)) * 2.2;
      uniforms.uPointer.value.set(nx, ny);
    };
    const onLeave = () => {
      uniforms.uPointer.value.set(99, 99);
    };

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerleave', onLeave);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let visible = false;
    let revealStart: number | null = null;
    const obs = new IntersectionObserver(
      (entries) => {
        const isVis = entries[0]?.isIntersecting ?? false;
        visible = isVis;
        if (isVis && revealStart === null) {
          revealStart = performance.now();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(container);

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      uniforms.uTime.value = (now - start) * 0.001;
      uniforms.uDark.value = theme === 'dark' ? 1.0 : 0.0;
      if (revealStart !== null) {
        uniforms.uReveal.value = Math.min(1, (now - revealStart) / 2200);
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div
      ref={hostRef}
      className="h-[190px] w-full sm:h-[230px]"
      aria-hidden="true"
    />
  );
}
