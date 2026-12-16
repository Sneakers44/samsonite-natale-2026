import React from 'react';

interface FestiveLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

/**
 * Renders the authentic Samsonite logo in metallic champagne gold foil,
 * dressed for Christmas with a playful Santa hat perched on the "S"
 * and sparkling holiday stars around the iconic swirl.
 */
export const FestiveLogo: React.FC<FestiveLogoProps> = ({
  size = 'md',
  showSubtitle = true,
}) => {
  const imgHeight =
    size === 'lg'
      ? 'h-9 sm:h-11'
      : size === 'md'
        ? 'h-7 sm:h-8'
        : 'h-5 sm:h-6';

  const hatSize =
    size === 'lg'
      ? 'w-11 h-11 -top-5 -left-3.5'
      : size === 'md'
        ? 'w-9 h-9 -top-4 -left-3'
        : 'w-7 h-7 -top-3 -left-2.5';

  return (
    <div className="inline-flex flex-col items-center select-none">
      <div className="relative inline-flex items-center">
        {/* Cute Festive Santa Hat perched on the "S" */}
        <svg
          viewBox="0 0 64 64"
          className={`absolute ${hatSize} -rotate-[22deg] drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)] pointer-events-none z-10`}
          aria-hidden="true"
        >
          {/* Crimson Velvet Cone */}
          <path
            d="M12 43 C15 21, 31 9, 49 16 C43 22, 41 28, 43 40 Z"
            fill="url(#santaRed)"
            stroke="#590917"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Drooping Tip */}
          <path
            d="M45 14 C53 16, 56 23, 53 29 C49 27, 46 23, 44 19 Z"
            fill="#b5142d"
          />
          {/* Fluffy Pom-Pom */}
          <circle cx="53.5" cy="30" r="6" fill="#fffaf0" />
          <circle cx="52" cy="28.5" r="2.2" fill="#ffffff" />
          {/* Plush Snow Trim */}
          <rect
            x="8"
            y="38.5"
            width="37"
            height="10.5"
            rx="5.2"
            fill="url(#furWhite)"
          />
          <defs>
            <linearGradient id="santaRed" x1="12" y1="14" x2="48" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e5253f" />
              <stop offset="55%" stopColor="#b0112a" />
              <stop offset="100%" stopColor="#7a0a1c" />
            </linearGradient>
            <linearGradient id="furWhite" x1="8" y1="38" x2="45" y2="49" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f0e4d2" />
            </linearGradient>
          </defs>
        </svg>

        {/* Official Samsonite Gold Foil Wordmark */}
        <img
          src="./samsonite-gold.png"
          alt="Samsonite"
          className={`${imgHeight} w-auto object-contain drop-shadow-[0_2px_10px_rgba(246,206,105,0.35)]`}
          draggable={false}
        />

        {/* Sparkling Holiday Star above the Samsonite Swirl */}
        <svg
          viewBox="0 0 24 24"
          className="absolute -top-2.5 left-[57%] w-4 h-4 text-amber-200 animate-pulse drop-shadow-[0_0_6px_rgba(255,232,145,0.95)] pointer-events-none"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 1L14.4 9.2L22.5 11.5L14.4 13.8L12 22L9.6 13.8L1.5 11.5L9.6 9.2L12 1Z" />
        </svg>
      </div>

      {showSubtitle && (
        <div className="mt-1.5 flex items-center gap-2 text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-amber-200/85">
          <span className="h-[1px] w-5 bg-gradient-to-r from-transparent to-amber-300/70" />
          <span>Natale 2026 · Figurine</span>
          <span className="h-[1px] w-5 bg-gradient-to-l from-transparent to-amber-300/70" />
        </div>
      )}
    </div>
  );
};
