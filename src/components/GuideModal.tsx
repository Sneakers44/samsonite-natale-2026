import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Heart,
  Link2,
  PackageOpen,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { festiveAudio } from '../utils/sounds';

interface GuideModalProps {
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    festiveAudio.playSleighJingle(0.1);
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback: ignore if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-lg p-3.5 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-[28px] p-5 border-2 border-amber-300/55 bg-gradient-to-b from-[#3d0817] via-[#1c050c] to-[#0d1713] shadow-[0_0_55px_rgba(245,196,81,0.3)] animate-card-pop my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi guida"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-100"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-4 pr-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-300/15 border border-amber-300/40 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-200">
            <Sparkles className="w-3 h-3" />
            Guida Rapida
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-bold gold-text">
            Come funziona l’App 🎄
          </h2>
          <p className="text-xs text-amber-100/70 mt-1">
            Tutte le foto animate della Cena di Natale Samsonite 2026 in un mini-gioco condiviso!
          </p>
        </div>

        <div className="space-y-2.5 text-left">
          <GuideStep
            icon={<PackageOpen className="w-4 h-4 text-amber-300" />}
            title="1. Apri tutte le 15 Bustine per vedere tutte le foto 📦"
            desc="Per sbloccare e vedere tutte le 89 foto della cena è necessario aprire tutte le 15 bustine di figurine (zero doppioni!). Scorri tutte e 6 le foto di ogni bustina per creare la tua Cartolina o Photobooth HD!"
          />

          <GuideStep
            icon={<Sparkles className="w-4 h-4 text-emerald-300" />}
            title="2. Slot di Natale Samsonite 🎰"
            desc="Tira la leva rossa (o premi il bottone): con 3 foto uguali scatta il Jackpot natalizio e puoi scaricare o condividere su WhatsApp la Cartolina o il Photobooth personalizzato!"
          />

          <GuideStep
            icon={<Heart className="w-4 h-4 text-rose-400 fill-rose-400" />}
            title="3. Metti ❤️ & Scala la Classifica 🏆"
            desc="Tocca il cuoricino ❤️ sulle foto che ami di più! Ogni voto è condiviso in tempo reale con tutti i colleghi e decide il Podio 🥇🥈🥉 ufficiale nella scheda Classifica!"
          />

          <GuideStep
            icon={<BookOpen className="w-4 h-4 text-sky-300" />}
            title="4. Album & Download Foto Originali"
            desc="Completa tutte le 15 Bustine per riempire l’Album con tutte le 89 foto! Tocca qualsiasi foto sbloccata per vederla Live, votarla ❤️ o scaricare l’originale."
          />

          <GuideStep
            icon={<Link2 className="w-4 h-4 text-amber-200" />}
            title="5. Condividi il link con i colleghi 🔗"
            desc="Nessuna password o iscrizione: basta girare questo link su WhatsApp o Teams perché chiunque possa giocare, votare la Classifica e scaricare le proprie foto!"
          />
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-amber-200/30 text-amber-100 text-xs font-bold active:scale-95 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                Link copiato!
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" />
                Copia link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              festiveAudio.playSleighJingle(0.09);
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 text-[#26070f] font-extrabold text-xs sm:text-sm shadow-lg active:scale-95 transition-all"
          >
            <Trophy className="w-4 h-4" />
            Inizia a giocare!
          </button>
        </div>
      </div>
    </div>
  );
};

const GuideStep: React.FC<{
  icon: React.ReactNode;
  title: string;
  desc: string;
}> = ({ icon, title, desc }) => (
  <div className="rounded-2xl p-3 bg-white/[0.05] border border-amber-200/15 flex items-start gap-3">
    <div className="w-8 h-8 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
      {icon}
    </div>
    <div className="min-w-0">
      <h3 className="text-xs sm:text-sm font-extrabold text-amber-100 leading-tight">{title}</h3>
      <p className="text-[11px] text-amber-100/75 mt-0.5 leading-snug">{desc}</p>
    </div>
  </div>
);
