import React from 'react';
import { Sparkles } from 'lucide-react';

interface GuideBannerProps {
  text: string;
  highlight?: boolean;
  progress?: { current: number; total: number };
}

/**
 * Compact 1-line contextual Christmas guide pill that coaches the user
 * step-by-step without stealing photo space on iPhone.
 */
export const GuideBanner: React.FC<GuideBannerProps> = ({
  text,
  highlight = false,
  progress,
}) => {
  return (
    <div
      className={`inline-flex items-center gap-2 max-w-full px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold backdrop-blur-md transition-all ${
        highlight
          ? 'bg-gradient-to-r from-amber-400/25 via-yellow-300/25 to-amber-400/25 border border-amber-300/60 text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.28)]'
          : 'bg-white/[0.07] border border-amber-200/25 text-amber-100/90'
      }`}
    >
      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 animate-pulse" />
      <span className="truncate">{text}</span>
      {progress && (
        <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-amber-300/20 text-amber-200 text-[10px] font-extrabold">
          {progress.current}/{progress.total}
        </span>
      )}
    </div>
  );
};
