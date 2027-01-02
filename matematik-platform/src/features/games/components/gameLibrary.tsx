'use client';

import {
  Calculator,
  CircleDot,
  Grid3x3,
  Link2,
  Palette,
  Percent,
  Puzzle,
  Rocket,
  Scale,
  Swords,
  Variable,
  WholeWord,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import {
  Boxes,
  Car,
  ChefHat,
  Compass,
  FlaskConical,
  Footprints,
  Ghost,
  Hammer,
  KeyRound,
  Shield,
  Target,
  Trophy,
} from 'lucide-react';
import { FloatingParticles } from './FloatingParticles';
import { GameCard } from './GameCard';
import type { GameCategoryId, GameDefinition } from '../types';

const BalloonPop = dynamic(
  () => import('./games/BalloonPop').then((m) => ({ default: m.BalloonPop })),
  { ssr: false },
);
const ColorMath = dynamic(
  () => import('./games/ColorMath').then((m) => ({ default: m.ColorMath })),
  { ssr: false },
);
const Hangman = dynamic(
  () => import('./games/Hangman').then((m) => ({ default: m.Hangman })),
  { ssr: false },
);
const MatMatik = dynamic(
  () => import('./games/MatMatik').then((m) => ({ default: m.MatMatik })),
  { ssr: false },
);
const MathNinja = dynamic(
  () => import('./games/MathNinja').then((m) => ({ default: m.MathNinja })),
  { ssr: false },
);
const MathPuzzle = dynamic(
  () => import('./games/MathPuzzle').then((m) => ({ default: m.MathPuzzle })),
  { ssr: false },
);
const MemoryGame = dynamic(
  () => import('./games/MemoryGame').then((m) => ({ default: m.MemoryGame })),
  { ssr: false },
);
const MoleWhack = dynamic(
  () => import('./games/MoleWhack').then((m) => ({ default: m.MoleWhack })),
  { ssr: false },
);
const MultiplicationRace = dynamic(
  () =>
    import('./games/MultiplicationRace').then((m) => ({
      default: m.MultiplicationRace,
    })),
  { ssr: false },
);
const EquationHunter = dynamic(
  () =>
    import('./games/EquationHunter').then((m) => ({
      default: m.EquationHunter,
    })),
  { ssr: false },
);
const FractionDuel = dynamic(
  () =>
    import('./games/FractionDuel').then((m) => ({ default: m.FractionDuel })),
  { ssr: false },
);
const NumberPuzzle = dynamic(
  () =>
    import('./games/NumberPuzzle').then((m) => ({ default: m.NumberPuzzle })),
  { ssr: false },
);
const PercentStorm = dynamic(
  () =>
    import('./games/PercentStorm').then((m) => ({ default: m.PercentStorm })),
  { ssr: false },
);
const PizzaChef = dynamic(
  () => import('./games/PizzaChef').then((m) => ({ default: m.PizzaChef })),
  { ssr: false },
);
const SpaceRocket = dynamic(
  () => import('./games/SpaceRocket').then((m) => ({ default: m.SpaceRocket })),
  { ssr: false },
);
const SpeedRacer = dynamic(
  () => import('./games/SpeedRacer').then((m) => ({ default: m.SpeedRacer })),
  { ssr: false },
);
const TowerBlock = dynamic(
  () => import('./games/TowerBlock').then((m) => ({ default: m.TowerBlock })),
  { ssr: false },
);
const TreasurePirate = dynamic(
  () =>
    import('./games/TreasurePirate').then((m) => ({
      default: m.TreasurePirate,
    })),
  { ssr: false },
);
const MathDuel = dynamic(
  () => import('./games/MathDuel').then((m) => ({ default: m.MathDuel })),
  { ssr: false },
);
const PenaltyShootout = dynamic(
  () =>
    import('./games/PenaltyShootout').then((m) => ({
      default: m.PenaltyShootout,
    })),
  { ssr: false },
);
const PotionLab = dynamic(
  () => import('./games/PotionLab').then((m) => ({ default: m.PotionLab })),
  { ssr: false },
);
const DinoRunner = dynamic(
  () => import('./games/DinoRunner').then((m) => ({ default: m.DinoRunner })),
  { ssr: false },
);
const MeteorDefense = dynamic(
  () =>
    import('./games/MeteorDefense').then((m) => ({ default: m.MeteorDefense })),
  { ssr: false },
);
const SecretAgent = dynamic(
  () => import('./games/SecretAgent').then((m) => ({ default: m.SecretAgent })),
  { ssr: false },
);
const GeometryArcher = dynamic(
  () =>
    import('./games/GeometryArcher').then((m) => ({
      default: m.GeometryArcher,
    })),
  { ssr: false },
);
const ToggCyberRacer = dynamic(
  () =>
    import('./games/ToggCyberRacer').then((m) => ({
      default: m.ToggCyberRacer,
    })),
  { ssr: false },
);
const PacMathMaze = dynamic(
  () => import('./games/PacMathMaze').then((m) => ({ default: m.PacMathMaze })),
  { ssr: false },
);
const Spatial3DRush = dynamic(
  () =>
    import('./games/Spatial3DRush').then((m) => ({ default: m.Spatial3DRush })),
  { ssr: false },
);

export { FloatingParticles, GameCard };
export type {
  GameComponentProps,
  GameDefinition,
  LeaderboardRow,
} from '../types';

const categories = {
  'speed-race': {
    id: 'speed-race',
    label: 'Hızlı İşlem & Yarış',
    coverImage: '/images/games/cat-speed-race.webp',
    coverAlt: 'Şimşek, hız okları ve işlem taşlarıyla mavi yarış arabası',
  },
  'fractions-ratio': {
    id: 'fractions-ratio',
    label: 'Kesirler & Oran',
    coverImage: '/images/games/cat-fractions-ratio.webp',
    coverAlt: 'Eşit dilimli kesir pizzası, ölçüm kabı ve oran madalyonu',
  },
  'geometry-coord': {
    id: 'geometry-coord',
    label: 'Geometri & Koordinat',
    coverImage: '/images/games/cat-geometry-coord.webp',
    coverAlt: 'Ok saplanmış yeşil hedef, koordinat ızgarası ve üçgen prizma',
  },
  'algebra-logic': {
    id: 'algebra-logic',
    label: 'Cebir & Mantık',
    coverImage: '/images/games/cat-algebra-logic.webp',
    coverAlt: 'Anahtar, büyüteç ve x sembollü taşla mor şifre kasası',
  },
  'space-action': {
    id: 'space-action',
    label: 'Uzay & Aksiyon',
    coverImage: '/images/games/cat-space-action.webp',
    coverAlt: 'Halkalı gezegen, yıldızlar ve yeşil kalkanın arasında yükselen roket',
  },
  'memory-puzzle': {
    id: 'memory-puzzle',
    label: 'Hafıza & Örüntü',
    coverImage: '/images/games/cat-memory-puzzle.webp',
    coverAlt: 'Düzenli renkli blok kulesi, sembol kartları ve eş yapboz parçaları',
  },
} satisfies {
  [Id in GameCategoryId]: Pick<GameDefinition, 'coverImage' | 'coverAlt'> & {
    id: Id;
    label: string;
  };
};

export const gameCategories = Object.values(categories);

function getCategoryCover(category: GameCategoryId) {
  const { coverImage, coverAlt } = categories[category];
  return { category, coverImage, coverAlt };
}

function formatGradeRange(grades: number[]): string {
  const sorted = [...grades].sort((a, b) => a - b);
  if (sorted.length === 0) return '5-8';
  if (sorted.length === 1) return String(sorted[0]);
  return `${sorted[0]}-${sorted[sorted.length - 1]}`;
}

function withGrades(grades: number[]) {
  return {
    grade: formatGradeRange(grades),
    grades,
  };
}

export const games: GameDefinition[] = [
  {
    id: 1,
    ...getCategoryCover('speed-race'),
    title: 'Çarpım Tablosu',
    description: 'Çarpım tablosunu hızlıca öğren!',
    ...withGrades([5, 6]),
    outcomes: ['Çarpma İşlemi ve Temel Refleksler'],
    rating: 4.9,
    difficulty: 'Kolay',
    color: 'from-pink-500 to-purple-500',
    icon: Grid3x3,
    component: MultiplicationRace,
  },
  {
    id: 2,
    ...getCategoryCover('algebra-logic'),
    title: 'Matematik Zihin Jimnastiği',
    description: 'Zor problemleri çöz, seviye atla!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Zihinden Problem Çözme', 'Mantık'],
    rating: 4.8,
    difficulty: 'Orta',
    color: 'from-purple-500 to-pink-500',
    icon: Puzzle,
    component: MathPuzzle,
  },
  {
    id: 3,
    ...getCategoryCover('memory-puzzle'),
    title: 'Renkli Matematik',
    description: 'Renkleri oku, doğruyu bul!',
    ...withGrades([5, 6, 7]),
    outcomes: ['Dikkat & İşlem Sırası'],
    rating: 4.7,
    difficulty: 'Zor',
    color: 'from-cyan-500 to-blue-500',
    icon: Palette,
    component: ColorMath,
  },
  {
    id: 4,
    ...getCategoryCover('algebra-logic'),
    title: 'Matematik Adam Asmaca',
    description: 'Matematik terimlerini tahmin et!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Matematik Terimleri & Kavram Bilgisi'],
    rating: 4.8,
    difficulty: 'Orta',
    color: 'from-indigo-500 to-purple-500',
    icon: WholeWord,
    component: Hangman,
  },
  {
    id: 5,
    ...getCategoryCover('memory-puzzle'),
    title: 'Sayı Bulmaca',
    description: 'Eksik sayıyı bul, puan topla!',
    ...withGrades([5, 6, 7]),
    outcomes: ['Sayı Dizileri & Örüntüler'],
    rating: 4.6,
    difficulty: 'Orta',
    color: 'from-amber-500 to-orange-500',
    icon: Calculator,
    component: NumberPuzzle,
  },
  {
    id: 6,
    ...getCategoryCover('memory-puzzle'),
    title: 'Matematik Memory',
    description: 'Eşleşen sembolleri bul!',
    ...withGrades([5, 6]),
    outcomes: ['Geometrik Şekiller & Hafıza'],
    rating: 4.9,
    difficulty: 'Kolay',
    color: 'from-emerald-500 to-teal-500',
    icon: Link2,
    component: MemoryGame,
  },
  {
    id: 7,
    ...getCategoryCover('fractions-ratio'),
    title: 'Kesir Düellosu',
    description: 'İki kesri karşılaştır — hangisi büyük?',
    ...withGrades([5, 6, 7]),
    outcomes: ['Kesir Sıralama & Sadeleştirme'],
    rating: 4.5,
    difficulty: 'Zor',
    color: 'from-rose-500 to-red-600',
    icon: Scale,
    component: FractionDuel,
  },
  {
    id: 8,
    ...getCategoryCover('algebra-logic'),
    title: 'Denklem Avcısı',
    description: "x'i bul: parantez ve birleşik terimler.",
    ...withGrades([7, 8]),
    outcomes: ['Birinci Dereceden Denklemler'],
    rating: 4.4,
    difficulty: 'Zor',
    color: 'from-violet-600 to-indigo-700',
    icon: Variable,
    component: EquationHunter,
  },
  {
    id: 9,
    ...getCategoryCover('fractions-ratio'),
    title: 'Yüzde Fırtınası',
    description: 'Oran, artış ve yüzde hesapları.',
    ...withGrades([7, 8]),
    outcomes: ['Yüzde Hesapları & Oran-Orantı'],
    rating: 4.3,
    difficulty: 'Zor',
    color: 'from-sky-500 to-cyan-600',
    icon: Percent,
    component: PercentStorm,
  },
  {
    id: 10,
    ...getCategoryCover('algebra-logic'),
    title: 'MatMatik',
    description: 'Çarpımları işaretle, dört hücrelik diziyi tamamla.',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Çarpanlar & Katlar'],
    rating: 4.8,
    difficulty: 'Orta',
    color: 'from-emerald-500 to-cyan-500',
    icon: Grid3x3,
    component: MatMatik,
  },
  {
    id: 11,
    ...getCategoryCover('speed-race'),
    title: 'Balon Patlatma',
    description: 'Doğru cevabın balonunu patlat!',
    ...withGrades([5, 6]),
    outcomes: ['Doğal Sayılarla Dört İşlem'],
    rating: 4.9,
    difficulty: 'Kolay',
    color: 'from-pink-500 to-cyan-500',
    icon: CircleDot,
    component: BalloonPop,
  },
  {
    id: 12,
    ...getCategoryCover('space-action'),
    title: 'Uzay Roketi',
    description: 'Roketi doğru cevap kapısına uçur!',
    grade: '6-8',
    grades: [6, 7, 8],
    outcomes: ['Tam Sayılar & Koordinatlar'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-indigo-500 to-amber-500',
    icon: Rocket,
    component: SpaceRocket,
  },
  {
    id: 13,
    ...getCategoryCover('fractions-ratio'),
    title: 'Pizza Ustası',
    description: 'Pizzanın istenen kesrini hazırla, fırına ver!',
    grade: '5-7',
    grades: [5, 6, 7],
    outcomes: ['Birim Kesirler & Kesir Modelleme'],
    rating: 4.9,
    difficulty: 'Kolay',
    color: 'from-amber-500 to-red-500',
    icon: ChefHat,
    component: PizzaChef,
  },
  {
    id: 14,
    ...getCategoryCover('space-action'),
    title: 'Matematik Ninja',
    description: 'Kurala uyan meyveleri dilimle, kombo patlat!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Asal Sayılar & Kat Kuralları'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-rose-500 to-amber-500',
    icon: Swords,
    component: MathNinja,
  },
  {
    id: 15,
    ...getCategoryCover('speed-race'),
    title: 'Köstebek Avı',
    description: 'Doğru işlemin köstebeğine hızla çekiçle vur!',
    grade: '5-6',
    grades: [5, 6],
    outcomes: ['Hızlı Toplama & Çıkarma'],
    rating: 4.8,
    difficulty: 'Kolay',
    color: 'from-emerald-500 to-teal-600',
    icon: Hammer,
    component: MoleWhack,
  },
  {
    id: 16,
    ...getCategoryCover('speed-race'),
    title: 'Hızlı Şoför',
    description: 'İşlemi çöz, doğru şeride girip nitro kazan!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Hızlı Bölme & Çarpma'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-cyan-500 to-blue-600',
    icon: Car,
    component: SpeedRacer,
  },
  {
    id: 17,
    ...getCategoryCover('geometry-coord'),
    title: 'Koordinat Korsanı',
    description: 'Pusulayı ayarla, koordinattaki hazineyi kaz!',
    grade: '6-8',
    grades: [6, 7, 8],
    outcomes: ['Kartezyen Koordinat Sistemi'],
    rating: 4.8,
    difficulty: 'Orta',
    color: 'from-amber-600 to-yellow-500',
    icon: Compass,
    component: TreasurePirate,
  },
  {
    id: 18,
    ...getCategoryCover('memory-puzzle'),
    title: 'Sayı Kulesi',
    description: 'Sayı örüntüsünü çöz, kuleyi bulutlara yükselt!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Aritmetik Örüntüler'],
    rating: 4.8,
    difficulty: 'Orta',
    color: 'from-indigo-500 to-purple-600',
    icon: Boxes,
    component: TowerBlock,
  },
  {
    id: 19,
    ...getCategoryCover('speed-race'),
    title: 'Matematik Düellosu',
    description:
      '1v1 hızlı işlem düellosu: süreyle yarış, kombo yap ve zirveye çık!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Refleks Dört İşlem'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-amber-500 to-rose-500',
    icon: Swords,
    component: MathDuel,
  },
  {
    id: 20,
    ...getCategoryCover('speed-race'),
    title: 'Penaltı Şampiyonu',
    description:
      'İşlemi çöz, doğru köşeye şut çek ve kaleciyi ters köşeye yatır!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Zihinden Çarpma & Bölme'],
    rating: 5.0,
    difficulty: 'Kolay',
    color: 'from-emerald-500 to-green-600',
    icon: Trophy,
    component: PenaltyShootout,
  },
  {
    id: 21,
    ...getCategoryCover('fractions-ratio'),
    title: 'İksir Laboratuvarı',
    description:
      'Büyülü tarifteki kesir ve oranları hesapla, doğru iksiri kazana dök!',
    ...withGrades([6, 7, 8]),
    outcomes: ['Oran & Orantı Problemleri'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-purple-500 to-fuchsia-600',
    icon: FlaskConical,
    component: PotionLab,
  },
  {
    id: 22,
    ...getCategoryCover('geometry-coord'),
    title: 'Dinozor Macerası',
    description:
      'T-Rex ile engellerin üzerinden zıpla, altın dinozor yumurtalarını topla!',
    ...withGrades([5, 6]),
    outcomes: ['Doğal Sayı Sayma & Geometri'],
    rating: 4.9,
    difficulty: 'Kolay',
    color: 'from-lime-500 to-emerald-600',
    icon: Footprints,
    component: DinoRunner,
  },
  {
    id: 23,
    ...getCategoryCover('space-action'),
    title: 'Meteor Savunması',
    description:
      'Uzay üssüne yaklaşan alevli meteorları doğru lazer frekansıyla patlat!',
    ...withGrades([6, 7, 8]),
    outcomes: ['Üslü İfadeler & Kuvvetler'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-orange-500 to-red-600',
    icon: Shield,
    component: MeteorDefense,
  },
  {
    id: 24,
    ...getCategoryCover('algebra-logic'),
    title: 'Gizli Ajan: Kasa Şifresi',
    description:
      'İpuçlarını ve işlem zincirlerini takip et, elmas kasasının şifresini kır!',
    ...withGrades([6, 7, 8]),
    outcomes: ['Mantık & Mantıksal Akıl Yürütme'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-amber-500 to-indigo-600',
    icon: KeyRound,
    component: SecretAgent,
  },
  {
    id: 25,
    ...getCategoryCover('geometry-coord'),
    title: 'Okçu Şampiyonu',
    description:
      'Açı, çevre ve alan hedeflerini tam 12’den vur, altın oku kazan!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Açılar & Alan Ölçme'],
    rating: 4.9,
    difficulty: 'Orta',
    color: 'from-teal-500 to-cyan-600',
    icon: Target,
    component: GeometryArcher,
  },
  {
    id: 26,
    ...getCategoryCover('speed-race'),
    title: 'TOGG & Süper Garaj Yarışı',
    description:
      'TOGG T10X veya süper aracını garajdan seç, trafiği solla, Trugo nitro ateşle ve rekor puan topla!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Zihinden Matematik Kapıları & Hızlı İşlem'],
    rating: 5.0,
    difficulty: 'Kolay',
    color: 'from-rose-600 to-cyan-600',
    icon: Car,
    component: ToggCyberRacer,
  },
  {
    id: 27,
    ...getCategoryCover('space-action'),
    title: 'Pac-Matik: Ok Labirenti',
    description:
      'Ekrandaki ok kombolarını yakala, neon labirentte yemleri ve kirazları toplayıp hayaletleri avla!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Matematik Kilitleri & Dört İşlem'],
    rating: 5.0,
    difficulty: 'Kolay',
    color: 'from-fuchsia-500 to-amber-500',
    icon: Ghost,
    component: PacMathMaze,
  },
  {
    id: 28,
    ...getCategoryCover('geometry-coord'),
    title: '3B Uzamsal Hız Yarışı',
    description:
      'Küp ve prizma açınımları, silindir-koni yüzeyleri, eş küp görünümleri ve boyalı bloklarla 90 saniyelik 3B hız yarışı!',
    grade: '5-8',
    grades: [5, 6, 7, 8],
    outcomes: ['Küp & Prizma Açınımları', 'Cisimlerin Görünümleri', 'Silindir & Koni'],
    rating: 5.0,
    difficulty: 'Orta',
    color: 'from-rose-500 to-amber-500',
    icon: Boxes,
    component: Spatial3DRush,
  },
];
