import { FestiveCard, RawCardManifest } from '../types';

const TITLES_RITRATTO = [
  'Sorriso d’Oro',
  'Spirito Natalizio',
  'Stella della Serata',
  'Eleganza in Festa',
  'Brindisi VIP',
  'Posa da Copertina',
  'Luce sotto l’Albero',
  'Carisma Natalizio',
  'Protagonista della Notte',
  'Scatto d’Autore',
  'Magia del Natale',
  'Sorriso Contagioso',
  'Icona Samsonite',
  'Incanto di Dicembre',
];

const TITLES_COPPIA = [
  'Duo Scintillante',
  'Brindisi in Compagnia',
  'Complicità Natalizia',
  'Sorrisi in Prima Fila',
  'Coppia d’Oro',
  'Festa al Tavolo',
  'Calici in Alto',
  'Ricordo Speciale',
  'Intesa Perfetta',
  'Allegria di Squadra',
  'Notte di Festa',
  'Scintille di Natale',
];

const TITLES_GRUPPO = [
  'Squadra Leggendaria',
  'Tavolata in Festa',
  'Grande Brindisi',
  'Spirito di Team',
  'Tutti Sotto l’Albero',
  'Energia Natalizia',
  'Ricordo di Gruppo',
  'Famiglia Samsonite',
  'Coro di Natale',
  'Tavolo VIP',
];

const TITLES_LEGENDARY = [
  'Scatto Leggendario',
  'Magia Viva del Natale',
  'Stella Polare 2026',
  'Incanto in Movimento',
  'Momento d’Oro LIVE',
  'Brindisi Immortale',
  'Perla della Serata',
  'Tesoro di Natale',
  'Scintilla Leggendaria',
  'Capolavoro della Cena',
];

const SUBTITLES_BY_TIME = [
  'Aperitivo & Primi Sorrisi',
  'Calici & Risate al Tavolo',
  'Cuore della Cena',
  'Gran Finale & Regali',
];

// Deterministic pseudo-random helper from string seed
function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function enrichCards(raw: RawCardManifest[]): FestiveCard[] {
  let legIdx = 0;
  return raw.map((c) => {
    const h = hashSeed(c.id);
    let title: string;
    if (c.rarity === 'legendary') {
      title = TITLES_LEGENDARY[legIdx % TITLES_LEGENDARY.length];
      legIdx++;
    } else if (c.category === 'ritratto') {
      title = TITLES_RITRATTO[h % TITLES_RITRATTO.length];
    } else if (c.category === 'coppia') {
      title = TITLES_COPPIA[h % TITLES_COPPIA.length];
    } else {
      title = TITLES_GRUPPO[h % TITLES_GRUPPO.length];
    }

    // Time-based chapter subtitle
    const mins = parseInt(c.timeFormatted.split(':')[1] || '30', 10);
    const subIdx = mins < 10 ? 0 : mins < 22 ? 1 : mins < 45 ? 2 : 3;
    const subtitle = SUBTITLES_BY_TIME[subIdx];

    // Fun stats scaled subtly by rarity (always high & flattering!)
    const baseMin =
      c.rarity === 'legendary' ? 94 : c.rarity === 'epic' ? 88 : c.rarity === 'rare' ? 83 : 78;
    const span = c.rarity === 'legendary' ? 6 : 14;
    const spirito = Math.min(99, baseMin + (h % span));
    const sorriso = Math.min(99, baseMin + ((h >> 4) % span));
    const brindisi = Math.min(99, baseMin + ((h >> 8) % span));

    return {
      ...c,
      title,
      subtitle,
      stats: { spirito, sorriso, brindisi },
    };
  });
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Builds balanced booster packs of 6 cards (last pack may have 5) with ZERO duplicates across the whole box.
 * Guarantees Pack #1 always includes a Legendary LIVE card for an unforgettable first rip!
 */
export function buildBalancedPacks(cards: FestiveCard[], packSize = 6): string[][] {
  const numPacks = Math.ceil(cards.length / packSize);
  const packs: FestiveCard[][] = Array.from({ length: numPacks }, () => []);

  const legendaries = shuffle(cards.filter((c) => c.rarity === 'legendary'));
  const epics = shuffle(cards.filter((c) => c.rarity === 'epic'));
  const rares = shuffle(cards.filter((c) => c.rarity === 'rare'));
  const commons = shuffle(cards.filter((c) => c.rarity === 'common'));

  // Spread legendaries across distinct packs (pack 0 always gets one!)
  const legPackOrder = [0, ...shuffle(Array.from({ length: numPacks - 1 }, (_, i) => i + 1))];
  legendaries.forEach((card, i) => {
    packs[legPackOrder[i % numPacks]].push(card);
  });

  // Spread epics evenly
  const epicOrder = shuffle(Array.from({ length: numPacks }, (_, i) => i));
  epics.forEach((card, i) => {
    const target = epicOrder[i % numPacks];
    packs[target].push(card);
  });

  // Fill remaining slots with shuffled rares + commons
  const filler = shuffle([...rares, ...commons]);
  let fIdx = 0;
  for (let p = 0; p < numPacks; p++) {
    while (packs[p].length < packSize && fIdx < filler.length) {
      packs[p].push(filler[fIdx++]);
    }
  }
  // Any leftovers
  while (fIdx < filler.length) {
    const smallest = packs.reduce((best, cur) => (cur.length < best.length ? cur : best), packs[0]);
    smallest.push(filler[fIdx++]);
  }

  // Sort cards INSIDE each pack from Common -> Rare -> Epic -> Legendary so the final card is the big reveal!
  const rank = { common: 0, rare: 1, epic: 2, legendary: 3 };
  return packs.map((pack) =>
    pack.sort((a, b) => rank[a.rarity] - rank[b.rarity]).map((c) => c.id)
  );
}
