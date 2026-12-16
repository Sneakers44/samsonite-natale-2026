export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface RawCardManifest {
  id: string;
  cardNumber: number;
  sourceFilename: string;
  cardImage: string;
  fullImage: string;
  liveVideo?: string | null;
  rarity: Rarity;
  category: 'ritratto' | 'coppia' | 'gruppo';
  faceCount: number;
  timestamp: string;
  timeFormatted: string;
  sharpness: number;
  qualityScore: number;
  cropRectNorm: number[];
}

export interface FestiveCard extends RawCardManifest {
  title: string;
  subtitle: string;
  stats: {
    spirito: number;
    sorriso: number;
    brindisi: number;
  };
}

export interface RarityConfig {
  label: string;
  italianName: string;
  badgeClass: string;
  frameClass: string;
  accentHex: string;
  stars: number;
}

export const RARITY_CONFIG: Record<Rarity, RarityConfig> = {
  common: {
    label: 'Comune',
    italianName: 'Stella di Natale',
    badgeClass: 'bg-rose-950/90 text-amber-100 border border-amber-200/30',
    frameClass: 'frame-common',
    accentHex: '#e7cba0',
    stars: 1,
  },
  rare: {
    label: 'Rara',
    italianName: 'Fiocco d’Argento',
    badgeClass: 'bg-sky-950/90 text-sky-200 border border-sky-300/50',
    frameClass: 'frame-rare',
    accentHex: '#9bd2ff',
    stars: 2,
  },
  epic: {
    label: 'Epica',
    italianName: 'Oro di Natale',
    badgeClass: 'bg-amber-950/90 text-amber-200 border border-amber-300/70',
    frameClass: 'frame-epic',
    accentHex: '#f6ce69',
    stars: 3,
  },
  legendary: {
    label: 'Leggendaria LIVE',
    italianName: 'Magia di Natale',
    badgeClass: 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#2b0910] font-extrabold shadow-[0_0_16px_rgba(255,219,112,0.75)]',
    frameClass: 'frame-legendary',
    accentHex: '#ffe58f',
    stars: 4,
  },
};
