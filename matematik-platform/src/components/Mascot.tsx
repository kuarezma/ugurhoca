import Image from 'next/image';
import { cn } from '@/lib/cn';

export const MASCOT_POSES = [
  'waving',
  'thinking',
  'celebrate',
  'confused',
  'study',
  'sleep',
] as const;

export type MascotPose = (typeof MASCOT_POSES)[number];

type MascotProps = {
  pose?: MascotPose;
  size?: number;
  className?: string;
  ariaLabel?: string;
};

/**
 * Sitenin maskotu: 3B uğur böceği. Görseller Blender'dan gelir
 * (tasarim-onerileri/maskot/maskot.py); her poz için kare bir dosya vardır.
 */
export function Mascot({
  pose = 'waving',
  size = 160,
  className,
  ariaLabel = 'Uğur Hoca maskotu uğur böceği',
}: MascotProps) {
  return (
    <Image
      src={`/images/maskot/${pose}.webp`}
      alt={ariaLabel}
      width={size}
      height={size}
      className={cn('select-none', className)}
      draggable={false}
    />
  );
}
