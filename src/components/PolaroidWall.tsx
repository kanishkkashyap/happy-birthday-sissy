import React, { useState, useEffect, useMemo } from 'react';
import { Shuffle, Mail, X } from 'lucide-react';
import { CelebrationConfig, MemoryPhoto } from '../types';
import { PolaroidCard } from './PolaroidCard';
import { EnvelopeCard } from './EnvelopeCard';
import { FestiveArtIllustration } from '../utils/illustrations';
import { audioManager } from '../utils/audio';

interface PolaroidWallProps {
  config: CelebrationConfig;
  photosMap: Record<string, string>;
  onOpenLetter: () => void;
}

export const PolaroidWall: React.FC<PolaroidWallProps> = ({
  config,
  photosMap,
  onOpenLetter
}) => {
  const photos: MemoryPhoto[] = useMemo(
    () =>
      config.memories.map((memory) => ({
        ...memory,
        imageUrl: photosMap[memory.id] || `./${memory.id}.jpg`
      })),
    [config.memories, photosMap]
  );

  // 4 polaroid photos + 1 interactive wax-sealed envelope = 5 scattered keepsake positions
  const totalItems = photos.length + 1;
  const [itemPositions, setItemPositions] = useState<Array<{ x: number; y: number; r: number }>>([]);
  const [highestZ, setHighestZ] = useState(30);
  const [activeZoomPhoto, setActiveZoomPhoto] = useState<MemoryPhoto | null>(null);
  const [zoomImageError, setZoomImageError] = useState(false);

  // Compute staggered coordinates across the viewport for the 4 photos + 1 envelope
  const layoutItems = (count: number) => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const height = typeof window !== 'undefined' ? window.innerHeight : 800;

    const cols = width >= 1024 ? 3 : 2;
    const spacingX = Math.min(300, (width - 140) / cols);
    const spacingY = Math.min(270, Math.max(200, (height - 220) / 2));

    const positions = Array.from({ length: count }, (_, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);

      // Place the envelope naturally among the photos (center-bottom on desktop or right alongside photos)
      const horizontalCenterOffset = row === 1 && cols === 3 ? spacingX * 0.35 : 0;
      const baseX = 50 + col * spacingX + horizontalCenterOffset + (Math.random() * 34 - 17);
      const baseY = 105 + row * spacingY + (Math.random() * 26 - 13);
      const rotate = Math.random() * 20 - 10;

      return {
        x: Math.max(20, Math.min(width - 285, baseX)),
        y: Math.max(92, Math.min(height - 340, baseY)),
        r: rotate
      };
    });

    setItemPositions(positions);
  };

  useEffect(() => {
    layoutItems(totalItems);
    const handleResize = () => layoutItems(totalItems);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [totalItems]);

  const handleShuffle = () => {
    audioManager.playCardFlip();
    layoutItems(totalItems);
  };

  const envelopePos = itemPositions[photos.length] || {
    x: 260,
    y: 260,
    r: -5
  };

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      {/* Background Banner with Crimson & Gold Typography */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0 px-4 text-center">
        <h1 className="font-festive text-4xl sm:text-7xl md:text-8xl text-yellow-300/25 leading-tight tracking-wide">
          Happy Belated Birthday
        </h1>
        <h2 className="font-display font-black text-5xl sm:text-8xl md:text-9xl text-amber-400/20 uppercase tracking-widest mt-1">
          {config.recipientName}
        </h2>
        <p className="text-xl sm:text-3xl font-festive text-amber-200/25 mt-4">
          ✨ {config.wallSubtitle} ✨
        </p>
      </div>

      {/* Floating Action Bar */}
      <div className="absolute top-4 left-4 z-40 flex flex-wrap items-center gap-2">
        <button
          onClick={onOpenLetter}
          className="flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-full shadow-lg border border-amber-300/40 cursor-pointer transition-all"
        >
          <Mail className="w-4 h-4" />
          <span>Open Sealed Letter</span>
        </button>

        <button
          onClick={handleShuffle}
          className="flex items-center gap-1.5 bg-black/40 hover:bg-black/60 text-amber-100 text-xs sm:text-sm font-semibold px-3 py-2 rounded-full shadow backdrop-blur-md border border-amber-300/30 cursor-pointer transition-all"
          title="Spread photos & envelope out"
        >
          <Shuffle className="w-3.5 h-3.5 text-amber-300" />
          <span>Spread Cards</span>
        </button>
      </div>

      {/* Instruction Tip */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 text-amber-200/85 text-xs text-center whitespace-nowrap">
        💡 Drag photos around · Tap the sealed envelope to open your letter · Pop floating balloons!
      </div>

      {/* Draggable 4 Polaroid Cards + 1 Wax-Sealed Envelope Among the Photos */}
      <div className="absolute inset-0 z-10 w-full h-full">
        {photos.map((photo, index) => {
          const pos = itemPositions[index] || {
            x: 60 + (index % 3) * 260,
            y: 120 + Math.floor(index / 3) * 240,
            r: (index % 2 === 0 ? 1 : -1) * 8
          };

          return (
            <PolaroidCard
              key={photo.id}
              photo={photo}
              recipientName={config.recipientName}
              initialX={pos.x}
              initialY={pos.y}
              initialRotate={pos.r}
              zIndex={highestZ + index}
              onBringToFront={() => setHighestZ((prev) => prev + 1)}
              onOpenZoom={(p) => {
                setZoomImageError(false);
                setActiveZoomPhoto(p);
              }}
            />
          );
        })}

        {/* Physical Wax-Sealed Envelope Placed Right Among the Photos */}
        <EnvelopeCard
          recipientName={config.recipientName}
          initialX={envelopePos.x}
          initialY={envelopePos.y}
          initialRotate={envelopePos.r}
          zIndex={highestZ + photos.length}
          onBringToFront={() => setHighestZ((prev) => prev + 1)}
          onOpenEnvelope={onOpenLetter}
        />
      </div>

      {/* Photo Zoom Modal */}
      {activeZoomPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveZoomPhoto(null)}
        >
          <div
            className="relative max-w-md w-full bg-amber-50 rounded-2xl p-4 border-2 border-amber-400 shadow-2xl text-amber-950"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveZoomPhoto(null)}
              className="absolute top-3 right-3 text-amber-900/70 hover:text-amber-950 p-1 rounded-full hover:bg-amber-100 cursor-pointer"
              aria-label="Close zoom preview"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full h-80 rounded-xl overflow-hidden bg-slate-900 border border-amber-200 shadow-inner">
              {activeZoomPhoto.imageUrl && !zoomImageError ? (
                <img
                  src={activeZoomPhoto.imageUrl}
                  alt={activeZoomPhoto.title}
                  onError={() => setZoomImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <FestiveArtIllustration
                  type={activeZoomPhoto.illustrationType}
                  title={activeZoomPhoto.title}
                  recipientName={config.recipientName}
                />
              )}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-festive text-2xl text-rose-900">{activeZoomPhoto.title}</h3>
                <span className="text-xs text-amber-700 font-semibold shrink-0">
                  {activeZoomPhoto.date}
                </span>
              </div>
              <p className="mt-2 text-sm text-amber-900 leading-relaxed font-body">
                &ldquo;{activeZoomPhoto.note}&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
