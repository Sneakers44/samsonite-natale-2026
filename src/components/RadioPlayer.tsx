import React from 'react';
import { Pause, Play, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { ChristmasSong } from '../utils/songs';

interface RadioPlayerProps {
  songs: ChristmasSong[];
  currentIndex: number;
  isPlaying: boolean;
  shuffleMode: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
}

/**
 * Sleek 1-row festive Radio Natale player for the Home Game Hub.
 * Music keeps playing in the background across all games & views!
 */
export const RadioPlayer: React.FC<RadioPlayerProps> = ({
  songs,
  currentIndex,
  isPlaying,
  shuffleMode,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleShuffle,
}) => {
  const current = songs[currentIndex];
  if (!current) return null;

  return (
    <div
      className={`w-full rounded-2xl px-3 py-2.5 border backdrop-blur-md transition-all flex items-center gap-2.5 ${
        isPlaying
          ? 'bg-gradient-to-r from-amber-500/20 via-rose-900/40 to-emerald-950/45 border-amber-300/60 shadow-[0_0_26px_rgba(251,191,36,0.22)]'
          : 'bg-white/[0.06] border-amber-200/25'
      }`}
    >
      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Metti in pausa Radio Natale' : 'Avvia Radio Natale'}
        className="shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 via-yellow-200 to-amber-500 text-[#26070f] flex items-center justify-center shadow-[0_4px_14px_rgba(245,196,81,0.45)] active:scale-90 transition-transform"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      {/* Track Info + Animated Equalizer */}
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300">
          <span>📻 Radio Natale</span>
          {isPlaying && (
            <span className="inline-flex items-end gap-[2px] h-2.5" aria-hidden="true">
              <span className="w-[2px] h-full bg-amber-300 rounded-full animate-bounce" style={{ animationDuration: '0.65s' }} />
              <span className="w-[2px] h-1.5 bg-amber-200 rounded-full animate-bounce" style={{ animationDuration: '0.5s', animationDelay: '0.15s' }} />
              <span className="w-[2px] h-2 bg-amber-300 rounded-full animate-bounce" style={{ animationDuration: '0.75s', animationDelay: '0.3s' }} />
            </span>
          )}
          <span className="text-amber-100/50 font-semibold ml-auto hidden xs:inline">
            {currentIndex + 1}/{songs.length}
          </span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-amber-50 truncate leading-tight mt-0.5">
          {current.emoji} {current.title}
        </p>
        <p className="text-[10px] text-amber-100/65 truncate">{current.subtitle}</p>
      </div>

      {/* Compact Transport Controls */}
      <div className="shrink-0 flex items-center gap-1">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Brano precedente"
          className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/15 flex items-center justify-center text-amber-100 active:scale-90"
        >
          <SkipBack className="w-3.5 h-3.5 fill-current" />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Brano successivo"
          className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/15 flex items-center justify-center text-amber-100 active:scale-90"
        >
          <SkipForward className="w-3.5 h-3.5 fill-current" />
        </button>
        <button
          type="button"
          onClick={onToggleShuffle}
          aria-label="Riproduzione casuale"
          className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-90 transition-colors ${
            shuffleMode
              ? 'bg-amber-300/25 text-amber-200 border border-amber-300/50'
              : 'bg-white/[0.06] text-amber-100/60 hover:text-amber-100'
          }`}
        >
          <Shuffle className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
