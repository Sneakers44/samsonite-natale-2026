import React, { useRef, useState } from 'react';
import { Heart, Sparkles, Play } from 'lucide-react';
import { FestiveCard, RARITY_CONFIG } from '../types';

interface HoloCardProps {
  card: FestiveCard;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  playLive?: boolean;
  isFavorite?: boolean;
  likeCount?: number;
  onToggleFavorite?: (e: React.MouseEvent) => void;
  onClick?: () => void;
  isNew?: boolean;
}

export const HoloCard: React.FC<HoloCardProps> = ({
  card,
  size = 'md',
  interactive = true,
  playLive = true,
  isFavorite = false,
  likeCount = 0,
  onToggleFavorite,
  onClick,
  isNew = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const cfg = RARITY_CONFIG[card.rarity];
  const isHolo = card.rarity === 'epic' || card.rarity === 'legendary';
  const isLegendary = card.rarity === 'legendary';
  const showVideo = Boolean(card.liveVideo && playLive && size !== 'sm');

  const handleMove = (clientX: number, clientY: number) => {
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width;
    const py = (clientY - rect.top) / rect.height;
    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));
    const maxAngle = size === 'lg' ? 12 : 10;
    setTilt({
      rx: (0.5 - clampedY) * maxAngle * 2,
      ry: (clampedX - 0.5) * maxAngle * 2,
      gx: clampedX * 100,
      gy: clampedY * 100,
      active: true,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const numberLabel = `#${String(card.cardNumber).padStart(3, '0')}`;

  if (size === 'sm') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group relative w-full aspect-[3/4] rounded-2xl p-[3px] text-left transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] ${cfg.frameClass} overflow-hidden`}
      >
        <div className="relative w-full h-full rounded-[13px] overflow-hidden bg-black/50">
          <img
            src={`./${card.cardImage}`}
            alt={card.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          {/* Minimal Corner Badges */}
          <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1">
            <span className="px-1.5 py-0.5 rounded-md bg-black/55 backdrop-blur-sm text-[10px] font-bold text-amber-100/90">
              {numberLabel}
            </span>
            {likeCount > 0 ? (
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold shadow-sm ${
                  isFavorite
                    ? 'bg-rose-600 text-white'
                    : 'bg-black/65 backdrop-blur-sm text-rose-200 border border-rose-300/35'
                }`}
              >
                <Heart className="w-2.5 h-2.5 fill-current" />
                {likeCount}
              </span>
            ) : isLegendary ? (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-300 text-[#2b0810] text-[9px] font-extrabold shadow-sm">
                <Sparkles className="w-2.5 h-2.5" />
                TOP
              </span>
            ) : (
              <span className="w-5 h-5 rounded-full bg-black/45 backdrop-blur-sm flex items-center justify-center text-amber-200/80">
                <Play className="w-2.5 h-2.5 fill-current" />
              </span>
            )}
          </div>

          <div className="absolute bottom-1.5 inset-x-2 flex items-end justify-between gap-1">
            <p className="font-display text-[11px] font-bold leading-tight text-amber-50 truncate drop-shadow">
              {card.title}
            </p>
            <span className="text-[9px] shrink-0" style={{ color: cfg.accentHex }}>
              {'★'.repeat(cfg.stars)}
            </span>
          </div>
        </div>
      </button>
    );
  }

  // Full-Art Portrait Card: photo fills 100% of the card height!
  const widthClass =
    size === 'lg'
      ? 'w-[86vw] max-w-[360px] aspect-[3/4.08]'
      : 'w-[76vw] max-w-[300px] aspect-[3/4.08]';

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
      onMouseLeave={resetTilt}
      onTouchMove={(e) => {
        if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={resetTilt}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.015 : 1})`,
        transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`holo-card-shell relative ${widthClass} rounded-[24px] p-2 select-none cursor-pointer ${cfg.frameClass}`}
    >
      {/* Full-Art Edge-to-Edge Photo Canvas */}
      <div className="relative w-full h-full rounded-[17px] overflow-hidden bg-black">
        {showVideo ? (
          <video
            key={card.liveVideo}
            src={`./${card.liveVideo}`}
            poster={`./${card.cardImage}`}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={`./${card.cardImage}`}
            alt={card.title}
            className="w-full h-full object-cover"
            draggable={false}
          />
        )}

        {/* Top Minimal Floating Strip */}
        <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-2.5 py-2.5 bg-gradient-to-b from-black/65 via-black/20 to-transparent">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-extrabold tracking-wider text-amber-50 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/15">
              {numberLabel}
            </span>
            {isNew && (
              <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500 text-white shadow">
                Nuova
              </span>
            )}
          </div>

          <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${cfg.badgeClass}`}>
            {isLegendary && <Sparkles className="w-3 h-3" />}
            {cfg.label}
          </span>
        </div>

        {/* Sleek Translucent Full-Art Bottom Overlay (leaves ~85% of the photo completely unobstructed!) */}
        <div className="absolute bottom-0 inset-x-0 z-10 px-3 pt-10 pb-2.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {showVideo && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-300/20 border border-amber-300/50 text-[9px] font-extrabold text-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping" />
                    LIVE
                  </span>
                )}
                <h3 className="font-display text-base sm:text-lg font-bold leading-tight gold-text truncate drop-shadow">
                  {card.title}
                </h3>
              </div>

              {/* Single compact inline line for stats + time */}
              <div className="mt-1 flex items-center gap-2 text-[11px] text-amber-100/85 font-semibold">
                <span>🎄 {card.stats.spirito}</span>
                <span>✨ {card.stats.sorriso}</span>
                <span>🥂 {card.stats.brindisi}</span>
                <span className="text-amber-200/50">·</span>
                <span className="text-amber-100/65 font-normal">{card.timeFormatted}</span>
              </div>
            </div>

            {onToggleFavorite && (
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={isFavorite ? 'Togli il cuore' : 'Metti un cuore per la classifica'}
                className={`shrink-0 h-9 px-2.5 rounded-full flex items-center justify-center gap-1 backdrop-blur-md border transition-all active:scale-90 ${
                  isFavorite
                    ? 'bg-rose-600/90 border-rose-300/70 text-white shadow-[0_0_16px_rgba(225,29,72,0.7)]'
                    : 'bg-black/50 border-white/25 text-white/95 hover:bg-black/70'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                {likeCount > 0 && (
                  <span className="text-xs font-extrabold">{likeCount}</span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Prismatic Holo Layer */}
        {(isHolo || card.rarity === 'rare') && (
          <div
            className="holo-rainbow absolute inset-0 rounded-[17px] z-20 transition-opacity duration-200"
            style={{
              opacity: tilt.active ? (isLegendary ? 0.38 : isHolo ? 0.24 : 0.14) : isLegendary ? 0.14 : 0.05,
              backgroundImage: isLegendary
                ? 'linear-gradient(125deg, rgba(255,215,90,0) 15%, rgba(255,110,196,0.55) 32%, rgba(255,240,145,0.75) 48%, rgba(92,235,255,0.55) 64%, rgba(255,215,90,0) 82%)'
                : isHolo
                  ? 'linear-gradient(125deg, rgba(255,220,115,0) 20%, rgba(255,225,130,0.65) 46%, rgba(255,165,120,0.45) 58%, rgba(255,220,115,0) 80%)'
                  : 'linear-gradient(125deg, rgba(160,220,255,0) 25%, rgba(190,235,255,0.55) 50%, rgba(160,220,255,0) 75%)',
              backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
            }}
          />
        )}

        {/* Dynamic Specular Light Glare */}
        <div
          className="holo-glare absolute inset-0 rounded-[17px] z-20"
          style={{
            opacity: tilt.active ? 0.5 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,250,230,0.6) 0%, rgba(255,250,230,0.12) 32%, transparent 64%)`,
          }}
        />
      </div>
    </div>
  );
};
