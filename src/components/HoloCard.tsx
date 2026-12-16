import React, { useRef, useState } from 'react';
import { Heart, Sparkles, Play } from 'lucide-react';
import { FestiveCard, RARITY_CONFIG } from '../types';

interface HoloCardProps {
  card: FestiveCard;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  playLive?: boolean;
  isFavorite?: boolean;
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
    const maxAngle = size === 'lg' ? 14 : 11;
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
        className={`group relative w-full aspect-[3/4.15] rounded-2xl p-1.5 text-left transition-all duration-300 hover:-translate-y-1 active:scale-[0.98] ${cfg.frameClass} overflow-hidden`}
      >
        <div className="relative w-full h-full rounded-xl overflow-hidden bg-black/50">
          <img
            src={`./${card.cardImage}`}
            alt={card.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

          {/* Top Row: Number & Live/Rarity indicator */}
          <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1">
            <span className="px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-sm text-[10px] font-bold text-amber-100/90 tracking-wide">
              {numberLabel}
            </span>
            {card.liveVideo ? (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-300 text-[#2b0810] text-[9px] font-extrabold shadow-sm">
                <Play className="w-2.5 h-2.5 fill-current" />
                LIVE
              </span>
            ) : (
              <span className="text-[10px] drop-shadow" style={{ color: cfg.accentHex }}>
                {'★'.repeat(cfg.stars)}
              </span>
            )}
          </div>

          {isFavorite && (
            <div className="absolute top-8 right-1.5 w-5 h-5 rounded-full bg-rose-600/90 flex items-center justify-center shadow">
              <Heart className="w-3 h-3 text-white fill-white" />
            </div>
          )}

          {/* Bottom Caption */}
          <div className="absolute bottom-0 inset-x-0 p-2">
            <p className="font-display text-[11px] sm:text-xs font-bold leading-tight text-amber-50 truncate">
              {card.title}
            </p>
            <p className="text-[9px] text-amber-200/75 mt-0.5">{card.timeFormatted}</p>
          </div>
        </div>
      </button>
    );
  }

  const widthClass = size === 'lg' ? 'w-[300px] sm:w-[345px]' : 'w-[272px] sm:w-[308px]';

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
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.02 : 1})`,
        transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`holo-card-shell relative ${widthClass} aspect-[3/4.45] rounded-[24px] p-2.5 select-none cursor-pointer ${cfg.frameClass}`}
    >
      {/* Inner Luxury Card Canvas */}
      <div className="relative w-full h-full rounded-[17px] overflow-hidden bg-[#14070b] flex flex-col">
        {/* Top Metadata Strip */}
        <div className="relative z-10 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-black/80 via-black/45 to-transparent absolute top-0 inset-x-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-extrabold tracking-wider text-amber-100/95 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/15">
              {numberLabel}
            </span>
            {isNew && (
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500 text-white shadow">
                Nuova!
              </span>
            )}
          </div>

          <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${cfg.badgeClass}`}>
            {isLegendary && <Sparkles className="w-3 h-3" />}
            {cfg.label}
          </span>
        </div>

        {/* Portrait Photo or Animated Live Photo */}
        <div className="relative flex-1 w-full overflow-hidden bg-black">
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

          {/* Soft bottom photo fade into card footer */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#16070c] via-[#16070c]/65 to-transparent pointer-events-none" />

          {/* Floating Favorite Heart */}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
              className={`absolute bottom-2.5 right-2.5 z-20 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all active:scale-90 ${
                isFavorite
                  ? 'bg-rose-600/90 border-rose-300/70 text-white shadow-[0_0_16px_rgba(225,29,72,0.7)]'
                  : 'bg-black/45 border-white/20 text-white/85 hover:bg-black/65'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}

          {/* Live Photo subtle motion indicator */}
          {showVideo && (
            <div className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-amber-300/45 text-[10px] font-bold text-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
              <span>LIVE PHOTO</span>
            </div>
          )}
        </div>

        {/* Collector Card Footer: Title, Holiday Stats & Mini Samsonite Seal */}
        <div className="relative z-10 px-3.5 pt-2 pb-3 bg-gradient-to-b from-[#16070c] to-[#0e0407] border-t border-amber-200/15">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-base sm:text-lg font-bold leading-tight gold-text truncate">
                {card.title}
              </h3>
              <p className="text-[11px] text-amber-100/65 mt-0.5 truncate">
                {card.subtitle} · Ore {card.timeFormatted}
              </p>
            </div>
            <div className="text-xs tracking-tight shrink-0 pt-0.5" style={{ color: cfg.accentHex }}>
              {'★'.repeat(cfg.stars)}
            </div>
          </div>

          {/* Playful Christmas Dinner Stats */}
          <div className="grid grid-cols-3 gap-1.5 mt-2.5">
            <StatPill label="Spirito 🎄" value={card.stats.spirito} accent={cfg.accentHex} />
            <StatPill label="Sorriso ✨" value={card.stats.sorriso} accent={cfg.accentHex} />
            <StatPill label="Brindisi 🥂" value={card.stats.brindisi} accent={cfg.accentHex} />
          </div>

          {/* Authentic Mini Samsonite Brand Footer */}
          <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between">
            <img
              src="./samsonite-white.png"
              alt="Samsonite"
              className="h-2.5 w-auto opacity-65"
              draggable={false}
            />
            <span className="text-[9px] uppercase tracking-[0.18em] text-amber-200/55 font-semibold">
              Cena Natale ’26
            </span>
          </div>
        </div>

        {/* Dynamic Prismatic Holo Layer (Rare / Epic / Legendary) */}
        {(isHolo || card.rarity === 'rare') && (
          <div
            className="holo-rainbow absolute inset-0 rounded-[17px] z-20 transition-opacity duration-200"
            style={{
              opacity: tilt.active ? (isLegendary ? 0.42 : isHolo ? 0.28 : 0.16) : isLegendary ? 0.16 : 0.06,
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
            opacity: tilt.active ? 0.55 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,250,230,0.65) 0%, rgba(255,250,230,0.12) 32%, transparent 64%)`,
          }}
        />
      </div>
    </div>
  );
};

const StatPill: React.FC<{ label: string; value: number; accent: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className="rounded-lg bg-white/[0.04] border border-white/10 px-2 py-1 text-center">
    <div className="text-[9px] text-amber-100/65 font-medium truncate">{label}</div>
    <div className="text-xs font-extrabold mt-0.5" style={{ color: accent }}>
      {value}
    </div>
  </div>
);
