'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';

const NODES = [
  { label: 'Next.js & Payload CMS', primary: true },
  { label: 'Shopify OS 2.0 & Remix', primary: true },
  { label: 'Flutter & React Native', primary: true },
  { label: 'Laravel & PostgreSQL', primary: true },
  { label: 'Cloudflare & DevOps', primary: true },
  { label: 'TypeScript', primary: false },
  { label: 'On-Demand ISR', primary: false },
  { label: 'Shopify Functions', primary: false },
  { label: 'Offline-First POS', primary: false },
  { label: 'MS SQL & MySQL', primary: false },
  { label: 'Zero Trust Tunnels', primary: false },
  { label: 'Tailwind & Motion', primary: false },
  { label: 'Cartivern Engine', primary: true },
  { label: 'Docker & CI/CD', primary: false },
] as const;

interface ProjectedLabel {
  label: string;
  primary: boolean;
  x: number;
  y: number;
  opacity: number;
  scale: number;
}

export function ThreeSkillConstellation({
  theme,
}: {
  theme: 'dark' | 'light';
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = container.clientWidth || 900;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const constellation = new Group();
    scene.add(constellation);

    const isDark = theme === 'dark';

    // Subtle wireframe geodesic sphere
    const wireGeo = new IcosahedronGeometry(1.75, 2);
    const wireMat = new MeshBasicMaterial({
      color: isDark ? 0xffffff : 0x0a0a0a,
      wireframe: true,
      transparent: true,
      opacity: 0.05,
    });
    constellation.add(new Mesh(wireGeo, wireMat));

    // Fibonacci sphere positions for NODES
    const nodeVectors: Vector3[] = [];
    const nodePos = new Float32Array(NODES.length * 3);
    const nodeColors = new Float32Array(NODES.length * 3);
    const lime = new Color('#adfa1d');
    const ink = new Color(isDark ? '#fafafa' : '#171717');

    for (let i = 0; i < NODES.length; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / NODES.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.85;
      const v = new Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
      nodeVectors.push(v);
      nodePos[i * 3] = v.x;
      nodePos[i * 3 + 1] = v.y;
      nodePos[i * 3 + 2] = v.z;

      const c = NODES[i].primary ? lime : ink;
      nodeColors[i * 3] = c.r;
      nodeColors[i * 3 + 1] = c.g;
      nodeColors[i * 3 + 2] = c.b;
    }

    const ptsGeo = new BufferGeometry();
    ptsGeo.setAttribute('position', new BufferAttribute(nodePos, 3));
    ptsGeo.setAttribute('color', new BufferAttribute(nodeColors, 3));
    const ptsMat = new PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
    });
    constellation.add(new Points(ptsGeo, ptsMat));

    // Connecting LineSegments between nearby nodes
    const lineVerts: number[] = [];
    for (let i = 0; i < nodeVectors.length; i++) {
      for (let j = i + 1; j < nodeVectors.length; j++) {
        if (nodeVectors[i].distanceTo(nodeVectors[j]) < 2.25) {
          lineVerts.push(
            nodeVectors[i].x,
            nodeVectors[i].y,
            nodeVectors[i].z,
            nodeVectors[j].x,
            nodeVectors[j].y,
            nodeVectors[j].z
          );
        }
      }
    }
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute(
      'position',
      new Float32BufferAttribute(lineVerts, 3)
    );
    const lineMat = new LineBasicMaterial({
      color: isDark ? 0xffffff : 0x171717,
      transparent: true,
      opacity: 0.16,
    });
    constellation.add(new LineSegments(lineGeo, lineMat));

    // Background 3D Starfield
    const starCount = window.innerWidth < 768 ? 90 : 180;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 12;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2;
    }
    const starGeo = new BufferGeometry();
    starGeo.setAttribute('position', new BufferAttribute(starPos, 3));
    const starMat = new PointsMaterial({
      size: 0.035,
      color: isDark ? 0xffffff : 0x525252,
      transparent: true,
      opacity: 0.35,
    });
    const stars = new Points(starGeo, starMat);
    scene.add(stars);

    // Drag to orbit + pointer parallax
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotY = 0.4;
    let rotX = 0.2;
    let pointerX = 0;
    let pointerY = 0;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (!isDragging) return;
      rotY += (e.clientX - lastX) * 0.007;
      rotX = Math.max(-1.1, Math.min(1.1, rotX + (e.clientY - lastY) * 0.007));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    obs.observe(container);

    let raf = 0;
    let frame = 0;
    const tempVec = new Vector3();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;

      if (!isDragging) {
        rotY += 0.0028;
      }

      constellation.rotation.y = rotY;
      constellation.rotation.x = rotX;
      stars.rotation.y = -pointerX * 0.08;
      stars.rotation.x = pointerY * 0.06;

      renderer.render(scene, camera);

      // Update projected HTML labels every 2 frames for silky 60fps
      frame++;
      if (frame % 2 === 0) {
        const w = container.clientWidth || 900;
        const h = container.clientHeight || 520;
        constellation.updateMatrixWorld();

        const nextLabels: ProjectedLabel[] = nodeVectors.map((v, idx) => {
          tempVec.copy(v).applyMatrix4(constellation.matrixWorld);
          const worldZ = tempVec.z;
          tempVec.project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const depth = Math.max(0, Math.min(1, (worldZ + 2) / 4));
          return {
            label: NODES[idx].label,
            primary: NODES[idx].primary,
            x,
            y,
            opacity: 0.25 + depth * 0.75,
            scale: 0.85 + depth * 0.2,
          };
        });
        setLabels(nextLabels);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      wireGeo.dispose();
      wireMat.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div className="relative h-[440px] w-full cursor-grab select-none overflow-hidden active:cursor-grabbing sm:h-[540px]">
      <div ref={hostRef} className="absolute inset-0 h-full w-full" />

      {/* Projected 3D Labels with Hover Highlight */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map((item, idx) => {
          const dimmed = hoveredIdx !== null && hoveredIdx !== idx;
          return (
            <span
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                transform: `translate3d(${item.x + 10}px, ${item.y - 8}px, 0) scale(${item.scale})`,
                opacity: dimmed ? 0.2 : item.opacity,
              }}
              className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap transition-opacity duration-200 ${
                item.primary
                  ? 'text-[12.5px] font-medium text-[var(--p-fg)]'
                  : 'font-mono text-[10.5px] tracking-normal text-[var(--p-muted)]'
              }`}
            >
              {item.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
