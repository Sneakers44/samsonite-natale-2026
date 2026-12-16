import React from 'react';
import { Loader2, Pause, Play, Radio } from 'lucide-react';
import { festiveAudio } from '../utils/sounds';

export interface RadioStation {
  id: string;
  name: string;
  shortName: string;
  emoji: string;
  desc: string;
  streamUrl: string;
}

export const CHRISTMAS_STATIONS: RadioStation[] = [
  {
    id: 'hits',
    name: 'Hit di Natale',
    shortName: 'Hit 🎄',
    emoji: '🎄',
    desc: 'I grandi successi di Natale in diretta',
    streamUrl: 'https://christmasfm.cdnstream1.com/2547_128.mp3',
  },
  {
    id: 'classics',
    name: 'Classici d’Oro',
    shortName: 'Classici 🥂',
    emoji: '🥂',
    desc: 'Sinatra, crooner & vintage natalizio',
    streamUrl: 'https://christmasfm.cdnstream1.com/2550_128.mp3',
  },
  {
    id: 'classical',
    name: 'Atmosfera Elegante',
    shortName: 'Elegante 🎻',
    emoji: '🎻',
    desc: 'Musica natalizia classica e soffusa',
    streamUrl: 'https://christmasfm.cdnstream1.com/2549_128.mp3',
  },
];

interface RadioPlayerProps {
  stationIndex: number;
  isPlaying: boolean;
  isBuffering: boolean;
  errorMsg: string | null;
  onTogglePlay: () => void;
  onSelectStation: (index: number) => void;
}

/**
 * Audio-only Christmas Web Radio player on the Home Game Hub.
 * Zero video — keeps playing seamlessly across all games & pages!
 */
export const RadioPlayer: React.FC<RadioPlayerProps> = ({
  stationIndex,
  isPlaying,
  isBuffering,
  errorMsg,
  onTogglePlay,
  onSelectStation,
}) => {
  const station = CHRISTMAS_STATIONS[stationIndex] || CHRISTMAS_STATIONS[0];

  return (
    <div
      className={`w-full rounded-2xl p-3 border backdrop-blur-md transition-all ${
        isPlaying
          ? 'bg-gradient-to-r from-amber-500/20 via-rose-900/45 to-emerald-950/45 border-amber-300/60 shadow-[0_0_26px_rgba(251,191,36,0.22)]'
          : 'bg-white/[0.06] border-amber-200/25'
      }`}
    >
      {/* Top Compact Row: Play/Pause + Live Station Info */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Metti in pausa Radio Natale' : 'Avvia Radio Natale'}
          className="shrink-0 w-11 h-11 rounded-full bg-gradient-to-br from-amber-300 via-yellow-200 to-amber-500 text-[#26070f] flex items-center justify-center shadow-[0_4px_16px_rgba(245,196,81,0.45)] active:scale-90 transition-transform"
        >
          {isBuffering ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        <div className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.15em] text-amber-300">
            <Radio className="w-3.5 h-3.5" />
            <span>Radio Natale · Solo Audio</span>
            {isPlaying && !isBuffering && (
              <span className="inline-flex items-end gap-[2px] h-2.5 ml-1" aria-hidden="true">
                <span className="w-[2px] h-full bg-amber-300 rounded-full animate-bounce" style={{ animationDuration: '0.6s' }} />
                <span className="w-[2px] h-1.5 bg-amber-200 rounded-full animate-bounce" style={{ animationDuration: '0.48s', animationDelay: '0.15s' }} />
                <span className="w-[2px] h-2 bg-amber-300 rounded-full animate-bounce" style={{ animationDuration: '0.72s', animationDelay: '0.3s' }} />
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm font-bold text-amber-50 truncate leading-tight mt-0.5">
            {station.emoji} {station.name}
          </p>
          <p className="text-[10px] text-amber-100/65 truncate">
            {errorMsg || (isBuffering ? 'Connessione alla radio...' : station.desc)}
          </p>
        </div>
      </div>

      {/* Slim 3-Channel Selector Pills */}
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {CHRISTMAS_STATIONS.map((st, idx) => {
          const active = idx === stationIndex;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                festiveAudio.playTap();
                onSelectStation(idx);
              }}
              className={`py-1.5 px-2 rounded-full text-[11px] font-bold transition-all truncate ${
                active
                  ? 'bg-amber-300 text-[#26070f] shadow'
                  : 'bg-white/[0.06] text-amber-100/75 hover:bg-white/12'
              }`}
            >
              {st.shortName}
            </button>
          );
        })}
      </div>
    </div>
  );
};
