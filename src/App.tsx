import React, { useState, useEffect } from 'react';
import { CelebrationConfig, CelebrationPhase } from './types';
import { TopBar } from './components/TopBar';
import { PetalShower } from './components/PetalShower';
import { GiftPhase } from './components/GiftPhase';
import { CakePhase } from './components/CakePhase';
import { PolaroidWall } from './components/PolaroidWall';
import { CompanionAvatar } from './components/CompanionAvatar';
import { FloatingBalloons } from './components/FloatingBalloons';
import { HeartfeltLetterModal } from './components/HeartfeltLetterModal';
import { audioManager } from './utils/audio';
import { loadSavedPhotos } from './utils/photoStorage';
import bundledConfigData from './assets/celebrationConfig.json';
import embeddedPhotosData from './assets/embeddedPhotos.json';

const CELEBRATION_CONFIG = bundledConfigData as CelebrationConfig;
const EMBEDDED_PHOTOS = (embeddedPhotosData || {}) as Record<string, string>;

export default function App() {
  const [phase, setPhase] = useState<CelebrationPhase>('gift');
  const [petalsActive, setPetalsActive] = useState<boolean>(true);
  const [isLetterOpen, setIsLetterOpen] = useState<boolean>(false);
  const [photosMap, setPhotosMap] = useState<Record<string, string>>(() => ({
    ...EMBEDDED_PHOTOS
  }));

  // Update browser tab title dynamically
  useEffect(() => {
    document.title = `Happy Belated Birthday, ${CELEBRATION_CONFIG.recipientName}!`;
  }, []);

  // Ensure any locally cached photos are merged as fallback if embedded map is missing a slot
  useEffect(() => {
    let mounted = true;
    async function hydratePhotos() {
      const savedPhotos = await loadSavedPhotos();
      if (!mounted) return;
      setPhotosMap((prev) => ({
        ...savedPhotos,
        ...prev
      }));
    }
    hydratePhotos();

    return () => {
      mounted = false;
    };
  }, []);

  // Resume and start music on first user click or tap anywhere
  useEffect(() => {
    const handleFirstGesture = () => {
      audioManager.resumeOnUserInteraction();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const handleOpenGift = () => {
    setPhase('cake');
  };

  const handleProceedToCelebration = () => {
    setPhase('celebration');
    if (!audioManager.getIsMusicPlaying()) {
      audioManager.startBackgroundMusic();
    }
  };

  const handleOpenLetter = () => {
    audioManager.playTwinkleChime();
    setIsLetterOpen(true);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-[#8a0f0f] via-[#b8380d] to-[#d97706] festive-pattern text-slate-100 select-none">
      {/* Top Bar Navigation (Clean Gift Mode — No Settings / Editor) */}
      <TopBar
        recipientName={CELEBRATION_CONFIG.recipientName}
        currentPhase={phase}
        onSetPhase={(newPhase) => setPhase(newPhase)}
        petalsActive={petalsActive}
        onTogglePetals={() => setPetalsActive(!petalsActive)}
      />

      {/* Falling Flower Petal Shower */}
      <PetalShower active={petalsActive} />

      {/* Main Content by Phase */}
      <main className="w-full h-full pt-14">
        {phase === 'gift' && (
          <GiftPhase
            recipientName={CELEBRATION_CONFIG.recipientName}
            belatedBadge={CELEBRATION_CONFIG.belatedBadge}
            giftSubtitle={CELEBRATION_CONFIG.giftSubtitle}
            onOpenGift={handleOpenGift}
          />
        )}

        {phase === 'cake' && (
          <CakePhase
            recipientName={CELEBRATION_CONFIG.recipientName}
            onProceedToCelebration={handleProceedToCelebration}
          />
        )}

        {phase === 'celebration' && (
          <>
            <FloatingBalloons recipientName={CELEBRATION_CONFIG.recipientName} />
            <PolaroidWall
              config={CELEBRATION_CONFIG}
              photosMap={photosMap}
              onOpenLetter={handleOpenLetter}
            />
            <CompanionAvatar
              recipientName={CELEBRATION_CONFIG.recipientName}
              messages={CELEBRATION_CONFIG.companionMessages}
            />
          </>
        )}
      </main>

      {/* Physical Wax-Seal Envelope & Letter Opening Modal */}
      <HeartfeltLetterModal
        config={CELEBRATION_CONFIG}
        isOpen={isLetterOpen}
        onClose={() => setIsLetterOpen(false)}
      />
    </div>
  );
}
