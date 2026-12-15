import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, RotateCcw, Flower2 } from 'lucide-react';
import { CelebrationPhase } from '../types';
import { audioManager } from '../utils/audio';

interface TopBarProps {
  recipientName: string;
  currentPhase: CelebrationPhase;
  onSetPhase: (phase: CelebrationPhase) => void;
  petalsActive: boolean;
  onTogglePetals: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  recipientName,
  currentPhase,
  onSetPhase,
  petalsActive,
  onTogglePetals
}) => {
  // ON BY DEFAULT
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsMuted(!audioManager.getIsMusicPlaying());
  }, []);

  const handleToggleAudio = () => {
    const isPlaying = audioManager.toggleBackgroundMusic();
    setIsMuted(!isPlaying);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-black/35 backdrop-blur-md border-b border-amber-300/20 text-white select-none">
      {/* Zone 1: Single wordmark */}
      <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
        <span className="text-amber-300 text-lg">✨</span>
        <span className="font-festive text-base sm:text-xl text-amber-200 tracking-wide">
          Happy Belated Birthday, {recipientName}
        </span>
      </div>

      {/* Zone 2: Navigation Phase Selectors */}
      <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-amber-100/80">
        <button
          onClick={() => onSetPhase('gift')}
          className={`hover:text-amber-200 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            currentPhase === 'gift' ? 'text-amber-300 underline font-bold' : ''
          }`}
        >
          <span>🎁 Gift Box</span>
        </button>
        <span className="text-amber-400/40" aria-hidden="true">·</span>
        <button
          onClick={() => onSetPhase('cake')}
          className={`hover:text-amber-200 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            currentPhase === 'cake' ? 'text-amber-300 underline font-bold' : ''
          }`}
        >
          <span>🎂 Cake &amp; Wish</span>
        </button>
        <span className="text-amber-400/40" aria-hidden="true">·</span>
        <button
          onClick={() => onSetPhase('celebration')}
          className={`hover:text-amber-200 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            currentPhase === 'celebration' ? 'text-amber-300 underline font-bold' : ''
          }`}
        >
          <span>✨ Memory Wall</span>
        </button>
      </nav>

      {/* Zone 3: Primary Actions (Petals, Music Toggle, Restart) — Clean Gift Mode */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Petal toggle */}
        <button
          onClick={onTogglePetals}
          className={`p-2 rounded-full border text-xs transition-all cursor-pointer ${
            petalsActive
              ? 'bg-rose-500/30 border-rose-400 text-rose-200'
              : 'bg-black/30 border-white/20 text-white/60 hover:text-white'
          }`}
          title={petalsActive ? 'Turn off petals' : 'Turn on flower petals'}
        >
          <Flower2 className="w-4 h-4" />
        </button>

        {/* Music toggle - ON by default with active glowing golden styling */}
        <button
          onClick={handleToggleAudio}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
            !isMuted
              ? 'bg-gradient-to-r from-amber-500/30 to-rose-500/30 border-amber-300 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.4)]'
              : 'bg-black/30 border-white/20 text-white/60 hover:text-white'
          }`}
          title="Toggle celebration music"
        >
          {!isMuted ? (
            <>
              <Volume2 className="w-4 h-4 text-amber-300 animate-pulse" />
              <span className="hidden sm:inline">Music ON</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4" />
              <span className="hidden sm:inline">Music OFF</span>
            </>
          )}
        </button>

        {/* Restart Flow button */}
        <button
          onClick={() => onSetPhase('gift')}
          className="p-2 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 text-amber-200/80 hover:text-amber-100 transition-colors cursor-pointer"
          title="Restart celebration from beginning"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
