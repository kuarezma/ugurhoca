'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Ramp3DStageProps = {
  rise: number;
  run: number;
  styleMode: 'ramp' | 'stairs';
};

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

export function Ramp3DStage({ rise, run, styleMode }: Ramp3DStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const yawRef = useRef(-0.62);
  const pitchRef = useRef(0.42);

  // Sahne kurulumu (tek seferlik, unmount'ta tam dispose)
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
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight('#ffffff', '#cbd5e1', 0.9);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight('#fff8eb', 1.15);
    dir.position.set(7, 11, 8);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    // Zemin ızgarası ve masa düzlemi
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({ color: '#e8eef7', roughness: 0.9 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 16, '#94a3b8', '#cbd5e1');
    grid.position.y = 0.002;
    scene.add(grid);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);
    groupRef.current = dynamicGroup;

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

    // Sürükleyerek kamera döndürme
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      yawRef.current -= (e.clientX - lastX) * 0.008;
      pitchRef.current = Math.max(0.14, Math.min(1.15, pitchRef.current + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);

    let raf = 0;
    const animate = () => {
      const dist = 10.2;
      camera.position.set(
        Math.sin(yawRef.current) * Math.cos(pitchRef.current) * dist,
        Math.sin(pitchRef.current) * dist + 1.2,
        Math.cos(yawRef.current) * Math.cos(pitchRef.current) * dist,
      );
      camera.lookAt(0, 1.1, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      disposeObject3D(dynamicGroup);
      floorGeo.dispose();
      floorMat.dispose();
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

  // Rampa / merdiven geometrisini güncelle
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObject3D(child);
    }

    const scale = 0.72;
    const w = Math.max(1, Math.abs(run)) * scale;
    const h = Math.max(0.08, Math.abs(rise)) * scale;
    const depth = 2.1;
    const sign = rise < 0 ? -1 : 1;

    // Ahşap rampa veya merdiven
    if (styleMode === 'ramp') {
      const shape = new THREE.Shape();
      if (sign >= 0) {
        shape.moveTo(-w / 2, 0);
        shape.lineTo(w / 2, 0);
        shape.lineTo(w / 2, h);
        shape.closePath();
      } else {
        shape.moveTo(-w / 2, 0);
        shape.lineTo(w / 2, 0);
        shape.lineTo(-w / 2, h);
        shape.closePath();
      }
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
      geo.translate(0, 0, -depth / 2);
      const mat = new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        roughness: 0.45,
        metalness: 0.08,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: '#78350f' }),
      );
      group.add(edges);
    } else {
      const steps = Math.max(2, Math.min(8, Math.round(Math.abs(run))));
      const stepW = w / steps;
      const stepH = h / steps;
      const mat = new THREE.MeshStandardMaterial({
        color: '#0ea5e9',
        roughness: 0.42,
        metalness: 0.1,
      });
      for (let i = 0; i < steps; i++) {
        const curH = (i + 1) * stepH;
        const geo = new THREE.BoxGeometry(stepW, curH, depth);
        const mesh = new THREE.Mesh(geo, mat);
        const xIdx = sign >= 0 ? i : steps - 1 - i;
        mesh.position.set(-w / 2 + (xIdx + 0.5) * stepW, curH / 2, 0);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
      }
    }

    // Dikey uzunluk çubuğu (Kırmızı = Dikey / Rise)
    const vRodGeo = new THREE.CylinderGeometry(0.06, 0.06, h, 14);
    const vRodMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.35 });
    const vRod = new THREE.Mesh(vRodGeo, vRodMat);
    vRod.position.set(sign >= 0 ? w / 2 + 0.22 : -w / 2 - 0.22, h / 2, depth / 2 + 0.15);
    group.add(vRod);

    // Yatay uzunluk çubuğu (Zümrüt = Yatay / Run)
    const hRodGeo = new THREE.CylinderGeometry(0.06, 0.06, w, 14);
    const hRodMat = new THREE.MeshStandardMaterial({ color: '#059669', roughness: 0.35 });
    const hRod = new THREE.Mesh(hRodGeo, hRodMat);
    hRod.rotation.z = Math.PI / 2;
    hRod.position.set(0, 0.06, depth / 2 + 0.22);
    group.add(hRod);

    // Eğik yüzey üstünde 3B küre (rampa duygusunu pekiştirir)
    const ballGeo = new THREE.SphereGeometry(0.24, 24, 18);
    const ballMat = new THREE.MeshStandardMaterial({ color: '#4f46e5', roughness: 0.28, metalness: 0.2 });
    const ball = new THREE.Mesh(ballGeo, ballMat);
    const midY = h / 2 + 0.26;
    ball.position.set(0, midY, 0);
    ball.castShadow = true;
    group.add(ball);
  }, [rise, run, styleMode]);

  return (
    <div
      ref={hostRef}
      className="h-[290px] sm:h-[330px] w-full rounded-2xl border border-border-subtle bg-surface-2 overflow-hidden cursor-grab active:cursor-grabbing"
      aria-label="3B etkileşimli rampa ve merdiven modeli"
    />
  );
}
export default Ramp3DStage;
