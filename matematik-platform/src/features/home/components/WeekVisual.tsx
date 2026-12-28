'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Animasyon dosyalarının süresi (tasarim-onerileri/blender/sahneler.py: SURE). */
export const WEEK_ANIMATION_MS = 1600;

const imageSrc = (scene: string) => `/images/konular/${scene}.webp`;
const animationSrc = (scene: string) => `/images/konular/${scene}-hareket.webp`;

// Yalnız kaynak karelerinden üretilip doğrulanmış mobil dosyalar.
const mobileAnimationScenes = new Set(['veri6']);

function preferredAnimationSrc(scene: string): string {
  if (
    mobileAnimationScenes.has(scene) &&
    window.matchMedia?.('(max-width: 639px)').matches
  ) {
    return `/images/konular/${scene}-hareket-mobil.webp`;
  }
  return animationSrc(scene);
}

function prefersReducedMotion(): boolean {
  return Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
}

function prefersLessData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return Boolean(connection?.saveData);
}

/**
 * Konunun 3B görseli. Sabit kare hemen yüklenir; hareket, görsel ekrana
 * geldiğinde, başka görsele geçildiğinde ya da ziyaretçi istediğinde bir kez oynar.
 */
export function WeekVisual({ scene, alt }: { scene: string; alt: string }) {
  const [animationUrl, setAnimationUrl] = useState<string | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const files = useRef(new Map<string, Blob>());
  const request = useRef(0);
  const pending = useRef<{ src: string; controller: AbortController } | null>(
    null,
  );
  const timer = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const stop = useCallback(() => {
    request.current += 1;
    pending.current?.controller.abort();
    pending.current = null;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setAnimationUrl(null);
  }, []);

  const play = useCallback(async () => {
    if (prefersReducedMotion()) {
      stop();
      return;
    }
    const src = preferredAnimationSrc(scene);
    // İlk indirme tamamlanmadan yeniden oynatma aynı dosyayı ikinci kez istemesin.
    if (pending.current?.src === src) return;
    stop();
    const current = request.current;
    const controller = new AbortController();
    try {
      const fallbackSrc = animationSrc(scene);
      let file = files.current.get(src);
      if (!file) {
        // Düşük öncelik: sayfanın geri kalanının önüne geçmesin.
        pending.current = { src, controller };
        const options = { priority: 'low', signal: controller.signal } as const;
        let response = await fetch(src, options);
        if (
          !response.ok &&
          src !== fallbackSrc &&
          current === request.current
        ) {
          response = await fetch(fallbackSrc, options);
        }
        if (!response.ok || controller.signal.aborted) return;
        file = await response.blob();
        if (controller.signal.aborted) return;
        files.current.set(src, file);
      }
      // Bu arada başka konu seçildiyse eski animasyonu gösterme.
      if (current !== request.current) return;
      // Her seferinde yeni adres: tarayıcı animasyonu baştan oynatır.
      setAnimationUrl(URL.createObjectURL(file));
    } catch {
      // Animasyon inmezse sabit görsel kalır.
    } finally {
      if (pending.current?.controller === controller) pending.current = null;
    }
  }, [scene, stop]);

  useEffect(() => {
    stop();
    const element = root.current;
    if (!element || prefersLessData()) return;
    if (typeof IntersectionObserver === 'undefined') {
      void play();
      return;
    }
    // Oturum beklenirken gizli ya da ekran dışında kalan görsel boşa oynamasın.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= 0.5)) return;
        observer.disconnect();
        void play();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [scene, play, stop]);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    if (!animationUrl) return;
    return () => URL.revokeObjectURL(animationUrl);
  }, [animationUrl]);

  return (
    <div
      ref={root}
      className="week-visual relative mx-auto w-full max-w-[272px] sm:max-w-[420px] lg:max-w-[520px]"
    >
      <div className="relative aspect-[5/4]">
        <Image
          src={imageSrc(scene)}
          alt={alt}
          width={1200}
          height={960}
          sizes="(min-width: 1024px) 520px, (min-width: 640px) 420px, 272px"
          priority
          onClick={() => void play()}
          // Geçiş yalnız kaybolurken: bitişte sabit kare anında geri gelir.
          className={`size-full cursor-pointer object-contain ${
            animationUrl ? 'opacity-0 transition-opacity duration-300' : ''
          }`}
        />
        {animationUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- blob adresli animasyon
          <img
            src={animationUrl}
            alt=""
            aria-hidden="true"
            data-testid="week-animation"
            onLoad={() => {
              setHasPlayed(true);
              timer.current = window.setTimeout(
                () => setAnimationUrl(null),
                WEEK_ANIMATION_MS,
              );
            }}
            onError={stop}
            className="week-animation absolute inset-0 size-full object-contain"
          />
        )}
      </div>
      <button
        type="button"
        onClick={() => void play()}
        className="absolute -bottom-1 right-0 min-h-11 rounded-full bg-surface-1 px-4 text-sm font-bold text-primary shadow-sm motion-reduce:hidden"
      >
        {hasPlayed ? 'Tekrar oynat' : 'Oynat'}
      </button>
    </div>
  );
}
