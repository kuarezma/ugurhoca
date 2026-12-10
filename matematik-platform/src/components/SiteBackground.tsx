'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { isDataSaverOrSlowConnection } from '@/lib/performance-runtime';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
}

interface MathGlyph {
  x: number;
  y: number;
  vx: number;
  vy: number;
  symbol: string;
  size: number;
  alpha: number;
  phase: number;
}

const GLYPHS = ['π', '∑', '∞', '√x', '∫', 'Δ', 'φ', 'f(x)', 'e', 'θ'];

export function SiteBackground() {
  const { theme, palette } = useTheme();
  const isLight = theme === 'light';
  const isPaper = (palette as string) === 'paper';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1000,
    y: -1000,
    active: false,
  });

  // Canvas döngüsü ilk boyama ve hidrasyonla yarışmasın diye tarayıcı boşa çıkınca başlar.
  useEffect(() => {
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(() => setMounted(true), { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setMounted(true), 300);
    return () => clearTimeout(id);
  }, []);

  // Canvas Animasyonu: Matematiksel Takımyıldız Ağı ve Süzülen Glifler
  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Erişilebilirlik: Kullanıcı hareketi azaltmak istiyorsa döngüyü başlatma
    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(max-width: 767px)').matches ||
      isDataSaverOrSlowConnection();

    let animId: number;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let glyphs: MathGlyph[] = [];

    const setupDimensions = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      // Ekran genişliğine göre partikül yoğunluğu (mobilde hafif, masaüstünde akıcı)
      const particleCount = width < 768 ? 16 : width < 1280 ? 28 : 38;
      const glyphCount = width < 768 ? 4 : 7;

      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 1.5 + 1.2,
        baseAlpha: Math.random() * 0.25 + 0.2,
      }));

      glyphs = Array.from({ length: glyphCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        symbol: GLYPHS[i % GLYPHS.length],
        size: Math.floor(Math.random() * 8) + 16,
        alpha: Math.random() * 0.14 + 0.1,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    setupDimensions();

    const handleResize = () => {
      setupDimensions();
      if (prefersReducedMotion) {
        drawFrame(0);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });

    // Fare / Dokunma Pozisyon Takibi.
    // İmleç ışığı doğrudan DOM'a yazılır: setState her mousemove'da kök seviyedeki
    // bu bileşeni yeniden render ederdi (saniyede 100+ commit, her sayfada).
    let glowFrame = 0;

    const syncGlow = () => {
      glowFrame = 0;
      const glow = glowRef.current;
      if (!glow) return;
      const { x, y, active } = mouseRef.current;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      glow.style.opacity = active ? '1' : '0';
    };

    const scheduleGlow = () => {
      if (glowFrame) return;
      glowFrame = requestAnimationFrame(syncGlow);
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      mouseRef.current = {
        x: e.clientX,
        y: e.clientY,
        active: true,
      };
      scheduleGlow();
    };

    const handlePointerLeave = () => {
      mouseRef.current.active = false;
      scheduleGlow();
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, {
      passive: true,
    });

    let lastTime = performance.now();

    const drawFrame = (currentTime: number) => {
      ctx.clearRect(0, 0, width, height);

      const maxDist = width < 768 ? 95 : 125;
      const mouse = mouseRef.current;

      // 1. Partiküller ve Manyetik Çekim
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          // Kenarlardan yumuşak sekme
          if (p.x < -10) p.x = width + 10;
          else if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          else if (p.y > height + 10) p.y = -10;

          // Fare manyetik etkisi (hafif ve organik)
          if (mouse.active) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140 && dist > 1) {
              const force = (1 - dist / 140) * 0.015;
              p.vx += dx * force;
              p.vy += dy * force;
              // Hız kısıtlaması
              const speed = Math.hypot(p.vx, p.vy);
              if (speed > 1.2) {
                p.vx = (p.vx / speed) * 1.2;
                p.vy = (p.vy / speed) * 1.2;
              }
            }
          }
        }

        // Partikül çizimi
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (isPaper) {
          ctx.fillStyle = isLight
            ? `rgba(91, 116, 87, ${p.baseAlpha * 0.7})`
            : `rgba(142, 196, 241, ${p.baseAlpha * 0.8})`;
        } else if (palette === 'ocean') {
          ctx.fillStyle = isLight
            ? `rgba(13, 127, 123, ${p.baseAlpha * 0.75})`
            : `rgba(54, 217, 198, ${p.baseAlpha})`;
        } else if (palette === 'emerald') {
          ctx.fillStyle = isLight
            ? `rgba(14, 143, 110, ${p.baseAlpha * 0.75})`
            : `rgba(62, 211, 164, ${p.baseAlpha})`;
        } else if (palette === 'sunset') {
          ctx.fillStyle = isLight
            ? `rgba(200, 90, 73, ${p.baseAlpha * 0.75})`
            : `rgba(231, 106, 60, ${p.baseAlpha})`;
        } else {
          // Varsayılan Kristal Prizma: Buzul Cyan & İris-Gök Mavisi
          ctx.fillStyle = isLight
            ? `rgba(2, 132, 199, ${p.baseAlpha * 0.8})`
            : `rgba(56, 189, 248, ${p.baseAlpha * 0.95})`;
        }
        ctx.fill();

        // 2. Komşu partiküller arası geometrik kafes çizgileri (Kristal Prizma Ağı)
        const maxDistSq = maxDist * maxDist;
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / maxDist) * (isLight ? 0.16 : 0.22);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            if (isPaper) {
              ctx.strokeStyle = isLight
                ? `rgba(138, 132, 120, ${alpha * 0.9})`
                : `rgba(218, 214, 205, ${alpha * 0.6})`;
            } else if (palette === 'ocean') {
              ctx.strokeStyle = isLight
                ? `rgba(13, 127, 123, ${alpha})`
                : `rgba(54, 217, 198, ${alpha})`;
            } else if (palette === 'emerald') {
              ctx.strokeStyle = isLight
                ? `rgba(14, 143, 110, ${alpha})`
                : `rgba(62, 211, 164, ${alpha})`;
            } else if (palette === 'sunset') {
              ctx.strokeStyle = isLight
                ? `rgba(200, 90, 73, ${alpha})`
                : `rgba(231, 106, 60, ${alpha})`;
            } else {
              // Varsayılan Kristal Prizma: İris-İndigo & Camgöbeği
              ctx.strokeStyle = isLight
                ? `rgba(79, 70, 229, ${alpha})`
                : `rgba(129, 140, 248, ${alpha})`;
            }
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // 3. Süzülen Matematik Glifleri (π, ∑, ∞, √, ∫ vb.)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const timeDelta = (currentTime - lastTime) * 0.001;
      lastTime = currentTime;

      for (let i = 0; i < glyphs.length; i++) {
        const g = glyphs[i];

        if (!prefersReducedMotion) {
          g.x += g.vx;
          g.y += g.vy;
          g.phase += timeDelta * 0.8;

          if (g.x < -30) g.x = width + 30;
          else if (g.x > width + 30) g.x = -30;
          if (g.y < -30) g.y = height + 30;
          else if (g.y > height + 30) g.y = -30;
        }

        const floatY = g.y + Math.sin(g.phase) * 5;
        // Canvas 2D `font` CSS değişkeni çözemez; var(--font-display) yazıldığında
        // atama sessizce yok sayılır ve glifler varsayılan 10px ile çizilir.
        ctx.font = `600 ${g.size}px "Baloo 2", system-ui, sans-serif`;

        if (isPaper) {
          ctx.fillStyle = isLight
            ? `rgba(31, 30, 28, ${g.alpha * 1.2})`
            : `rgba(243, 241, 236, ${g.alpha * 0.9})`;
        } else if (isLight) {
          ctx.fillStyle = `rgba(67, 56, 202, ${g.alpha * 1.5})`;
        } else {
          ctx.fillStyle = `rgba(226, 232, 240, ${g.alpha * 1.2})`;
        }

        ctx.fillText(g.symbol, g.x, floatY);
      }
    };

    // Animasyon döngüsü (Kaydırma sırasında GPU önceliği ve 30 FPS idle koruma ile)
    let isScrolling = false;
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    let lastDrawnTime = 0;

    const handleScroll = () => {
      isScrolling = true;
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
        lastTime = performance.now();
      }, 120);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const loop = (time: number) => {
      animId = requestAnimationFrame(loop);
      if (isScrolling) return;
      const frameBudget = mouseRef.current.active ? 16 : 32;
      if (time - lastDrawnTime < frameBudget) return;
      lastDrawnTime = time;
      drawFrame(time);
    };

    if (prefersReducedMotion) {
      drawFrame(0);
    } else if (!document.hidden) {
      animId = requestAnimationFrame(loop);
    }

    // Tarayıcı sekmesi gizlendiğinde pil/CPU koruması için duraklat
    const handleVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
        animId = 0;
      } else if (!prefersReducedMotion) {
        cancelAnimationFrame(animId);
        lastTime = performance.now();
        animId = requestAnimationFrame(loop);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelAnimationFrame(animId);
      if (glowFrame) cancelAnimationFrame(glowFrame);
      if (scrollTimer) clearTimeout(scrollTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [mounted, isLight, isPaper, palette]);

  return (
    <div
      className="site-background-container fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
      data-testid="site-background"
    >
      {/* KATMAN 0: Açık Modda Çok Tonlu Akıcı Gradyan Zemin (Gradient Mesh) */}
      {isLight ? (
        <div className="absolute inset-0 light-gradient-mesh" />
      ) : palette === 'midnight' ? (
        <div className="absolute inset-0 bg-black" />
      ) : isPaper ? (
        <div className="absolute inset-0 bg-[#161513]" />
      ) : (
        <div className="absolute inset-0 bg-[#060B19]" />
      )}

      {/* KATMAN 1: Donanım Hızlandırmalı Akıcı Aurora Küreleri ve Kâğıt Dokusu (CSS kontrollü) */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="paper-grain-overlay absolute inset-0" />
        {/* Küre 1: Sol Üst / Kristal Gök Mavisi & Cyan Kırılımı */}
        <div
          className={`aurora-orb aurora-orb-1 -top-24 -left-24 h-[36rem] w-[36rem] sm:h-[52rem] sm:w-[52rem] ${
            isLight ? 'bg-sky-400/25' : 'bg-cyan-400/[0.22]'
          }`}
        />

        {/* Küre 2: Sağ Üst / Zümrüt & Turkuaz Kristal Prizma */}
        <div
          className={`aurora-orb aurora-orb-2 -top-20 -right-20 h-[34rem] w-[34rem] sm:h-[48rem] sm:w-[48rem] ${
            isLight ? 'bg-emerald-400/[0.20]' : 'bg-teal-400/[0.18]'
          }`}
        />

        {/* Küre 3: Orta-Alt / İris & İndigo Derinlik Işığı */}
        <div
          className={`aurora-orb aurora-orb-3 top-1/2 left-1/3 -translate-x-1/2 h-[32rem] w-[32rem] sm:h-[46rem] sm:w-[46rem] ${
            isLight ? 'bg-indigo-400/20' : 'bg-violet-400/[0.18]'
          }`}
        />

        {/* Küre 4: Sağ Alt / Prizmatik Safir & Spektral Fuşya */}
        <div
          className={`aurora-orb aurora-orb-4 -bottom-24 -right-16 h-[30rem] w-[30rem] sm:h-[42rem] sm:w-[42rem] ${
            isLight ? 'bg-fuchsia-400/15' : 'bg-sky-400/[0.16]'
          }`}
        />

        {/* İmleç Manyetik Işık Halkası — konum/görünürlük rAF ile doğrudan DOM'a yazılır */}
        <div
          ref={glowRef}
          className="pointer-events-none absolute hidden md:block left-0 top-0 h-[26rem] w-[26rem] rounded-full opacity-0 blur-3xl transition-opacity duration-300"
          style={{
            willChange: 'transform, opacity',
            background: isPaper
              ? 'radial-gradient(circle, rgba(76, 147, 201, 0.14) 0%, rgba(110, 138, 106, 0.10) 45%, transparent 70%)'
              : palette === 'ocean'
                ? isLight
                  ? 'radial-gradient(circle, rgba(13, 127, 123, 0.22) 0%, rgba(54, 217, 198, 0.12) 45%, transparent 70%)'
                  : 'radial-gradient(circle, rgba(54, 217, 198, 0.25) 0%, rgba(13, 127, 123, 0.12) 45%, transparent 70%)'
                : palette === 'emerald'
                  ? isLight
                    ? 'radial-gradient(circle, rgba(14, 143, 110, 0.22) 0%, rgba(62, 211, 164, 0.12) 45%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(62, 211, 164, 0.25) 0%, rgba(14, 143, 110, 0.12) 45%, transparent 70%)'
                  : palette === 'sunset'
                    ? isLight
                      ? 'radial-gradient(circle, rgba(200, 90, 73, 0.22) 0%, rgba(231, 106, 60, 0.12) 45%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(231, 106, 60, 0.25) 0%, rgba(200, 90, 73, 0.12) 45%, transparent 70%)'
                    : isLight
                      ? 'radial-gradient(circle, rgba(99, 102, 241, 0.22) 0%, rgba(236, 72, 153, 0.12) 45%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(139, 92, 246, 0.25) 0%, rgba(6, 182, 212, 0.12) 45%, transparent 70%)',
          }}
        />
      </div>

      {/* KATMAN 2: Mimari Koordinat & Mavi Kopya Izgarası (Blueprint Mesh) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isPaper
            ? `linear-gradient(to right, rgba(138, 132, 120, 0.055) 1px, transparent 1px),
               linear-gradient(to bottom, rgba(138, 132, 120, 0.055) 1px, transparent 1px)`
            : isLight
              ? `radial-gradient(ellipse 85% 70% at 50% 30%, rgba(99, 102, 241, 0.05) 0%, transparent 80%),
                 linear-gradient(to right, rgba(99, 102, 241, 0.045) 1px, transparent 1px),
                 linear-gradient(to bottom, rgba(99, 102, 241, 0.045) 1px, transparent 1px)`
              : `radial-gradient(ellipse 85% 70% at 50% 30%, rgba(139, 92, 246, 0.06) 0%, transparent 80%),
                 linear-gradient(to right, rgba(255, 255, 255, 0.022) 1px, transparent 1px),
                 linear-gradient(to bottom, rgba(255, 255, 255, 0.022) 1px, transparent 1px)`,
          backgroundSize: isPaper
            ? '48px 48px, 48px 48px'
            : '100% 100%, 48px 48px, 48px 48px',
          maskImage:
            'radial-gradient(ellipse 90% 85% at 50% 35%, black 30%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 85% at 50% 35%, black 30%, transparent 95%)',
        }}
      >
        {/* Izgara Üzerinde Kayan Işık Dalgası / Tarama Nabzı (paper modunda CSS ile gizlenir) */}
        <div className="grid-shimmer-beam" />
      </div>

      {/* KATMAN 3: İnteraktif Matematiksel Takımyıldız & Süzülen Glif Canvas'ı */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-90 transition-opacity duration-700"
      />

      {/* KATMAN 4: Kenar Karartma ve Derinlik Vignette'i */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          isPaper
            ? isLight
              ? 'bg-gradient-to-t from-[#DAD6CD]/20 via-transparent to-transparent'
              : 'bg-gradient-to-t from-[#161513]/50 via-transparent to-transparent'
            : isLight
              ? 'bg-gradient-to-t from-indigo-100/20 via-transparent to-transparent'
              : 'bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/40'
        }`}
      />
    </div>
  );
}

export default SiteBackground;
