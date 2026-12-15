import React, { useState, useEffect } from 'react';
import { RotateCw, ZoomIn, Heart } from 'lucide-react';
import { MemoryPhoto } from '../types';
import { FestiveArtIllustration } from '../utils/illustrations';
import { audioManager } from '../utils/audio';

interface PolaroidCardProps {
  photo: MemoryPhoto;
  recipientName: string;
  initialX: number;
  initialY: number;
  initialRotate: number;
  zIndex: number;
  onBringToFront: () => void;
  onOpenZoom: (photo: MemoryPhoto) => void;
}

export const PolaroidCard: React.FC<PolaroidCardProps> = ({
  photo,
  recipientName,
  initialX,
  initialY,
  initialRotate,
  zIndex,
  onBringToFront,
  onOpenZoom
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Sync position when cards are reshuffled or resized
  useEffect(() => {
    setPos({ x: initialX, y: initialY });
  }, [initialX, initialY]);

  useEffect(() => {
    setImageError(false);
  }, [photo.imageUrl]);

  // Drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }

    onBringToFront();
    setIsDragging(true);

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = pos.x;
    const origY = pos.y;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      setPos({ x: origX + dx, y: origY + dy });
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioManager.playCardFlip();
    setIsFlipped(!isFlipped);
  };

  const hasRealImage = Boolean(photo.imageUrl && !imageError);

  return (
    <div
      onPointerDown={handlePointerDown}
      className={`absolute select-none cursor-grab active:cursor-grabbing transition-shadow duration-200 ${
        isDragging ? 'shadow-[0_25px_50px_rgba(0,0,0,0.6)] scale-[1.03]' : 'shadow-[0_15px_30px_rgba(0,0,0,0.35)]'
      }`}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0px) rotate(${initialRotate}deg)`,
        zIndex,
        touchAction: 'none'
      }}
    >
      <div className="relative w-56 sm:w-64 bg-amber-50 rounded-xl p-3 border-2 border-amber-300/80 shadow-inner overflow-hidden">
        {/* Golden Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-rose-500 to-amber-400" />

        {/* Card Front (Photo) */}
        {!isFlipped ? (
          <div>
            {/* Image container */}
            <div className="relative w-full h-64 rounded-lg overflow-hidden bg-slate-900 border border-amber-200/60 shadow-inner group">
              {hasRealImage ? (
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover pointer-events-none"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <FestiveArtIllustration
                  type={photo.illustrationType}
                  title={photo.title}
                  recipientName={recipientName}
                />
              )}

              {/* Clean zoom button only */}
              <div className="absolute top-2 right-2 flex gap-1.5 opacity-85 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenZoom(photo);
                  }}
                  className="bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full shadow backdrop-blur cursor-pointer"
                  title="Zoom photo"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Polaroid bottom caption */}
            <div className="mt-3 px-1 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="font-festive text-base text-amber-950 font-bold leading-tight truncate max-w-[145px]">
                  {photo.title}
                </h4>
                <p className="text-[11px] text-amber-800/80 font-medium truncate max-w-[145px]">
                  {photo.date}
                </p>
              </div>

              <button
                onClick={handleFlip}
                className="flex items-center gap-1 text-[11px] font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 px-2.5 py-1 rounded-full transition-colors cursor-pointer shrink-0"
                title="Read memory note"
              >
                <span>Note</span>
                <RotateCw className="w-3 h-3" />
              </button>
            </div>
          </div>
        ) : (
          /* Card Back (Heartfelt Memory Note) */
          <div className="h-[314px] flex flex-col justify-between p-2 text-amber-950">
            <div>
              <div className="flex items-center justify-between border-b border-amber-300/60 pb-2 mb-2">
                <div className="flex items-center gap-1 text-rose-700 text-xs font-bold">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>Memory Note</span>
                </div>
                <span className="text-[10px] text-amber-700">{photo.date}</span>
              </div>

              <h4 className="font-festive text-lg text-amber-900 mb-2">{photo.title}</h4>

              <p className="text-xs sm:text-sm text-amber-900/90 leading-relaxed font-body italic">
                &ldquo;{photo.note}&rdquo;
              </p>
            </div>

            <div className="pt-2 border-t border-amber-300/40 flex items-center justify-between">
              <span className="text-[10px] text-amber-600 font-semibold uppercase">
                Forever Memories
              </span>

              <button
                onClick={handleFlip}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
              >
                <span>View Photo</span>
                <RotateCw className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
