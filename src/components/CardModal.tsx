import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Download,
  Heart,
  Sparkles,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Share,
} from 'lucide-react';
import { FestiveCard } from '../types';
import { HoloCard } from './HoloCard';
import { festiveAudio } from '../utils/sounds';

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
  const [canShareFiles, setCanShareFiles] = useState(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  // Pre-fetched File objects so navigator.share() fires synchronously within iOS Safari's user gesture!
  const fullFileRef = useRef<File | null>(null);
  const portraitFileRef = useRef<File | null>(null);

  useEffect(() => {
    let cancelled = false;
    fullFileRef.current = null;
    portraitFileRef.current = null;

    const fullName = `Samsonite_Natale2026_${card.id}_Originale.jpg`;
    const portraitName = `Samsonite_Natale2026_${card.id}_Ritratto.jpg`;

    Promise.all([
      fetch(`./${card.fullImage}`).then((r) => r.blob()).catch(() => null),
      fetch(`./${card.cardImage}`).then((r) => r.blob()).catch(() => null),
    ]).then(([fullBlob, portBlob]) => {
      if (cancelled) return;
      if (fullBlob) {
        const f = new File([fullBlob], fullName, { type: 'image/jpeg' });
        fullFileRef.current = f;
        if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [f] })) {
          setCanShareFiles(true);
        }
      }
      if (portBlob) {
        portraitFileRef.current = new File([portBlob], portraitName, { type: 'image/jpeg' });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [card.id, card.fullImage, card.cardImage]);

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

  const fallbackDownload = (path: string, downloadName: string) => {
    const a = document.createElement('a');
    a.href = `./${path}`;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSavePhoto = async (kind: 'full' | 'portrait') => {
    festiveAudio.playSleighJingle(0.1);
    const path = kind === 'full' ? card.fullImage : card.cardImage;
    const downloadName =
      kind === 'full'
        ? `Samsonite_Natale2026_${card.id}_Originale.jpg`
        : `Samsonite_Natale2026_${card.id}_Ritratto.jpg`;

    const readyFile = kind === 'full' ? fullFileRef.current : portraitFileRef.current;

    // On iPhone/Android: open native Share Sheet -> 1 tap "Salva immagine" saves straight into Camera Roll!
    if (readyFile && typeof navigator !== 'undefined' && navigator.canShare?.({ files: [readyFile] })) {
      try {
        await navigator.share({
          files: [readyFile],
          title: `Samsonite Natale 2026 — ${card.title}`,
        });
        return;
      } catch (err) {
        // If user cancelled the share sheet, don't trigger fallback download
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    fallbackDownload(path, downloadName);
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

      {/* Single Compact Bottom Action Row */}
      <div
        className="w-full max-w-md flex flex-col items-center gap-1.5 shrink-0 pb-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-center gap-2 w-full">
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
            onClick={() => handleSavePhoto('full')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] text-xs font-extrabold shadow-lg active:scale-95 transition-all"
          >
            {canShareFiles ? <Share className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            {canShareFiles ? 'Salva in Foto' : 'Scarica Originale'}
          </button>

          <button
            type="button"
            onClick={() => handleSavePhoto('portrait')}
            className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-amber-200/30 text-amber-100 text-xs font-bold active:scale-95 transition-all shrink-0"
          >
            {canShareFiles ? <Share className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            3:4
          </button>
        </div>

        {canShareFiles && (
          <p className="text-[10px] text-amber-100/55">
            Tocca “Salva in Foto” → scegli <strong>Salva immagine</strong> per il Rullino 📱
          </p>
        )}
      </div>
    </div>
  );
};
