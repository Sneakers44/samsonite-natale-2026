import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Music } from 'lucide-react';
import { FestiveCard } from '../types';
import { festiveAudio } from '../utils/sounds';
import { GuideBanner } from './GuideBanner';

interface ChristmasSlotProps {
  cards: FestiveCard[];
  jackpotsWon: number;
  songsUnlockedCount: number;
  totalSongs: number;
  onJackpot: (winningCard: FestiveCard) => void;
  onOpenCard: (card: FestiveCard) => void;
}

export const ChristmasSlot: React.FC<ChristmasSlotProps> = ({
  cards,
  jackpotsWon,
  songsUnlockedCount,
  totalSongs,
  onJackpot,
  onOpenCard,
}) => {
  // Curated pool of 10 distinct high-quality cards (preferring distinct photos) so 3-of-a-kind hits often!
  const reelPool = useMemo(() => {
    const seenSources = new Set<string>();
    const ranked = [...cards].sort((a, b) => b.qualityScore - a.qualityScore);
    const chosen: FestiveCard[] = [];
    for (const c of ranked) {
      if (!seenSources.has(c.sourceFilename)) {
        seenSources.add(c.sourceFilename);
        chosen.push(c);
        if (chosen.length >= 10) break;
      }
    }
    return chosen.length >= 3 ? chosen : cards.slice(0, 10);
  }, [cards]);

  const [reelIndices, setReelIndices] = useState<[number, number, number]>([0, 1, 2]);
  const [spinningReels, setSpinningReels] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [leverPulled, setLeverPulled] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Tira la leva! Con 3 foto uguali sblocchi una canzone di Natale 🎵'
  );
  const [isJackpotFlash, setIsJackpotFlash] = useState(false);
  const [suspenseReel3, setSuspenseReel3] = useState(false);

  const leverStartYRef = useRef<number | null>(null);
  const [leverDragPx, setLeverDragPx] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearInterval(id));
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerJackpotConfetti = () => {
    const colors = ['#ffe89e', '#f5bd42', '#e5253f', '#ffffff', '#22c55e'];
    confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0.1, y: 0.65 }, colors });
    confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 0.9, y: 0.65 }, colors });
    window.setTimeout(() => {
      confetti({ particleCount: 90, spread: 95, origin: { y: 0.45 }, colors });
    }, 280);
  };

  const handleSpin = () => {
    if (isSpinning || reelPool.length < 3) return;
    setIsSpinning(true);
    setIsJackpotFlash(false);
    setSuspenseReel3(false);
    setLeverPulled(true);
    festiveAudio.playLeverPull();

    const nextSpinNumber = spinCount + 1;
    setSpinCount(nextSpinNumber);
    setStatusMsg('🎄 Rulli in movimento... incrocia le dita!');

    window.setTimeout(() => setLeverPulled(false), 380);

    // Decide outcome with generous party-game odds:
    // Guaranteed Jackpot on spin #2 (if none won yet) or ~38% chance every spin!
    const poolLen = reelPool.length;
    const forceFirstWin = jackpotsWon === 0 && nextSpinNumber >= 2;
    const roll = Math.random();
    const isWin = forceFirstWin || roll < 0.38;
    const isNearMiss = !isWin && roll < 0.78;

    const pickA = Math.floor(Math.random() * poolLen);
    let pickB = Math.floor(Math.random() * poolLen);
    while (pickB === pickA) pickB = (pickB + 1) % poolLen;
    let pickC = Math.floor(Math.random() * poolLen);
    while (pickC === pickA || pickC === pickB) pickC = (pickC + 1) % poolLen;

    const targets: [number, number, number] = isWin
      ? [pickA, pickA, pickA]
      : isNearMiss
        ? [pickA, pickA, pickB]
        : [pickA, pickB, pickC];

    setSpinningReels([true, true, true]);

    // Rapid reel animation + crisp audio ticks
    let tickStep = 0;
    const iv = window.setInterval(() => {
      tickStep++;
      setReelIndices((prev) => [
        spinningFlags[0] ? (prev[0] + 1) % poolLen : prev[0],
        spinningFlags[1] ? (prev[1] + 2) % poolLen : prev[1],
        spinningFlags[2] ? (prev[2] + 3) % poolLen : prev[2],
      ]);
      if (tickStep % 2 === 0) {
        festiveAudio.playReelTick(tickStep % 4);
      }
    }, 68);
    const spinningFlags: [boolean, boolean, boolean] = [true, true, true];
    timersRef.current.push(iv);

    // Stop Reel 1
    const t1 = window.setTimeout(() => {
      spinningFlags[0] = false;
      setSpinningReels([false, true, true]);
      setReelIndices((prev) => [targets[0], prev[1], prev[2]]);
      festiveAudio.playReelStop(0, false);
    }, 850);

    // Stop Reel 2
    const t2 = window.setTimeout(() => {
      spinningFlags[1] = false;
      const twoMatch = targets[0] === targets[1];
      setSpinningReels([false, false, true]);
      setReelIndices((prev) => [targets[0], targets[1], prev[2]]);
      festiveAudio.playReelStop(1, twoMatch);
      if (twoMatch) {
        setSuspenseReel3(true);
        setStatusMsg('🔥 Due uguali! Arriva il terzo rullo...');
      }
    }, 1480);

    // Stop Reel 3 (extra suspense if first two matched!)
    const stop3Delay = targets[0] === targets[1] ? 2350 : 1980;
    const t3 = window.setTimeout(() => {
      window.clearInterval(iv);
      spinningFlags[2] = false;
      setSpinningReels([false, false, false]);
      setSuspenseReel3(false);
      setReelIndices(targets);
      setIsSpinning(false);

      if (isWin) {
        setIsJackpotFlash(true);
        festiveAudio.playChristmasJackpot();
        triggerJackpotConfetti();
        setStatusMsg('🎉 JACKPOT DI NATALE! 3 foto uguali — sorpresa sbloccata!');
        const winner = reelPool[targets[0]];
        window.setTimeout(() => {
          onJackpot(winner);
        }, 1050);
      } else if (isNearMiss) {
        festiveAudio.playNearMiss();
        setStatusMsg('😮 Quasi Jackpot! Tira ancora la leva, sei vicinissimo!');
      } else {
        festiveAudio.playReelStop(2, false);
        setStatusMsg('🎅 Ritenta! Tira la leva per trovare 3 colleghi uguali!');
      }
    }, stop3Delay);

    timersRef.current.push(t1, t2, t3);
  };

  // Drag-down lever touch/mouse support
  const onLeverDown = (clientY: number) => {
    if (isSpinning) return;
    leverStartYRef.current = clientY;
  };
  const onLeverMove = (clientY: number) => {
    if (leverStartYRef.current === null || isSpinning) return;
    const dy = Math.max(0, Math.min(72, clientY - leverStartYRef.current));
    setLeverDragPx(dy);
    if (dy >= 52) {
      leverStartYRef.current = null;
      setLeverDragPx(0);
      handleSpin();
    }
  };
  const onLeverUp = () => {
    if (leverDragPx > 20 && !isSpinning) {
      handleSpin();
    }
    leverStartYRef.current = null;
    setLeverDragPx(0);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto">
      {/* Contextual 1-line Guide */}
      <div className="mb-3">
        <GuideBanner text={statusMsg} highlight={isJackpotFlash || suspenseReel3} />
      </div>

      {/* Christmas Slot Machine Cabinet + Interactive Mechanical Lever */}
      <div className="relative flex items-center justify-center w-full pl-1 pr-9 sm:pr-11">
        {/* Main Velvet & Gold Arcade Frame */}
        <div
          className={`relative w-full rounded-[28px] p-3 sm:p-4 border-2 transition-all duration-300 ${
            isJackpotFlash
              ? 'border-yellow-200 bg-gradient-to-b from-[#8f152f] via-[#5c0b1d] to-[#2e050f] shadow-[0_0_50px_rgba(255,215,90,0.65)]'
              : 'border-amber-300/60 bg-gradient-to-b from-[#660d22] via-[#340611] to-[#1a0409] shadow-[0_20px_50px_rgba(0,0,0,0.7)]'
          }`}
        >
          {/* Twinkling Christmas Marquee Bulbs along top */}
          <div className="flex items-center justify-between px-2 mb-2.5">
            {Array.from({ length: 9 }, (_, i) => (
              <span
                key={i}
                className={`w-2.5 h-2.5 rounded-full transition-opacity ${
                  i % 3 === 0
                    ? 'bg-amber-300 shadow-[0_0_8px_#fcd34d]'
                    : i % 3 === 1
                      ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]'
                      : 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                } ${isSpinning || isJackpotFlash ? 'animate-ping' : 'animate-pulse'}`}
                style={{ animationDelay: `${i * 110}ms` }}
              />
            ))}
          </div>

          {/* Slot Title Plate */}
          <div className="text-center mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/45 border border-amber-300/40">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span className="font-display text-xs sm:text-sm font-bold gold-text tracking-wide">
                SLOT DI NATALE SAMSONITE
              </span>
              <Sparkles className="w-3 h-3 text-amber-300" />
            </div>
          </div>

          {/* 3 Photo Reels Window */}
          <div className="relative rounded-2xl p-2 bg-[#0d0306] border-2 border-amber-300/45 shadow-[inset_0_8px_24px_rgba(0,0,0,0.85)]">
            {/* Payline Golden Pointer Line */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-amber-300/60 via-transparent to-amber-300/60 z-20" />

            <div className="grid grid-cols-3 gap-2">
              {reelIndices.map((poolIdx, rIdx) => {
                const card = reelPool[poolIdx];
                const spinning = spinningReels[rIdx];
                const isLit3 = rIdx === 2 && suspenseReel3;
                return (
                  <button
                    key={rIdx}
                    type="button"
                    disabled={isSpinning}
                    onClick={() => card && onOpenCard(card)}
                    className={`relative aspect-[3/4.1] rounded-xl overflow-hidden bg-black border-2 transition-all ${
                      isJackpotFlash
                        ? 'border-yellow-300 shadow-[0_0_22px_rgba(255,224,115,0.85)] scale-[1.02]'
                        : isLit3
                          ? 'border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.75)]'
                          : 'border-amber-200/25'
                    }`}
                  >
                    {card && (
                      <img
                        src={`./${card.cardImage}`}
                        alt={card.title}
                        className={`w-full h-full object-cover transition-all duration-100 ${
                          spinning ? 'blur-[1.5px] scale-105 brightness-110' : 'blur-0 scale-100'
                        }`}
                        draggable={false}
                      />
                    )}
                    {/* Cylindrical glass sheen */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/45 pointer-events-none" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Score Bar inside Cabinet */}
          <div className="mt-3 flex items-center justify-between px-1 text-[11px] font-bold text-amber-200/85">
            <span>🏆 Jackpot: {jackpotsWon}</span>
            <span className="inline-flex items-center gap-1">
              <Music className="w-3.5 h-3.5 text-amber-300" />
              Brani: {songsUnlockedCount}/{totalSongs}
            </span>
          </div>
        </div>

        {/* Interactive Pullable Red-and-Gold Christmas Lever on the Right! */}
        <div
          onMouseDown={(e) => onLeverDown(e.clientY)}
          onMouseMove={(e) => onLeverMove(e.clientY)}
          onMouseUp={onLeverUp}
          onMouseLeave={onLeverUp}
          onTouchStart={(e) => e.touches[0] && onLeverDown(e.touches[0].clientY)}
          onTouchMove={(e) => e.touches[0] && onLeverMove(e.touches[0].clientY)}
          onTouchEnd={onLeverUp}
          onClick={handleSpin}
          title="Tira la leva verso il basso!"
          className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-44 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none z-20"
        >
          {/* Side Pivot Mount */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-10 rounded-r-lg bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 border border-amber-200/60 shadow" />

          {/* Metallic Lever Arm */}
          <div
            style={{
              transform: leverPulled
                ? 'translateY(34px) scaleY(0.55)'
                : `translateY(${leverDragPx * 0.55}px)`,
            }}
            className="relative flex flex-col items-center transition-transform duration-200"
          >
            {/* Glowing Red Christmas Bauble Knob */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 via-red-600 to-rose-950 border-2 border-amber-200/80 shadow-[0_6px_18px_rgba(225,29,72,0.65)] flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-white/55 -translate-x-1 -translate-y-1" />
            </div>
            {/* Gold Shaft */}
            <div className="w-2.5 h-20 rounded-b-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-700 shadow" />
          </div>
        </div>
      </div>

      {/* Big Tactile Spin Button below the Slot */}
      <button
        type="button"
        onClick={handleSpin}
        disabled={isSpinning}
        className="mt-4 inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-sm sm:text-base tracking-wide shadow-[0_10px_30px_rgba(245,196,81,0.42)] hover:brightness-105 active:scale-95 transition-all disabled:opacity-60"
      >
        <span>🎰</span>
        <span>{isSpinning ? 'Gira la fortuna...' : 'Tira la Leva!'}</span>
      </button>
    </div>
  );
};
