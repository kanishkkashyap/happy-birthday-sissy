import React, { useState, useEffect, useRef } from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface EnvelopeCardProps {
  recipientName: string;
  initialX: number;
  initialY: number;
  initialRotate: number;
  zIndex: number;
  onBringToFront: () => void;
  onOpenEnvelope: () => void;
}

export const EnvelopeCard: React.FC<EnvelopeCardProps> = ({
  recipientName,
  initialX,
  initialY,
  initialRotate,
  zIndex,
  onBringToFront,
  onOpenEnvelope
}) => {
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [isDragging, setIsDragging] = useState(false);
  const movedDistanceRef = useRef(0);

  useEffect(() => {
    setPos({ x: initialX, y: initialY });
  }, [initialX, initialY]);

  const handlePointerDown = (e: React.PointerEvent) => {
    onBringToFront();
    setIsDragging(true);
    movedDistanceRef.current = 0;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = pos.x;
    const origY = pos.y;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      movedDistanceRef.current = Math.hypot(dx, dy);
      setPos({ x: origX + dx, y: origY + dy });
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);

      // Treat short press/tap without dragging as an open-envelope click
      if (movedDistanceRef.current < 8) {
        onOpenEnvelope();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      role="button"
      tabIndex={0}
      aria-label={`Open sealed birthday envelope for ${recipientName}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenEnvelope();
        }
      }}
      className={`absolute select-none cursor-pointer group transition-shadow duration-200 ${
        isDragging
          ? 'cursor-grabbing shadow-[0_28px_55px_rgba(0,0,0,0.65)] scale-[1.04]'
          : 'shadow-[0_18px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_22px_45px_rgba(245,158,11,0.38)]'
      }`}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0px) rotate(${initialRotate}deg)`,
        zIndex,
        touchAction: 'none'
      }}
    >
      {/* Physical Ivory & Gold Keepsake Envelope */}
      <div className="relative w-64 sm:w-72 h-44 sm:h-48 rounded-xl overflow-hidden bg-gradient-to-br from-[#fffaf0] via-[#fdf3dc] to-[#f5e3be] border-2 border-amber-400/90 transition-transform duration-300 group-hover:-translate-y-1">
        {/* Subtle inner gold stationery border */}
        <div className="absolute inset-1.5 rounded-lg border border-amber-500/30 pointer-events-none z-20" />

        {/* Envelope Back Side Folds & Bottom Pocket (SVG geometry) */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 288 192"
          preserveAspectRatio="none"
        >
          {/* Left & Right envelope side folds */}
          <polygon points="0,0 144,104 0,192" fill="#f7e7c5" stroke="#d97706" strokeOpacity="0.25" strokeWidth="1" />
          <polygon points="288,0 144,104 288,192" fill="#f3dfa9" stroke="#d97706" strokeOpacity="0.25" strokeWidth="1" />

          {/* Bottom triangle pocket */}
          <polygon points="0,192 144,94 288,192" fill="#fdf5e4" stroke="#b45309" strokeOpacity="0.28" strokeWidth="1.2" />

          {/* Top closed flap shadow */}
          <polygon points="4,4 144,112 284,4" fill="rgba(120, 53, 15, 0.14)" />

          {/* Top sealed triangular flap */}
          <polygon
            points="0,0 144,106 288,0"
            fill="url(#envelopeFlapGrad)"
            stroke="#b45309"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <defs>
            <linearGradient id="envelopeFlapGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="100%" stopColor="#f8e6c2" />
            </linearGradient>
          </defs>
        </svg>

        {/* Vintage Postage Stamp (Top-Right) */}
        <div className="absolute top-2.5 right-3 z-20 w-11 h-12 rounded-sm bg-gradient-to-br from-rose-700 to-amber-700 border border-dashed border-amber-200/90 shadow flex flex-col items-center justify-center text-amber-100 rotate-3 pointer-events-none">
          <span className="text-sm leading-none">🎂</span>
          <span className="text-[7px] font-bold tracking-wider uppercase mt-0.5">1 Day</span>
          <span className="text-[7px] font-bold tracking-wider uppercase leading-none">Late</span>
        </div>

        {/* Tiny Address Tag (Top-Left) */}
        <div className="absolute top-3 left-3.5 z-20 pointer-events-none">
          <span className="block text-[9px] uppercase tracking-widest text-amber-800/80 font-bold">
            Special Delivery
          </span>
          <span className="font-festive text-sm text-rose-800 leading-tight block">
            For {recipientName}
          </span>
        </div>

        {/* Raised 3D Crimson Wax Seal at Flap Tip */}
        <div className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-amber-400/40 blur-md animate-pulse" />
          <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-rose-500 via-red-700 to-rose-950 border-2 border-amber-300/85 shadow-[0_6px_14px_rgba(127,29,29,0.55),inset_0_2px_4px_rgba(255,255,255,0.35)] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <div className="w-9 h-9 rounded-full border border-amber-200/40 flex items-center justify-center">
              <Heart className="w-4 h-4 text-amber-200 fill-amber-200 drop-shadow" />
            </div>
          </div>
        </div>

        {/* Bottom Interactive Cue */}
        <div className="absolute bottom-2.5 inset-x-0 z-20 flex items-center justify-center pointer-events-none">
          <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-rose-900/10 border border-rose-800/20 text-[10px] font-bold text-rose-900 tracking-wide group-hover:bg-rose-800 group-hover:text-amber-100 transition-colors">
            <Sparkles className="w-2.5 h-2.5" />
            <span>Tap to break seal &amp; read</span>
          </div>
        </div>
      </div>
    </div>
  );
};
