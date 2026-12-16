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
  likeCount?: number;
  onToggleFavorite: () => void;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const CardModal: React.FC<CardModalProps> = ({
  card,
  isFavorite,
  likeCount = 0,
  onToggleFavorite,
  onClose,
  onPrev,
  onNext,
}) => {
  const [viewMode, setViewMode] = useState<'card' | 'original'>('card');
  const swipeStartRef = React.useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) {
      swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipeStartRef.current || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
    const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx > 0 && onPrev) onPrev();
      if (dx < 0 && onNext) onNext();
    }
  };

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
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/92 backdrop-blur-lg px-3 py-3 sm:p-5 overflow-hidden"
      onClick={onClose}
    >
      {/* Slim Top Controls */}
      <div
        className="w-full max-w-lg flex items-center justify-between gap-2 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inline-flex rounded-full bg-white/10 p-0.5 border border-white/15">
          <button
            type="button"
            onClick={() => setViewMode('card')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === 'card'
                ? 'bg-amber-300 text-[#24070e] shadow'
                : 'text-amber-100/80 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Figurina
          </button>
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === 'original'
                ? 'bg-amber-300 text-[#24070e] shadow'
                : 'text-amber-100/80 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Originale
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Maximized Photo Center Stage (supports left/right swipe on mobile) */}
      <div
        className="relative flex-1 flex items-center justify-center w-full max-w-2xl my-2 min-h-0"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {onPrev && (
          <button
            type="button"
            onClick={onPrev}
            aria-label="Precedente"
            className="hidden sm:flex absolute left-1 z-30 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 items-center justify-center text-white backdrop-blur-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {viewMode === 'card' ? (
          <HoloCard
            card={card}
            size="lg"
            interactive={true}
            playLive={true}
            isFavorite={isFavorite}
            likeCount={likeCount}
            onToggleFavorite={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          />
        ) : (
          <div className="w-full max-w-2xl rounded-2xl overflow-hidden border border-amber-200/25 bg-black shadow-2xl">
            <img
              src={`./${card.fullImage}`}
              alt={`Foto completa — ${card.title}`}
              className="w-full max-h-[74vh] object-contain bg-black"
            />
          </div>
        )}

        {onNext && (
          <button
            type="button"
            onClick={onNext}
            aria-label="Successiva"
            className="hidden sm:flex absolute right-1 z-30 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 items-center justify-center text-white backdrop-blur-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Single Compact Bottom Action Row (cleared above bottom-right badge) */}
      <div
        className="w-full max-w-md flex items-center justify-center gap-2 shrink-0 pb-12 sm:pb-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label="Vota con cuore"
          className={`h-10 px-3 rounded-full flex items-center justify-center gap-1.5 border transition-all active:scale-90 shrink-0 ${
            isFavorite
              ? 'bg-rose-600 border-rose-300/60 text-white'
              : 'bg-white/10 border-white/20 text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          {likeCount > 0 && <span className="text-xs font-extrabold">{likeCount}</span>}
        </button>

        <button
          type="button"
          onClick={() =>
            triggerDownload(card.fullImage, `Samsonite_Natale2026_${card.id}_Originale.jpg`)
          }
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] text-xs font-extrabold shadow-lg active:scale-95 transition-all"
        >
          <Download className="w-4 h-4" />
          Scarica Originale
        </button>

        <button
          type="button"
          onClick={() =>
            triggerDownload(card.cardImage, `Samsonite_Natale2026_${card.id}_Ritratto.jpg`)
          }
          className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-amber-200/30 text-amber-100 text-xs font-bold active:scale-95 transition-all shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          3:4
        </button>
      </div>
    </div>
  );
};
