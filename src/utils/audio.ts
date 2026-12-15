// High-Fidelity Web Audio Celebration Synthesizer
// Polyphonic arrangement: Bansuri (Flute) melody, Tanpura harmonic drone, Glockenspiel chimes & festive acoustic rhythm

class CelebrationAudioManager {
  private ctx: AudioContext | null = null;
  private isMusicPlaying: boolean = true; // ON BY DEFAULT as requested
  private musicInterval: any = null;
  private currentStep: number = 0;
  private droneGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.setupAudioNodes();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private setupAudioNodes() {
    if (!this.ctx) return;

    // Master volume gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);

    // Warm ambient echo / delay network
    this.delayNode = this.ctx.createDelay();
    this.delayNode.delayTime.setValueAtTime(0.24, this.ctx.currentTime);

    this.delayFeedback = this.ctx.createGain();
    this.delayFeedback.gain.setValueAtTime(0.28, this.ctx.currentTime);

    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1400, this.ctx.currentTime);

    this.delayNode.connect(delayFilter);
    delayFilter.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    delayFilter.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
  }

  // Ensure audio is initialized on user interaction (resolves browser autoplay policy)
  resumeOnUserInteraction() {
    this.initCtx();
    if (this.isMusicPlaying && !this.musicInterval) {
      this.startBackgroundMusic();
    }
  }

  // Play gift rattle sound on each tap
  playGiftTap(tapNumber: number) {
    try {
      this.initCtx();
      if (!this.ctx || !this.masterGain) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const freq = 260 + tapNumber * 90;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.6, this.ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.18);
    } catch {
      // autoplay fallback
    }
  }

  // Celebratory confetti pop fanfare
  playFanfare() {
    try {
      this.initCtx();
      if (!this.ctx || !this.masterGain) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        const startTime = this.ctx!.currentTime + idx * 0.08;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.18, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.65);

        osc.connect(gain);
        gain.connect(this.masterGain!);

        osc.start(startTime);
        osc.stop(startTime + 0.7);
      });
    } catch {
      // ignore
    }
  }

  // Candle blow whoosh and wish chime
  playCandleBlow() {
    try {
      this.initCtx();
      if (!this.ctx || !this.masterGain) return;

      // Soft wind whoosh
      const bufferSize = this.ctx.sampleRate * 0.45;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.4);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      whiteNoise.start();

      setTimeout(() => {
        this.playTwinkleChime();
      }, 300);
    } catch {
      // ignore
    }
  }

  // Crisp cake knife slicing sound
  playCakeSlice() {
    try {
      this.initCtx();
      if (!this.ctx || !this.masterGain) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.2);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.22);

      setTimeout(() => {
        this.playTwinkleChime();
      }, 140);
    } catch {
      // ignore
    }
  }

  // Twinkle harp chime
  playTwinkleChime() {
    try {
      this.initCtx();
      if (!this.ctx || !this.masterGain) return;
      const freqs = [784, 880, 988, 1175, 1318, 1568];
      freqs.forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const t = this.ctx!.currentTime + i * 0.06;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    } catch {
      // ignore
    }
  }

  // Card flip rustle
  playCardFlip() {
    try {
      this.initCtx();
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(160, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {
      // ignore
    }
  }

  // Toggle background celebration music
  toggleBackgroundMusic(): boolean {
    this.initCtx();
    if (this.isMusicPlaying) {
      this.stopBackgroundMusic();
      return false;
    } else {
      this.startBackgroundMusic();
      return true;
    }
  }

  // Start background festive melody
  startBackgroundMusic() {
    this.initCtx();
    if (!this.ctx) return;
    this.isMusicPlaying = true;

    this.startTanpuraDrone();

    // Raga Bilaval / Bhupali joyous festive Happy Birthday melody:
    // C4, C4, D4, C4, F4, E4 | C4, C4, D4, C4, G4, F4 | C4, C4, C5, A4, F4, E4, D4 | Bb4, Bb4, A4, F4, G4, F4
    const melodyPattern = [
      { f: 261.63, d: 280, type: 'flute' }, // C4  Hap-
      { f: 261.63, d: 180, type: 'flute' }, // C4  py
      { f: 293.66, d: 420, type: 'flute' }, // D4  Birth-
      { f: 261.63, d: 420, type: 'flute' }, // C4  day
      { f: 349.23, d: 420, type: 'flute' }, // F4  to
      { f: 329.63, d: 700, type: 'flute' }, // E4  you~
      { f: 0, d: 200, type: 'rest' },

      { f: 261.63, d: 280, type: 'flute' }, // C4  Hap-
      { f: 261.63, d: 180, type: 'flute' }, // C4  py
      { f: 293.66, d: 420, type: 'flute' }, // D4  Birth-
      { f: 261.63, d: 420, type: 'flute' }, // C4  day
      { f: 392.00, d: 420, type: 'flute' }, // G4  to
      { f: 349.23, d: 700, type: 'flute' }, // F4  you~
      { f: 0, d: 200, type: 'rest' },

      { f: 261.63, d: 280, type: 'flute' }, // C4  Hap-
      { f: 261.63, d: 180, type: 'flute' }, // C4  py
      { f: 523.25, d: 420, type: 'bell' },  // C5  Birth- (Celebratory bell)
      { f: 440.00, d: 420, type: 'flute' }, // A4  day
      { f: 349.23, d: 420, type: 'flute' }, // F4  dear
      { f: 329.63, d: 420, type: 'flute' }, // E4  Tan-
      { f: 293.66, d: 700, type: 'flute' }, // D4  ya~
      { f: 0, d: 200, type: 'rest' },

      { f: 466.16, d: 280, type: 'flute' }, // Bb4 Hap-
      { f: 466.16, d: 180, type: 'flute' }, // Bb4 py
      { f: 440.00, d: 420, type: 'flute' }, // A4  Birth-
      { f: 349.23, d: 420, type: 'flute' }, // F4  day
      { f: 392.00, d: 420, type: 'flute' }, // G4  to
      { f: 349.23, d: 800, type: 'bell' },  // F4  you~! (Joyful chime finish)
      { f: 0, d: 400, type: 'rest' }
    ];

    if (this.musicInterval) {
      clearTimeout(this.musicInterval);
      this.musicInterval = null;
    }

    const playNextNote = () => {
      if (!this.isMusicPlaying || !this.ctx) return;

      const note = melodyPattern[this.currentStep % melodyPattern.length];
      this.currentStep++;

      if (note.f > 0) {
        this.playMelodyNote(note.f, note.d, note.type);
      }

      this.musicInterval = setTimeout(playNextNote, note.d);
    };

    playNextNote();
  }

  // Rich Bansuri flute + chime tone
  private playMelodyNote(freq: number, durationMs: number, type: string) {
    if (!this.ctx || !this.masterGain) return;

    const t = this.ctx.currentTime;
    const durSec = durationMs / 1000;

    // Primary Flute Oscillator (Warm Sine + soft Triangle)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    // Gentle vibrato LFO (giving it human flute expression)
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();

    vibrato.frequency.setValueAtTime(5.2, t); // 5.2 Hz sweet Indian flute vibrato
    vibratoGain.gain.setValueAtTime(freq * 0.012, t); // subtle depth
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc1.frequency);

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, t);

    // Warm Lowpass Filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'bell' ? 2800 : 1600, t);

    // Envelope: Soft attack (35ms), steady sustain, gentle decay
    noteGain.gain.setValueAtTime(0.001, t);
    noteGain.gain.exponentialRampToValueAtTime(type === 'bell' ? 0.16 : 0.13, t + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.08, t + durSec * 0.7);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, t + durSec);

    osc1.connect(noteGain);
    osc2.connect(noteGain);
    noteGain.connect(filter);
    filter.connect(this.masterGain);

    if (this.delayNode) {
      filter.connect(this.delayNode);
    }

    vibrato.start(t);
    osc1.start(t);
    osc2.start(t);

    vibrato.stop(t + durSec);
    osc1.stop(t + durSec);
    osc2.stop(t + durSec);

    // Light rhythmic soft dholak beat tap on main downbeats
    if (this.currentStep % 4 === 1) {
      this.playAcousticBeat();
    }
  }

  // Soft Indian acoustic rhythmic tap
  private playAcousticBeat() {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);

    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.13);
  }

  // Warm continuous Indian Tanpura / Harmonium background drone (Root C3 + Fifth G3)
  private startTanpuraDrone() {
    if (!this.ctx || !this.masterGain || this.droneGain) return;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.droneGain.gain.exponentialRampToValueAtTime(0.045, this.ctx.currentTime + 1.5);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, this.ctx.currentTime);

    // C3 (130.81 Hz)
    const drone1 = this.ctx.createOscillator();
    drone1.type = 'triangle';
    drone1.frequency.setValueAtTime(130.81, this.ctx.currentTime);

    // G3 (196.00 Hz)
    const drone2 = this.ctx.createOscillator();
    drone2.type = 'sine';
    drone2.frequency.setValueAtTime(196.00, this.ctx.currentTime);

    drone1.connect(filter);
    drone2.connect(filter);
    filter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    drone1.start();
    drone2.start();
  }

  private stopTanpuraDrone() {
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, this.ctx.currentTime);
      this.droneGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
      setTimeout(() => {
        this.droneGain = null;
      }, 550);
    }
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearTimeout(this.musicInterval);
      this.musicInterval = null;
    }
    this.stopTanpuraDrone();
  }

  getIsMusicPlaying() {
    return this.isMusicPlaying;
  }
}

export const audioManager = new CelebrationAudioManager();
