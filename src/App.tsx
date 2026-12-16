import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  PackageOpen,
  BookOpen,
  Sparkles,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  RotateCcw,
  ChevronRight,
  LayoutGrid,
  Heart,
  Trophy,
} from 'lucide-react';
import { FestiveCard, RawCardManifest, RARITY_CONFIG } from './types';
import { buildBalancedPacks, enrichCards } from './utils/cardData';
import { festiveAudio } from './utils/sounds';
import { Snowfall } from './components/Snowfall';
import { FestiveLogo } from './components/FestiveLogo';
import { BoosterPack } from './components/BoosterPack';
import { HoloCard } from './components/HoloCard';
import { CardModal } from './components/CardModal';

type Tab = 'packs' | 'album' | 'showcase';
type AlbumFilter = 'all' | 'unlocked' | 'legendary' | 'epic' | 'favorites';

const STORAGE_KEY = 'samsonite_natale_2026_v1';

interface SavedState {
  packs: string[][];
  openedPackCount: number;
  unlockedIds: string[];
  favoriteIds: string[];
}

function getCollectorRank(pct: number): { title: string; emoji: string } {
  if (pct >= 100) return { title: 'Leggenda Samsonite Natale ’26', emoji: '👑' };
  if (pct >= 75) return { title: 'Maestro del Brindisi', emoji: '🥂' };
  if (pct >= 45) return { title: 'Collezionista d’Oro', emoji: '🌟' };
  if (pct >= 15) return { title: 'Spirito della Festa', emoji: '🎄' };
  return { title: 'Collezionista Novello', emoji: '🎁' };
}

export function App() {
  const [cards, setCards] = useState<FestiveCard[]>([]);
  const [loading, setLoading] = useState(true);

  const [packs, setPacks] = useState<string[][]>([]);
  const [openedPackCount, setOpenedPackCount] = useState(0);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const [tab, setTab] = useState<Tab>('packs');
  const [albumFilter, setAlbumFilter] = useState<AlbumFilter>('all');
  const [soundOn, setSoundOn] = useState(true);

  // Active pack-opening reveal state
  const [isRipping, setIsRipping] = useState(false);
  const [activePackCards, setActivePackCards] = useState<FestiveCard[] | null>(null);
  const [revealIndex, setRevealIndex] = useState(0);
  const [showPackSummary, setShowPackSummary] = useState(false);

  // Fullscreen modal inspection
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Load manifest & restore saved progress
  useEffect(() => {
    fetch('./cards_manifest.json')
      .then((r) => r.json())
      .then((raw: RawCardManifest[]) => {
        const enriched = enrichCards(raw);
        setCards(enriched);

        const validIds = new Set(enriched.map((c) => c.id));
        try {
          const savedRaw = localStorage.getItem(STORAGE_KEY);
          if (savedRaw) {
            const saved: SavedState = JSON.parse(savedRaw);
            const savedCount = saved.packs?.reduce((acc, p) => acc + p.length, 0) || 0;
            if (savedCount === enriched.length) {
              setPacks(saved.packs);
              setOpenedPackCount(saved.openedPackCount || 0);
              setUnlockedIds((saved.unlockedIds || []).filter((id) => validIds.has(id)));
              setFavoriteIds((saved.favoriteIds || []).filter((id) => validIds.has(id)));
              setLoading(false);
              return;
            }
          }
        } catch {
          // Ignore corrupted storage
        }

        const freshPacks = buildBalancedPacks(enriched, 6);
        setPacks(freshPacks);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load manifest:', err);
        setLoading(false);
      });
  }, []);

  // Persist progress
  useEffect(() => {
    if (cards.length === 0 || packs.length === 0) return;
    const state: SavedState = {
      packs,
      openedPackCount,
      unlockedIds,
      favoriteIds,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [cards.length, packs, openedPackCount, unlockedIds, favoriteIds]);

  useEffect(() => {
    festiveAudio.enabled = soundOn;
  }, [soundOn]);

  // Always scroll smoothly to top when switching tabs or finishing a pack
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [tab, showPackSummary]);

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const packsRemaining = Math.max(0, packs.length - openedPackCount);
  const nextPackSize = packs[openedPackCount]?.length ?? 6;
  const completionPct = cards.length > 0 ? Math.round((unlockedIds.length / cards.length) * 100) : 0;
  const rank = getCollectorRank(completionPct);

  const toggleFavorite = (id: string) => {
    festiveAudio.playTap();
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const fireHolidayConfetti = (isLegendary: boolean) => {
    confetti({
      particleCount: isLegendary ? 85 : 42,
      spread: isLegendary ? 78 : 55,
      origin: { y: 0.62 },
      colors: isLegendary
        ? ['#ffe89e', '#f5bd42', '#ff4d6d', '#ffffff', '#38d39f']
        : ['#ffe599', '#e53955', '#ffffff'],
      disableForReducedMotion: true,
    });
  };

  const handleOpenPack = () => {
    if (isRipping || openedPackCount >= packs.length) return;
    setIsRipping(true);
    festiveAudio.playPackRip();

    const packIds = packs[openedPackCount];
    const pulledCards = packIds
      .map((id) => cardMap.get(id))
      .filter((c): c is FestiveCard => Boolean(c));

    setTimeout(() => {
      fireHolidayConfetti(false);
      setIsRipping(false);
      setOpenedPackCount((c) => c + 1);
      setUnlockedIds((prev) => Array.from(new Set([...prev, ...packIds])));
      setActivePackCards(pulledCards);
      setRevealIndex(0);
      setShowPackSummary(false);

      if (pulledCards[0]) {
        festiveAudio.playCardReveal(pulledCards[0].rarity);
      }
    }, 440);
  };

  const handleNextReveal = () => {
    if (!activePackCards) return;
    const nextIdx = revealIndex + 1;
    if (nextIdx >= activePackCards.length) {
      setShowPackSummary(true);
      return;
    }
    setRevealIndex(nextIdx);
    const card = activePackCards[nextIdx];
    festiveAudio.playCardReveal(card.rarity);
    if (card.rarity === 'legendary') {
      fireHolidayConfetti(true);
    } else if (card.rarity === 'epic') {
      fireHolidayConfetti(false);
    }
  };

  const handleUnlockAll = () => {
    festiveAudio.playCardReveal('legendary');
    fireHolidayConfetti(true);
    setUnlockedIds(cards.map((c) => c.id));
    setOpenedPackCount(packs.length);
    setActivePackCards(null);
    setShowPackSummary(false);
  };

  const handleResetProgress = () => {
    const freshPacks = buildBalancedPacks(cards, 6);
    setPacks(freshPacks);
    setOpenedPackCount(0);
    setUnlockedIds([]);
    setActivePackCards(null);
    setShowPackSummary(false);
    setTab('packs');
  };

  // Filtered album list
  const filteredAlbumCards = useMemo(() => {
    return cards.filter((c) => {
      if (albumFilter === 'unlocked') return unlockedSet.has(c.id);
      if (albumFilter === 'legendary') return c.rarity === 'legendary';
      if (albumFilter === 'epic') return c.rarity === 'epic';
      if (albumFilter === 'favorites') return favoriteSet.has(c.id);
      return true;
    });
  }, [cards, albumFilter, unlockedSet, favoriteSet]);

  // Modal prev/next navigation across unlocked cards
  const unlockedCardsOrdered = useMemo(
    () => cards.filter((c) => unlockedSet.has(c.id)),
    [cards, unlockedSet]
  );
  const selectedCard = selectedCardId ? cardMap.get(selectedCardId) ?? null : null;
  const selectedUnlockedIdx = selectedCard
    ? unlockedCardsOrdered.findIndex((c) => c.id === selectedCard.id)
    : -1;

  const legendaryCards = useMemo(
    () => cards.filter((c) => c.rarity === 'legendary'),
    [cards]
  );
  const favoriteCards = useMemo(
    () => cards.filter((c) => favoriteSet.has(c.id)),
    [cards, favoriteSet]
  );

  if (loading) {
    return (
      <div className="min-h-screen festive-bg flex flex-col items-center justify-center p-6 text-center">
        <FestiveLogo size="lg" />
        <p className="mt-6 text-sm text-amber-200/75 animate-pulse">
          Preparando le bustine di Natale...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen festive-bg relative flex flex-col pb-24 sm:pb-12">
      <Snowfall />

      {/* Top Sticky Festive Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#16060b]/75 border-b border-amber-200/15">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setTab('packs');
              setActivePackCards(null);
            }}
            className="text-left focus:outline-none pt-1"
          >
            <FestiveLogo size="sm" showSubtitle={false} />
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden sm:flex items-center gap-1.5 bg-white/[0.05] p-1 rounded-full border border-white/10">
            <NavPill
              active={tab === 'packs'}
              onClick={() => setTab('packs')}
              icon={<PackageOpen className="w-4 h-4" />}
              label="Bustine"
              badge={packsRemaining > 0 ? String(packsRemaining) : undefined}
            />
            <NavPill
              active={tab === 'album'}
              onClick={() => setTab('album')}
              icon={<BookOpen className="w-4 h-4" />}
              label={`Album (${unlockedIds.length}/${cards.length})`}
            />
            <NavPill
              active={tab === 'showcase'}
              onClick={() => setTab('showcase')}
              icon={<Sparkles className="w-4 h-4" />}
              label="Live & Top"
              badge={favoriteIds.length > 0 ? `${favoriteIds.length}❤️` : undefined}
            />
          </nav>

          {/* Right Controls: Progress & Sound Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('album')}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] border border-amber-200/25 text-xs font-bold text-amber-100"
            >
              <span>{unlockedIds.length}/{cards.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Disattiva suoni' : 'Attiva suoni'}
              className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/15 flex items-center justify-center text-amber-200 transition-colors"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 pt-6 sm:pt-8">
        {/* ================= TAB 1: BOOSTER PACK OPENER ================= */}
        {tab === 'packs' && (
          <section className="flex flex-col items-center">
            {/* Hero Title when not inside an active card reveal */}
            {!activePackCards && (
              <div className="text-center mb-6 sm:mb-8">
                <FestiveLogo size="lg" showSubtitle={true} />
                <p className="mt-3 text-sm text-amber-100/75 max-w-md mx-auto leading-relaxed">
                  Apri le bustine della serata per scoprire tutte le{' '}
                  <strong className="text-amber-200">{cards.length} figurine</strong> della cena aziendale e trovare le{' '}
                  <strong className="text-amber-200">10 carte Live animate ✨</strong>!
                </p>

                {/* Compact Progress Bar */}
                <div className="mt-4 max-w-xs mx-auto">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200/80 mb-1.5">
                    <span>
                      {rank.emoji} {rank.title}
                    </span>
                    <span>
                      {unlockedIds.length} / {cards.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden border border-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-200 transition-all duration-500"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* State A: Active Pack Reveal (Card-by-card OR Summary) */}
            {activePackCards ? (
              showPackSummary ? (
                <div className="w-full max-w-3xl flex flex-col items-center animate-card-pop">
                  <div className="text-center mb-5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300/15 border border-amber-300/35 text-xs font-bold text-amber-200">
                      <Sparkles className="w-3.5 h-3.5" />
                      Bustina aggiunta all’Album!
                    </span>
                    <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold gold-text">
                      Le tue {activePackCards.length} nuove figurine
                    </h2>
                    <p className="text-xs text-amber-100/65 mt-1">
                      Tocca una figurina per vederla in 3D, animata o scaricare la foto intera
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 w-full">
                    {activePackCards.map((c) => (
                      <HoloCard
                        key={c.id}
                        card={c}
                        size="sm"
                        isFavorite={favoriteSet.has(c.id)}
                        onClick={() => setSelectedCardId(c.id)}
                      />
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    {packsRemaining > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActivePackCards(null);
                          setShowPackSummary(false);
                        }}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-[0_10px_28px_rgba(245,196,81,0.38)] hover:brightness-105 active:scale-95 transition-all"
                      >
                        <PackageOpen className="w-4 h-4" />
                        Apri un’altra Bustina ({packsRemaining} rimaste)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActivePackCards(null);
                          setTab('album');
                        }}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-lg"
                      >
                        <Trophy className="w-4 h-4" />
                        Album Completato! Vai all’Album
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setActivePackCards(null);
                        setTab('album');
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-amber-100 text-sm font-bold transition-all"
                    >
                      <BookOpen className="w-4 h-4" />
                      Vai all’Album
                    </button>
                  </div>
                </div>
              ) : (
                /* Single-card dramatic sequential reveal */
                <div className="flex flex-col items-center w-full max-w-md">
                  {/* Reveal Dots */}
                  <div className="flex items-center justify-between w-full mb-4 px-2">
                    <div className="flex items-center gap-1.5">
                      {activePackCards.map((c, idx) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setRevealIndex(idx);
                            festiveAudio.playCardReveal(c.rarity);
                          }}
                          className={`h-2 rounded-full transition-all ${
                            idx === revealIndex
                              ? 'w-7 bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.8)]'
                              : idx < revealIndex
                                ? 'w-2.5 bg-amber-300/55'
                                : 'w-2.5 bg-white/20'
                          }`}
                          aria-label={`Figurina ${idx + 1}`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPackSummary(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-200/80 hover:text-amber-100"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Vedi tutte ({activePackCards.length})
                    </button>
                  </div>

                  {/* Current Revealed Card */}
                  {activePackCards[revealIndex] && (
                    <div key={activePackCards[revealIndex].id} className="animate-card-pop">
                      <HoloCard
                        card={activePackCards[revealIndex]}
                        size="lg"
                        interactive={true}
                        playLive={true}
                        isNew={true}
                        isFavorite={favoriteSet.has(activePackCards[revealIndex].id)}
                        onToggleFavorite={(e) => {
                          e.stopPropagation();
                          toggleFavorite(activePackCards[revealIndex].id);
                        }}
                        onClick={handleNextReveal}
                      />
                    </div>
                  )}

                  {/* Controls below revealed card */}
                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCardId(activePackCards[revealIndex].id)}
                      className="px-4 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-amber-100 transition-all"
                    >
                      Foto Intera / Scarica
                    </button>

                    <button
                      type="button"
                      onClick={handleNextReveal}
                      className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-lg hover:brightness-105 active:scale-95 transition-all"
                    >
                      <span>
                        {revealIndex + 1 < activePackCards.length
                          ? `Prossima (${revealIndex + 2}/${activePackCards.length})`
                          : 'Riepilogo Bustina'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {activePackCards[revealIndex]?.rarity === 'legendary' && (
                    <p className="mt-3 text-xs font-bold text-amber-300 animate-pulse">
                      ✨ LEGGENDARIA LIVE TROVATA! Questa figurina prende vita! ✨
                    </p>
                  )}
                </div>
              )
            ) : packsRemaining > 0 ? (
              /* State B: Ready-to-rip Booster Pack */
              <div className="flex flex-col items-center">
                <BoosterPack
                  packsRemaining={packsRemaining}
                  totalPacks={packs.length}
                  cardsInNextPack={nextPackSize}
                  isRipping={isRipping}
                  onOpenPack={handleOpenPack}
                />

                {/* Helpful shortcut for colleagues who want to browse all right away */}
                <button
                  type="button"
                  onClick={() => setTab('album')}
                  className="mt-7 text-xs font-semibold text-amber-200/70 hover:text-amber-200 underline underline-offset-4 transition-colors"
                >
                  Vuoi vedere o scaricare subito tutte le foto? Vai all’Album →
                </button>
              </div>
            ) : (
              /* State C: 100% Album Complete Celebration */
              <div className="max-w-md w-full rounded-3xl p-7 text-center bg-gradient-to-b from-amber-500/15 to-rose-950/40 border border-amber-300/40 shadow-2xl">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#290910] flex items-center justify-center shadow-[0_0_30px_rgba(251,191,36,0.5)]">
                  <Trophy className="w-8 h-8" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold gold-text">
                  Album Completato al 100%!
                </h2>
                <p className="mt-2 text-sm text-amber-100/80 leading-relaxed">
                  Hai collezionato tutte le <strong>{cards.length} figurine</strong> della Cena di Natale Samsonite 2026!
                </p>
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTab('album')}
                    className="w-full sm:w-auto px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-lg"
                  >
                    Sfoglia l’Album
                  </button>
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-amber-100 text-sm font-bold"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Rigioca da zero
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================= TAB 2: COLLECTOR'S ALBUM ================= */}
        {tab === 'album' && (
          <section>
            {/* Album Header Card */}
            <div className="rounded-3xl p-5 sm:p-6 bg-white/[0.04] border border-amber-200/20 backdrop-blur-md mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-amber-300/90">
                    <span>{rank.emoji}</span>
                    <span>{rank.title}</span>
                  </div>
                  <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold gold-text">
                    Album Samsonite Natale ’26
                  </h1>
                  <p className="text-xs sm:text-sm text-amber-100/70 mt-1">
                    {unlockedIds.length} di {cards.length} figurine sbloccate ({completionPct}%) · Tocca una figurina per ingrandirla e scaricare la foto originale
                  </p>
                </div>

                {unlockedIds.length < cards.length ? (
                  <button
                    type="button"
                    onClick={handleUnlockAll}
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-amber-300/15 hover:bg-amber-300/25 border border-amber-300/45 text-amber-200 text-xs font-extrabold transition-all active:scale-95"
                  >
                    <Unlock className="w-4 h-4" />
                    Sblocca tutte le {cards.length} foto
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-amber-100/80 text-xs font-bold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Rigioca bustine
                  </button>
                )}
              </div>

              {/* Filter Chips */}
              <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <FilterChip
                  active={albumFilter === 'all'}
                  onClick={() => setAlbumFilter('all')}
                  label={`Tutte (${cards.length})`}
                />
                <FilterChip
                  active={albumFilter === 'unlocked'}
                  onClick={() => setAlbumFilter('unlocked')}
                  label={`Sbloccate (${unlockedIds.length})`}
                />
                <FilterChip
                  active={albumFilter === 'legendary'}
                  onClick={() => setAlbumFilter('legendary')}
                  label={`✨ Live (${legendaryCards.length})`}
                />
                <FilterChip
                  active={albumFilter === 'epic'}
                  onClick={() => setAlbumFilter('epic')}
                  label="🌟 Epiche"
                />
                <FilterChip
                  active={albumFilter === 'favorites'}
                  onClick={() => setAlbumFilter('favorites')}
                  label={`❤️ Preferite (${favoriteIds.length})`}
                />
              </div>
            </div>

            {/* Album Grid */}
            {filteredAlbumCards.length === 0 ? (
              <div className="text-center py-16 px-4 rounded-3xl bg-white/[0.03] border border-white/10">
                <p className="text-amber-100/75 text-sm">
                  {albumFilter === 'favorites'
                    ? 'Non hai ancora aggiunto nessuna figurina ai preferiti ❤️.'
                    : 'Nessuna figurina sbloccata in questa categoria — apri una bustina!'}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('packs')}
                  className="mt-4 px-5 py-2.5 rounded-full bg-amber-300 text-[#26070f] text-xs font-extrabold"
                >
                  Apri una Bustina 📦
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                {filteredAlbumCards.map((card) => {
                  const unlocked = unlockedSet.has(card.id);
                  if (!unlocked) {
                    const cfg = RARITY_CONFIG[card.rarity];
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setTab('packs')}
                        className="relative w-full aspect-[3/4.15] rounded-2xl border border-dashed border-amber-200/20 bg-white/[0.025] hover:bg-white/[0.05] flex flex-col items-center justify-center p-3 text-center transition-colors group"
                      >
                        <span className="text-xs font-extrabold text-amber-200/45 tracking-wider">
                          #{String(card.cardNumber).padStart(3, '0')}
                        </span>
                        <div className="my-2.5 w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-amber-200/45 group-hover:scale-110 transition-transform">
                          {card.rarity === 'legendary' ? (
                            <Sparkles className="w-4 h-4 text-amber-300/70" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </div>
                        <span className="text-[10px] font-semibold text-amber-100/45">
                          {card.rarity === 'legendary' ? 'Leggendaria LIVE ✨' : cfg.label}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <HoloCard
                      key={card.id}
                      card={card}
                      size="sm"
                      isFavorite={favoriteSet.has(card.id)}
                      onClick={() => setSelectedCardId(card.id)}
                    />
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ================= TAB 3: LIVE ANIMATED & FAVORITES SHOWCASE ================= */}
        {tab === 'showcase' && (
          <section className="space-y-10">
            {/* Legendary LIVE Animated Cards Gallery */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    Collezione Magica in Movimento
                  </span>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold gold-text">
                    Le 10 Figurine Leggendarie LIVE
                  </h2>
                </div>
                <span className="text-xs font-bold text-amber-200/75">
                  Trovate: {legendaryCards.filter((c) => unlockedSet.has(c.id)).length} /{' '}
                  {legendaryCards.length}
                </span>
              </div>

              <div className="flex gap-5 overflow-x-auto pb-4 pt-2 no-scrollbar snap-x snap-mandatory">
                {legendaryCards.map((card) => {
                  const unlocked = unlockedSet.has(card.id);
                  if (!unlocked) {
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setTab('packs')}
                        className="snap-center shrink-0 w-[260px] sm:w-[285px] aspect-[3/4.45] rounded-[24px] border-2 border-dashed border-amber-300/35 bg-gradient-to-b from-amber-500/10 to-black/40 flex flex-col items-center justify-center p-6 text-center hover:border-amber-300/60 transition-colors"
                      >
                        <div className="w-14 h-14 rounded-full bg-amber-300/15 border border-amber-300/40 flex items-center justify-center text-amber-300 mb-4">
                          <Sparkles className="w-7 h-7" />
                        </div>
                        <p className="font-display text-lg font-bold text-amber-200">
                          Carta LIVE #{String(card.cardNumber).padStart(3, '0')}
                        </p>
                        <p className="text-xs text-amber-100/60 mt-2">
                          Apri altre bustine per sbloccare questo momento animato della serata!
                        </p>
                      </button>
                    );
                  }

                  return (
                    <div key={card.id} className="snap-center shrink-0">
                      <HoloCard
                        card={card}
                        size="md"
                        interactive={true}
                        playLive={true}
                        isFavorite={favoriteSet.has(card.id)}
                        onToggleFavorite={(e) => {
                          e.stopPropagation();
                          toggleFavorite(card.id);
                        }}
                        onClick={() => setSelectedCardId(card.id)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Favorites Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-100 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  Le Tue Preferite ({favoriteCards.length})
                </h2>
              </div>

              {favoriteCards.length === 0 ? (
                <div className="rounded-2xl p-8 text-center bg-white/[0.03] border border-white/10">
                  <p className="text-sm text-amber-100/70">
                    Tocca il cuore ❤️ sulle figurine che ti piacciono di più per salvarle qui!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                  {favoriteCards.map((c) => (
                    <HoloCard
                      key={c.id}
                      card={c}
                      size="sm"
                      isFavorite={true}
                      onClick={() => setSelectedCardId(c.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Floating Bottom Navigation Bar */}
      <nav className="sm:hidden fixed bottom-3 inset-x-4 z-40 rounded-full bg-[#1a070e]/90 backdrop-blur-xl border border-amber-200/25 shadow-[0_12px_36px_rgba(0,0,0,0.75)] p-1.5 grid grid-cols-3 gap-1">
        <MobileTabBtn
          active={tab === 'packs'}
          onClick={() => setTab('packs')}
          icon={<PackageOpen className="w-4 h-4" />}
          label={packsRemaining > 0 ? `Bustine (${packsRemaining})` : 'Bustine'}
        />
        <MobileTabBtn
          active={tab === 'album'}
          onClick={() => setTab('album')}
          icon={<BookOpen className="w-4 h-4" />}
          label={`Album ${unlockedIds.length}/${cards.length}`}
        />
        <MobileTabBtn
          active={tab === 'showcase'}
          onClick={() => setTab('showcase')}
          icon={<Sparkles className="w-4 h-4" />}
          label="Live & Top"
        />
      </nav>

      {/* Fullscreen Card Lightbox Modal */}
      {selectedCard && (
        <CardModal
          card={selectedCard}
          isFavorite={favoriteSet.has(selectedCard.id)}
          onToggleFavorite={() => toggleFavorite(selectedCard.id)}
          onClose={() => setSelectedCardId(null)}
          onPrev={
            selectedUnlockedIdx > 0
              ? () => setSelectedCardId(unlockedCardsOrdered[selectedUnlockedIdx - 1].id)
              : undefined
          }
          onNext={
            selectedUnlockedIdx >= 0 && selectedUnlockedIdx < unlockedCardsOrdered.length - 1
              ? () => setSelectedCardId(unlockedCardsOrdered[selectedUnlockedIdx + 1].id)
              : undefined
          }
        />
      )}
    </div>
  );
}

const NavPill: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}> = ({ active, onClick, icon, label, badge }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
      active
        ? 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] shadow'
        : 'text-amber-100/80 hover:text-white'
    }`}
  >
    {icon}
    <span>{label}</span>
    {badge && (
      <span
        className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
          active ? 'bg-[#26070f]/15 text-[#26070f]' : 'bg-amber-300/20 text-amber-200'
        }`}
      >
        {badge}
      </span>
    )}
  </button>
);

const MobileTabBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex flex-col items-center justify-center py-2 px-1 rounded-full text-[10px] font-bold transition-all ${
      active
        ? 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] shadow'
        : 'text-amber-100/75'
    }`}
  >
    {icon}
    <span className="mt-0.5 truncate max-w-full">{label}</span>
  </button>
);

const FilterChip: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({
  active,
  onClick,
  label,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
      active
        ? 'bg-amber-300 text-[#26070f] border-amber-200 shadow'
        : 'bg-white/[0.05] text-amber-100/75 border-white/10 hover:bg-white/10'
    }`}
  >
    {label}
  </button>
);

export default App;
