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
  Download,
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
type AlbumFilter = 'all' | 'legendary' | 'favorites';

const STORAGE_KEY = 'samsonite_natale_2026_v1';

interface SavedState {
  packs: string[][];
  openedPackCount: number;
  unlockedIds: string[];
  favoriteIds: string[];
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

        setPacks(buildBalancedPacks(enriched, 6));
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load manifest:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (cards.length === 0 || packs.length === 0) return;
    const state: SavedState = { packs, openedPackCount, unlockedIds, favoriteIds };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [cards.length, packs, openedPackCount, unlockedIds, favoriteIds]);

  useEffect(() => {
    festiveAudio.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [tab, showPackSummary]);

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const packsRemaining = Math.max(0, packs.length - openedPackCount);
  const nextPackSize = packs[openedPackCount]?.length ?? 6;
  const completionPct = cards.length > 0 ? Math.round((unlockedIds.length / cards.length) * 100) : 0;

  const toggleFavorite = (id: string) => {
    festiveAudio.playTap();
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const fireHolidayConfetti = (isLegendary: boolean) => {
    confetti({
      particleCount: isLegendary ? 85 : 40,
      spread: isLegendary ? 75 : 52,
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
    }, 420);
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
    setPacks(buildBalancedPacks(cards, 6));
    setOpenedPackCount(0);
    setUnlockedIds([]);
    setActivePackCards(null);
    setShowPackSummary(false);
    setTab('packs');
  };

  const filteredAlbumCards = useMemo(() => {
    return cards.filter((c) => {
      if (albumFilter === 'legendary') return c.rarity === 'legendary';
      if (albumFilter === 'favorites') return favoriteSet.has(c.id);
      return true;
    });
  }, [cards, albumFilter, favoriteSet]);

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

  // Hide floating bottom nav during focused card-by-card reveal so the photo gets maximum iPhone space!
  const hideBottomNav = Boolean(activePackCards && !showPackSummary);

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
    <div className={`min-h-screen festive-bg relative flex flex-col ${hideBottomNav ? 'pb-5' : 'pb-20 sm:pb-10'}`}>
      <Snowfall />

      {/* Slim Sticky Header */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#16060b]/80 border-b border-amber-200/10">
        <div className="max-w-5xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('packs');
              setActivePackCards(null);
            }}
            className="text-left focus:outline-none pt-0.5"
          >
            <FestiveLogo size="sm" showSubtitle={false} />
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden sm:flex items-center gap-1 bg-white/[0.05] p-1 rounded-full border border-white/10">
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
            />
          </nav>

          {/* Right: Sound Toggle only (keeps mobile header ultra-clean) */}
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-label={soundOn ? 'Disattiva suoni' : 'Attiva suoni'}
            className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/15 flex items-center justify-center text-amber-200 transition-colors"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 pt-3 sm:pt-6">
        {/* ================= TAB 1: BOOSTER PACK OPENER ================= */}
        {tab === 'packs' && (
          <section className="flex flex-col items-center">
            {/* Compact Progress Strip when idle */}
            {!activePackCards && (
              <div className="w-full max-w-xs text-center mb-4 sm:mb-6">
                <div className="hidden sm:block mb-3">
                  <FestiveLogo size="lg" showSubtitle={true} />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200/85 mb-1">
                  <span>🎄 Album Natale 2026</span>
                  <span>
                    {unlockedIds.length} / {cards.length}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-200 transition-all duration-500"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* State A: Active Pack Reveal */}
            {activePackCards ? (
              showPackSummary ? (
                <div className="w-full max-w-3xl flex flex-col items-center animate-card-pop">
                  <div className="w-full flex items-center justify-between gap-2 mb-3">
                    <h2 className="font-display text-lg sm:text-2xl font-bold gold-text">
                      +{activePackCards.length} nuove figurine ✨
                    </h2>
                    {packsRemaining > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActivePackCards(null);
                          setShowPackSummary(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-xs shadow-lg active:scale-95"
                      >
                        <PackageOpen className="w-3.5 h-3.5" />
                        Altra Bustina ({packsRemaining})
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 w-full">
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
                </div>
              ) : (
                /* Focused Full-Screen Card Reveal (Photo dominates iPhone!) */
                <div className="flex flex-col items-center w-full max-w-md">
                  {/* Minimal Dots & Grid Shortcut */}
                  <div className="flex items-center justify-between w-full max-w-[360px] mb-2.5 px-1">
                    <div className="flex items-center gap-1.5">
                      {activePackCards.map((c, idx) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setRevealIndex(idx);
                            festiveAudio.playCardReveal(c.rarity);
                          }}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === revealIndex
                              ? 'w-6 bg-amber-300'
                              : idx < revealIndex
                                ? 'w-2 bg-amber-300/50'
                                : 'w-2 bg-white/20'
                          }`}
                          aria-label={`Figurina ${idx + 1}`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPackSummary(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200/80 hover:text-amber-100"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Tutte
                    </button>
                  </div>

                  {/* Huge Full-Art Card */}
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

                  {/* Minimal Single Action Row below Card */}
                  <div className="mt-3.5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCardId(activePackCards[revealIndex].id)}
                      aria-label="Foto intera e download"
                      className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-center text-amber-100 active:scale-95"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleNextReveal}
                      className="inline-flex items-center gap-1.5 px-7 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-lg active:scale-95 transition-all"
                    >
                      <span>
                        {revealIndex + 1 < activePackCards.length
                          ? `Prossima (${revealIndex + 2}/${activePackCards.length})`
                          : 'Vedi tutte'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            ) : packsRemaining > 0 ? (
              /* State B: Ready-to-rip Booster Pack */
              <BoosterPack
                packsRemaining={packsRemaining}
                totalPacks={packs.length}
                cardsInNextPack={nextPackSize}
                isRipping={isRipping}
                onOpenPack={handleOpenPack}
              />
            ) : (
              /* State C: 100% Complete */
              <div className="max-w-md w-full rounded-3xl p-6 text-center bg-gradient-to-b from-amber-500/15 to-rose-950/40 border border-amber-300/40 shadow-2xl mt-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#290910] flex items-center justify-center shadow-lg">
                  <Trophy className="w-7 h-7" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold gold-text">
                  Album Completato! 👑
                </h2>
                <p className="mt-1.5 text-sm text-amber-100/80">
                  Hai sbloccato tutte le <strong>{cards.length} figurine</strong> della cena.
                </p>
                <div className="mt-5 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTab('album')}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-xs shadow-lg"
                  >
                    Vai all’Album
                  </button>
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-amber-100 text-xs font-bold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Rigioca
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================= TAB 2: COMPACT PHOTO-FIRST ALBUM ================= */}
        {tab === 'album' && (
          <section>
            {/* Slim 2-row Album Toolbar so photos start immediately near the top on iPhone */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <FilterChip
                  active={albumFilter === 'all'}
                  onClick={() => setAlbumFilter('all')}
                  label={`Tutte (${cards.length})`}
                />
                <FilterChip
                  active={albumFilter === 'legendary'}
                  onClick={() => setAlbumFilter('legendary')}
                  label="✨ Leggendarie"
                />
                <FilterChip
                  active={albumFilter === 'favorites'}
                  onClick={() => setAlbumFilter('favorites')}
                  label={`❤️ ${favoriteIds.length}`}
                />
              </div>

              {unlockedIds.length < cards.length ? (
                <button
                  type="button"
                  onClick={handleUnlockAll}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-300/15 hover:bg-amber-300/25 border border-amber-300/45 text-amber-200 text-[11px] font-extrabold active:scale-95"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Sblocca tutte
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  aria-label="Rigioca bustine"
                  className="shrink-0 w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-amber-100/75"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Album Grid */}
            {filteredAlbumCards.length === 0 ? (
              <div className="text-center py-14 px-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <p className="text-amber-100/75 text-sm">
                  {albumFilter === 'favorites'
                    ? 'Tocca ❤️ su una figurina per salvarla nei preferiti.'
                    : 'Nessuna figurina qui — apri una bustina!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
                {filteredAlbumCards.map((card) => {
                  const unlocked = unlockedSet.has(card.id);
                  if (!unlocked) {
                    const cfg = RARITY_CONFIG[card.rarity];
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setTab('packs')}
                        className="relative w-full aspect-[3/4] rounded-2xl border border-dashed border-amber-200/20 bg-white/[0.025] flex flex-col items-center justify-center p-3 text-center"
                      >
                        <span className="text-[11px] font-extrabold text-amber-200/45">
                          #{String(card.cardNumber).padStart(3, '0')}
                        </span>
                        <div className="my-2 w-9 h-9 rounded-full bg-white/[0.05] flex items-center justify-center text-amber-200/45">
                          {card.rarity === 'legendary' ? (
                            <Sparkles className="w-4 h-4 text-amber-300/70" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </div>
                        <span className="text-[10px] text-amber-100/45">
                          {card.rarity === 'legendary' ? 'LIVE ✨' : cfg.label}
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

        {/* ================= TAB 3: LIVE ANIMATED & FAVORITES ================= */}
        {tab === 'showcase' && (
          <section className="space-y-8">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-xl sm:text-2xl font-bold gold-text flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Leggendarie LIVE
                </h2>
                <span className="text-xs font-bold text-amber-200/75">
                  {legendaryCards.filter((c) => unlockedSet.has(c.id)).length}/{legendaryCards.length}
                </span>
              </div>

              <div className="flex gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar snap-x snap-mandatory">
                {legendaryCards.map((card) => {
                  const unlocked = unlockedSet.has(card.id);
                  if (!unlocked) {
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setTab('packs')}
                        className="snap-center shrink-0 w-[76vw] max-w-[300px] aspect-[3/4.08] rounded-[24px] border-2 border-dashed border-amber-300/35 bg-gradient-to-b from-amber-500/10 to-black/40 flex flex-col items-center justify-center p-6 text-center"
                      >
                        <Sparkles className="w-8 h-8 text-amber-300 mb-3" />
                        <p className="font-display text-lg font-bold text-amber-200">
                          LIVE #{String(card.cardNumber).padStart(3, '0')}
                        </p>
                        <p className="text-xs text-amber-100/60 mt-1.5">
                          Apri altre bustine per sbloccarla!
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

            {favoriteCards.length > 0 && (
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100 flex items-center gap-2 mb-3">
                  <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                  Preferite ({favoriteCards.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3.5">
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
              </div>
            )}
          </section>
        )}
      </main>

      {/* Slim Floating Bottom Navigation (hidden during focused card reveal!) */}
      {!hideBottomNav && (
        <nav className="sm:hidden fixed bottom-2.5 inset-x-4 z-40 rounded-full bg-[#1a070e]/92 backdrop-blur-xl border border-amber-200/25 shadow-[0_10px_30px_rgba(0,0,0,0.75)] p-1 grid grid-cols-3 gap-1">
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
            label="Live ✨"
          />
        </nav>
      )}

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
        className={`ml-0.5 px-1.5 rounded-full text-[10px] font-extrabold ${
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
    className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-full text-[10px] font-bold transition-all ${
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
    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
      active
        ? 'bg-amber-300 text-[#26070f] border-amber-200 shadow'
        : 'bg-white/[0.05] text-amber-100/75 border-white/10'
    }`}
  >
    {label}
  </button>
);

export default App;
