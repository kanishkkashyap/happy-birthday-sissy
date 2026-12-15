import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { audioManager } from '../utils/audio';

interface FloatingBalloonsProps {
  recipientName: string;
}

interface BalloonItem {
  id: number;
  left: number; // percentage (8% to 92%)
  size: number; // width in px
  color: {
    bg: string;
    border: string;
    shadow: string;
    stringColor: string;
  };
  duration: number; // animation seconds
  swayDuration: number;
  delay: number;
  label?: string;
}

const BALLOON_PALETTES = [
  {
    bg: 'radial-gradient(circle at 35% 30%, #fef08a 0%, #eab308 50%, #ca8a04 100%)', // Gold
    border: '#ca8a04',
    shadow: 'rgba(234, 179, 8, 0.45)',
    stringColor: '#fef08a'
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, #fda4af 0%, #f43f5e 50%, #be123c 100%)', // Rose
    border: '#be123c',
    shadow: 'rgba(244, 63, 94, 0.45)',
    stringColor: '#fecdd3'
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, #fed7aa 0%, #f97316 50%, #c2410c 100%)', // Warm Amber
    border: '#c2410c',
    shadow: 'rgba(249, 115, 22, 0.45)',
    stringColor: '#ffedd5'
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, #f472b6 0%, #ec4899 50%, #9d174d 100%)', // Magenta
    border: '#9d174d',
    shadow: 'rgba(236, 72, 153, 0.45)',
    stringColor: '#fbcfe8'
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, #d8b4fe 0%, #a855f7 50%, #7e22ce 100%)', // Royal Purple
    border: '#7e22ce',
    shadow: 'rgba(168, 85, 247, 0.45)',
    stringColor: '#e9d5ff'
  },
  {
    bg: 'radial-gradient(circle at 35% 30%, #6ee7b7 0%, #10b981 50%, #047857 100%)', // Emerald
    border: '#047857',
    shadow: 'rgba(16, 185, 129, 0.45)',
    stringColor: '#a7f3d0'
  }
];

export const FloatingBalloons: React.FC<FloatingBalloonsProps> = ({ recipientName }) => {
  const [balloons, setBalloons] = useState<BalloonItem[]>([]);

  const labels = useMemo(
    () => [`${recipientName} 👑`, 'HBD Sissy 🎉', 'Sorry! 💛', '✨', '❤️', '🎂'],
    [recipientName]
  );

  useEffect(() => {
    // Initial staggered batch of 6 balloons
    const initialList: BalloonItem[] = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.floor(Math.random() * 80) + 10,
      size: Math.floor(Math.random() * 16) + 50,
      color: BALLOON_PALETTES[i % BALLOON_PALETTES.length],
      duration: Math.floor(Math.random() * 4) + 11, // 11-14s
      swayDuration: Math.floor(Math.random() * 2) + 3, // 3-4s
      delay: i * 2, // staggered spawn
      label: labels[i % labels.length]
    }));

    setBalloons(initialList);

    // Periodically spawn a new rising balloon every 3.2 seconds
    const interval = setInterval(() => {
      setBalloons((prev) => {
        // Cap active balloons at 12 to maintain 60fps performance
        const cleaned = prev.length > 11 ? prev.slice(prev.length - 10) : prev;
        const newBalloon: BalloonItem = {
          id: Date.now() + Math.random(),
          left: Math.floor(Math.random() * 82) + 8,
          size: Math.floor(Math.random() * 16) + 50,
          color: BALLOON_PALETTES[Math.floor(Math.random() * BALLOON_PALETTES.length)],
          duration: Math.floor(Math.random() * 4) + 11,
          swayDuration: Math.floor(Math.random() * 2) + 3,
          delay: 0,
          label: labels[Math.floor(Math.random() * labels.length)]
        };
        return [...cleaned, newBalloon];
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [labels]);

  const handlePopBalloon = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    // Remove popped balloon
    setBalloons((prev) => prev.filter((b) => b.id !== id));

    // Audio chime & confetti burst
    audioManager.playTwinkleChime();
    confetti({
      particleCount: 28,
      spread: 55,
      origin: { x, y },
      colors: ['#f59e0b', '#ec4899', '#3b82f6', '#10b981', '#f97316'],
      zIndex: 9999
    });
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-35 overflow-hidden" aria-hidden="true">
      {balloons.map((balloon) => (
        <div
          key={balloon.id}
          className="absolute pointer-events-auto cursor-pointer group"
          onClick={(e) => handlePopBalloon(e, balloon.id)}
          style={{
            left: `${balloon.left}%`,
            animation: `balloon-rise ${balloon.duration}s linear ${balloon.delay}s infinite`
          }}
          title="Tap to pop balloon! 🎈"
        >
          {/* Inner Sway Wrapper */}
          <div
            className="flex flex-col items-center select-none transition-transform group-hover:scale-110 active:scale-95"
            style={{
              animation: `balloon-sway ${balloon.swayDuration}s ease-in-out infinite alternate`
            }}
          >
            {/* Balloon Body */}
            <div
              className="relative flex items-center justify-center rounded-[50%_50%_50%_50%/40%_40%_60%_60%] border shadow-lg"
              style={{
                width: `${balloon.size}px`,
                height: `${balloon.size * 1.25}px`,
                background: balloon.color.bg,
                borderColor: balloon.color.border,
                boxShadow: `0 10px 20px ${balloon.color.shadow}`
              }}
            >
              {/* Glossy specular light reflection */}
              <div className="absolute top-2 left-2.5 w-3 h-5 bg-white/55 rounded-full rotate-[-25deg] blur-[0.6px]" />

              {/* Celebratory Label / Emoji */}
              {balloon.label && (
                <span className="font-festive text-[10px] text-white/95 font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] text-center px-1 leading-tight">
                  {balloon.label}
                </span>
              )}
            </div>

            {/* Balloon Knot */}
            <div
              className="w-2.5 h-1.5 -mt-0.5 rounded-b-sm border"
              style={{
                backgroundColor: balloon.color.border,
                borderColor: balloon.color.border
              }}
            />

            {/* Draped String */}
            <svg
              className="w-4 h-12 overflow-visible"
              viewBox="0 0 20 60"
              fill="none"
              stroke={balloon.color.stringColor}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.8"
            >
              <path d="M10,0 Q18,20 10,35 T12,60" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
};
