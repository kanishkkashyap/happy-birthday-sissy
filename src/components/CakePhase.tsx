import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Mic, Sparkles, ArrowRight, Hand } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface CakePhaseProps {
  recipientName: string;
  onProceedToCelebration: () => void;
}

type CakeStep = 'blowing' | 'cutting' | 'sliced';

export const CakePhase: React.FC<CakePhaseProps> = ({ recipientName, onProceedToCelebration }) => {
  const [cakeStep, setCakeStep] = useState<CakeStep>('blowing');
  const [isBlowing, setIsBlowing] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micVolume, setMicVolume] = useState(0);

  // Slicing gesture state
  const [knifePos, setKnifePos] = useState({ x: 0, y: 0 });
  const [isSlicing, setIsSlicing] = useState(false);
  const [sliceProgress, setSliceProgress] = useState(0); // 0 to 100
  const cakeAreaRef = useRef<HTMLDivElement | null>(null);
  const sliceStartPos = useRef<{ x: number; y: number } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const blowCounterRef = useRef<number>(0);

  // Microphone detection for blowing out the candle
  useEffect(() => {
    let active = true;

    async function initMic() {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        const micSource = ctx.createMediaStreamSource(stream);
        micSource.connect(analyser);

        setMicActive(true);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const checkVolume = () => {
          if (!active) return;
          analyser.getByteFrequencyData(dataArray);

          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setMicVolume(Math.min(100, Math.round(avg * 1.5)));

          // Blow threshold
          if (avg > 42) {
            blowCounterRef.current += 1;
            setIsBlowing(true);

            if (blowCounterRef.current >= 12 && cakeStep === 'blowing') {
              extinguishCandle();
              return;
            }
          } else {
            blowCounterRef.current = Math.max(0, blowCounterRef.current - 1);
            setIsBlowing(false);
          }

          animFrameRef.current = requestAnimationFrame(checkVolume);
        };

        checkVolume();
      } catch (err) {
        console.warn('Microphone permission not granted:', err);
      }
    }

    if (cakeStep === 'blowing') {
      initMic();
    }

    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cakeStep]);

  const extinguishCandle = () => {
    if (cakeStep !== 'blowing') return;

    // Stop mic stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    // Play whoosh & magical twinkle
    audioManager.playCandleBlow();

    // Confetti burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.5 },
      colors: ['#ffd700', '#ff69b4', '#00e5ff', '#ffeb3b', '#e91e63'],
      zIndex: 9999
    });

    // Move to cutting step
    setTimeout(() => {
      setCakeStep('cutting');
    }, 1200);
  };

  // Perform the slice
  const completeSlice = () => {
    setSliceProgress(100);
    setCakeStep('sliced');
    audioManager.playCakeSlice();

    // Fanfare and confetti
    confetti({
      particleCount: 140,
      spread: 90,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#ef4444', '#10b981', '#ec4899', '#ffd700'],
      zIndex: 9999
    });

    setTimeout(() => {
      confetti({
        particleCount: 80,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.65 }
      });
      confetti({
        particleCount: 80,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.65 }
      });
    }, 250);
  };

  // Touch / pointer gesture handlers for slicing the cake
  const handlePointerDown = (e: React.PointerEvent) => {
    if (cakeStep !== 'cutting') return;
    setIsSlicing(true);
    sliceStartPos.current = { x: e.clientX, y: e.clientY };
    setKnifePos({ x: 0, y: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isSlicing || !sliceStartPos.current || cakeStep !== 'cutting') return;

    const dy = e.clientY - sliceStartPos.current.y;
    const dx = e.clientX - sliceStartPos.current.x;

    // Constrain knife position visually
    setKnifePos({ x: dx * 0.7, y: Math.max(0, dy) });

    // Progress percentage based on downward slice distance (aim for ~80px swipe)
    const progress = Math.min(100, Math.max(0, (dy / 80) * 100));
    setSliceProgress(progress);

    if (dy > 75) {
      setIsSlicing(false);
      completeSlice();
    }
  };

  const handlePointerUp = () => {
    if (isSlicing && cakeStep === 'cutting') {
      setIsSlicing(false);
      if (sliceProgress > 60) {
        completeSlice();
      } else {
        // Reset knife if not sliced far enough
        setKnifePos({ x: 0, y: 0 });
        setSliceProgress(0);
      }
    }
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden z-20"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Background ambient glow */}
      <div className="absolute top-1/3 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header Titles */}
      {cakeStep === 'blowing' && (
        <>
          <h2 className="font-festive text-3xl sm:text-5xl md:text-6xl text-amber-200 drop-shadow-md mb-2">
            Make a Wish, {recipientName}! 🕯️
          </h2>
          <p className="text-amber-100/90 text-sm sm:text-base max-w-md mb-6">
            {micActive
              ? 'Blow gently into your microphone to blow out the candle!'
              : 'Tap the candle flame to make your belated birthday wish!'}
          </p>
        </>
      )}

      {cakeStep === 'cutting' && (
        <>
          <h2 className="font-festive text-3xl sm:text-5xl md:text-6xl text-amber-200 drop-shadow-md mb-2 animate-bounce">
            Cut the Cake, {recipientName}! 🔪🎂
          </h2>
          <div className="flex items-center gap-1.5 justify-center text-amber-100 text-sm sm:text-base max-w-md mb-6 font-semibold">
            <Hand className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>Swipe or drag the golden knife down across the cake to slice!</span>
          </div>
        </>
      )}

      {cakeStep === 'sliced' && (
        <>
          <h2 className="font-festive text-3xl sm:text-5xl md:text-6xl text-amber-200 drop-shadow-md mb-2 animate-pulse">
            🎉 First Slice Served! 🎉
          </h2>
          <p className="text-amber-100/90 text-sm sm:text-base max-w-md mb-6 font-medium">
            A day late, so you officially get the biggest, sweetest slice! May your year be pure magic!
          </p>
        </>
      )}

      {/* The Interactive Cake & Knife Area */}
      <div
        ref={cakeAreaRef}
        onPointerDown={handlePointerDown}
        className="relative my-4 touch-none cursor-pointer flex flex-col items-center justify-center"
      >
        {/* Floating Candle (Active during blowing step) */}
        {cakeStep === 'blowing' && (
          <div
            className="absolute -top-14 left-1/2 -translate-x-1/2 flex flex-col items-center z-30 cursor-pointer"
            onClick={extinguishCandle}
          >
            <div
              className={`w-6 h-10 candle-flame transition-all duration-300 ${
                isBlowing ? 'candle-flame-blowing' : ''
              }`}
            />
            {/* Candle stick */}
            <div className="w-3.5 h-12 bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-500 rounded-t-sm shadow-md border border-amber-200/50" />
          </div>
        )}

        {/* Realistic Styled Birthday Cake Box */}
        <div className="relative flex items-center justify-center">
          {cakeStep === 'sliced' ? (
            /* Sliced Cake Representation: Separated Slice on Decorative Plate */
            <div className="flex items-center gap-6 animate-in zoom-in-95 duration-500">
              {/* Main Cake with Cut Wedge */}
              <div className="relative text-8xl sm:text-9xl md:text-[130px] drop-shadow-2xl opacity-95">
                🎂
                <div className="absolute top-1/2 right-4 w-12 h-16 bg-amber-950/60 blur-xs rounded-full" />
              </div>

              {/* Detached Delicious Cake Slice on Golden Plate */}
              <div className="flex flex-col items-center transform translate-x-3 -translate-y-2 animate-bounce">
                <div className="text-7xl sm:text-8xl md:text-[110px] drop-shadow-[0_10px_20px_rgba(245,158,11,0.5)]">
                  🍰
                </div>
                <div className="w-24 h-3 bg-amber-400/80 rounded-full shadow-lg border border-amber-300 -mt-2" />
                <span className="text-[11px] font-bold text-amber-200 mt-1 uppercase tracking-wider">
                  {recipientName}&apos;s Piece 💖
                </span>
              </div>
            </div>
          ) : (
            /* Intact Cake with Live Slicing Trail */
            <div className="relative">
              <div
                className="text-8xl sm:text-9xl md:text-[140px] drop-shadow-[0_15px_30px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:scale-105"
                onClick={() => {
                  if (cakeStep === 'blowing') extinguishCandle();
                  else if (cakeStep === 'cutting') completeSlice();
                }}
              >
                🎂
              </div>

              {/* Glowing Slice Line / Slash Trail when slicing */}
              {cakeStep === 'cutting' && sliceProgress > 0 && (
                <div
                  className="absolute top-8 left-1/2 -translate-x-1/2 w-1.5 bg-gradient-to-b from-yellow-300 via-white to-amber-400 rounded-full shadow-[0_0_15px_#f59e0b] pointer-events-none transition-all"
                  style={{ height: `${sliceProgress * 1.1}px` }}
                />
              )}
            </div>
          )}

          {/* Golden Knife Slicing Affordance (Shown in cutting step) */}
          {cakeStep === 'cutting' && (
            <div
              className={`absolute -top-12 right-2 sm:right-6 z-40 transition-transform ${
                isSlicing ? 'cursor-grabbing' : 'cursor-grab animate-bounce'
              }`}
              style={{
                transform: `translate3d(${knifePos.x}px, ${knifePos.y}px, 0px) rotate(-35deg)`
              }}
              title="Drag or swipe knife across cake!"
            >
              <div className="flex items-center gap-1 bg-amber-100/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-2xl border-2 border-amber-400">
                <span className="text-3xl sm:text-4xl filter drop-shadow">🔪</span>
                <span className="text-[11px] font-extrabold text-amber-950 uppercase tracking-tight">
                  Drag Down
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls & Action Buttons */}
      <div className="mt-8 flex flex-col items-center gap-3">
        {/* Step 1: Blow Microphone meter or Tap button */}
        {cakeStep === 'blowing' && (
          <>
            {micActive ? (
              <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-amber-400/40 shadow-lg">
                <Mic className={`w-4 h-4 ${isBlowing ? 'text-green-400 animate-pulse' : 'text-amber-300'}`} />
                <span className="text-xs sm:text-sm text-amber-100 font-medium">
                  {isBlowing ? 'Blowing detected! Keep blowing...' : 'Listening to your blow...'}
                </span>
                <div className="w-16 h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-75"
                    style={{ width: `${micVolume}%` }}
                  />
                </div>
              </div>
            ) : null}

            <button
              onClick={extinguishCandle}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-semibold px-6 py-2.5 rounded-full shadow-lg border border-amber-300/40 transition-all cursor-pointer text-sm"
            >
              <Sparkles className="w-4 h-4" />
              <span>Tap to Blow Out Candle</span>
            </button>
          </>
        )}

        {/* Step 2: Slice Gesture Helper Button */}
        {cakeStep === 'cutting' && (
          <button
            onClick={completeSlice}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-300 hover:to-rose-400 text-amber-950 font-bold px-7 py-3 rounded-full shadow-2xl transition-all cursor-pointer text-sm animate-pulse"
          >
            <span>Tap to Quick Slice 🍰</span>
          </button>
        )}

        {/* Step 3: Advance to Polaroid Memory Wall */}
        {cakeStep === 'sliced' && (
          <button
            onClick={onProceedToCelebration}
            className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-8 py-3.5 rounded-full shadow-2xl transition-all cursor-pointer text-sm sm:text-base animate-bounce"
          >
            <span>Open {recipientName}&apos;s Memory Wall</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
