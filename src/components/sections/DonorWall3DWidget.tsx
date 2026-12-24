'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import * as THREE from 'three';
import { isWebGLAvailable } from '@/lib/webgl';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  RotateCcw,
  Search,
} from 'lucide-react';

type WidgetStep = 'overview' | 'wall' | 'brick' | 'walkthrough';

interface WallDefinition {
  id: number;
  code: string;
  label: string;
  brickRange: [number, number];
  size: [number, number, number];
  position: [number, number, number];
  cameraPos: [number, number, number];
  lookAt: [number, number, number];
}

interface WallBrickItem {
  id: number;
  row: number;
  col: number;
  price: string;
  tierIndex: 0 | 1 | 2;
  reserved: boolean;
}

const WALLS: readonly WallDefinition[] = [
  {
    id: 1,
    code: '01',
    label: 'Dining hall · long wall',
    brickRange: [1, 760],
    size: [9.0, 1.85, 0.24],
    position: [0, 0.925, 3.25],
    cameraPos: [0.2, 2.2, 6.2],
    lookAt: [0, 0.9, 3.2],
  },
  {
    id: 2,
    code: '02',
    label: 'West perimeter wall',
    brickRange: [761, 1280],
    size: [0.24, 1.85, 6.2],
    position: [-4.5, 0.925, 0.15],
    cameraPos: [-0.8, 2.3, 1.6],
    lookAt: [-4.4, 0.9, 0.2],
  },
  {
    id: 3,
    code: '03',
    label: 'Guruvayoorappan front',
    brickRange: [1281, 1620],
    size: [2.4, 1.9, 0.22],
    position: [-2.4, 0.95, -0.95],
    cameraPos: [-2.3, 1.9, 2.0],
    lookAt: [-2.4, 0.95, -1.0],
  },
  {
    id: 4,
    code: '04',
    label: 'Guruvayoorappan east',
    brickRange: [1621, 1900],
    size: [0.22, 1.9, 2.0],
    position: [-1.2, 0.95, -1.95],
    cameraPos: [1.5, 1.9, -0.8],
    lookAt: [-1.2, 0.95, -1.95],
  },
  {
    id: 5,
    code: '05',
    label: 'Central sanctum corridor',
    brickRange: [1901, 2140],
    size: [2.2, 1.9, 0.22],
    position: [0.2, 0.95, -2.95],
    cameraPos: [0.2, 1.9, 0.1],
    lookAt: [0.2, 0.95, -2.9],
  },
  {
    id: 6,
    code: '06',
    label: 'Ayyappan front',
    brickRange: [2141, 2460],
    size: [2.2, 1.9, 0.22],
    position: [1.9, 0.95, -0.55],
    cameraPos: [1.85, 1.9, 2.3],
    lookAt: [1.9, 0.95, -0.6],
  },
  {
    id: 7,
    code: '07',
    label: 'Ayyappan east',
    brickRange: [2461, 2720],
    size: [0.22, 1.9, 2.0],
    position: [3.0, 0.95, -1.55],
    cameraPos: [5.4, 1.9, -0.4],
    lookAt: [3.0, 0.95, -1.55],
  },
  {
    id: 8,
    code: '08',
    label: 'East perimeter wall',
    brickRange: [2721, 2920],
    size: [1.35, 1.85, 0.24],
    position: [4.2, 0.925, -2.15],
    cameraPos: [4.1, 1.9, 0.6],
    lookAt: [4.2, 0.95, -2.1],
  },
];

const PRICE_TIERS = [
  {
    price: 'S$4,000',
    rows: 'Rows 1-3, 18-20',
    swatch: 'bg-[#e8b496]',
    brickClass:
      'border-[#e8b496]/45 bg-[#d99772]/22 text-[#f6d5c0] hover:border-[#f0bfa0] hover:bg-[#d99772]/42',
  },
  {
    price: 'S$5,000',
    rows: 'Rows 4-6, 15-17',
    swatch: 'bg-emerald-500 dark:bg-[#adfa1d]',
    brickClass:
      'border-[#adfa1d]/40 bg-[#adfa1d]/14 text-[#dcfca2] hover:border-[#adfa1d] hover:bg-[#adfa1d]/30',
  },
  {
    price: 'S$6,000',
    rows: 'Rows 7-14',
    swatch: 'bg-sky-400',
    brickClass:
      'border-sky-400/45 bg-sky-400/16 text-sky-100 hover:border-sky-300 hover:bg-sky-400/34',
  },
] as const;

const TOTAL_BRICKS = 2920;
const INITIAL_ANGLE = { tilt: 9, turn: -14 };
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

function getWallForBrick(brickId: number): WallDefinition {
  return (
    WALLS.find((w) => brickId >= w.brickRange[0] && brickId <= w.brickRange[1]) ?? WALLS[0]
  );
}

function getTierIndexForRow(row: number): 0 | 1 | 2 {
  if (row >= 7 && row <= 14) return 2;
  if ((row >= 4 && row <= 6) || (row >= 15 && row <= 17)) return 1;
  return 0;
}

function getRowForBrick(brickId: number): number {
  return ((brickId - 1) % 20) + 1;
}

function isBrickReserved(brickId: number): boolean {
  return (brickId * 37 + 13) % 29 === 0;
}

function buildWallBricks(wall: WallDefinition): WallBrickItem[] {
  const sampleRows = [2, 3, 5, 6, 8, 9, 11, 13, 16, 19];
  const cols = 8;
  const [startId, endId] = wall.brickRange;
  const span = Math.max(1, endId - startId);
  const items: WallBrickItem[] = [];

  sampleRows.forEach((row, rIdx) => {
    const tierIndex = getTierIndexForRow(row);
    for (let c = 0; c < cols; c += 1) {
      const slot = rIdx * cols + c;
      const id = Math.min(
        endId,
        startId + Math.floor((slot / (sampleRows.length * cols)) * span)
      );
      items.push({
        id,
        row,
        col: c + 1,
        price: PRICE_TIERS[tierIndex].price,
        tierIndex,
        reserved: isBrickReserved(id),
      });
    }
  });

  return items;
}

function createBrickTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c3420';
    ctx.fillRect(0, 0, 256, 128);
    const rows = 8;
    const cols = 4;
    const rowH = 128 / rows;
    const colW = 256 / cols;
    for (let r = 0; r < rows; r += 1) {
      const offset = (r % 2) * (colW / 2);
      for (let c = -1; c <= cols; c += 1) {
        const shade = ((r * 7 + c * 13) % 5) * 4 - 8;
        ctx.fillStyle = `rgb(${176 + shade}, ${108 + shade}, ${72 + shade})`;
        ctx.fillRect(c * colW + offset + 1.5, r * rowH + 1.5, colW - 3, rowH - 3);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#232326';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSanctumCapTexture(lines: string[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2e2f33';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 364);
    ctx.fillStyle = '#d4d4d8';
    ctx.font = '600 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startY = 192 - ((lines.length - 1) * 38) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, 256, startY + idx * 38);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWalkthroughWallTexture(cols: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(256, cols * 32);
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3c312a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const rows = 20;
    const rowH = canvas.height / rows;
    const colW = canvas.width / cols;

    for (let r = 0; r < rows; r += 1) {
      const rowNum = rows - r; // 20 at top, 1 at bottom
      const tier = getTierIndexForRow(rowNum);
      const baseColor =
        tier === 2 ? '#b6cef0' : tier === 1 ? '#87d44c' : '#f2bfa0';
      const offset = (r % 2) * (colW * 0.5);

      for (let c = -1; c <= cols; c += 1) {
        const isRes = (rowNum * 17 + (c + 3) * 11) % 41 === 0;
        ctx.fillStyle = isRes ? '#986933' : baseColor;
        ctx.fillRect(
          c * colW + offset + 1,
          r * rowH + 1,
          colW - 2,
          rowH - 2
        );
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWalkthroughFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d7d3cc';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(70, 62, 54, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function WalkthroughThreeCanvas({
  onSelectBrick,
}: {
  onSelectBrick: (brickId: number, row: number) => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });
  const onSelectBrickRef = useRef(onSelectBrick);
  onSelectBrickRef.current = onSelectBrick;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setWebglError(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dbd7d0');
    scene.fog = new THREE.Fog('#dbd7d0', 12, 24);

    const camera = new THREE.PerspectiveCamera(
      58,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );

    const pos = new THREE.Vector3(-2.6, 1.32, 1.95);
    let yaw = -0.58; // Look diagonally across the hall toward walls 01, 02, sanctums
    let pitch = -0.02;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff9f0, 0.95);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff5e4, 0.85);
    sunLight.position.set(4, 6, 4);
    scene.add(sunLight);

    const disposables: { dispose: () => void }[] = [];

    // Warm tiled floor
    const floorTex = createWalkthroughFloorTexture();
    const floorGeo = new THREE.PlaneGeometry(11.4, 8.2);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0.2);
    scene.add(floor);
    disposables.push(floorTex, floorGeo, floorMat);

    // Architectural ceiling + recessed beams + warm timber entrance slats
    const ceilingGeo = new THREE.PlaneGeometry(11.4, 8.2);
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: '#e5e2dc',
      roughness: 0.95,
    });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 2.95, 0.2);
    scene.add(ceiling);
    disposables.push(ceilingGeo, ceilingMat);

    const beamGeo = new THREE.BoxGeometry(10.6, 0.22, 0.42);
    const beamMat = new THREE.MeshStandardMaterial({
      color: '#edeae4',
      roughness: 0.9,
    });
    [-2.0, -0.4, 1.2].forEach((zPos) => {
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(0, 2.84, zPos);
      scene.add(beam);
    });
    disposables.push(beamGeo, beamMat);

    const slatGeo = new THREE.BoxGeometry(9.6, 0.14, 0.14);
    const slatMat = new THREE.MeshStandardMaterial({
      color: '#775338',
      roughness: 0.78,
    });
    for (let i = 0; i < 6; i += 1) {
      const slat = new THREE.Mesh(slatGeo, slatMat);
      slat.position.set(0, 2.72, 1.9 + i * 0.26);
      scene.add(slat);
    }
    disposables.push(slatGeo, slatMat);

    // Donor walls with 20-row color-coded brick grids
    const wallMeshes: THREE.Mesh[] = [];
    WALLS.forEach((wall) => {
      const h = 2.15;
      const geo = new THREE.BoxGeometry(wall.size[0], h, wall.size[2]);
      const span = Math.max(wall.size[0], wall.size[2]);
      const tex = createWalkthroughWallTexture(Math.max(8, Math.round(span * 5)));
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.65,
        metalness: 0.08,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(wall.position[0], h / 2, wall.position[2]);
      mesh.userData.wall = wall;
      scene.add(mesh);
      wallMeshes.push(mesh);
      disposables.push(geo, tex, mat);
    });

    // Sanctum white upper soffits & wooden doorway accent
    const soffitMat = new THREE.MeshStandardMaterial({ color: '#ece9e3', roughness: 0.9 });
    const leftSoffitGeo = new THREE.BoxGeometry(2.42, 0.8, 2.02);
    const leftSoffit = new THREE.Mesh(leftSoffitGeo, soffitMat);
    leftSoffit.position.set(-2.4, 2.55, -1.96);
    scene.add(leftSoffit);

    const rightSoffitGeo = new THREE.BoxGeometry(2.22, 0.8, 2.02);
    const rightSoffit = new THREE.Mesh(rightSoffitGeo, soffitMat);
    rightSoffit.position.set(1.9, 2.55, -1.56);
    scene.add(rightSoffit);

    const doorGeo = new THREE.BoxGeometry(0.95, 2.1, 0.16);
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78553b', roughness: 0.8 });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(-3.8, 1.05, -2.95);
    scene.add(door);

    disposables.push(soffitMat, leftSoffitGeo, rightSoffitGeo, doorGeo, doorMat);

    // Drag to look around + click any wall brick to personalise
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let drag: { id: number; x: number; y: number; moved: boolean } | null = null;

    const handlePointerDown = (e: globalThis.PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      container.focus({ preventScroll: true });
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
      drag.x = e.clientX;
      drag.y = e.clientY;
      yaw -= dx * 0.005;
      pitch = clamp(pitch - dy * 0.004, 0.42);
    };

    const handlePointerUp = (e: globalThis.PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const wasClick = !drag.moved;
      drag = null;

      if (wasClick) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(wallMeshes, false);
        if (hits.length > 0) {
          const hit = hits[0];
          const wall = hit.object.userData.wall as WallDefinition | undefined;
          if (wall) {
            const uv = hit.uv ?? new THREE.Vector2(0.5, 0.5);
            const row = Math.max(1, Math.min(20, Math.ceil(uv.y * 20)));
            const [minId, maxId] = wall.brickRange;
            const rawId = minId + Math.floor(uv.x * (maxId - minId));
            const brickId = isBrickReserved(rawId) ? Math.min(maxId, rawId + 1) : rawId;
            onSelectBrickRef.current(brickId, row);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const forwardVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    let rafId = 0;
    let lastTs = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const speed = 2.6 * dt;
      forwardVec.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
      rightVec.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

      if (keysRef.current.forward) pos.addScaledVector(forwardVec, speed);
      if (keysRef.current.backward) pos.addScaledVector(forwardVec, -speed);
      if (keysRef.current.right) pos.addScaledVector(rightVec, speed);
      if (keysRef.current.left) pos.addScaledVector(rightVec, -speed);

      // Keep camera inside the dining hall
      pos.x = Math.max(-3.8, Math.min(3.6, pos.x));
      pos.z = Math.max(-2.2, Math.min(2.55, pos.z));

      camera.position.copy(pos);
      lookTarget.set(
        pos.x - Math.sin(yaw) * Math.cos(pitch),
        pos.y + Math.sin(pitch),
        pos.z - Math.cos(yaw) * Math.cos(pitch)
      );
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const key = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
    }
    if (key === 'w' || key === 'arrowup') keysRef.current.forward = true;
    if (key === 's' || key === 'arrowdown') keysRef.current.backward = true;
    if (key === 'a' || key === 'arrowleft') keysRef.current.left = true;
    if (key === 'd' || key === 'arrowright') keysRef.current.right = true;
  };

  const handleKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    const key = e.key.toLowerCase();
    if (key === 'w' || key === 'arrowup') keysRef.current.forward = false;
    if (key === 's' || key === 'arrowdown') keysRef.current.backward = false;
    if (key === 'a' || key === 'arrowleft') keysRef.current.left = false;
    if (key === 'd' || key === 'arrowright') keysRef.current.right = false;
  };

  const bindDpad = (dir: 'forward' | 'backward' | 'left' | 'right') => ({
    onPointerDown: () => {
      keysRef.current[dir] = true;
    },
    onPointerUp: () => {
      keysRef.current[dir] = false;
    },
    onPointerLeave: () => {
      keysRef.current[dir] = false;
    },
    onPointerCancel: () => {
      keysRef.current[dir] = false;
    },
  });

  if (webglError) {
    return (
      <div className="flex h-[360px] items-center justify-center bg-[#181614] px-4 text-center font-mono text-[12px] text-white/65 sm:h-[420px]">
        3D walkthrough requires WebGL. Return to Hall overview to inspect walls 01 to 08.
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={() => {
        keysRef.current = { forward: false, backward: false, left: false, right: false };
      }}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60"
    >
      <div
        ref={mountRef}
        role="img"
        aria-label="Interactive first-person 3D dining hall walkthrough. Use WASD or arrow keys to move, drag to look around, and click any brick wall to personalise a brick."
        className="h-[360px] w-full cursor-grab touch-none sm:h-[420px] active:cursor-grabbing"
      />

      {/* On-screen D-Pad overlay (bottom-left) */}
      <div
        aria-label="Walkthrough movement controls"
        className="absolute bottom-4 left-4 z-10 grid grid-cols-3 gap-1.5"
      >
        <div />
        <button
          type="button"
          aria-label="Move forward"
          {...bindDpad('forward')}
          className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#1e1a17]/85 text-white transition-colors hover:bg-[#2b2520] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-[36px] sm:w-[36px]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <div />
        <button
          type="button"
          aria-label="Move left"
          {...bindDpad('left')}
          className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#1e1a17]/85 text-white transition-colors hover:bg-[#2b2520] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-[36px] sm:w-[36px]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Move backward"
          {...bindDpad('backward')}
          className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#1e1a17]/85 text-white transition-colors hover:bg-[#2b2520] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-[36px] sm:w-[36px]"
        >
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Move right"
          {...bindDpad('right')}
          className="inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#1e1a17]/85 text-white transition-colors hover:bg-[#2b2520] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-[36px] sm:w-[36px]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function CopperBrick3D({
  lines,
  size,
  angle,
  onOrient,
  onReset,
  helpId,
}: {
  lines: string[];
  size: 'compact' | 'hero';
  angle: { tilt: number; turn: number };
  onOrient: (tilt: number, turn: number) => void;
  onReset: () => void;
  helpId: string;
}) {
  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    tilt: number;
    turn: number;
  } | null>(null);

  const width = size === 'hero' ? 300 : 216;
  const height = size === 'hero' ? 150 : 108;
  const depth = size === 'hero' ? 28 : 20;
  const halfDepth = depth / 2;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const directions: Record<string, [number, number]> = {
      ArrowLeft: [0, -6],
      ArrowRight: [0, 6],
      ArrowUp: [5, 0],
      ArrowDown: [-5, 0],
    };
    if (event.key === 'Home') {
      event.preventDefault();
      onReset();
      return;
    }
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();
    onOrient(angle.tilt + delta[0], angle.turn + delta[1]);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      tilt: angle.tilt,
      turn: angle.turn,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragRef.current;
    if (!start || start.id !== event.pointerId) return;
    onOrient(
      start.tilt - (event.clientY - start.y) * 0.25,
      start.turn + (event.clientX - start.x) * 0.33
    );
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="Rotate the 3D copper brick preview"
      aria-describedby={helpId}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      style={{ perspective: '960px' }}
      className="flex h-full w-full cursor-grab touch-none items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white active:cursor-grabbing"
    >
      <div
        aria-hidden="true"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `rotateX(${angle.tilt}deg) rotateY(${angle.turn}deg)`,
          transition: dragRef.current ? 'none' : 'transform 220ms ease-out',
        }}
      >
        {/* Front engraved copper face */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateZ(${halfDepth}px)`,
            background:
              'linear-gradient(135deg, #dba17b 0%, #c68259 48%, #ae6941 100%)',
            boxShadow:
              'inset 0 1px 0 rgba(255,240,224,0.5), inset 0 -1px 0 rgba(64,28,12,0.45), 0 22px 42px rgba(0,0,0,0.52)',
            borderRadius: '3px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg viewBox="0 0 300 150" className="h-full w-full">
            {lines.map((line, idx) => (
              <text
                key={`${line}-${idx}`}
                x="150"
                y={lines.length === 1 ? 75 : idx === 0 ? 61 : 90}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#2d150a"
                style={{
                  fontSize: lines.length === 1 ? '19px' : '17px',
                  fontWeight: 600,
                  letterSpacing: '0.01em',
                  opacity: 0.9,
                }}
              >
                {line}
              </text>
            ))}
          </svg>
        </div>

        {/* Top bevel */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${width}px`,
            height: `${depth}px`,
            background: 'linear-gradient(90deg, #e2ab87, #c9865e)',
            transform: `rotateX(90deg) translateZ(${halfDepth}px)`,
          }}
        />
        {/* Bottom bevel */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: `${width}px`,
            height: `${depth}px`,
            background: '#7c4527',
            transform: `rotateX(-90deg) translateZ(${halfDepth}px)`,
          }}
        />
        {/* Left bevel */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${depth}px`,
            height: `${height}px`,
            background: '#9b5a36',
            transform: `rotateY(-90deg) translateZ(${halfDepth}px)`,
          }}
        />
        {/* Right bevel */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: `${depth}px`,
            height: `${height}px`,
            background: '#8d4f2e',
            transform: `rotateY(90deg) translateZ(${halfDepth}px)`,
          }}
        />
      </div>
    </div>
  );
}

function HallThreeCanvas({
  zoomWallId,
  walkthrough,
  onPickWall,
}: {
  zoomWallId: number | null;
  walkthrough: boolean;
  onPickWall: (id: number) => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const targetCamPosRef = useRef(new THREE.Vector3(-7.6, 7.6, 8.6));
  const targetLookAtRef = useRef(new THREE.Vector3(0, 0.7, 0.2));
  const orbitOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const wallMeshesRef = useRef<Map<number, THREE.Mesh>>(new Map());
  const onPickWallRef = useRef(onPickWall);
  onPickWallRef.current = onPickWall;

  useEffect(() => {
    orbitOffsetRef.current = { yaw: 0, pitch: 0 };
    if (walkthrough) {
      targetCamPosRef.current.set(0.1, 1.35, 1.9);
      targetLookAtRef.current.set(0.1, 1.15, -2.5);
      return;
    }
    if (zoomWallId !== null) {
      const wall = WALLS.find((w) => w.id === zoomWallId);
      if (wall) {
        targetCamPosRef.current.set(...wall.cameraPos);
        targetLookAtRef.current.set(...wall.lookAt);
        return;
      }
    }
    targetCamPosRef.current.set(-7.6, 7.6, 8.6);
    targetLookAtRef.current.set(0, 0.7, 0.2);
  }, [zoomWallId, walkthrough]);

  useEffect(() => {
    wallMeshesRef.current.forEach((mesh, id) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (id === zoomWallId) {
        mat.emissive.setHex(0x632e12);
        mat.emissiveIntensity = 0.85;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    });
  }, [zoomWallId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setWebglError(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          failIfMajorPerformanceCaveat: false,
        });
      } catch {
        setWebglError(true);
        return;
      }
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.copy(targetCamPosRef.current);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 1.45);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bd6ff, 0.45);
    rimLight.position.set(-8, 6, -6);
    scene.add(rimLight);

    const floorTex = createFloorTexture();
    const floorGeo = new THREE.BoxGeometry(10.4, 0.22, 7.6);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.9,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, -0.11, 0.1);
    floor.receiveShadow = true;
    scene.add(floor);

    const brickTex = createBrickTexture();
    const disposables: { dispose: () => void }[] = [floorTex, floorGeo, floorMat, brickTex];
    const wallMap = new Map<number, THREE.Mesh>();

    WALLS.forEach((wall) => {
      const geo = new THREE.BoxGeometry(...wall.size);
      const texClone = brickTex.clone();
      texClone.needsUpdate = true;
      const horizontalSpan = Math.max(wall.size[0], wall.size[2]);
      texClone.repeat.set(Math.max(1, Math.round(horizontalSpan * 1.4)), 2);

      const mat = new THREE.MeshStandardMaterial({
        map: texClone,
        roughness: 0.52,
        metalness: 0.35,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...wall.position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.wallId = wall.id;
      scene.add(mesh);
      wallMap.set(wall.id, mesh);
      disposables.push(geo, texClone, mat);
    });
    wallMeshesRef.current = wallMap;

    const leftCapTex = createSanctumCapTexture(['SREE', 'GURUVAYOORAPPAN', 'SANCTUM BASE']);
    const leftBlockGeo = new THREE.BoxGeometry(2.38, 1.88, 1.98);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.85 });
    const leftTopMat = new THREE.MeshStandardMaterial({ map: leftCapTex, roughness: 0.8 });
    const leftBlock = new THREE.Mesh(leftBlockGeo, [
      sideMat,
      sideMat,
      leftTopMat,
      sideMat,
      sideMat,
      sideMat,
    ]);
    leftBlock.position.set(-2.4, 0.94, -1.96);
    scene.add(leftBlock);

    const rightCapTex = createSanctumCapTexture(['SREE', 'AYYAPPAN', 'SANCTUM BASE']);
    const rightBlockGeo = new THREE.BoxGeometry(2.18, 1.88, 1.98);
    const rightTopMat = new THREE.MeshStandardMaterial({ map: rightCapTex, roughness: 0.8 });
    const rightBlock = new THREE.Mesh(rightBlockGeo, [
      sideMat,
      sideMat,
      rightTopMat,
      sideMat,
      sideMat,
      sideMat,
    ]);
    rightBlock.position.set(1.9, 0.94, -1.56);
    scene.add(rightBlock);

    disposables.push(
      leftCapTex,
      leftBlockGeo,
      sideMat,
      leftTopMat,
      rightCapTex,
      rightBlockGeo,
      rightTopMat
    );

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let dragState: { id: number; x: number; y: number; moved: boolean } | null = null;

    const handlePointerDown = (e: globalThis.PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      dragState = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      if (!dragState || dragState.id !== e.pointerId) return;
      const dx = e.clientX - dragState.x;
      const dy = e.clientY - dragState.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragState.moved = true;
      }
      dragState.x = e.clientX;
      dragState.y = e.clientY;
      orbitOffsetRef.current.yaw = clamp(orbitOffsetRef.current.yaw - dx * 0.006, 1.2);
      orbitOffsetRef.current.pitch = clamp(orbitOffsetRef.current.pitch + dy * 0.004, 0.45);
    };

    const handlePointerUp = (e: globalThis.PointerEvent) => {
      if (!dragState || dragState.id !== e.pointerId) return;
      const wasClick = !dragState.moved;
      dragState = null;

      if (wasClick) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(Array.from(wallMap.values()), false);
        if (hits.length > 0) {
          const wallId = hits[0].object.userData.wallId;
          if (typeof wallId === 'number') {
            onPickWallRef.current(wallId);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const currentLookAt = targetLookAtRef.current.clone();
    const desiredPos = new THREE.Vector3();
    const offsetVec = new THREE.Vector3();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const renderLoop = () => {
      offsetVec.copy(targetCamPosRef.current).sub(targetLookAtRef.current);
      const { yaw, pitch } = orbitOffsetRef.current;
      if (yaw !== 0 || pitch !== 0) {
        offsetVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        offsetVec.y = Math.max(0.9, offsetVec.y + pitch * 4);
      }
      desiredPos.copy(targetLookAtRef.current).add(offsetVec);

      const alpha = prefersReduced ? 1 : 0.14;
      camera.position.lerp(desiredPos, alpha);
      currentLookAt.lerp(targetLookAtRef.current, alpha);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      wallMeshesRef.current.clear();
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-[290px] w-full flex-col items-center justify-center bg-[#111214] px-5 py-4 sm:h-[320px]">
        <div className="mb-3 flex items-center gap-2 text-[11px] font-medium text-white/60">
          <span>Architectural Hall Floorplan</span>
          <span className="text-white/30">·</span>
          <span className="text-white/45">Click any wall to inspect bricks</span>
        </div>
        <div className="grid w-full max-w-[440px] grid-cols-4 gap-2.5">
          {WALLS.map((w) => {
            const isSelected = zoomWallId === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => onPickWall(w.id)}
                className={`group flex flex-col items-start justify-between rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-[#adfa1d] bg-[#1b2010] text-white'
                    : 'border-white/10 bg-[#18191d] text-white/85 hover:border-[#d98a5f]/70 hover:bg-[#1f1c1a]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#d98a5f] group-hover:text-[#f0a57a]">
                    Wall {w.code}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#adfa1d]/80" />
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#b86f46] to-[#e09a70]" />
                </div>
                <span className="mt-1.5 text-[10px] text-white/50">
                  {w.brickRange[1] - w.brickRange[0] + 1} bricks
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D hall model with eight copper-brick donor walls. Drag to orbit or click any wall to zoom in."
      className="h-[290px] w-full cursor-grab touch-none bg-[#111214] active:cursor-grabbing sm:h-[320px]"
    />
  );
}

export function DonorWall3DWidget() {
  const [step, setStep] = useState<WidgetStep>('overview');
  const [selectedWallId, setSelectedWallId] = useState<number>(1);
  const [zoomingWallId, setZoomingWallId] = useState<number | null>(null);
  const [walkthrough, setWalkthrough] = useState(false);

  const [selectedBrickId, setSelectedBrickId] = useState<number>(549);
  const [selectedBrickRow, setSelectedBrickRow] = useState<number>(9);
  const [hoveredBrick, setHoveredBrick] = useState<WallBrickItem | null>(null);

  const [brickQuery, setBrickQuery] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [reservedPreview, setReservedPreview] = useState(false);
  const [angle, setAngle] = useState(INITIAL_ANGLE);

  const zoomTimerRef = useRef<number | null>(null);
  const brickHelpId = useId();
  const numberInputId = useId();
  const line1InputId = useId();
  const line2InputId = useId();

  useEffect(() => {
    return () => {
      if (zoomTimerRef.current !== null) {
        window.clearTimeout(zoomTimerRef.current);
      }
    };
  }, []);

  const activeWall = WALLS.find((w) => w.id === selectedWallId) ?? WALLS[0];
  const wallBricks = useMemo(() => buildWallBricks(activeWall), [activeWall]);
  const selectedTierIndex = getTierIndexForRow(selectedBrickRow);
  const selectedTier = PRICE_TIERS[selectedTierIndex];

  const enterWall = (wallId: number) => {
    if (zoomTimerRef.current !== null) {
      window.clearTimeout(zoomTimerRef.current);
      zoomTimerRef.current = null;
    }
    setWalkthrough(false);
    setSelectedWallId(wallId);
    setHoveredBrick(null);
    setReservedPreview(false);

    if (step !== 'overview') {
      setStep('wall');
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStep('wall');
      return;
    }

    // Smooth 3D zoom into the chosen wall before opening its brick elevation grid
    setZoomingWallId(wallId);
    zoomTimerRef.current = window.setTimeout(() => {
      setZoomingWallId(null);
      setStep('wall');
      zoomTimerRef.current = null;
    }, 340);
  };

  const selectSingleBrick = (brickId: number, row?: number) => {
    const wall = getWallForBrick(brickId);
    setSelectedWallId(wall.id);
    setSelectedBrickId(brickId);
    setSelectedBrickRow(row ?? getRowForBrick(brickId));
    setBrickQuery(String(brickId));
    setReservedPreview(false);
    setAngle(INITIAL_ANGLE);
    setStep('brick');
  };

  const handleFindBrick = (raw: string) => {
    setBrickQuery(raw);
    const parsed = Number.parseInt(raw.replace(/[^\d]/g, ''), 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= TOTAL_BRICKS) {
      selectSingleBrick(parsed);
    }
  };

  const handleChooseAvailable = () => {
    const candidates = wallBricks.filter((b) => !b.reserved);
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] ?? wallBricks[0];
    selectSingleBrick(pick.id, pick.row);
  };

  const orientBrick = (tilt: number, turn: number) => {
    setAngle({ tilt: clamp(tilt, 26), turn: clamp(turn, 45) });
  };

  const displayLines = (() => {
    const l1 = line1.trim();
    const l2 = line2.trim();
    if (!l1 && !l2) return ['Your inscription'];
    if (l1 && l2) return [l1, l2];
    return [l1 || l2];
  })();

  const stepMeta = [
    { id: 'overview', num: '01', label: 'Wall' },
    { id: 'wall', num: '02', label: 'Brick' },
    { id: 'brick', num: '03', label: 'Personalise' },
  ] as const;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 md:col-span-2">
      <div>
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
            SGAT · 3D Donor Wall &amp; Brick Reservation
          </span>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 font-mono text-[10px] text-[var(--p-muted)] sm:flex">
              {stepMeta.map((s, idx) => {
                const active = s.id === step;
                return (
                  <React.Fragment key={s.id}>
                    {idx > 0 && <span aria-hidden="true">/</span>}
                    <span
                      className={
                        active
                          ? 'font-semibold text-emerald-700 dark:text-[#adfa1d]'
                          : ''
                      }
                    >
                      {s.num} {s.label}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-normal text-emerald-700 dark:border-[#adfa1d]/30 dark:bg-[#adfa1d]/10 dark:text-[#adfa1d]">
              THREE.JS · 3D BRICK
            </span>
          </div>
        </div>

        {/* STEP 1: HALL OVERVIEW */}
        {step === 'overview' && (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left: Three.js 3D Hall */}
            <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--p-border)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Box className="h-4 w-4 text-[#d08a62]" aria-hidden="true" />
                  <span className="text-[14.5px] font-medium text-[var(--p-fg)]">
                    Explore the hall
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setWalkthrough(false)}
                    aria-pressed={!walkthrough}
                    className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-1 font-mono text-[10.5px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--p-fg)] sm:min-h-[28px] sm:py-0.5 ${
                      !walkthrough
                        ? 'border-[var(--p-fg)] bg-[var(--p-fg)] text-[var(--p-bg)]'
                        : 'border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                    }`}
                  >
                    Hall overview
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('walkthrough')}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-emerald-700/40 bg-emerald-50 px-3 py-1 font-mono text-[10.5px] font-medium text-emerald-900 transition-colors hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--p-fg)] dark:border-[#adfa1d]/45 dark:bg-[#161a0e] dark:text-[#adfa1d] dark:hover:bg-[#adfa1d]/20 sm:min-h-[28px] sm:py-0.5"
                  >
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    <span>Walk through</span>
                  </button>
                </div>
              </div>

              <div className="relative">
                <HallThreeCanvas
                  zoomWallId={zoomingWallId}
                  walkthrough={walkthrough}
                  onPickWall={enterWall}
                />
                <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] text-white/80">
                  {zoomingWallId !== null
                    ? `Zooming into Wall 0${zoomingWallId}...`
                    : 'Drag to orbit · Click any wall to zoom in'}
                </span>
              </div>

              <div className="space-y-3 border-t border-[var(--p-border)] p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-[11px] text-[var(--p-muted)]">
                    Wall view
                  </span>
                  {WALLS.map((wall) => (
                    <button
                      key={wall.id}
                      type="button"
                      onClick={() => enterWall(wall.id)}
                      aria-label={`Zoom into Wall ${wall.code}, ${wall.label}`}
                      className="min-h-[44px] min-w-[44px] cursor-pointer rounded-md border border-[var(--p-border)] bg-[var(--p-card)] font-mono text-[11px] text-[var(--p-muted)] transition-colors hover:border-[var(--p-fg)]/45 hover:text-[var(--p-fg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--p-fg)] sm:min-h-[30px] sm:min-w-[32px]"
                    >
                      {wall.code}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--p-border)] pt-2.5 text-[11.5px]">
                  <span className="font-mono text-[10.5px] uppercase text-[var(--p-muted)]">
                    Price per brick
                  </span>
                  {PRICE_TIERS.map((tier) => (
                    <div key={tier.price} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-6 w-1 rounded-full ${tier.swatch}`}
                      />
                      <div className="leading-tight">
                        <div className="font-mono text-[11.5px] font-medium text-[var(--p-fg)]">
                          {tier.price}
                        </div>
                        <div className="text-[10.5px] text-[var(--p-muted)]">
                          {tier.rows}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Sample 3D Copper Brick */}
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4 lg:col-span-5">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--p-muted)]">
                  Reservation
                </p>
                <h3 className="mt-1 text-[18px] font-medium tracking-[-0.02em] text-[var(--p-fg)]">
                  Choose your brick
                </h3>

                <div className="relative mt-3 flex h-[176px] items-center justify-center overflow-hidden rounded-lg border border-[var(--p-border)] bg-[#141416]">
                  <CopperBrick3D
                    lines={displayLines}
                    size="compact"
                    angle={angle}
                    onOrient={orientBrick}
                    onReset={() => setAngle(INITIAL_ANGLE)}
                    helpId={brickHelpId}
                  />
                  <button
                    type="button"
                    onClick={() => setAngle(INITIAL_ANGLE)}
                    aria-label="Reset sample brick angle"
                    title="Reset brick angle"
                    className="absolute bottom-2.5 right-2.5 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/75 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[30px] sm:min-w-[30px]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-medium text-[var(--p-fg)]">
                    Copper-finish aluminium
                  </span>
                  <span className="font-mono text-[11px] text-[var(--p-muted)]">
                    300 × 150 mm
                  </span>
                </div>
                <p id={brickHelpId} className="mt-1 text-[11.5px] text-[var(--p-muted)]">
                  Drag the brick or use arrow keys to rotate. Click any wall to zoom in and pick a brick.
                </p>
              </div>

              <div className="space-y-3 border-t border-[var(--p-border)] pt-3.5">
                <div>
                  <label
                    htmlFor={numberInputId}
                    className="block font-mono text-[10.5px] uppercase text-[var(--p-muted)]"
                  >
                    Find by brick number (1 - 2,920)
                  </label>
                  <div className="relative mt-1 flex items-center">
                    <input
                      id={numberInputId}
                      type="text"
                      inputMode="numeric"
                      value={brickQuery}
                      onChange={(e) => handleFindBrick(e.target.value)}
                      placeholder="1 - 2,920 (e.g. 549)"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--p-border)] bg-[var(--p-card)] px-3 pr-8 font-mono text-[12.5px] text-[var(--p-fg)] placeholder:text-[var(--p-muted)]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--p-fg)] sm:min-h-[36px]"
                    />
                    <Search
                      className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--p-muted)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleChooseAvailable}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[var(--p-fg)] px-4 py-2 text-[13px] font-medium text-[var(--p-bg)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--p-fg)] sm:min-h-[38px]"
                >
                  Choose an available brick
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: FIRST-PERSON 3D DINING HALL WALKTHROUGH */}
        {step === 'walkthrough' && (
          <div className="mt-4 overflow-hidden rounded-xl border border-white/12 bg-[#231d19] text-white">
            {/* Walkthrough Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('overview')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-white/20 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-white/90 transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[32px]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to overview</span>
                </button>
                <span className="text-[16px] font-medium tracking-[-0.02em] text-white">
                  Dining hall walkthrough
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-white/85">
                {PRICE_TIERS.map((tier) => (
                  <span key={tier.price} className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-4 rounded-sm ${tier.swatch}`}
                    />
                    <span>{tier.price}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* 3D First-Person Room */}
            <WalkthroughThreeCanvas
              onSelectBrick={(brickId, row) => selectSingleBrick(brickId, row)}
            />

            {/* Walkthrough Bottom Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-white/70">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span>
                  <kbd className="rounded border border-white/25 bg-white/10 px-1.5 py-0.5 text-[10px] text-white">
                    WASD
                  </kbd>{' '}
                  or arrow keys to move
                </span>
                <span>Drag to look around</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-flex h-4 w-5 items-center justify-center rounded-sm bg-[#986933] text-white">
                    <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  Reserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3 w-3 text-white/55" aria-hidden="true" />
                  Donated
                </span>
              </div>
              <span className="font-medium text-white/90">
                Select a brick to personalise
              </span>
            </div>
          </div>
        )}

        {/* STEP 2: ZOOMED-IN WALL ELEVATION (SELECT A BRICK) */}
        {step === 'wall' && (
          <div className="mt-4 overflow-hidden rounded-xl border border-white/12 bg-[#0d0e10] text-white">
            {/* Sub-header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('overview')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-white/85 transition-colors hover:border-white/35 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[30px] sm:py-0.5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to walls</span>
                </button>
                <span className="font-mono text-[12px] font-medium text-white">
                  Wall {activeWall.code} · {activeWall.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {WALLS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => enterWall(w.id)}
                    aria-pressed={w.id === activeWall.id}
                    className={`min-h-[36px] min-w-[30px] cursor-pointer rounded border font-mono text-[10.5px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[26px] ${
                      w.id === activeWall.id
                        ? 'border-[#adfa1d] bg-[#adfa1d]/15 font-semibold text-[#adfa1d]'
                        : 'border-white/10 bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    {w.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Zoomed-in Individual Bricks Grid */}
              <div className="border-b border-white/10 p-4 sm:p-5 lg:col-span-8 lg:border-b-0 lg:border-r">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-white/65">
                  <span>Select any available brick to inspect it in 3D</span>
                  <span>
                    {hoveredBrick
                      ? `Brick #${String(hoveredBrick.id).padStart(4, '0')} · Row ${hoveredBrick.row} · ${hoveredBrick.reserved ? 'Reserved' : hoveredBrick.price}`
                      : `Bricks #${activeWall.brickRange[0]} to #${activeWall.brickRange[1]}`}
                  </span>
                </div>

                <div
                  role="grid"
                  aria-label={`Bricks on Wall ${activeWall.code}`}
                  className="grid grid-cols-4 gap-1.5 sm:grid-cols-8"
                >
                  {wallBricks.map((brick) => {
                    const tier = PRICE_TIERS[brick.tierIndex];
                    return (
                      <button
                        key={brick.id}
                        type="button"
                        disabled={brick.reserved}
                        onMouseEnter={() => setHoveredBrick(brick)}
                        onFocus={() => setHoveredBrick(brick)}
                        onMouseLeave={() => setHoveredBrick(null)}
                        onClick={() => selectSingleBrick(brick.id, brick.row)}
                        aria-label={
                          brick.reserved
                            ? `Brick ${brick.id}, Row ${brick.row}, Reserved`
                            : `Select Brick ${brick.id}, Row ${brick.row}, ${brick.price}`
                        }
                        className={`flex min-h-[38px] flex-col items-center justify-center rounded border px-1 py-1 font-mono text-[10px] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[34px] ${
                          brick.reserved
                            ? 'cursor-not-allowed border-white/10 bg-white/[0.04] text-white/35'
                            : `cursor-pointer ${tier.brickClass}`
                        }`}
                      >
                        {brick.reserved ? (
                          <Clock className="h-3 w-3 opacity-60" aria-hidden="true" />
                        ) : (
                          <span className="tabular-nums">{brick.id}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Wall Sidebar */}
              <div className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-4">
                <div>
                  <h3 className="text-[16px] font-medium text-white">
                    Choose a brick on Wall {activeWall.code}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-white/55">
                    Copper-finish aluminium · 300 × 150 mm
                  </p>

                  <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5">
                    <p className="font-mono text-[10.5px] uppercase text-white/55">
                      Donation by row
                    </p>
                    {PRICE_TIERS.map((tier) => (
                      <div
                        key={tier.price}
                        className="flex items-center justify-between gap-2 text-[12px]"
                      >
                        <div className="flex items-center gap-2 text-white/75">
                          <span
                            aria-hidden="true"
                            className={`h-3.5 w-1.5 rounded-full ${tier.swatch}`}
                          />
                          <span>{tier.rows}</span>
                        </div>
                        <span className="font-mono font-medium text-white">
                          {tier.price}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-4 border-t border-white/10 pt-3 font-mono text-[11px] text-white/65">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm border border-[#adfa1d]/60 bg-[#adfa1d]/25" />
                      Available
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-white/40" aria-hidden="true" />
                      Reserved
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleChooseAvailable}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-white px-4 py-2 text-[13px] font-medium text-[#0b0d0c] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[38px]"
                >
                  Pick an available brick on Wall {activeWall.code}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SINGLE BRICK EXPOSED ON 3D PEDESTAL + PERSONALISE */}
        {step === 'brick' && (
          <div className="mt-4 overflow-hidden rounded-xl border border-white/12 bg-[#0d0e10] text-white">
            {/* Sub-header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('wall')}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-white/85 transition-colors hover:border-white/35 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[30px] sm:py-0.5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to bricks</span>
                </button>
                <span className="font-mono text-[12px] text-white/80">
                  Wall {activeWall.code} · Brick #{String(selectedBrickId).padStart(4, '0')} · Row{' '}
                  {selectedBrickRow}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setStep('overview')}
                className="min-h-[44px] cursor-pointer font-mono text-[11px] text-white/55 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-0"
              >
                Hall overview
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Single Exposed 3D Copper Brick Stage */}
              <div className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden border-b border-white/10 bg-[#0a0b0d] p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
                {/* Subtle dimmed brick-wall backdrop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 45%, rgba(215, 156, 118, 0.35), transparent 65%), linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 44px 22px, 44px 22px',
                  }}
                />

                {/* Foreground Single 3D Brick on Pedestal */}
                <div className="relative z-10 flex h-[220px] w-full items-center justify-center">
                  <CopperBrick3D
                    lines={displayLines}
                    size="hero"
                    angle={angle}
                    onOrient={orientBrick}
                    onReset={() => setAngle(INITIAL_ANGLE)}
                    helpId={brickHelpId}
                  />
                </div>

                {/* Subtle pedestal base shadow */}
                <div
                  aria-hidden="true"
                  className="relative z-10 -mt-2 h-3 w-64 rounded-full bg-black/80 blur-md"
                />

                <div className="relative z-10 mt-5 flex w-full items-center justify-between gap-2">
                  <span
                    id={brickHelpId}
                    className="rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.04em] text-white/75"
                  >
                    Drag or use arrow keys to turn
                  </span>
                  <button
                    type="button"
                    onClick={() => setAngle(INITIAL_ANGLE)}
                    aria-label="Reset 3D brick angle"
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10.5px] text-white/80 transition-colors hover:border-white/35 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[30px]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset view</span>
                  </button>
                </div>
              </div>

              {/* Right: Personalise & Inscription Form */}
              <div className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-5">
                <div>
                  <div className="flex items-start justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
                    <div>
                      <div className="font-mono text-[11px] text-white/60">
                        Wall {activeWall.code} · {activeWall.label}
                      </div>
                      <div className="mt-0.5 text-[15px] font-medium text-white">
                        Brick #{String(selectedBrickId).padStart(4, '0')} · Row{' '}
                        {selectedBrickRow}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-white/55">
                        Copper-finish aluminium · 300 × 150 mm
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-[#adfa1d]/30 bg-[#adfa1d]/12 px-2 py-1 font-mono text-[12px] font-semibold text-[#adfa1d]">
                      {selectedTier.price}
                    </span>
                  </div>

                  {reservedPreview ? (
                    <div className="mt-4 space-y-3 rounded-lg border border-[#adfa1d]/35 bg-[#adfa1d]/10 p-4">
                      <div className="flex items-center gap-2 text-[14px] font-medium text-[#adfa1d]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Demo brick preview ready</span>
                      </div>
                      <p className="text-[12.5px] leading-[1.55] text-white/80">
                        Brick #{String(selectedBrickId).padStart(4, '0')} on Wall{' '}
                        {activeWall.code} (Row {selectedBrickRow}, {selectedTier.price}) is engraved
                        with &quot;{displayLines.join(' / ')}&quot;.
                      </p>
                      <button
                        type="button"
                        onClick={() => setReservedPreview(false)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[11px] text-white hover:bg-white/15 sm:min-h-[32px]"
                      >
                        Edit inscription
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <h3 className="text-[15.5px] font-medium text-white">
                        Your inscription
                      </h3>

                      <div>
                        <div className="flex items-center justify-between font-mono text-[10.5px] text-white/60">
                          <label htmlFor={line1InputId}>Line 1</label>
                          <span>{line1.length} / 24</span>
                        </div>
                        <input
                          id={line1InputId}
                          type="text"
                          maxLength={24}
                          value={line1}
                          onChange={(e) => setLine1(e.target.value)}
                          placeholder="Name or dedication"
                          className="mt-1 min-h-[44px] w-full rounded-lg border border-white/15 bg-black/50 px-3 text-[13px] text-white placeholder:text-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[38px]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between font-mono text-[10.5px] text-white/60">
                          <label htmlFor={line2InputId}>Second line (optional)</label>
                          <span>{line2.length} / 24</span>
                        </div>
                        <input
                          id={line2InputId}
                          type="text"
                          maxLength={24}
                          value={line2}
                          onChange={(e) => setLine2(e.target.value)}
                          placeholder="Family name or year"
                          className="mt-1 min-h-[44px] w-full rounded-lg border border-white/15 bg-black/50 px-3 text-[13px] text-white placeholder:text-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[38px]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {!reservedPreview && (
                  <button
                    type="button"
                    onClick={() => setReservedPreview(true)}
                    className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#adfa1d] px-4 py-2 text-[13px] font-semibold text-[#0a0a0a] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[40px]"
                  >
                    Review my brick
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
        Three-step donor wall flow mirroring SGAT&apos;s production reservation system: explore the 3D hall, zoom into any wall to pick an available brick, and rotate your engraved copper brick in 3D.
      </p>
    </div>
  );
}
