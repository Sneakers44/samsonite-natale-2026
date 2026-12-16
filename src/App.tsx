import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  PackageOpen,
  BookOpen,
  Sparkles,
  Volume2,
  VolumeX,
  Lock,
  RotateCcw,
  ChevronRight,
  LayoutGrid,
  Trophy,
  Download,
  Gamepad2,
  ArrowLeft,
  HelpCircle,
  X,
} from 'lucide-react';
import { FestiveCard, RawCardManifest, RARITY_CONFIG } from './types';
import { buildBalancedPacks, enrichCards } from './utils/cardData';
import { festiveAudio } from './utils/sounds';
import { Snowfall } from './components/Snowfall';
import { FestiveLogo } from './components/FestiveLogo';
import { BoosterPack } from './components/BoosterPack';
import { HoloCard } from './components/HoloCard';
import { CardModal } from './components/CardModal';
import { GuideBanner } from './components/GuideBanner';
import { ChristmasSlot } from './components/ChristmasSlot';
import { SurpriseModal } from './components/SurpriseModal';
import { Leaderboard } from './components/Leaderboard';
import { GuideModal } from './components/GuideModal';

type View = 'home' | 'packs' | 'slot' | 'ranking' | 'album';
type AlbumFilter = 'all' | 'legendary' | 'favorites';

const STORAGE_KEY = 'samsonite_natale_2026_v3';
const VOTER_ID_KEY = 'samsonite_natale_2026_voter_id';
const GUIDE_SEEN_KEY = 'samsonite_natale_2026_guide_seen';
const LIKES_API_URL =
  typeof window !== 'undefined' && window.location.hostname.endsWith('netlify.app')
    ? '/api/likes'
    : 'https://samsonite-natale-2026.netlify.app/api/likes';

interface SavedState {
  packs: string[][];
  openedPackCount: number;
  unlockedIds: string[];
  favoriteIds: string[];
  jackpotsWon: number;
  rewardsCount: number;
}

function getOrCreateVoterId(): string {
  try {
    const existing = localStorage.getItem(VOTER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const fresh =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VOTER_ID_KEY, fresh);
    return fresh;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}

export function App() {
  const [cards, setCards] = useState<FestiveCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [voterId] = useState<string>(() => getOrCreateVoterId());

  const [packs, setPacks] = useState<string[][]>([]);
  const [openedPackCount, setOpenedPackCount] = useState(0);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [jackpotsWon, setJackpotsWon] = useState(0);
  const [rewardsCount, setRewardsCount] = useState(0);

  // Shared real-time company likes from Netlify Blobs (/api/likes)
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [totalVotes, setTotalVotes] = useState(0);
  const [isSyncingLikes, setIsSyncingLikes] = useState(false);

  const [view, setView] = useState<View>('home');
  const [albumFilter, setAlbumFilter] = useState<AlbumFilter>('all');
  const [soundOn, setSoundOn] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [showUnlockTeaser, setShowUnlockTeaser] = useState(false);

  // Active pack-opening reveal state
  const [isRipping, setIsRipping] = useState(false);
  const [activePackCards, setActivePackCards] = useState<FestiveCard[] | null>(null);
  const [revealIndex, setRevealIndex] = useState(0);
  const [packRewardClaimed, setPackRewardClaimed] = useState(false);
  const [showPackSummary, setShowPackSummary] = useState(false);

  // Fullscreen modals
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [surprisePopup, setSurprisePopup] = useState<{
    source: 'pack' | 'slot';
    featuredCard: FestiveCard;
    stripCards: FestiveCard[];
    rewardNumber: number;
  } | null>(null);

  const fetchSharedLikes = useCallback(async () => {
    setIsSyncingLikes(true);
    try {
      const res = await fetch(`${LIKES_API_URL}?voterId=${encodeURIComponent(voterId)}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const data = (await res.json()) as {
        counts?: Record<string, number>;
        myLikes?: string[];
        totalVotes?: number;
      };
      if (data.counts) {
        setLikeCounts(data.counts);
        setTotalVotes(data.totalVotes ?? Object.values(data.counts).reduce((a, b) => a + b, 0));
      }
      if (Array.isArray(data.myLikes) && data.myLikes.length > 0) {
        setFavoriteIds((prev) => Array.from(new Set([...prev, ...data.myLikes!])));
      }
    } catch {
      // Offline or local vite dev without Netlify Functions -> graceful local mode
    } finally {
      setIsSyncingLikes(false);
    }
  }, [voterId]);

  useEffect(() => {
    fetch('./cards_manifest.json')
      .then((r) => r.json())
      .then((rawCards: RawCardManifest[]) => {
        const enriched = enrichCards(rawCards);
        setCards(enriched);

        const validIds = new Set(enriched.map((c) => c.id));
        try {
          const savedRaw =
            localStorage.getItem(STORAGE_KEY) ||
            localStorage.getItem('samsonite_natale_2026_v2') ||
            localStorage.getItem('samsonite_natale_2026_v1');
          if (savedRaw) {
            const saved: Partial<SavedState> = JSON.parse(savedRaw);
            const savedCount = saved.packs?.reduce((acc, p) => acc + p.length, 0) || 0;
            if (savedCount === enriched.length && saved.packs) {
              setPacks(saved.packs);
              setOpenedPackCount(saved.openedPackCount || 0);
              setUnlockedIds((saved.unlockedIds || []).filter((id) => validIds.has(id)));
              const restoredFavs = (saved.favoriteIds || []).filter((id) => validIds.has(id));
              setFavoriteIds(restoredFavs);
              // Seed local fallback counts before network response arrives
              if (restoredFavs.length > 0) {
                const initCounts: Record<string, number> = {};
                restoredFavs.forEach((id) => (initCounts[id] = 1));
                setLikeCounts((prev) => (Object.keys(prev).length === 0 ? initCounts : prev));
                setTotalVotes((prev) => (prev === 0 ? restoredFavs.length : prev));
              }
              setJackpotsWon(saved.jackpotsWon || 0);
              setRewardsCount(saved.rewardsCount || 0);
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

    fetchSharedLikes();

    // Auto-show welcome guide once on first visit
    try {
      if (!localStorage.getItem(GUIDE_SEEN_KEY)) {
        setShowGuide(true);
        localStorage.setItem(GUIDE_SEEN_KEY, '1');
      }
    } catch {
      // Ignore storage errors
    }
  }, [fetchSharedLikes]);

  // Refresh shared leaderboard when opening Classifica tab
  useEffect(() => {
    if (view === 'ranking') {
      fetchSharedLikes();
    }
  }, [view, fetchSharedLikes]);

  useEffect(() => {
    if (cards.length === 0 || packs.length === 0) return;
    const state: SavedState = {
      packs,
      openedPackCount,
      unlockedIds,
      favoriteIds,
      jackpotsWon,
      rewardsCount,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [cards.length, packs, openedPackCount, unlockedIds, favoriteIds, jackpotsWon, rewardsCount]);

  useEffect(() => {
    festiveAudio.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view, showPackSummary]);

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const packsRemaining = Math.max(0, packs.length - openedPackCount);
  const nextPackSize = packs[openedPackCount]?.length ?? 6;
  const completionPct = cards.length > 0 ? Math.round((unlockedIds.length / cards.length) * 100) : 0;

  const navigateTo = (nextView: View) => {
    festiveAudio.playTap();
    if (nextView !== 'packs') {
      setActivePackCards(null);
      setShowPackSummary(false);
    }
    setView(nextView);
  };

  const toggleFavorite = (id: string) => {
    const adding = !favoriteIds.includes(id);
    festiveAudio.playFavorite(adding);

    // Optimistic instant UI update
    setFavoriteIds((prev) =>
      adding ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
    );
    setLikeCounts((prev) => {
      const nextCount = Math.max(0, (prev[id] || 0) + (adding ? 1 : -1));
      return { ...prev, [id]: nextCount };
    });
    setTotalVotes((prev) => Math.max(0, prev + (adding ? 1 : -1)));

    // Sync atomically to shared Netlify Blobs API
    fetch(LIKES_API_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ cardId: id, voterId, liked: adding }),
    })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) return null;
        return res.json();
      })
      .then((data: { counts?: Record<string, number>; totalVotes?: number } | null) => {
        if (data?.counts) {
          setLikeCounts(data.counts);
          setTotalVotes(data.totalVotes ?? Object.values(data.counts).reduce((a, b) => a + b, 0));
        }
      })
      .catch(() => {
        // Keep optimistic local count if offline
      });
  };

  const fireHolidayConfetti = (isBig: boolean) => {
    confetti({
      particleCount: isBig ? 90 : 42,
      spread: isBig ? 78 : 54,
      origin: { y: 0.62 },
      colors: isBig
        ? ['#ffe89e', '#f5bd42', '#ff4d6d', '#ffffff', '#38d39f']
        : ['#ffe599', '#e53955', '#ffffff'],
      disableForReducedMotion: true,
    });
  };

  const showSurprise = (
    source: 'pack' | 'slot',
    featuredCard: FestiveCard,
    stripCards: FestiveCard[]
  ) => {
    const nextNum = rewardsCount + 1;
    setRewardsCount(nextNum);
    festiveAudio.playGiftUnlock();
    fireHolidayConfetti(true);
    setSurprisePopup({ source, featuredCard, stripCards, rewardNumber: nextNum });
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
      setPackRewardClaimed(false);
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
      if (!packRewardClaimed) {
        setPackRewardClaimed(true);
        const starCard = activePackCards[activePackCards.length - 1];
        const top3 = [...activePackCards].slice(-3).reverse();
        if (starCard) showSurprise('pack', starCard, top3);
      }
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

  const handleSlotJackpot = (winningCard: FestiveCard) => {
    setJackpotsWon((j) => j + 1);
    setUnlockedIds((prev) => (prev.includes(winningCard.id) ? prev : [...prev, winningCard.id]));
    const others = cards
      .filter((c) => c.sourceFilename !== winningCard.sourceFilename)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    showSurprise('slot', winningCard, [winningCard, ...others]);
  };

  const handleUnlockAllClick = () => {
    festiveAudio.playNearMiss();
    setShowUnlockTeaser(true);
  };

  const handleResetProgress = () => {
    festiveAudio.playSleighJingle(0.1);
    setPacks(buildBalancedPacks(cards, 6));
    setOpenedPackCount(0);
    setUnlockedIds([]);
    setActivePackCards(null);
    setShowPackSummary(false);
    setView('packs');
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

  const hideBottomNav = Boolean(view === 'packs' && activePackCards && !showPackSummary);

  if (loading) {
    return (
      <div className="min-h-screen festive-bg flex flex-col items-center justify-center p-6 text-center">
        <FestiveLogo size="lg" />
        <p className="mt-6 text-sm text-amber-200/75 animate-pulse">
          Preparando la festa di Natale...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen festive-bg relative flex flex-col pb-16 sm:pb-12">
      <Snowfall />

      {/* Slim Sticky Header + Mobile Top Nav (keeps bottom-right completely clear!) */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#16060b]/85 border-b border-amber-200/10">
        <div className="max-w-5xl mx-auto px-3.5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {(view === 'packs' || view === 'slot') && !hideBottomNav && (
              <button
                type="button"
                onClick={() => navigateTo('home')}
                aria-label="Torna ai giochi"
                className="sm:hidden w-8 h-8 rounded-full bg-white/[0.07] border border-white/15 flex items-center justify-center text-amber-200"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-left focus:outline-none pt-0.5"
            >
              <FestiveLogo size="sm" showSubtitle={false} />
            </button>
          </div>

          {/* Desktop Center Navigation */}
          <nav className="hidden sm:flex items-center gap-1 bg-white/[0.05] p-1 rounded-full border border-white/10">
            <NavPill
              active={view === 'home'}
              onClick={() => navigateTo('home')}
              icon={<Gamepad2 className="w-4 h-4" />}
              label="Giochi"
            />
            <NavPill
              active={view === 'packs'}
              onClick={() => navigateTo('packs')}
              icon={<PackageOpen className="w-4 h-4" />}
              label="Bustine"
              badge={packsRemaining > 0 ? String(packsRemaining) : undefined}
            />
            <NavPill
              active={view === 'slot'}
              onClick={() => navigateTo('slot')}
              icon={<Sparkles className="w-4 h-4" />}
              label="Slot Natale"
            />
            <NavPill
              active={view === 'ranking'}
              onClick={() => navigateTo('ranking')}
              icon={<Trophy className="w-4 h-4" />}
              label="Classifica"
              badge={totalVotes > 0 ? `${totalVotes}❤️` : undefined}
            />
            <NavPill
              active={view === 'album'}
              onClick={() => navigateTo('album')}
              icon={<BookOpen className="w-4 h-4" />}
              label={`Album (${unlockedIds.length}/${cards.length})`}
            />
          </nav>

          {/* Right: Guide (?) + SFX Toggle */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                festiveAudio.playTap();
                setShowGuide(true);
              }}
              aria-label="Guida: come funziona l'app"
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-white/[0.07] hover:bg-white/15 border border-amber-200/25 text-[11px] font-bold text-amber-200 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Guida</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                festiveAudio.enabled = next;
                if (next) festiveAudio.playSleighJingle(0.11);
              }}
              aria-label={soundOn ? 'Disattiva effetti sonori' : 'Attiva effetti sonori'}
              className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/15 flex items-center justify-center text-amber-200 transition-colors"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
            </button>
          </div>
        </div>

        {/* Sleek Mobile Top Tab Strip (hidden during focused pack card reveal) */}
        {!hideBottomNav && (
          <nav className="sm:hidden max-w-5xl mx-auto px-3 pb-2">
            <div className="rounded-full bg-white/[0.06] border border-amber-200/20 p-1 grid grid-cols-4 gap-1">
              <MobileTabBtn
                active={view === 'home' || view === 'packs'}
                onClick={() => navigateTo('home')}
                icon={<Gamepad2 className="w-3.5 h-3.5" />}
                label="Giochi"
              />
              <MobileTabBtn
                active={view === 'slot'}
                onClick={() => navigateTo('slot')}
                icon={<Sparkles className="w-3.5 h-3.5" />}
                label="Slot"
              />
              <MobileTabBtn
                active={view === 'ranking'}
                onClick={() => navigateTo('ranking')}
                icon={<Trophy className="w-3.5 h-3.5" />}
                label="Podio"
              />
              <MobileTabBtn
                active={view === 'album'}
                onClick={() => navigateTo('album')}
                icon={<BookOpen className="w-3.5 h-3.5" />}
                label={`Album ${unlockedIds.length}`}
              />
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 pt-3 sm:pt-6">
        {/* ================= VIEW 0: FESTIVE GAME SELECTOR HUB ================= */}
        {view === 'home' && (
          <section className="max-w-2xl mx-auto flex flex-col items-center">
            <div className="text-center mb-3.5 sm:mb-4">
              <div className="pt-1">
                <FestiveLogo size="lg" showSubtitle={true} />
              </div>

              {/* Crystal-clear 3-step Welcome Box right on Home */}
              <div className="mt-3 rounded-2xl px-3.5 py-3 bg-white/[0.055] border border-amber-300/30 text-left space-y-1.5 shadow-lg">
                <p className="text-[11px] sm:text-xs text-amber-100/95 leading-snug">
                  <span className="mr-1.5">📦</span>
                  Per <strong>vedere tutte le {cards.length} foto</strong> della serata è necessario <strong>aprire tutte le {packs.length} bustine</strong> di figurine!
                </p>
                <p className="text-[11px] sm:text-xs text-amber-100/95 leading-snug">
                  <span className="mr-1.5">❤️</span>
                  <strong>Vota le tue foto preferite</strong> toccando il cuoricino su ogni figurina.
                </p>
                <p className="text-[11px] sm:text-xs text-amber-100/95 leading-snug">
                  <span className="mr-1.5">🏆</span>
                  Scopri il <strong>Podio nella Classifica</strong> delle foto più votate da tutti i colleghi!
                </p>
              </div>
            </div>

            {/* 2 Big Irresistible Christmas Game Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {/* Game 1: Figurine Live Booster Packs */}
              <button
                type="button"
                onClick={() => {
                  festiveAudio.playSleighJingle(0.1);
                  navigateTo('packs');
                }}
                className="group relative overflow-hidden rounded-[24px] p-4 sm:p-5 text-left border-2 border-amber-300/50 bg-gradient-to-br from-[#781026] via-[#410715] to-[#1a050b] shadow-[0_16px_38px_rgba(0,0,0,0.6)] hover:border-amber-200 active:scale-[0.985] transition-all"
              >
                <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-amber-300/15 blur-2xl pointer-events-none" />
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-[#26070f] text-xl shadow-lg group-hover:scale-105 transition-transform">
                    📦
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/40 border border-amber-300/35 text-[10px] font-extrabold text-amber-200">
                    {unlockedIds.length}/{cards.length} foto
                  </span>
                </div>

                <h2 className="mt-3 font-display text-lg sm:text-xl font-bold gold-text">
                  Bustine di Figurine Live
                </h2>
                <p className="mt-1 text-xs text-amber-100/80 leading-relaxed">
                  <strong>Apri tutte le {packs.length} bustine</strong> per sbloccare tutte le <strong>{cards.length} foto vive</strong> della serata, votarle con ❤️ e creare Cartoline o Photobooth HD!
                </p>

                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 group-hover:translate-x-1 transition-transform">
                  <span>Gioca alle Bustine</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>

              {/* Game 2: Samsonite Christmas Slot Machine */}
              <button
                type="button"
                onClick={() => {
                  festiveAudio.playSleighJingle(0.1);
                  navigateTo('slot');
                }}
                className="group relative overflow-hidden rounded-[24px] p-4 sm:p-5 text-left border-2 border-emerald-400/45 bg-gradient-to-br from-[#0e4230] via-[#09271d] to-[#190910] shadow-[0_16px_38px_rgba(0,0,0,0.6)] hover:border-amber-200 active:scale-[0.985] transition-all"
              >
                <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-emerald-300/15 blur-2xl pointer-events-none" />
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-400 to-red-600 text-white text-xl shadow-lg group-hover:scale-105 transition-transform border border-amber-200/50">
                    🎰
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/40 border border-emerald-300/35 text-[10px] font-extrabold text-emerald-200">
                    🏆 {jackpotsWon} Jackpot
                  </span>
                </div>

                <h2 className="mt-3 font-display text-lg sm:text-xl font-bold gold-text">
                  Slot di Natale Samsonite
                </h2>
                <p className="mt-1 text-xs text-amber-100/80 leading-relaxed">
                  Tira la leva meccanica! Con <strong>3 foto uguali</strong> vinci la tua <strong>Cartolina di Auguri</strong> o <strong>Photobooth HD</strong> da condividere su WhatsApp!
                </p>

                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 group-hover:translate-x-1 transition-transform">
                  <span>Tira la Leva!</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            </div>

            {/* Compact Quick-Access Strip for Classifica & Album */}
            <div className="mt-3 grid grid-cols-2 gap-2.5 w-full">
              <button
                type="button"
                onClick={() => navigateTo('ranking')}
                className="rounded-2xl px-3.5 py-3 bg-white/[0.05] hover:bg-white/[0.09] border border-amber-300/25 flex items-center justify-between text-left"
              >
                <div>
                  <p className="text-xs font-extrabold text-amber-100">🏆 Classifica Live</p>
                  <p className="text-[10px] text-amber-200/70">
                    {totalVotes > 0 ? `${totalVotes} ❤️ voti aziendali` : 'Vota il podio ❤️'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-200/60" />
              </button>

              <button
                type="button"
                onClick={() => navigateTo('album')}
                className="rounded-2xl px-3.5 py-3 bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 flex items-center justify-between text-left"
              >
                <div>
                  <p className="text-xs font-extrabold text-amber-100">📖 Album Foto</p>
                  <p className="text-[10px] text-amber-200/70">
                    {unlockedIds.length}/{cards.length} sbloccate
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-200/60" />
              </button>
            </div>
          </section>
        )}

        {/* ================= VIEW 1: BOOSTER PACK OPENER ================= */}
        {view === 'packs' && (
          <section className="flex flex-col items-center">
            {!activePackCards && (
              <div className="w-full max-w-xs flex flex-col items-center mb-3.5 sm:mb-5 gap-2.5">
                <GuideBanner
                  text={
                    packsRemaining > 0
                      ? '👇 Tocca la bustina (o strappa in alto) e scorri tutte le 6 foto! 🎁'
                      : 'Hai aperto tutte le bustine! 🎉'
                  }
                  highlight={openedPackCount === 0}
                />
                <div className="w-full">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-amber-200/85 mb-1">
                    <span>🎄 Collezione</span>
                    <span>
                      {unlockedIds.length} / {cards.length} ({completionPct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-200 transition-all duration-500"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {activePackCards ? (
              showPackSummary ? (
                <div className="w-full max-w-3xl flex flex-col items-center animate-card-pop">
                  <div className="w-full flex items-center justify-between gap-2 mb-3">
                    <h2 className="font-display text-lg sm:text-2xl font-bold gold-text">
                      +{activePackCards.length} figurine sbloccate ✨
                    </h2>
                    {packsRemaining > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          festiveAudio.playTap();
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
                        likeCount={likeCounts[c.id] || 0}
                        onClick={() => {
                          festiveAudio.playTap();
                          setSelectedCardId(c.id);
                        }}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center w-full max-w-md">
                  <div className="mb-2">
                    <GuideBanner
                      text={
                        revealIndex + 1 < activePackCards.length
                          ? 'Scorri tutte le foto per Cartolina o Photobooth HD! 🎁'
                          : 'Ultima foto! Tocca per creare la tua sorpresa HD ✨'
                      }
                      highlight={revealIndex + 1 === activePackCards.length}
                      progress={{ current: revealIndex + 1, total: activePackCards.length }}
                    />
                  </div>

                  <div className="flex items-center justify-between w-full max-w-[360px] mb-2 px-1">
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
                      onClick={() => {
                        festiveAudio.playTap();
                        setShowPackSummary(true);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200/80 hover:text-amber-100"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Tutte
                    </button>
                  </div>

                  {activePackCards[revealIndex] && (
                    <div key={activePackCards[revealIndex].id} className="animate-card-pop">
                      <HoloCard
                        card={activePackCards[revealIndex]}
                        size="lg"
                        interactive={true}
                        playLive={true}
                        isNew={true}
                        isFavorite={favoriteSet.has(activePackCards[revealIndex].id)}
                        likeCount={likeCounts[activePackCards[revealIndex].id] || 0}
                        onToggleFavorite={(e) => {
                          e.stopPropagation();
                          toggleFavorite(activePackCards[revealIndex].id);
                        }}
                        onClick={handleNextReveal}
                      />
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        festiveAudio.playTap();
                        setSelectedCardId(activePackCards[revealIndex].id);
                      }}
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
                          : '🎁 Apri Sorpresa!'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            ) : packsRemaining > 0 ? (
              <BoosterPack
                packsRemaining={packsRemaining}
                totalPacks={packs.length}
                cardsInNextPack={nextPackSize}
                isRipping={isRipping}
                onOpenPack={handleOpenPack}
              />
            ) : (
              <div className="max-w-md w-full rounded-3xl p-6 text-center bg-gradient-to-b from-amber-500/15 to-rose-950/40 border border-amber-300/40 shadow-2xl mt-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#290910] flex items-center justify-center shadow-lg">
                  <Trophy className="w-7 h-7" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold gold-text">
                  Album Completato! 👑
                </h2>
                <p className="mt-1.5 text-sm text-amber-100/80">
                  Hai sbloccato tutte le <strong>{cards.length} figurine</strong> della cena!
                </p>
                <div className="mt-5 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigateTo('ranking')}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-xs shadow-lg"
                  >
                    Vedi la Classifica 🏆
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

        {/* ================= VIEW 2: CHRISTMAS SLOT MACHINE ================= */}
        {view === 'slot' && (
          <section className="pt-1">
            <ChristmasSlot
              cards={cards}
              jackpotsWon={jackpotsWon}
              onJackpot={handleSlotJackpot}
              onOpenCard={(card) => {
                festiveAudio.playTap();
                setUnlockedIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]));
                setSelectedCardId(card.id);
              }}
            />
          </section>
        )}

        {/* ================= VIEW 3: LIVE LEADERBOARD / PODIUM ================= */}
        {view === 'ranking' && (
          <section>
            <Leaderboard
              cards={cards}
              likeCounts={likeCounts}
              favoriteSet={favoriteSet}
              totalVotes={totalVotes}
              isSyncing={isSyncingLikes}
              onRefresh={fetchSharedLikes}
              onToggleFavorite={toggleFavorite}
              onOpenCard={(card) => {
                festiveAudio.playTap();
                setUnlockedIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]));
                setSelectedCardId(card.id);
              }}
              onGoPlay={() => navigateTo('album')}
            />
          </section>
        )}

        {/* ================= VIEW 4: COMPACT PHOTO-FIRST ALBUM ================= */}
        {view === 'album' && (
          <section>
            {/* Contextual Instruction Pill for Album */}
            <div className="flex justify-center mb-2.5">
              <GuideBanner
                text={
                  packsRemaining > 0
                    ? `📦 Apri tutte le bustine (${packsRemaining} rimaste) per sbloccare l’intero Album · Tocca una foto per votarla ❤️`
                    : '👑 Album completo! Tocca una foto per vederla Live, votarla ❤️ o scaricarla!'
                }
                highlight={unlockedIds.length === 0}
              />
            </div>

            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <FilterChip
                  active={albumFilter === 'all'}
                  onClick={() => {
                    festiveAudio.playTap();
                    setAlbumFilter('all');
                  }}
                  label={`Tutte (${cards.length})`}
                />
                <FilterChip
                  active={albumFilter === 'legendary'}
                  onClick={() => {
                    festiveAudio.playTap();
                    setAlbumFilter('legendary');
                  }}
                  label="✨ Leggendarie"
                />
                <FilterChip
                  active={albumFilter === 'favorites'}
                  onClick={() => {
                    festiveAudio.playTap();
                    setAlbumFilter('favorites');
                  }}
                  label={`❤️ ${favoriteIds.length}`}
                />
              </div>

              {unlockedIds.length < cards.length ? (
                <button
                  type="button"
                  onClick={handleUnlockAllClick}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-300/12 hover:bg-amber-300/20 border border-amber-300/40 text-amber-200/90 text-[11px] font-extrabold active:scale-95"
                >
                  <Lock className="w-3.5 h-3.5" />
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

            {filteredAlbumCards.length === 0 ? (
              <div className="text-center py-14 px-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <p className="text-amber-100/75 text-sm">
                  {albumFilter === 'favorites'
                    ? 'Tocca ❤️ su una figurina per votarla e salvarla qui!'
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
                        onClick={handleUnlockAllClick}
                        className="relative w-full aspect-[3/4] rounded-2xl border border-dashed border-amber-200/20 bg-white/[0.025] hover:bg-white/[0.05] flex flex-col items-center justify-center p-3 text-center transition-colors"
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
                        <span className="text-[10px] text-amber-100/45">{cfg.label}</span>
                      </button>
                    );
                  }

                  return (
                    <HoloCard
                      key={card.id}
                      card={card}
                      size="sm"
                      isFavorite={favoriteSet.has(card.id)}
                      likeCount={likeCounts[card.id] || 0}
                      onClick={() => {
                        festiveAudio.playTap();
                        setSelectedCardId(card.id);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Fullscreen Card Lightbox Modal */}
      {selectedCard && (
        <CardModal
          card={selectedCard}
          isFavorite={favoriteSet.has(selectedCard.id)}
          likeCount={likeCounts[selectedCard.id] || 0}
          onToggleFavorite={() => toggleFavorite(selectedCard.id)}
          onClose={() => setSelectedCardId(null)}
          onPrev={
            selectedUnlockedIdx > 0
              ? () => {
                  festiveAudio.playTap();
                  setSelectedCardId(unlockedCardsOrdered[selectedUnlockedIdx - 1].id);
                }
              : undefined
          }
          onNext={
            selectedUnlockedIdx >= 0 && selectedUnlockedIdx < unlockedCardsOrdered.length - 1
              ? () => {
                  festiveAudio.playTap();
                  setSelectedCardId(unlockedCardsOrdered[selectedUnlockedIdx + 1].id);
                }
              : undefined
          }
        />
      )}

      {/* Christmas Surprise / Slot Jackpot Modal (Cartolina + Photobooth Choice) */}
      {surprisePopup && (
        <SurpriseModal
          source={surprisePopup.source}
          featuredCard={surprisePopup.featuredCard}
          stripCards={surprisePopup.stripCards}
          rewardNumber={surprisePopup.rewardNumber}
          onClose={() => setSurprisePopup(null)}
        />
      )}

      {/* Interactive How-To Guide Modal */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Playful Teaser Modal when tapping "Sblocca tutte" or locked cards */}
      {showUnlockTeaser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          onClick={() => setShowUnlockTeaser(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[28px] p-6 text-center border-2 border-amber-300/60 bg-gradient-to-b from-[#4d0b1d] via-[#22060f] to-[#0f1814] shadow-[0_0_50px_rgba(245,196,81,0.32)] animate-card-pop"
          >
            <button
              type="button"
              onClick={() => setShowUnlockTeaser(false)}
              aria-label="Chiudi"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-100"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 mx-auto rounded-full bg-amber-300/15 border border-amber-300/45 flex items-center justify-center text-3xl">
              🎅
            </div>

            <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold gold-text">
              Niente sbirciate sotto l’albero!
            </h2>

            <p className="mt-2 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
              Per sbloccare tutte le <strong>{cards.length} foto</strong> dell’Album devi completare il gioco delle{' '}
              <strong className="text-amber-200">Bustine di Figurine Live</strong>!
            </p>

            <div className="mt-3 rounded-2xl px-3.5 py-2.5 bg-white/[0.06] border border-amber-200/20 text-xs text-amber-200 font-semibold">
              📦 Ti restano <strong>{packsRemaining}</strong> {packsRemaining === 1 ? 'bustina' : 'bustine'} da aprire ({unlockedIds.length}/{cards.length} sbloccate) — zero doppioni!
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowUnlockTeaser(false);
                  festiveAudio.playSleighJingle(0.1);
                  navigateTo('packs');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-lg active:scale-95 transition-all"
              >
                <PackageOpen className="w-4 h-4" />
                Vai alle Bustine! 📦
              </button>

              <button
                type="button"
                onClick={() => setShowUnlockTeaser(false)}
                className="w-full py-2 rounded-full bg-white/10 hover:bg-white/15 text-amber-100/85 text-xs font-bold"
              >
                Torna all’Album
              </button>
            </div>
          </div>
        </div>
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
    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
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
    className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-full text-[10px] font-extrabold transition-all ${
      active
        ? 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] shadow'
        : 'text-amber-100/80'
    }`}
  >
    {icon}
    <span className="truncate max-w-full">{label}</span>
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
