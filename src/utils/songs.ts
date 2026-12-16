export interface ChristmasSong {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  file: string;
  duration: string;
  mood: string;
}

export const CHRISTMAS_SONGS: ChristmasSong[] = [
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    subtitle: 'Campanelli & Slitta di Natale',
    emoji: '🔔',
    file: 'songs/jingle-bells.mp3',
    duration: '0:58',
    mood: 'Festoso',
  },
  {
    id: 'we-wish-you',
    title: 'We Wish You a Merry Christmas',
    subtitle: 'Valzer delle Feste',
    emoji: '🎄',
    file: 'songs/we-wish-you-a-merry-christmas.mp3',
    duration: '0:27',
    mood: 'Allegro',
  },
  {
    id: 'astro-del-ciel',
    title: 'Astro del Ciel (Silent Night)',
    subtitle: 'Carillon Magico della Vigilia',
    emoji: '🌙',
    file: 'songs/astro-del-ciel.mp3',
    duration: '0:42',
    mood: 'Magico',
  },
  {
    id: 'deck-the-halls',
    title: 'Deck the Halls',
    subtitle: 'Scintille sotto l’Albero',
    emoji: '⭐',
    file: 'songs/deck-the-halls.mp3',
    duration: '0:31',
    mood: 'Brillante',
  },
  {
    id: 'o-tannenbaum',
    title: 'O Albero di Natale',
    subtitle: 'Atmosfera Cena di Natale',
    emoji: '❄️',
    file: 'songs/o-tannenbaum.mp3',
    duration: '0:37',
    mood: 'Elegante',
  },
  {
    id: 'joy-to-the-world',
    title: 'Joy to the World',
    subtitle: 'Gran Finale Natalizio',
    emoji: '✨',
    file: 'songs/joy-to-the-world.mp3',
    duration: '0:32',
    mood: 'Trionfale',
  },
];
