import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sparkles, Heart } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface CompanionAvatarProps {
  recipientName: string;
  messages: string[];
}

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({ recipientName, messages }) => {
  const formattedMessages = useMemo(
    () =>
      (messages.length > 0
        ? messages
        : [`Happy Belated Birthday, {name}! 🎉 So sorry I'm 1 day late!`]).map((msg) =>
        msg.replace(/\{name\}/g, recipientName)
      ),
    [messages, recipientName]
  );

  const [messageIndex, setMessageIndex] = useState(0);
  const [position, setPosition] = useState<{ x: number; y: number }>(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const h = typeof window !== 'undefined' ? window.innerHeight : 800;
    return { x: Math.round(w * 0.45), y: Math.round(h * 0.72) };
  });
  const [isVisible, setIsVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const hasBeenDraggedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const movedDistanceRef = useRef(0);

  useEffect(() => {
    setMessageIndex((prev) => prev % formattedMessages.length);
  }, [formattedMessages.length]);

  useEffect(() => {
    // Appear after celebration opens
    const appearTimer = setTimeout(() => {
      setIsVisible(true);
    }, 1200);

    // Cycle messages every 6 seconds; only auto-float if user hasn't dragged it manually
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % formattedMessages.length);

      if (!hasBeenDraggedRef.current && !isDraggingRef.current && typeof window !== 'undefined') {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const newX = Math.round(((Math.random() * 55 + 18) / 100) * w);
        const newY = Math.round(((Math.random() * 45 + 32) / 100) * h);
        setPosition({ x: newX, y: newY });
      }
    }, 6000);

    // Keep within viewport bounds on window resize
    const handleResize = () => {
      setPosition((prev) => ({
        x: Math.max(48, Math.min(window.innerWidth - 48, prev.x)),
        y: Math.max(72, Math.min(window.innerHeight - 48, prev.y))
      }));
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(appearTimer);
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, [formattedMessages.length]);

  const handleNextMessage = () => {
    audioManager.playTwinkleChime();
    setMessageIndex((prev) => (prev + 1) % formattedMessages.length);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    setIsDragging(true);
    movedDistanceRef.current = 0;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = position.x;
    const origY = position.y;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      movedDistanceRef.current = Math.hypot(dx, dy);

      if (movedDistanceRef.current >= 6) {
        hasBeenDraggedRef.current = true;
      }

      const clampedX = Math.max(40, Math.min(window.innerWidth - 40, origX + dx));
      const clampedY = Math.max(68, Math.min(window.innerHeight - 40, origY + dy));
      setPosition({ x: clampedX, y: clampedY });
    };

    const handlePointerUp = () => {
      isDraggingRef.current = false;
      setIsDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);

      // If it was a short tap rather than a drag, cycle to the next message
      if (movedDistanceRef.current < 8) {
        handleNextMessage();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  if (!isVisible) return null;

  return (
    <div
      onPointerDown={handlePointerDown}
      className={`fixed z-40 select-none pointer-events-auto ${
        isDragging
          ? 'cursor-grabbing transition-none'
          : 'cursor-grab transition-all duration-1000 ease-out'
      }`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -50%)',
        touchAction: 'none'
      }}
    >
      <div className="flex items-end gap-3 group">
        {/* Speech Bubble */}
        <div
          className={`relative bg-white/95 text-rose-900 px-4 py-2.5 rounded-2xl shadow-2xl border-2 border-amber-300 max-w-[260px] text-xs sm:text-sm font-semibold transition-transform ${
            isDragging ? 'scale-[1.03]' : 'group-hover:scale-105'
          }`}
        >
          <p className="leading-snug">{formattedMessages[messageIndex]}</p>
          <div className="text-[10px] text-rose-500 font-bold mt-1 text-right flex items-center justify-end gap-1">
            <span>Tap or drag me</span>
            <Sparkles className="w-2.5 h-2.5" />
          </div>

          {/* Speech bubble pointer arrow */}
          <div
            className="absolute -right-2 bottom-3 w-0 h-0 
            border-t-[8px] border-t-transparent 
            border-b-[8px] border-b-transparent 
            border-l-[10px] border-l-white"
          />
        </div>

        {/* Companion Avatar Icon */}
        <div className="relative flex-shrink-0">
          <div
            className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-yellow-300 p-1 shadow-2xl ${
              isDragging ? 'scale-110' : 'animate-bounce'
            }`}
          >
            <div className="w-full h-full rounded-full bg-amber-950 flex items-center justify-center text-3xl sm:text-4xl shadow-inner border-2 border-amber-200">
              🥳
            </div>
          </div>
          {/* Heart Badge */}
          <div className="absolute -top-1 -right-1 bg-rose-500 text-white p-1 rounded-full shadow-md animate-pulse">
            <Heart className="w-3 h-3 fill-current" />
          </div>
        </div>
      </div>
    </div>
  );
};
