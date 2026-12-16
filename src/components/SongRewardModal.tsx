import React, { useEffect, useRef, useState } from 'react';
import { Download, Gift, Pause, Play, Sparkles, X } from 'lucide-react';
import { ChristmasSong } from '../utils/songs';
import { FestiveCard } from '../types';
import { festiveAudio } from '../utils/sounds';

interface SongRewardModalProps {
  song: ChristmasSong;
  source: 'pack' | 'slot';
  winningCard?: FestiveCard | null;
  onStartPreview?: () => void;
  onClose: () => void;
}

export const SongRewardModal: React.FC<SongRewardModalProps> = ({
  song,
  source,
  winningCard,
  onStartPreview,
  onClose,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(`./${song.file}`);
    audioRef.current = audio;
    const onEnded = () => setIsPlaying(false);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
    };
  }, [song.file]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      onStartPreview?.();
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleDownloadSong = () => {
    festiveAudio.playSleighJingle(0.11);
    const a = document.createElement('a');
    a.href = `./${song.file}`;
    a.download = `Samsonite_Natale2026_${song.id}.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-lg p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-[28px] p-5 text-center border-2 border-amber-300/70 bg-gradient-to-b from-[#4a0b1b] via-[#220710] to-[#0f1713] shadow-[0_0_55px_rgba(245,196,81,0.38)] animate-card-pop"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-100"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Reward Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] text-[10px] font-extrabold uppercase tracking-[0.18em] shadow">
          <Gift className="w-3.5 h-3.5" />
          {source === 'slot' ? 'Jackpot di Natale! 🎰' : 'Sorpresa Pacchetto! 🎁'}
        </div>

        <h2 className="mt-2.5 font-display text-2xl font-bold gold-text">
          {source === 'slot' ? '3 Foto Uguali!' : 'Hai completato il pacchetto!'}
        </h2>

        {/* Optional Live Winning Portrait on Slot Jackpot */}
        {winningCard && (
          <div className="mt-3 mx-auto w-36 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)] relative bg-black">
            {winningCard.liveVideo ? (
              <video
                src={`./${winningCard.liveVideo}`}
                poster={`./${winningCard.cardImage}`}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={`./${winningCard.cardImage}`}
                alt={winningCard.title}
                className="w-full h-full object-cover"
              />
            )}
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/70 text-[9px] font-extrabold text-amber-200 whitespace-nowrap">
              ✨ {winningCard.title}
            </span>
          </div>
        )}

        {/* Unlocked Christmas Song Gift Box */}
        <div className="mt-4 rounded-2xl p-3.5 bg-white/[0.06] border border-amber-200/30 text-left flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausa' : 'Ascolta'}
            className="shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#26070f] flex items-center justify-center shadow-lg active:scale-95 transition-transform"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Brano di Natale sbloccato
            </div>
            <p className="font-display text-base font-bold text-white truncate">
              {song.emoji} {song.title}
            </p>
            <p className="text-[11px] text-amber-100/70 truncate">
              {song.subtitle} · {song.duration}
            </p>
          </div>
        </div>

        {/* Download & Continue Buttons */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleDownloadSong}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm shadow-[0_8px_24px_rgba(245,196,81,0.4)] active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            Scarica Brano (.mp3)
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-bold"
          >
            Continua a giocare ✨
          </button>
        </div>
      </div>
    </div>
  );
};
