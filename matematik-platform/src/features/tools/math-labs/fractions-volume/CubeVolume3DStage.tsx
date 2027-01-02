'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type CubeVolume3DStageProps = {
  a: number;
  b: number;
  c: number;
  explode: number;
};

const LAYER_COLORS = [
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#f43f5e',
  '#06b6d4',
];

function disposeGroup(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

export function CubeVolume3DStage({ a, b, c, explode }: CubeVolume3DStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const dimsRef = useRef({ a, b, c, explode });
  const yawRef = useRef(0.68);
  const pitchRef = useRef(0.45);

  useEffect(() => {
    dimsRef.current = { a, b, c, explode };
  }, [a, b, c, explode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f4f7fb');

    const camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.1, 100);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = true;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight('#ffffff', '#cbd5e1', 0.95));
    const dir = new THREE.DirectionalLight('#fff8eb', 1.1);
    dir.position.set(8, 12, 9);
    dir.castShadow = true;
    scene.add(dir);

    const grid = new THREE.GridHelper(14, 14, '#94a3b8', '#cbd5e1');
    scene.add(grid);

    const cubesGroup = new THREE.Group();
    scene.add(cubesGroup);
    groupRef.current = cubesGroup;

    const resize = () => {
      const w = Math.max(240, host.clientWidth);
      const h = Math.max(220, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      yawRef.current -= (e.clientX - lastX) * 0.008;
      pitchRef.current = Math.max(0.15, Math.min(1.2, pitchRef.current + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onUp);

    let raf = 0;
    const animate = () => {
      const { a: da, b: db, c: dc, explode: de } = dimsRef.current;
      const totalH = dc + Math.max(0, dc - 1) * de * 0.7;
      const span = Math.max(da, db, totalH);
      const dist = Math.max(9.5, span * 1.95 + 1.8);
      const centerY = totalH * 0.5;
      camera.position.set(
        Math.sin(yawRef.current) * Math.cos(pitchRef.current) * dist,
        Math.sin(pitchRef.current) * dist + centerY * 0.55,
        Math.cos(yawRef.current) * Math.cos(pitchRef.current) * dist,
      );
      camera.lookAt(0, centerY, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointercancel', onUp);
      disposeGroup(cubesGroup);
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      if (dir.shadow.map) dir.shadow.map.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      groupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      const ch = group.children[0];
      group.remove(ch);
      disposeGroup(ch);
    }

    const boxGeo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: '#1e293b' });

    const ox = (a - 1) / 2;
    const oz = (b - 1) / 2;

    for (let y = 0; y < c; y++) {
      const layerMat = new THREE.MeshStandardMaterial({
        color: LAYER_COLORS[y % LAYER_COLORS.length],
        roughness: 0.42,
        metalness: 0.06,
      });
      const yPos = 0.5 + y * (1 + explode * 0.7);
      for (let x = 0; x < a; x++) {
        for (let z = 0; z < b; z++) {
          const cube = new THREE.Mesh(boxGeo, layerMat);
          cube.position.set(x - ox, yPos, z - oz);
          cube.castShadow = true;
          cube.receiveShadow = true;
          const wire = new THREE.LineSegments(edgeGeo, edgeMat);
          cube.add(wire);
          group.add(cube);
        }
      }
    }

    return () => {
      // shared geometries & materials are disposed when group is cleared on next render/unmount
    };
  }, [a, b, c, explode]);

  return (
    <div
      ref={hostRef}
      className="h-[310px] sm:h-[360px] w-full rounded-2xl border border-border-subtle bg-surface-2 overflow-hidden cursor-grab active:cursor-grabbing"
      aria-label="3B birim küp hacim modeli"
    />
  );
}
export default CubeVolume3DStage;
