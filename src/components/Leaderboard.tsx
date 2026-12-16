import React from 'react';
import { Crown, Heart, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import { FestiveCard } from '../types';
import { festiveAudio } from '../utils/sounds';

interface LeaderboardProps {
  cards: FestiveCard[];
  likeCounts: Record<string, number>;
  favoriteSet: Set<string>;
  totalVotes: number;
  isSyncing: boolean;
  onRefresh: () => void;
  onToggleFavorite: (cardId: string) => void;
  onOpenCard: (card: FestiveCard) => void;
  onGoPlay: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  cards,
  likeCounts,
  favoriteSet,
  totalVotes,
  isSyncing,
  onRefresh,
  onToggleFavorite,
  onOpenCard,
  onGoPlay,
}) => {
  // Rank cards with >= 1 vote by highest likes (tie-breaker: qualityScore)
  const ranked = cards
    .filter((c) => (likeCounts[c.id] || 0) > 0)
    .sort((a, b) => {
      const diff = (likeCounts[b.id] || 0) - (likeCounts[a.id] || 0);
      if (diff !== 0) return diff;
      return b.qualityScore - a.qualityScore;
    });

  const podium = [ranked[1], ranked[0], ranked[2]]; // 2nd (left), 1st (center), 3rd (right)
  const rest = ranked.slice(3, 30);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-4 px-1">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold gold-text flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-300" />
            Classifica della Cena
          </h1>
          <p className="text-xs text-amber-100/70 mt-0.5">
            {totalVotes > 0
              ? `${totalVotes} ${totalVotes === 1 ? 'voto totale' : 'voti totali'} dai colleghi · Aggiornata in tempo reale`
              : 'Metti ❤️ alle tue foto preferite per votare il podio!'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            festiveAudio.playTap();
            onRefresh();
          }}
          disabled={isSyncing}
          aria-label="Aggiorna classifica"
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-amber-200/25 text-xs font-bold text-amber-100 active:scale-95"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="hidden xs:inline">Aggiorna</span>
        </button>
      </div>

      {/* Empty State before first vote */}
      {ranked.length === 0 ? (
        <div className="rounded-3xl p-7 text-center bg-white/[0.04] border border-amber-200/20">
          <div className="w-14 h-14 mx-auto rounded-full bg-rose-500/15 border border-rose-300/35 flex items-center justify-center text-rose-400">
            <Heart className="w-7 h-7 fill-rose-500/30" />
          </div>
          <h2 className="mt-3 font-display text-xl font-bold gold-text">
            Il Podio aspetta il primo voto!
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-amber-100/75 max-w-sm mx-auto leading-relaxed">
            Tocca il <strong>❤️</strong> sulle foto che preferisci nelle Bustine o nell’Album: i voti di tutti i colleghi compaiono subito qui!
          </p>
          <button
            type="button"
            onClick={onGoPlay}
            className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-xs sm:text-sm shadow-lg active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            Vai a votare le foto!
          </button>
        </div>
      ) : (
        <>
          {/* Festive Top 3 Podium */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end mb-6 pt-3">
            {podium.map((card, slotIdx) => {
              // slotIdx 0 = 2nd, 1 = 1st, 2 = 3rd
              const rankNum = slotIdx === 1 ? 1 : slotIdx === 0 ? 2 : 3;
              if (!card) {
                return (
                  <div
                    key={rankNum}
                    className={`rounded-2xl border border-dashed border-amber-200/15 bg-white/[0.02] flex flex-col items-center justify-center p-3 text-center ${
                      rankNum === 1 ? 'h-48 sm:h-60' : 'h-40 sm:h-52'
                    }`}
                  >
                    <span className="text-lg opacity-45">
                      {rankNum === 2 ? '🥈' : '🥉'}
                    </span>
                    <span className="text-[10px] text-amber-100/40 mt-1">
                      In attesa di voti
                    </span>
                  </div>
                );
              }

              const votes = likeCounts[card.id] || 0;
              const isFav = favoriteSet.has(card.id);
              const isFirst = rankNum === 1;
              const medal = rankNum === 1 ? '🥇' : rankNum === 2 ? '🥈' : '🥉';
              const borderStyle =
                rankNum === 1
                  ? 'border-2 border-yellow-300 shadow-[0_0_30px_rgba(251,191,36,0.45)]'
                  : rankNum === 2
                    ? 'border-2 border-slate-300/75 shadow-[0_0_18px_rgba(203,213,225,0.2)]'
                    : 'border-2 border-amber-600/80 shadow-[0_0_18px_rgba(217,119,6,0.2)]';

              return (
                <div
                  key={card.id}
                  className={`flex flex-col items-center ${isFirst ? '-mt-4' : ''}`}
                >
                  {isFirst && (
                    <Crown className="w-6 h-6 text-amber-300 fill-amber-300/30 mb-1 animate-bounce drop-shadow" />
                  )}

                  <div
                    className={`relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-black ${borderStyle}`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenCard(card)}
                      className="w-full h-full block focus:outline-none"
                    >
                      <img
                        src={`./${card.cardImage}`}
                        alt={card.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
                    </button>

                    {/* Medal Pill */}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-black/70 backdrop-blur-sm text-xs font-extrabold">
                      {medal}
                    </span>

                    {/* Interactive Vote Pill */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(card.id);
                      }}
                      className={`absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-extrabold backdrop-blur-md border transition-all active:scale-90 ${
                        isFav
                          ? 'bg-rose-600 border-rose-300/70 text-white'
                          : 'bg-black/65 border-white/25 text-amber-100'
                      }`}
                    >
                      <Heart className={`w-3 h-3 ${isFav ? 'fill-current' : 'text-rose-400 fill-rose-400'}`} />
                      <span>{votes}</span>
                    </button>
                  </div>

                  <p className="mt-1.5 text-[11px] sm:text-xs font-bold text-amber-100 truncate max-w-full px-1">
                    {card.title}
                  </p>
                  <p className="text-[10px] text-amber-200/60">
                    #{String(card.cardNumber).padStart(3, '0')}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Remaining Ranked Cards List */}
          {rest.length > 0 && (
            <div className="space-y-2">
              {rest.map((card, i) => {
                const pos = i + 4;
                const votes = likeCounts[card.id] || 0;
                const isFav = favoriteSet.has(card.id);
                return (
                  <div
                    key={card.id}
                    className="rounded-2xl p-2.5 bg-white/[0.045] hover:bg-white/[0.075] border border-amber-200/15 flex items-center gap-3 transition-colors"
                  >
                    <span className="w-7 text-center text-xs font-extrabold text-amber-200/65 shrink-0">
                      #{pos}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenCard(card)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left focus:outline-none"
                    >
                      <img
                        src={`./${card.cardImage}`}
                        alt={card.title}
                        loading="lazy"
                        className="w-12 h-16 rounded-xl object-cover border border-amber-200/25 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-amber-50 truncate">
                          {card.title}
                        </p>
                        <p className="text-[11px] text-amber-200/65">
                          Figurina #{String(card.cardNumber).padStart(3, '0')} · Ore {card.timeFormatted}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(card.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all active:scale-90 ${
                        isFav
                          ? 'bg-rose-600 border-rose-300/70 text-white shadow'
                          : 'bg-white/[0.08] border-white/15 text-amber-100'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : 'text-rose-400 fill-rose-400'}`} />
                      <span>{votes}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
