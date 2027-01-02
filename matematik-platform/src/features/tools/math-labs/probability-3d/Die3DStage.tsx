'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Die3DStageProps = {
  face: number;
  rollNonce: number;
};

// BoxGeometry yüz sırası: +X(0), -X(1), +Y(2), -Y(3), +Z(4), -Z(5)
// Karşılıklı yüzler toplamı 7: +X:2, -X:5, +Y:1, -Y:6, +Z:3, -Z:4
const FACE_NUMS = [2, 5, 1, 6, 3, 4];

// Her sayıyı üst (+Y) konuma getiren hedef Euler açıları
const TARGET_ROT: Record<number, [number, number, number]> = {
  1: [0, 0, 0],
  6: [Math.PI, 0, 0],
  2: [0, 0, Math.PI / 2],
  5: [0, 0, -Math.PI / 2],
  3: [-Math.PI / 2, 0, 0],
  4: [Math.PI / 2, 0, 0],
};

function createPipTexture(value: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 246);

    const p = 64;
    const m = 128;
    const q = 192;
    const map: Record<number, Array<[number, number]>> = {
      1: [[m, m]],
      2: [[p, p], [q, q]],
      3: [[p, p], [m, m], [q, q]],
      4: [[p, p], [q, p], [p, q], [q, q]],
      5: [[p, p], [q, p], [m, m], [p, q], [q, q]],
      6: [[p, p], [q, p], [p, m], [q, m], [p, q], [q, q]],
    };
    ctx.fillStyle = value === 1 || value === 4 ? '#e11d48' : '#0f172a';
    for (const [x, y] of map[value] || [[m, m]]) {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Die3DStage({ face, rollNonce }: Die3DStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const animStateRef = useRef({
    t: 1,
    from: new THREE.Euler(0, 0, 0),
    to: new THREE.Euler(0, 0, 0),
  });
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef4fc');

    const camera = new THREE.PerspectiveCamera(36, 16 / 10, 0.1, 100);
    camera.position.set(0, 4.4, 5.2);
    camera.lookAt(0, 0.6, 0);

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
    const dir = new THREE.DirectionalLight('#fffaf0', 1.15);
    dir.position.set(5, 9, 6);
    dir.castShadow = true;
    scene.add(dir);

    const floorGeo = new THREE.CircleGeometry(4.2, 36);
    const floorMat = new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.85 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const textures = FACE_NUMS.map((v) => createPipTexture(v));
    const materials = textures.map(
      (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }),
    );
    const dieGeo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
    const die = new THREE.Mesh(dieGeo, materials);
    die.position.y = 0.86;
    die.castShadow = true;
    scene.add(die);
    meshRef.current = die;

    const resize = () => {
      const w = Math.max(220, host.clientWidth);
      const h = Math.max(200, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let raf = 0;
    let last = performance.now();
    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = animStateRef.current;
      if (st.t < 1) {
        st.t = Math.min(1, st.t + dt * 2.1);
        const ease = 1 - Math.pow(1 - st.t, 3);
        die.rotation.set(
          st.from.x + (st.to.x - st.from.x) * ease,
          st.from.y + (st.to.y - st.from.y) * ease,
          st.from.z + (st.to.z - st.from.z) * ease,
        );
        die.position.y = 0.86 + Math.sin(st.t * Math.PI) * 1.45;
      } else {
        die.position.y = 0.86;
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      dieGeo.dispose();
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      floorGeo.dispose();
      floorMat.dispose();
      if (dir.shadow.map) dir.shadow.map.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      meshRef.current = null;
    };
  }, []);

  useEffect(() => {
    const die = meshRef.current;
    const [tx, ty, tz] = TARGET_ROT[face] || TARGET_ROT[1];
    const from = die ? die.rotation.clone() : new THREE.Euler(0, 0, 0);
    animStateRef.current = {
      t: rollNonce === 0 ? 1 : 0,
      from,
      to: new THREE.Euler(
        tx + Math.PI * 2,
        ty + Math.PI * 2,
        tz,
      ),
    };
    if (die && rollNonce === 0) {
      die.rotation.set(tx, ty, tz);
    }
  }, [face, rollNonce]);

  return (
    <div
      ref={hostRef}
      className="h-[240px] sm:h-[260px] w-full rounded-2xl border border-border-subtle bg-surface-2 overflow-hidden"
      aria-label={`3B zar sahnesi — üst yüz ${face}`}
    />
  );
}
export default Die3DStage;
