'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Animasyon dosyalarının süresi (tasarim-onerileri/blender/sahneler.py: SURE). */
export const WEEK_ANIMATION_MS = 1600;

const imageSrc = (scene: string) => `/images/konular/${scene}.webp`;
const animationSrc = (scene: string) => `/images/konular/${scene}-hareket.webp`;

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
 * Konunun 3B görseli. Açılışta yalnız sabit kare yüklenir (hızlı ve titremesiz);
 * hareket, görsel değiştiğinde ya da ziyaretçi istediğinde bir kez oynar.
 */
export function WeekVisual({ scene, alt }: { scene: string; alt: string }) {
  const [animationUrl, setAnimationUrl] = useState<string | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const files = useRef(new Map<string, Blob>());
  const request = useRef(0);
  const timer = useRef<number | null>(null);
  const firstScene = useRef(scene);

  const stop = useCallback(() => {
    request.current += 1;
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setAnimationUrl(null);
  }, []);

  const play = useCallback(async () => {
    stop();
    if (prefersReducedMotion()) return;
    const current = request.current;
    try {
      let file = files.current.get(scene);
      if (!file) {
        const response = await fetch(animationSrc(scene));
        if (!response.ok) return;
        file = await response.blob();
        files.current.set(scene, file);
      }
      // Bu arada başka konu seçildiyse eski animasyonu gösterme.
      if (current !== request.current) return;
      // Her seferinde yeni adres: tarayıcı animasyonu baştan oynatır.
      setAnimationUrl(URL.createObjectURL(file));
    } catch {
      // Animasyon inmezse sabit görsel kalır.
    }
  }, [scene, stop]);

  useEffect(() => {
    if (firstScene.current === scene) return;
    firstScene.current = '';
    if (prefersLessData()) stop();
    else void play();
  }, [scene, play, stop]);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    if (!animationUrl) return;
    return () => URL.revokeObjectURL(animationUrl);
  }, [animationUrl]);

  return (
    <div className="week-visual relative mx-auto w-full max-w-[272px] sm:max-w-[420px] lg:max-w-[520px]">
      <div className="relative aspect-[5/4]">
        <Image
          src={imageSrc(scene)}
          alt={alt}
          width={1200}
          height={960}
          sizes="(min-width: 1024px) 520px, (min-width: 640px) 420px, 272px"
          priority
          onClick={() => void play()}
          className={`size-full cursor-pointer object-contain ${animationUrl ? 'opacity-0' : ''}`}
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
