// Advanced Singleton Web Audio Binaural Beat Generator
// Alpha (10Hz) for relaxed focus / attention tasks.
// Gamma (40Hz) for deep working memory / cognitive load tasks.

class BinauralAudioEngine {
  private audioCtx: AudioContext | null = null;
  private oscLeft: OscillatorNode | null = null;
  private oscRight: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private currentWaveType: 'alpha' | 'gamma' | null = null;
  private isPlaying: boolean = false;
  private volume: number = 0.05; // soft, subtle background hum

  public start(waveType: 'alpha' | 'gamma') {
    if (this.isPlaying && this.currentWaveType === waveType) {
      return; // Already playing the correct frequency
    }

    // If already playing something else, stop it first
    this.stop();

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported in this browser.');
        return;
      }

      const ctx = new AudioContextClass();
      this.audioCtx = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(this.volume, ctx.currentTime);
      this.gainNode = gain;

      // Binaural carrier parameters:
      // Left ear gets carrier frequency, Right ear gets carrier + target frequency offset
      const carrier = 200; // Hz
      const offset = waveType === 'alpha' ? 10 : 40; // Alpha (10Hz) or Gamma (40Hz)

      const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      const oscL = ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(carrier, ctx.currentTime);
      this.oscLeft = oscL;

      const oscR = ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(carrier + offset, ctx.currentTime);
      this.oscRight = oscR;

      if (pannerLeft && pannerRight) {
        pannerLeft.pan.setValueAtTime(-1, ctx.currentTime); // hard left
        pannerRight.pan.setValueAtTime(1, ctx.currentTime); // hard right

        oscL.connect(pannerLeft).connect(gain);
        oscR.connect(pannerRight).connect(gain);
      } else {
        // Fallback for browsers without StereoPanner support
        oscL.connect(gain);
        oscR.connect(gain);
      }

      gain.connect(ctx.destination);
      oscL.start();
      oscR.start();

      this.currentWaveType = waveType;
      this.isPlaying = true;
      console.log(`Binaural Audio Engine started: ${waveType.toUpperCase()} wave active.`);
    } catch (e) {
      console.error('Binaural Audio Engine failed to start:', e);
    }
  }

  public stop() {
    try {
      if (this.oscLeft) {
        this.oscLeft.stop();
        this.oscLeft.disconnect();
      }
      if (this.oscRight) {
        this.oscRight.stop();
        this.oscRight.disconnect();
      }
      if (this.gainNode) {
        this.gainNode.disconnect();
      }
      if (this.audioCtx && this.audioCtx.state !== 'closed') {
        this.audioCtx.close();
      }
    } catch (e) {
      console.error('Error stopping Binaural Audio Engine:', e);
    }

    this.oscLeft = null;
    this.oscRight = null;
    this.gainNode = null;
    this.audioCtx = null;
    this.currentWaveType = null;
    this.isPlaying = false;
  }

  public setVolume(vol: number) {
    this.volume = vol;
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(vol, this.audioCtx.currentTime);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentWaveType(): 'alpha' | 'gamma' | null {
    return this.currentWaveType;
  }
}

export const binauralAudioEngine = new BinauralAudioEngine();

// Maps game module ID to recommended frequency entrainment wavelength
export const getRecommendedWave = (gameId: string): 'alpha' | 'gamma' => {
  const gammaGames = ['nback', 'taskswitcher', 'taskmatrix', 'spatialorientation'];
  return gammaGames.includes(gameId) ? 'gamma' : 'alpha';
};
