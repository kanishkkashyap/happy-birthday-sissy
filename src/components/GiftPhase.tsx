import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ChevronRight } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface GiftPhaseProps {
  recipientName: string;
  belatedBadge: string;
  giftSubtitle: string;
  onOpenGift: () => void;
}

export const GiftPhase: React.FC<GiftPhaseProps> = ({
  recipientName,
  belatedBadge,
  giftSubtitle,
  onOpenGift
}) => {
  const [taps, setTaps] = useState(0);
  const maxTaps = 5;

  const handleTap = () => {
    if (taps >= maxTaps) return;

    const nextTap = taps + 1;
    setTaps(nextTap);
    audioManager.playGiftTap(nextTap);

    // Haptic feedback if supported
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }

    if (nextTap === maxTaps) {
      // Fire confetti burst
      audioManager.playFanfare();
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#ff0000', '#ffd700', '#ff8c00', '#4caf50', '#00bcd4', '#e91e63'],
        zIndex: 9999
      });

      // Side cannons
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 60,
          origin: { x: 0, y: 0.7 },
          zIndex: 9999
        });
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 60,
          origin: { x: 1, y: 0.7 },
          zIndex: 9999
        });
      }, 200);

      setTimeout(() => {
        onOpenGift();
      }, 700);
    }
  };

  const scale = 1 + taps * 0.12;
  const wiggleDuration = Math.max(0.4, 1.8 - taps * 0.3);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden z-20">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Decorative belated birthday badge */}
      <div className="mb-5 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-amber-300/35 text-amber-200 text-xs sm:text-sm font-medium tracking-wide shadow-lg">
        <span>✨</span>
        <span>{belatedBadge}</span>
        <span>💛</span>
      </div>

      {/* Headline */}
      <h1 className="font-festive text-4xl sm:text-6xl md:text-7xl text-amber-200 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] tracking-wide mb-3">
        Happy Belated Birthday, {recipientName}!
      </h1>

      <p className="text-amber-100/90 text-sm sm:text-lg max-w-lg mb-8 font-medium leading-relaxed">
        {giftSubtitle}
      </p>

      {/* The Gift Box Area */}
      <div
        onClick={handleTap}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleTap();
        }}
        className="relative cursor-pointer transition-transform duration-200 ease-out py-6 px-10 group"
        style={{ transform: `scale(${scale})` }}
        role="button"
        tabIndex={0}
        aria-label="Tap to open gift"
      >
        {/* Glow behind gift */}
        <div className="absolute inset-0 bg-amber-400/20 rounded-full blur-2xl group-hover:bg-amber-400/35 transition-all" />

        {/* 3D Wrapped Gift Icon with Wiggle */}
        <div
          className="relative text-8xl sm:text-9xl md:text-[140px] drop-shadow-2xl animate-festive-wiggle"
          style={{ animationDuration: `${wiggleDuration}s` }}
        >
          🎁
        </div>

        {/* Floating Sparkles around Gift */}
        <div className="absolute -top-3 -right-3 text-3xl opacity-80 group-hover:opacity-100 transition-opacity animate-bounce">
          ✨
        </div>
        <div className="absolute top-3 -left-4 text-2xl text-amber-300 opacity-70 group-hover:opacity-100 transition-opacity animate-pulse">
          🌟
        </div>
        <div className="absolute -bottom-2 right-4 text-2xl opacity-60 animate-pulse">
          🎊
        </div>
      </div>

      {/* Tap Progress Counter Bar */}
      <div className="mt-8 flex flex-col items-center gap-2">
        <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-5 py-2 rounded-full border border-amber-400/30 shadow-inner">
          <span className="text-amber-200 text-sm font-bold tracking-wider uppercase">
            Taps: {taps} / {maxTaps}
          </span>
          <div className="flex gap-1 ml-2">
            {Array.from({ length: maxTaps }).map((_, idx) => (
              <div
                key={idx}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  idx < taps
                    ? 'bg-amber-400 scale-110 shadow-[0_0_8px_#f59e0b]'
                    : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        <p className="text-amber-200/80 text-xs sm:text-sm italic mt-1">
          {taps === 0 && '👇 Tap the gift to start opening!'}
          {taps > 0 && taps < maxTaps && 'Keep tapping! It is about to pop! 🎉'}
          {taps >= maxTaps && 'Unwrapped! Get ready! ✨'}
        </p>
      </div>

      {/* Skip Button */}
      <button
        onClick={onOpenGift}
        className="mt-8 text-xs text-amber-200/60 hover:text-amber-100 flex items-center gap-1 transition-colors underline cursor-pointer"
      >
        <span>Skip straight to cake</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
