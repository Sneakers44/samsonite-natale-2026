import React, { useEffect, useRef, useState } from 'react';
import { Download, Gift, Lock, Music, Pause, Play } from 'lucide-react';
import { ChristmasSong } from '../utils/songs';
import { festiveAudio } from '../utils/sounds';

interface SongsJukeboxProps {
  songs: ChristmasSong[];
  unlockedSongIds: string[];
  onGoPlay: () => void;
  onStartPreview?: () => void;
}

export const SongsJukebox: React.FC<SongsJukeboxProps> = ({
  songs,
  unlockedSongIds,
  onGoPlay,
  onStartPreview,
}) => {
  const unlockedSet = new Set(unlockedSongIds);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const togglePlay = (song: ChristmasSong) => {
    if (playingId === song.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    onStartPreview?.();
    audioRef.current?.pause();
    const audio = new Audio(`./${song.file}`);
    audioRef.current = audio;
    audio.addEventListener('ended', () => setPlayingId(null));
    audio.play().then(() => setPlayingId(song.id)).catch(() => {});
  };

  const downloadSong = (song: ChristmasSong) => {
    festiveAudio.playSleighJingle(0.11);
    const a = document.createElement('a');
    a.href = `./${song.file}`;
    a.download = `Samsonite_Natale2026_${song.id}.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const unlockedCount = songs.filter((s) => unlockedSet.has(s.id)).length;

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-3 px-1">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold gold-text flex items-center gap-2">
            <Music className="w-5 h-5 text-amber-300" />
            Canzoni di Natale Regalo
          </h2>
          <p className="text-xs text-amber-100/70 mt-0.5">
            Completa i pacchetti di figurine o vinci alla Slot per sbloccarle e scaricarle!
          </p>
        </div>
        <span className="shrink-0 px-3 py-1 rounded-full bg-amber-300/15 border border-amber-300/40 text-xs font-extrabold text-amber-200">
          {unlockedCount}/{songs.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {songs.map((song, idx) => {
          const unlocked = unlockedSet.has(song.id);
          const isPlaying = playingId === song.id;

          if (!unlocked) {
            return (
              <button
                key={song.id}
                type="button"
                onClick={onGoPlay}
                className="w-full rounded-2xl p-3.5 bg-white/[0.03] hover:bg-white/[0.06] border border-dashed border-amber-200/25 flex items-center gap-3.5 text-left transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-amber-300/10 border border-amber-200/20 flex items-center justify-center text-amber-200/60 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-amber-100/65">
                    🎁 Regalo Musicale #{idx + 1}
                  </p>
                  <p className="text-[11px] text-amber-100/45 truncate">
                    Completa una bustina o fai Jackpot alla Slot per sbloccarlo!
                  </p>
                </div>
                <Gift className="w-4 h-4 text-amber-300/45 shrink-0" />
              </button>
            );
          }

          return (
            <div
              key={song.id}
              className={`rounded-2xl p-3.5 border flex items-center gap-3 transition-all ${
                isPlaying
                  ? 'bg-gradient-to-r from-amber-500/20 to-rose-900/35 border-amber-300/65 shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                  : 'bg-white/[0.06] border-amber-200/25'
              }`}
            >
              <button
                type="button"
                onClick={() => togglePlay(song)}
                aria-label={isPlaying ? 'Pausa' : 'Ascolta'}
                className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#26070f] flex items-center justify-center shadow shrink-0 active:scale-95"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <p className="font-display text-sm sm:text-base font-bold text-amber-50 truncate">
                  {song.emoji} {song.title}
                </p>
                <p className="text-[11px] text-amber-200/70 truncate">
                  {song.subtitle}
                  {song.duration ? ` · ${song.duration}` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => downloadSong(song)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-300/20 hover:bg-amber-300/30 border border-amber-300/50 text-amber-200 text-xs font-extrabold active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                MP3
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
