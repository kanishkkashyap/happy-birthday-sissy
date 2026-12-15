import React from 'react';
import { IllustrationType } from '../types';

interface FestiveArtIllustrationProps {
  type: IllustrationType | string;
  title: string;
  recipientName?: string;
  isEditMode?: boolean;
}

export const FestiveArtIllustration: React.FC<FestiveArtIllustrationProps> = ({
  type,
  title,
  recipientName = 'Sissy'
}) => {
  const editHint = null;

  switch (type) {
    case 'radiance':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#5c0b16] via-[#8a1c14] to-[#b45309] flex flex-col items-center justify-between p-4 relative overflow-hidden text-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fde047_1.5px,transparent_1.5px)] [background-size:16px_16px]" />

          <div className="w-full flex justify-between items-center z-10 text-[10px] tracking-widest uppercase font-semibold text-amber-200/90">
            <span>✨ Golden Keepsake</span>
            <span>01</span>
          </div>

          <div className="flex flex-col items-center z-10 my-auto text-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-300 via-rose-500 to-amber-500 p-1 shadow-2xl flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#4a0c12] flex items-center justify-center text-4xl">
                  👑
                </div>
              </div>
              <div className="absolute -top-1 -right-1 text-xl animate-pulse">✨</div>
            </div>
            <span className="text-[11px] uppercase tracking-widest text-amber-200 font-bold mt-3">
              {recipientName}
            </span>
            <span className="text-sm font-semibold text-white mt-0.5">{title}</span>
            {editHint}
          </div>

          <div className="w-full flex justify-between items-center text-[10px] text-amber-100/80 z-10 pt-2 border-t border-white/15">
            <span>Best Sissy Ever</span>
            <span>💛 Forever</span>
          </div>
        </div>
      );

    case 'candid':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#4c0d24] via-[#7f1d1d] to-[#9a3412] flex flex-col justify-between p-3.5 relative overflow-hidden text-white font-mono">
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px)] [background-size:100%_4px]" />

          <div className="flex justify-between items-center z-10 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-amber-300 font-bold">MEMORY FRAME</span>
            </div>
            <span className="text-amber-100/80">02</span>
          </div>

          <div className="flex flex-col items-center justify-center z-10 my-auto text-center">
            <div className="relative w-28 h-28 border border-amber-300/40 rounded-lg flex items-center justify-center bg-black/20">
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-amber-300" />
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-amber-300" />
              <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-amber-300" />
              <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-amber-300" />
              <span className="text-5xl">📸</span>
            </div>
            <span className="text-xs font-sans font-bold text-amber-200 mt-3">{title}</span>
            {editHint}
          </div>

          <div className="flex justify-between items-center z-10 text-[10px] text-amber-200/85 pt-1.5 border-t border-white/15 font-sans">
            <span>Favorite Candid</span>
            <span>✨ Pure Joy</span>
          </div>
        </div>
      );

    case 'glow':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#78350f] via-[#b45309] to-[#991b1b] flex flex-col justify-between p-4 relative overflow-hidden text-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fef08a_1.5px,transparent_1.5px)] [background-size:18px_18px]" />

          <div className="flex justify-between items-center z-10 text-[10px] uppercase tracking-widest text-yellow-200 font-semibold">
            <span>🌟 Golden Hour</span>
            <span>03</span>
          </div>

          <div className="flex flex-col items-center justify-center z-10 my-auto text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-yellow-300/30 to-amber-500/30 border-2 border-amber-200/60 flex items-center justify-center shadow-[0_0_30px_rgba(251,191,36,0.4)]">
              <span className="text-5xl">💛</span>
            </div>
            <span className="text-sm font-bold text-yellow-100 mt-3">{title}</span>
            {editHint}
          </div>

          <div className="flex justify-between items-center z-10 text-[10px] text-yellow-100/85 pt-1.5 border-t border-white/15">
            <span>Always Shining</span>
            <span>✨</span>
          </div>
        </div>
      );

    case 'bond':
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#450a0a] via-[#7c2d12] to-[#b45309] flex flex-col items-center justify-between p-4 relative overflow-hidden text-white">
          <div className="w-full flex justify-between items-center z-10 text-[10px] uppercase tracking-widest text-amber-200 font-semibold">
            <span>🌟 Sibling Bond</span>
            <span>04</span>
          </div>

          <div className="flex flex-col items-center z-10 my-auto text-center">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-rose-700 to-amber-600 border-2 border-amber-300/70 p-2 shadow-2xl flex items-center justify-center relative">
              <span className="text-4xl">🥂</span>
              <div className="absolute -top-2 -right-2 text-lg">✨</div>
              <div className="absolute -bottom-2 -left-2 text-lg">💛</div>
            </div>
            <span className="text-sm font-bold text-amber-100 mt-3">{title}</span>
            {editHint}
          </div>

          <div className="w-full text-center text-[10px] text-amber-200/85 z-10 pt-1.5 border-t border-white/15">
            &ldquo;Best laughs &amp; endless memories&rdquo;
          </div>
        </div>
      );

    case 'celebration':
    default:
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#6b0f1a] via-[#991b1b] to-[#d97706] flex flex-col items-center justify-between p-4 relative overflow-hidden text-white">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fde047_1.5px,transparent_1.5px)] [background-size:16px_16px]" />

          <div className="w-full flex justify-between items-center z-10 text-[10px] uppercase tracking-widest text-amber-200 font-bold">
            <span>🎂 Belated Edition</span>
            <span>05</span>
          </div>

          <div className="flex flex-col items-center z-10 my-auto text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-200 via-rose-400 to-amber-500 p-1 shadow-2xl flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#4a0c12] flex items-center justify-center text-4xl">
                🎉
              </div>
            </div>
            <span className="text-sm font-bold text-amber-100 mt-3">{title}</span>
            <span className="text-[10px] text-amber-100/80 mt-0.5">
              1 Day Late, Twice the Love
            </span>
            {editHint}
          </div>

          <div className="w-full flex justify-between items-center text-[10px] text-amber-200/85 z-10 pt-1.5 border-t border-white/15">
            <span>Happy Belated Birthday</span>
            <span>💖</span>
          </div>
        </div>
      );
  }
};
