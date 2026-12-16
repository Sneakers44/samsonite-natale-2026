import React, { useEffect, useState } from 'react';
import {
  Download,
  Gift,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { FestiveCard } from '../types';
import { festiveAudio } from '../utils/sounds';
import {
  AWARD_PRESETS,
  generateHolidayPostcard,
  generatePhotoboothStrip,
} from '../utils/cardGenerator';

interface SurpriseModalProps {
  source: 'pack' | 'slot';
  featuredCard: FestiveCard;
  stripCards: FestiveCard[];
  rewardNumber: number;
  onClose: () => void;
}

export const SurpriseModal: React.FC<SurpriseModalProps> = ({
  source,
  featuredCard,
  stripCards,
  rewardNumber,
  onClose,
}) => {
  // Default to Cartolina on Slot Jackpot, Photobooth on Pack Complete — user can switch freely!
  const [mode, setMode] = useState<'postcard' | 'photobooth'>(
    source === 'slot' ? 'postcard' : 'photobooth'
  );
  const [awardIdx, setAwardIdx] = useState(rewardNumber % AWARD_PRESETS.length);
  const [postcardUrl, setPostcardUrl] = useState<string | null>(null);
  const [photoboothUrl, setPhotoboothUrl] = useState<string | null>(null);
  const [postcardFile, setPostcardFile] = useState<File | null>(null);
  const [photoboothFile, setPhotoboothFile] = useState<File | null>(null);
  const [rendering, setRendering] = useState(true);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const dataUrlToFile = (dataUrl: string, name: string): File => {
    const [meta, b64] = dataUrl.split(',');
    const mime = meta.match(/:(.*?);/)?.[1] || 'image/png';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new File([bytes], name, { type: mime });
  };

  // Render Cartolina when award changes
  useEffect(() => {
    let cancelled = false;
    setRendering(true);
    generateHolidayPostcard(featuredCard, AWARD_PRESETS[awardIdx], source === 'slot')
      .then((url) => {
        if (!cancelled) {
          setPostcardUrl(url);
          const f = dataUrlToFile(url, `Samsonite_Cartolina_Natale2026_${featuredCard.id}.png`);
          setPostcardFile(f);
          if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [f] })) {
            setCanNativeShare(true);
          }
          setRendering(false);
        }
      })
      .catch(() => {
        if (!cancelled) setRendering(false);
      });
    return () => {
      cancelled = true;
    };
  }, [featuredCard, awardIdx, source]);

  // Render Photobooth strip once
  useEffect(() => {
    let cancelled = false;
    generatePhotoboothStrip(stripCards)
      .then((url) => {
        if (!cancelled) {
          setPhotoboothUrl(url);
          const f = dataUrlToFile(url, `Samsonite_Photobooth_Natale2026_${featuredCard.id}.png`);
          setPhotoboothFile(f);
          if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [f] })) {
            setCanNativeShare(true);
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [stripCards, featuredCard.id]);

  const activeDataUrl = mode === 'postcard' ? postcardUrl : photoboothUrl;
  const activeFile = mode === 'postcard' ? postcardFile : photoboothFile;
  const fileName =
    mode === 'postcard'
      ? `Samsonite_Cartolina_Natale2026_${featuredCard.id}.png`
      : `Samsonite_Photobooth_Natale2026_${featuredCard.id}.png`;

  const handleDownload = () => {
    if (!activeDataUrl) return;
    festiveAudio.playSleighJingle(0.11);
    const a = document.createElement('a');
    a.href = activeDataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShare = async () => {
    if (!activeFile) return handleDownload();
    festiveAudio.playSleighJingle(0.11);
    try {
      if (navigator.canShare?.({ files: [activeFile] })) {
        await navigator.share({
          files: [activeFile],
          title: 'Samsonite Natale 2026 🎄',
        });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
    handleDownload();
  };

  const cycleAward = () => {
    festiveAudio.playTap();
    setAwardIdx((i) => (i + 1) % AWARD_PRESETS.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/92 backdrop-blur-lg px-3 py-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      {/* Top Bar: Prize Badge + Mode Switcher + Close */}
      <div
        className="w-full max-w-md flex flex-col items-center gap-2 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] text-[10px] font-extrabold uppercase tracking-[0.15em] shadow">
            <Gift className="w-3.5 h-3.5" />
            {source === 'slot' ? 'Jackpot! Scegli il Premio 🎰' : 'Sorpresa Sbloccata! 🎁'}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Option Prize Switcher: Cartolina vs Photobooth */}
        <div className="w-full grid grid-cols-2 gap-1.5 rounded-full bg-white/10 p-1 border border-amber-200/25">
          <button
            type="button"
            onClick={() => {
              festiveAudio.playTap();
              setMode('postcard');
            }}
            className={`py-2 px-3 rounded-full text-xs font-extrabold transition-all ${
              mode === 'postcard'
                ? 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] shadow'
                : 'text-amber-100/80 hover:text-white'
            }`}
          >
            🎄 Cartolina Auguri
          </button>
          <button
            type="button"
            onClick={() => {
              festiveAudio.playTap();
              setMode('photobooth');
            }}
            className={`py-2 px-3 rounded-full text-xs font-extrabold transition-all ${
              mode === 'photobooth'
                ? 'bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] shadow'
                : 'text-amber-100/80 hover:text-white'
            }`}
          >
            📸 Photobooth 3 Foto
          </button>
        </div>
      </div>

      {/* Center Live Preview of Generated HD Image */}
      <div
        className="flex-1 flex flex-col items-center justify-center w-full max-w-md my-2.5 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {activeDataUrl ? (
          <img
            src={activeDataUrl}
            alt={mode === 'postcard' ? 'Cartolina di Natale Samsonite' : 'Striscia Photobooth di Natale'}
            className="max-h-[60vh] sm:max-h-[64vh] w-auto rounded-2xl border border-amber-300/50 shadow-[0_14px_45px_rgba(245,196,81,0.3)] object-contain animate-card-pop"
          />
        ) : (
          <div className="w-56 h-80 rounded-2xl bg-white/[0.06] border border-amber-200/25 flex flex-col items-center justify-center gap-2 text-amber-200/80">
            <Sparkles className="w-7 h-7 animate-spin" />
            <span className="text-xs font-bold">Creazione HD in corso...</span>
          </div>
        )}

        {/* Quick Award Phrase Cycler for Cartolina */}
        {mode === 'postcard' && (
          <button
            type="button"
            onClick={cycleAward}
            disabled={rendering}
            className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-amber-200/30 text-[11px] font-bold text-amber-200 active:scale-95 transition-all"
          >
            <RefreshCw className="w-3 h-3" />
            Cambia titolo / frase natalizia
          </button>
        )}
      </div>

      {/* Bottom Action Row: Share (WhatsApp/iPhone) + Direct Download */}
      <div
        className="w-full max-w-md flex items-center justify-center gap-2 shrink-0 pb-2"
        onClick={(e) => e.stopPropagation()}
      >
        {canNativeShare && (
          <button
            type="button"
            onClick={handleShare}
            disabled={!activeDataUrl}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            <Share2 className="w-4 h-4" />
            Salva in Foto / Condividi
          </button>
        )}

        <button
          type="button"
          onClick={handleDownload}
          disabled={!activeDataUrl}
          className={`${
            canNativeShare
              ? 'px-4 py-3 bg-white/12 hover:bg-white/20 border border-amber-200/35 text-amber-100'
              : 'flex-1 px-6 py-3 bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] shadow-lg'
          } inline-flex items-center justify-center gap-1.5 rounded-full font-extrabold text-xs sm:text-sm active:scale-95 transition-all disabled:opacity-50`}
        >
          <Download className="w-4 h-4" />
          Scarica PNG
        </button>
      </div>
    </div>
  );
};
