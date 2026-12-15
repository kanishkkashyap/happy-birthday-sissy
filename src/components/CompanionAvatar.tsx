import React, { useState, useEffect, useMemo } from 'react';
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
  const [position, setPosition] = useState({ x: 40, y: 70 }); // in percentages
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setMessageIndex((prev) => prev % formattedMessages.length);
  }, [formattedMessages.length]);

  useEffect(() => {
    // Appear after celebration opens
    const appearTimer = setTimeout(() => {
      setIsVisible(true);
    }, 1200);

    // Gently float to different spots on screen
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % formattedMessages.length);

      // Random float positions within safe viewport boundary
      const newX = Math.floor(Math.random() * 55) + 15; // 15% to 70%
      const newY = Math.floor(Math.random() * 45) + 35; // 35% to 80%
      setPosition({ x: newX, y: newY });
    }, 6000);

    return () => {
      clearTimeout(appearTimer);
      clearInterval(interval);
    };
  }, [formattedMessages.length]);

  const handleNextMessage = () => {
    audioManager.playTwinkleChime();
    setMessageIndex((prev) => (prev + 1) % formattedMessages.length);
  };

  if (!isVisible) return null;

  return (
    <div
      className="fixed z-40 transition-all duration-1000 ease-out select-none pointer-events-auto"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)'
      }}
    >
      <div className="flex items-end gap-3 group cursor-pointer" onClick={handleNextMessage}>
        {/* Speech Bubble */}
        <div className="relative bg-white/95 text-rose-900 px-4 py-2.5 rounded-2xl shadow-2xl border-2 border-amber-300 max-w-[260px] text-xs sm:text-sm font-semibold transition-all group-hover:scale-105">
          <p className="leading-snug">{formattedMessages[messageIndex]}</p>
          <div className="text-[10px] text-rose-500 font-bold mt-1 text-right flex items-center justify-end gap-1">
            <span>Tap me</span>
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
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-yellow-300 p-1 shadow-2xl animate-bounce">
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
