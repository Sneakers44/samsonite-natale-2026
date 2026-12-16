import React, { useRef, useState } from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';
import { FestiveLogo } from './FestiveLogo';

interface BoosterPackProps {
  packsRemaining: number;
  totalPacks: number;
  cardsInNextPack: number;
  isRipping: boolean;
  onOpenPack: () => void;
}

export const BoosterPack: React.FC<BoosterPackProps> = ({
  packsRemaining,
  totalPacks,
  cardsInNextPack,
  isRipping,
  onOpenPack,
}) => {
  const [dragProgress, setDragProgress] = useState(0);
  const startXRef = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  const handleStripStart = (clientX: number) => {
    if (isRipping) return;
    startXRef.current = clientX;
  };

  const handleStripMove = (clientX: number) => {
    if (startXRef.current === null || !stripRef.current || isRipping) return;
    const width = stripRef.current.getBoundingClientRect().width;
    const delta = Math.max(0, clientX - startXRef.current);
    const pct = Math.min(1, delta / (width * 0.62));
    setDragProgress(pct);
    if (pct >= 0.88) {
      startXRef.current = null;
      setDragProgress(0);
      onOpenPack();
    }
  };

  const handleStripEnd = () => {
    if (dragProgress > 0.55 && !isRipping) {
      onOpenPack();
    }
    startXRef.current = null;
    setDragProgress(0);
  };

  const packNumber = totalPacks - packsRemaining + 1;

  return (
    <div className="flex flex-col items-center">
      {/* Interactive Foil Booster Pack */}
      <div
        className={`relative w-[262px] sm:w-[292px] aspect-[3/4.55] select-none transition-transform duration-300 ${
          isRipping ? 'animate-pack-shake' : 'animate-pack-float'
        }`}
      >
        {/* Top Tear-Off Strip */}
        <div
          ref={stripRef}
          onMouseDown={(e) => handleStripStart(e.clientX)}
          onMouseMove={(e) => handleStripMove(e.clientX)}
          onMouseUp={handleStripEnd}
          onMouseLeave={handleStripEnd}
          onTouchStart={(e) => e.touches[0] && handleStripStart(e.touches[0].clientX)}
          onTouchMove={(e) => e.touches[0] && handleStripMove(e.touches[0].clientX)}
          onTouchEnd={handleStripEnd}
          onClick={onOpenPack}
          style={{
            transform: isRipping
              ? 'translateX(44px) translateY(-18px) rotate(12deg)'
              : `translateX(${dragProgress * 28}px) rotate(${dragProgress * 6}deg)`,
            opacity: isRipping ? 0 : 1,
          }}
          className="relative z-20 h-11 rounded-t-2xl pack-crimp border-x border-t border-amber-300/45 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing transition-all duration-200 overflow-hidden"
        >
          <div
            className="absolute inset-y-0 left-0 bg-amber-300/30 pointer-events-none"
            style={{ width: `${dragProgress * 100}%` }}
          />
          <span className="relative z-10 text-[10px] font-extrabold tracking-[0.2em] uppercase text-amber-100 drop-shadow">
            ✂️ Strappa qui
          </span>
          <ChevronRight className="relative z-10 w-4 h-4 text-amber-200 animate-pulse" />
        </div>

        {/* Perforation dashed tear line */}
        <div className="h-[2px] w-full border-b-2 border-dashed border-amber-200/55 relative z-20" />

        {/* Main Foil Pack Body */}
        <button
          type="button"
          onClick={onOpenPack}
          disabled={isRipping}
          className="pack-foil relative w-full h-[calc(100%-5.25rem)] overflow-hidden border-x border-amber-300/45 flex flex-col items-center justify-between px-5 py-6 text-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300/70"
        >
          {/* Decorative Ornate Gold Inner Frame */}
          <div className="absolute inset-3 rounded-xl border border-amber-300/35 pointer-events-none" />
          <div className="absolute inset-4 rounded-lg border border-amber-200/15 pointer-events-none" />

          {/* Top Pack Number Pill */}
          <div className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 border border-amber-300/40 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Bustina #{packNumber} di {totalPacks}
          </div>

          {/* Centerpiece Festive Samsonite Crest */}
          <div className="relative z-10 my-auto flex flex-col items-center">
            {/* Golden Starburst Halo behind logo */}
            <div className="absolute -inset-6 rounded-full bg-amber-300/15 blur-2xl pointer-events-none" />

            <FestiveLogo size="md" showSubtitle={false} />

            <div className="mt-4 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-amber-300/30 to-amber-500/20 border border-amber-200/45">
              <p className="font-display text-sm sm:text-base font-bold gold-text tracking-wide">
                Cena di Natale 2026
              </p>
            </div>

            <p className="mt-2.5 text-[11px] text-amber-100/80 max-w-[195px] leading-relaxed">
              Contiene <strong className="text-amber-200">{cardsInNextPack} figurine</strong> della serata — incluse carte <span className="text-amber-200 font-semibold">Live Animate ✨</span>
            </p>
          </div>

          {/* Bottom Christmas Wreath / Holly Emblem */}
          <div className="relative z-10 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200/80">
            <span>❄️</span>
            <span>Edizione Limitata</span>
            <span>🎄</span>
          </div>
        </button>

        {/* Bottom Foil Crimp */}
        <div className="h-9 rounded-b-2xl pack-crimp border-x border-b border-amber-300/45 flex items-center justify-center">
          <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-amber-100/75">
            0 Doppioni · 100% Ricordi
          </span>
        </div>
      </div>

      {/* Clear Accessible CTA Button below the pack */}
      <button
        type="button"
        onClick={onOpenPack}
        disabled={isRipping}
        className="mt-6 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm sm:text-base tracking-wide shadow-[0_10px_30px_rgba(245,196,81,0.4)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-60"
      >
        <Sparkles className="w-5 h-5" />
        <span>{isRipping ? 'Apertura in corso...' : 'Apri Bustina!'}</span>
      </button>

      <p className="mt-2.5 text-xs text-amber-100/55">
        Tocca la bustina o trascina la striscia dorata in alto
      </p>
    </div>
  );
};
