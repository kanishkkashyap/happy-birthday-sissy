import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { X, Sparkles, Heart, Mail } from 'lucide-react';
import { CelebrationConfig } from '../types';
import { audioManager } from '../utils/audio';

interface HeartfeltLetterModalProps {
  config: CelebrationConfig;
  isOpen: boolean;
  onClose: () => void;
}

type EnvelopeStage = 'sealed' | 'flap-open' | 'sliding' | 'unfolded';

export const HeartfeltLetterModal: React.FC<HeartfeltLetterModalProps> = ({
  config,
  isOpen,
  onClose
}) => {
  const [stage, setStage] = useState<EnvelopeStage>('sealed');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Reset to sealed envelope whenever modal opens
  useEffect(() => {
    if (isOpen) {
      clearTimers();
      setStage('sealed');
    } else {
      clearTimers();
    }
    return () => clearTimers();
  }, [isOpen]);

  if (!isOpen) return null;

  const formattedBody = config.letterBody.replace(/\{name\}/g, config.recipientName);

  const handleBreakSeal = () => {
    if (stage !== 'sealed') return;

    audioManager.playCardFlip();
    setStage('flap-open');

    // Subtle warm gold & rose confetti burst from the broken wax seal
    confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.52 },
      colors: ['#f59e0b', '#fbbf24', '#f43f5e', '#fffbeb'],
      zIndex: 9999
    });

    const t1 = window.setTimeout(() => {
      audioManager.playTwinkleChime();
      setStage('sliding');
    }, 520);

    const t2 = window.setTimeout(() => {
      setStage('unfolded');
    }, 1320);

    timersRef.current.push(t1, t2);
  };

  const handleRefold = () => {
    clearTimers();
    audioManager.playCardFlip();
    setStage('sealed');
  };

  const isFlapOpen = stage === 'flap-open' || stage === 'sliding';
  const isLetterSliding = stage === 'sliding';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
    >
      {/* STAGE 1 & 2: Physical 3D Sealed / Opening Envelope */}
      {stage !== 'unfolded' ? (
        <div
          className="relative w-full max-w-md flex flex-col items-center justify-center py-6"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute -top-2 right-0 text-amber-200/80 hover:text-white p-2 rounded-full bg-black/40 hover:bg-black/60 border border-amber-300/20 transition-colors cursor-pointer z-50"
            aria-label="Close envelope"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top prompt */}
          <div className="mb-10 text-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-300/40 text-amber-200 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {stage === 'sealed'
                  ? `A sealed letter for ${config.recipientName}`
                  : 'Opening your letter...'}
              </span>
            </span>
          </div>

          {/* 3D Interactive Envelope Stage */}
          <div
            onClick={handleBreakSeal}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleBreakSeal();
            }}
            aria-label="Tap wax seal to open envelope"
            className="relative w-[320px] sm:w-[400px] h-[220px] sm:h-[265px] cursor-pointer group select-none"
            style={{ perspective: '1100px' }}
          >
            {/* Ambient warm glow behind envelope */}
            <div className="absolute -inset-6 rounded-3xl bg-amber-500/20 blur-2xl group-hover:bg-amber-400/30 transition-all pointer-events-none" />

            {/* Envelope Back Wall (Deep Crimson Interior Lining) */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#6b0f1a] to-[#450a0a] border-2 border-amber-400/80 shadow-[0_25px_60px_rgba(0,0,0,0.65)] overflow-visible">
              {/* Decorative golden inner pattern visible when flap lifts */}
              <div className="absolute inset-2 rounded-xl border border-amber-300/25 pointer-events-none" />

              {/* THE LETTER INSIDE THE ENVELOPE (Slides up and out during 'sliding') */}
              <div
                className={`absolute left-4 right-4 rounded-xl bg-[#fffbf0] border-2 border-amber-300/90 shadow-2xl p-4 sm:p-5 text-amber-950 transition-all duration-700 ease-out pointer-events-none ${
                  isLetterSliding
                    ? '-translate-y-40 sm:-translate-y-48 scale-[1.03] opacity-100 z-[22]'
                    : isFlapOpen
                    ? '-translate-y-6 opacity-100 z-[20]'
                    : 'translate-y-4 opacity-95 z-[10]'
                }`}
                style={{ top: '12px', bottom: '14px' }}
              >
                <div className="border-b border-amber-200 pb-2 mb-2 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700 block">
                    {config.letterBadge}
                  </span>
                  <h4 className="font-festive text-xl sm:text-2xl text-rose-800 mt-0.5">
                    {config.letterHeading} {config.recipientName}
                  </h4>
                </div>
                <p className="text-xs text-amber-900/90 line-clamp-4 leading-relaxed font-body">
                  {formattedBody}
                </p>
              </div>

              {/* Front Envelope Pocket (Side + Bottom Folds covering bottom half of sliding letter) */}
              <svg
                className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none z-[25]"
                viewBox="0 0 400 265"
                preserveAspectRatio="none"
              >
                {/* Left fold */}
                <polygon
                  points="0,0 200,142 0,265"
                  fill="#f8e8c6"
                  stroke="#b45309"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                {/* Right fold */}
                <polygon
                  points="400,0 200,142 400,265"
                  fill="#f3dfb5"
                  stroke="#b45309"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                {/* Bottom pocket triangle */}
                <polygon
                  points="0,265 200,126 400,265"
                  fill="#fff9ec"
                  stroke="#b45309"
                  strokeOpacity="0.32"
                  strokeWidth="1.4"
                />
              </svg>

              {/* Handwritten Front Address & Stamp (Front Pocket Overlay) */}
              <div className="absolute bottom-4 inset-x-0 z-30 text-center pointer-events-none">
                <p className="font-festive text-lg sm:text-xl text-rose-900/90">
                  For {config.recipientName}
                </p>
                <p className="text-[10px] uppercase tracking-widest text-amber-800/75 font-bold">
                  1 Day Late · Open With Love
                </p>
              </div>

              {/* 3D Animated Top Triangular Flap */}
              <div
                className="absolute top-0 left-0 right-0 h-[58%] transition-transform duration-700 ease-in-out pointer-events-none"
                style={{
                  transformOrigin: 'top center',
                  transform: isFlapOpen ? 'rotateX(180deg)' : 'rotateX(0deg)',
                  zIndex: isFlapOpen ? 15 : 35
                }}
              >
                <svg
                  className="w-full h-full drop-shadow-[0_8px_12px_rgba(92,25,10,0.22)]"
                  viewBox="0 0 400 154"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="modalFlapGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isFlapOpen ? '#7f1d1d' : '#fffdf7'} />
                      <stop offset="100%" stopColor={isFlapOpen ? '#450a0a' : '#f6e2b8'} />
                    </linearGradient>
                  </defs>
                  <polygon
                    points="0,0 200,148 400,0"
                    fill="url(#modalFlapGrad)"
                    stroke="#b45309"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              {/* Raised 3D Crimson Wax Seal (Breaks open on tap!) */}
              <div
                className={`absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 transition-all duration-500 ${
                  stage === 'sealed'
                    ? 'scale-100 opacity-100 group-hover:scale-110'
                    : 'scale-150 opacity-0 pointer-events-none'
                }`}
              >
                <div className="absolute -inset-2 rounded-full bg-amber-400/45 blur-md animate-pulse" />
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-rose-500 via-red-700 to-rose-950 border-2 border-amber-300 shadow-[0_10px_24px_rgba(127,29,29,0.65),inset_0_2px_6px_rgba(255,255,255,0.4)] flex flex-col items-center justify-center">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-amber-200/45 flex flex-col items-center justify-center">
                    <Heart className="w-6 h-6 text-amber-200 fill-amber-200 drop-shadow" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Tap Instruction below envelope */}
          <div className="mt-8 text-center">
            {stage === 'sealed' ? (
              <button
                onClick={handleBreakSeal}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-300 hover:to-rose-400 text-amber-950 font-bold text-sm shadow-xl transition-all cursor-pointer animate-bounce"
              >
                <Mail className="w-4 h-4" />
                <span>Tap Wax Seal to Open Letter</span>
              </button>
            ) : (
              <p className="text-amber-200/90 text-sm font-medium animate-pulse">
                Unfolding your belated birthday letter... ✨
              </p>
            )}
          </div>
        </div>
      ) : (
        /* STAGE 3: Full Unfolded Parchment Keepsake Letter */
        <div
          className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#fffbf0] text-amber-950 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.75)] border-4 border-amber-300/85 p-6 sm:p-8 animate-in zoom-in-95 fade-in duration-500"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Subtle stationery inner border */}
          <div className="absolute inset-2.5 rounded-xl border border-amber-400/35 pointer-events-none" />

          {/* Subtle horizontal paper fold lines for authentic letter feel */}
          <div className="absolute top-1/3 inset-x-4 h-px bg-amber-900/[0.06] pointer-events-none" />
          <div className="absolute top-2/3 inset-x-4 h-px bg-amber-900/[0.06] pointer-events-none" />

          {/* Ornate corner motifs */}
          <div className="absolute top-3.5 left-4 text-amber-500/50 text-base select-none">✨</div>
          <div className="absolute bottom-3.5 left-4 text-amber-500/50 text-base select-none">💛</div>
          <div className="absolute bottom-3.5 right-4 text-amber-500/50 text-base select-none">✨</div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-amber-800/70 hover:text-amber-950 p-1.5 rounded-full hover:bg-amber-100 transition-colors cursor-pointer z-10"
            aria-label="Close letter"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="relative text-center pb-4 border-b border-amber-200/80 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full mb-2">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>{config.letterBadge}</span>
            </div>
            <h3 className="font-festive text-3xl sm:text-4xl text-rose-800">
              {config.letterHeading} {config.recipientName}
            </h3>
            <p className="text-xs text-amber-700/80 mt-1 italic">
              {config.letterEdition}
            </p>
          </div>

          {/* Letter Body */}
          <div className="relative whitespace-pre-line text-sm sm:text-base leading-relaxed text-amber-900 font-body px-1">
            {formattedBody}
          </div>

          {/* Signoff */}
          <div className="relative mt-8 pt-4 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-3">
            <div className="text-left">
              <span className="text-xs uppercase text-amber-700 font-semibold block">
                {config.letterSignoffPrefix}
              </span>
              <span className="font-festive text-xl sm:text-2xl text-rose-800">
                {config.senderName} ❤️
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRefold}
                className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300/60 transition-colors cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Refold Envelope</span>
              </button>
              <button
                onClick={onClose}
                className="text-xs font-semibold px-5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white shadow-md transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
