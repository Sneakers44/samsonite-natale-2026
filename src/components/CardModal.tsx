import React, { useEffect, useState } from 'react';
import {
  X,
  Download,
  Heart,
  Sparkles,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { FestiveCard } from '../types';
import { HoloCard } from './HoloCard';

interface CardModalProps {
  card: FestiveCard;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const CardModal: React.FC<CardModalProps> = ({
  card,
  isFavorite,
  onToggleFavorite,
  onClose,
  onPrev,
  onNext,
}) => {
  const [viewMode, setViewMode] = useState<'card' | 'original'>('card');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  const triggerDownload = (path: string, downloadName: string) => {
    const a = document.createElement('a');
    a.href = `./${path}`;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/88 backdrop-blur-lg p-4 overflow-y-auto"
      onClick={onClose}
    >
      {/* Top Close & Mode Toggle Bar */}
      <div
        className="w-full max-w-lg flex items-center justify-between gap-2 mb-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inline-flex rounded-full bg-white/10 p-1 border border-white/15">
          <button
            type="button"
            onClick={() => setViewMode('card')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === 'card'
                ? 'bg-amber-300 text-[#24070e] shadow'
                : 'text-amber-100/80 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Figurina 3D
          </button>
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === 'original'
                ? 'bg-amber-300 text-[#24070e] shadow'
                : 'text-amber-100/80 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Foto Intera
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Stage with Optional Prev / Next Arrows */}
      <div
        className="relative flex items-center justify-center w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {onPrev && (
          <button
            type="button"
            onClick={onPrev}
            aria-label="Precedente"
            className="hidden sm:flex absolute left-0 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 items-center justify-center text-white transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {viewMode === 'card' ? (
          <div className="flex flex-col items-center">
            <HoloCard
              card={card}
              size="lg"
              interactive={true}
              playLive={true}
              isFavorite={isFavorite}
              onToggleFavorite={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
            />
            <p className="mt-3 text-[11px] text-amber-100/55">
              Muovi il dito o il mouse sulla figurina per l’effetto olografico 3D ✨
            </p>
          </div>
        ) : (
          <div className="w-full max-w-xl rounded-2xl overflow-hidden border border-amber-200/30 bg-black shadow-2xl">
            <img
              src={`./${card.fullImage}`}
              alt={`Foto completa — ${card.title}`}
              className="w-full max-h-[65vh] object-contain bg-black"
            />
            <div className="px-4 py-3 bg-[#17080d] flex items-center justify-between text-xs text-amber-100/80">
              <span>
                Scatto originale completo · <strong>Ore {card.timeFormatted}</strong>
              </span>
              <span className="text-amber-300/90 font-semibold">Studio Enhanced ✨</span>
            </div>
          </div>
        )}

        {onNext && (
          <button
            type="button"
            onClick={onNext}
            aria-label="Successiva"
            className="hidden sm:flex absolute right-0 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 items-center justify-center text-white transition-all"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Action Bar: Favorite & Downloads */}
      <div
        className="mt-5 w-full max-w-md flex flex-wrap items-center justify-center gap-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onToggleFavorite}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold border transition-all active:scale-95 ${
            isFavorite
              ? 'bg-rose-600 border-rose-300/60 text-white shadow-[0_0_20px_rgba(225,29,72,0.5)]'
              : 'bg-white/10 border-white/20 text-white hover:bg-white/15'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          {isFavorite ? 'Nei Preferiti' : 'Preferita'}
        </button>

        <button
          type="button"
          onClick={() =>
            triggerDownload(card.fullImage, `Samsonite_Natale2026_${card.id}_Originale.jpg`)
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] text-xs font-extrabold shadow-lg hover:brightness-105 active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          Scarica Foto Intera
        </button>

        <button
          type="button"
          onClick={() =>
            triggerDownload(card.cardImage, `Samsonite_Natale2026_${card.id}_Ritratto.jpg`)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-amber-200/30 text-amber-100 text-xs font-bold active:scale-95 transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          Ritratto 3:4
        </button>
      </div>
    </div>
  );
};
