/**
 * 3-Layer Ambient Futurism / Poetic Tech Procedural Web Audio Engine
 * - Starts muted (`SOUND: OFF`) by default to obey autoplay UX best practices.
 * - Built-in algorithmic Stereo Shimmer Reverb Convolver (2.6s tail).
 * - Layer A: Warm Fm9 / Dm9 analog synth pad + 68Hz cosmic sub-bass pulse + -28dB breeze.
 * - Layer B: Tactile micro-UI sounds (Glass Ping, Silk Air Swish, Liquid-Glass Thock).
 * - Layer C: Ethereal Swell & Card-Themed Relaxing Futuristic SFX per beat.
 */

const AMBIENT_VOICINGS: number[][] = [
  [174.61, 207.65, 261.63, 311.13, 392.0], // Fm9
  [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
  [196.0, 233.08, 293.66, 349.23, 440.0], // Gm9
  [155.56, 196.0, 233.08, 293.66, 392.0], // Ebmaj9
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  [130.81, 155.56, 196.0, 233.08, 293.66], // Cm9
];

function createShimmerImpulse(ctx: AudioContext, seconds = 2.6, decay = 2.8): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = (Math.random() * 2 - 1) * env * 0.5;
    }
  }
  return impulse;
}

export class WrappedAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private subGain: GainNode | null = null;
  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeGain: GainNode | null = null;
  private muted = true;
  private padTimer: ReturnType<typeof setInterval> | null = null;
  private voicingIndex = 0;
  private noteStep = 0;
  private listeners = new Set<(muted: boolean) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.22;
      this.masterGain.connect(this.ctx.destination);

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = createShimmerImpulse(this.ctx, 2.6, 2.8);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.48;
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.masterGain);

      this.startContinuousLayers();
    }
    if (this.ctx.state === "suspended" && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startContinuousLayers() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(68, now);
    subGain.gain.setValueAtTime(0.055, now);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.14, now);
    lfoGain.gain.setValueAtTime(0.025, now);
    lfo.connect(lfoGain);
    lfoGain.connect(subGain.gain);
    lfo.start(now);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    this.subOsc = subOsc;
    this.subGain = subGain;

    const breezeLen = this.ctx.sampleRate * 4;
    const breezeBuf = this.ctx.createBuffer(1, breezeLen, this.ctx.sampleRate);
    const data = breezeBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < breezeLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.5;
    }
    const breezeSrc = this.ctx.createBufferSource();
    breezeSrc.buffer = breezeBuf;
    breezeSrc.loop = true;

    const breezeFilter = this.ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.setValueAtTime(340, now);
    breezeFilter.Q.value = 0.8;

    const breezeGain = this.ctx.createGain();
    breezeGain.gain.setValueAtTime(0.036, now);

    breezeSrc.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(this.masterGain);
    breezeSrc.start(now);
    this.breezeSource = breezeSrc;
    this.breezeGain = breezeGain;
  }

  public subscribe(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.listeners.forEach((fn) => fn(muted));

    if (!muted) {
      const ctx = this.ensureContext();
      if (ctx) {
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }
        if (this.masterGain) {
          this.masterGain.gain.setTargetAtTime(0.22, ctx.currentTime, 0.14);
        }
        this.startAmbientPulse();
        this.playWelcomeBloom();
      }
    } else if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public startAmbientPulse() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || this.padTimer) return;

    this.triggerDreamPadNote();
    this.padTimer = setInterval(() => {
      if (!this.muted) {
        this.triggerDreamPadNote();
      }
    }, 1950);
  }

  public setSlideIndex(index: number) {
    this.voicingIndex = index % AMBIENT_VOICINGS.length;
  }

  private playSoftTone(
    freq: number,
    delaySec = 0,
    durationSec = 0.9,
    peakGain = 0.05,
    type: OscillatorType = "sine",
    attackSec = 0.04
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(4800, freq * 2.6), start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peakGain, start + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbSend);

    osc.start(start);
    osc.stop(start + durationSec + 0.04);
  }

  private triggerDreamPadNote() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;

    const voicing = AMBIENT_VOICINGS[this.voicingIndex % AMBIENT_VOICINGS.length];
    const freq = voicing[this.noteStep % voicing.length];
    this.noteStep++;
    const now = ctx.currentTime;

    [-3, 3].forEach((detuneCents) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = detuneCents < 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detuneCents, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(640, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + 2.6);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      gain.connect(this.reverbSend!);

      osc.start(now);
      osc.stop(now + 3.15);
    });
  }

  public playGlassPing(stepIndex = 0) {
    const freqs = [2400, 2640, 2930, 3180, 3440];
    this.playSoftTone(freqs[stepIndex % freqs.length], 0, 0.36, 0.055, "sine", 0.008);
  }

  public playSilkTap() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playAirSwish() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.reverbSend) return;
    const now = ctx.currentTime;

    const dur = 0.24;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.exponentialRampToValueAtTime(1320, now + 0.14);
    filter.Q.value = 1.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbSend);
    src.start(now);
  }

  public playEtherealSwell() {
    const notes = [349.23, 523.25, 659.25, 783.99];
    notes.forEach((f, idx) => this.playSoftTone(f, idx * 0.08, 1.45, 0.052, "sine", 0.26));
  }

  // ---- Card-Themed Relaxing Futuristic SFX ----

  /** Welcome Greeting: Warm ascending crystalline Fmaj9 bloom */
  public playWelcomeBloom() {
    this.playAirSwish();
    [349.23, 523.25, 659.25, 880.0].forEach((f, idx) =>
      this.playSoftTone(f, idx * 0.09, 1.65, 0.05, "sine", 0.22)
    );
  }

  /** Card 1 Opener: Serene orbital glass bell chime */
  public playOrbitalChime() {
    this.playAirSwish();
    this.playSoftTone(523.25, 0.04, 1.4, 0.055, "sine", 0.03);
    this.playSoftTone(1046.5, 0.09, 1.15, 0.035, "sine", 0.02);
  }

  /** Cards 2 & 4 Counter Metrics: Soft crystalline pentatonic data droplets */
  public playDataStreamShimmer() {
    this.playAirSwish();
    [1174.66, 1318.51, 1567.98, 1760.0, 2349.32].forEach((f, idx) =>
      this.playSoftTone(f, 0.06 + idx * 0.065, 0.68, 0.034, "sine", 0.012)
    );
  }

  /** Card 3 Deep Time Spent: Calming analog sine resonance */
  public playCosmicPulseEcho() {
    this.playAirSwish();
    this.playSoftTone(110.0, 0, 1.85, 0.07, "sine", 0.35);
    this.playSoftTone(220.0, 0.08, 1.6, 0.05, "triangle", 0.28);
    this.playSoftTone(329.63, 0.16, 1.45, 0.04, "sine", 0.24);
  }

  /** Card 5 #1 Project Monolith: Rich liquid-metal harmonic fifth + glass overtone */
  public playMonolithResonance() {
    this.playAirSwish();
    this.playSoftTone(146.83, 0, 1.9, 0.065, "triangle", 0.25);
    this.playSoftTone(293.66, 0.06, 1.6, 0.055, "sine", 0.18);
    this.playSoftTone(880.0, 0.16, 1.25, 0.035, "sine", 0.04);
  }

  /** Card 6 Percentile Rank: Rising celestial halo maj9 arpeggio */
  public playCelestialHalo() {
    [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, idx) =>
      this.playSoftTone(f, idx * 0.07, 1.35, 0.042, "sine", 0.06)
    );
  }

  /** Card 7 AI Personality: Detuned astral shimmer aura */
  public playAstralIdentity() {
    this.playAirSwish();
    this.playSoftTone(261.63, 0, 1.8, 0.05, "sine", 0.3);
    this.playSoftTone(392.0, 0.1, 1.7, 0.045, "sine", 0.28);
    this.playSoftTone(659.25, 0.18, 1.5, 0.038, "sine", 0.14);
  }

  /** Card 9 Legendary Thread: Nostalgic echoing two-note crystal memory */
  public playMemoryEcho() {
    this.playAirSwish();
    this.playSoftTone(659.25, 0.05, 1.1, 0.048, "sine", 0.02);
    this.playSoftTone(587.33, 0.22, 1.25, 0.044, "sine", 0.03);
    this.playSoftTone(587.33, 0.45, 1.0, 0.024, "sine", 0.04);
  }

  /** Card 10 Movie Genre: Warm velvet cinema lens swell */
  public playCinemaAperture() {
    this.playSoftTone(174.61, 0, 1.75, 0.06, "triangle", 0.35);
    this.playSoftTone(261.63, 0.08, 1.65, 0.05, "sine", 0.3);
    this.playSoftTone(523.25, 0.2, 1.4, 0.038, "sine", 0.18);
  }

  /** Card 11 Top Repeat: Calm hypnotic 3-note ambient motif */
  public playLoopCadence() {
    [587.33, 739.99, 587.33, 880.0].forEach((f, idx) =>
      this.playSoftTone(f, idx * 0.13, 0.9, 0.04, "sine", 0.025)
    );
  }

  /** Card 12 Vibe Breakdown: 4 staggered soft glass chimes matching the 4 bars */
  public playSpectrumChimes() {
    [440.0, 523.25, 659.25, 783.99].forEach((f, idx) =>
      this.playSoftTone(f, 0.08 + idx * 0.11, 1.05, 0.042, "sine", 0.02)
    );
  }

  /** Card 13 Relationship Orbit: Twin converging intervals into a serene fifth */
  public playHarmonicOrbit() {
    this.playSoftTone(293.66, 0, 1.6, 0.05, "sine", 0.22);
    this.playSoftTone(440.0, 0.12, 1.6, 0.048, "sine", 0.22);
    this.playSoftTone(659.25, 0.26, 1.35, 0.035, "sine", 0.12);
  }

  /** Card 14 Scene From Your Year: Dreamcore breeze & hushed chime wash */
  public playDreamcoreBreeze() {
    this.playAirSwish();
    this.playSoftTone(329.63, 0.05, 1.9, 0.045, "sine", 0.4);
    this.playSoftTone(987.77, 0.18, 1.4, 0.032, "sine", 0.06);
  }

  /** Card 15 Finale Dossier: Lush aurora chord bloom */
  public playFinaleAurora() {
    [261.63, 392.0, 523.25, 659.25, 987.77].forEach((f, idx) =>
      this.playSoftTone(f, idx * 0.085, 2.2, 0.046, "sine", 0.28)
    );
  }

  /** Dispatch tailored relaxing theme audio for Beat 0..16 */
  public playBeatSfx(beat: number) {
    switch (beat) {
      case 0:
        this.playAirSwish();
        break;
      case 1:
        this.playWelcomeBloom();
        break;
      case 2:
        this.playOrbitalChime();
        break;
      case 3:
      case 5:
        this.playDataStreamShimmer();
        break;
      case 4:
        this.playCosmicPulseEcho();
        break;
      case 6:
        this.playMonolithResonance();
        break;
      case 7:
        this.playCelestialHalo();
        break;
      case 8:
        this.playAstralIdentity();
        break;
      case 9:
        this.playAirSwish();
        this.playGlassPing(3);
        break;
      case 10:
        this.playMemoryEcho();
        break;
      case 11:
        this.playCinemaAperture();
        break;
      case 12:
        this.playLoopCadence();
        break;
      case 13:
        this.playSpectrumChimes();
        break;
      case 14:
        this.playHarmonicOrbit();
        break;
      case 15:
        this.playDreamcoreBreeze();
        break;
      case 16:
        this.playFinaleAurora();
        break;
      default:
        this.playAirSwish();
    }
  }

  public playTick(step = 0) {
    this.playGlassPing(step);
  }

  public playWhoosh() {
    this.playAirSwish();
  }

  public playCardFlip() {
    this.playSilkTap();
    this.playAirSwish();
    this.playGlassPing(2);
  }

  public playCrinkleRip() {
    this.playAirSwish();
    this.playCelestialHalo();
  }

  public playRevealChord() {
    this.playEtherealSwell();
  }

  public destroy() {
    if (this.padTimer) {
      clearInterval(this.padTimer);
      this.padTimer = null;
    }
    this.subOsc?.stop();
    this.breezeSource?.stop();
    this.subGain?.disconnect();
    this.breezeGain?.disconnect();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.reverbNode = null;
      this.reverbSend = null;
    }
  }
}

let sharedInstance: WrappedAudioEngine | null = null;

export function getSharedAudioEngine(): WrappedAudioEngine {
  if (!sharedInstance) {
    sharedInstance = new WrappedAudioEngine();
  }
  return sharedInstance;
}
