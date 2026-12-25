/**
 * Singleton procedural Web Audio API ambient soundscape.
 * - Starts only on explicit user click (autoplay safe).
 * - Guarantees one AudioContext across route changes and remounts.
 * - Coordinates gently with the opening intro curtain (soft bed during intro,
 *   warm filter bloom on homepage reveal) without altering visual timing.
 * - Suspends AudioContext after fade-out to avoid idle CPU usage.
 */

interface EngineHandles {
  ctx: AudioContext;
  out: GainNode;
  filter: BiquadFilterNode;
  suspendTimer: number | null;
}

const VOICES: { freq: number; type: OscillatorType; pan: number; amp: number }[] = [
  { freq: 82.41, type: 'sine', pan: 0, amp: 0.08 },      // subtle low E2 warmth
  { freq: 110.0, type: 'triangle', pan: -0.35, amp: 0.14 }, // A2
  { freq: 164.81, type: 'sine', pan: 0.35, amp: 0.09 },     // E3
  { freq: 220.0, type: 'triangle', pan: -0.2, amp: 0.06 },  // A3
  { freq: 277.18, type: 'sine', pan: 0.25, amp: 0.045 },    // C#4
  { freq: 329.63, type: 'triangle', pan: 0, amp: 0.035 },   // E4
];

class AmbientAudioEngine {
  private handles: EngineHandles | null = null;
  private enabled = false;
  private scene: 'intro' | 'hero' = 'hero';
  private listeners = new Set<(enabled: boolean) => void>();

  isEnabled() {
    return this.enabled;
  }

  subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private ensure(): EngineHandles {
    if (this.handles) return this.handles;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.scene === 'intro' ? 420 : 680;
    filter.Q.value = 0.7;

    const out = ctx.createGain();
    out.gain.value = 0;

    filter.connect(out).connect(ctx.destination);

    VOICES.forEach((voice, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      osc.detune.value = idx * 2.8 - 7;
      voiceGain.gain.value = voice.amp;

      lfo.type = 'sine';
      lfo.frequency.value = 0.045 + idx * 0.021;
      lfoGain.gain.value = voice.amp * 0.38;

      lfo.connect(lfoGain).connect(voiceGain.gain);
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.value = voice.pan;
        osc.connect(voiceGain).connect(panner).connect(filter);
      } else {
        osc.connect(voiceGain).connect(filter);
      }

      osc.start();
      lfo.start();
    });

    this.handles = { ctx, out, filter, suspendTimer: null };
    return this.handles;
  }

  setScene(scene: 'intro' | 'hero') {
    this.scene = scene;
    const h = this.handles;
    if (!h || !this.enabled) return;
    const now = h.ctx.currentTime;
    h.filter.frequency.setTargetAtTime(scene === 'intro' ? 420 : 680, now, 1.1);
    h.out.gain.setTargetAtTime(scene === 'intro' ? 0.18 : 0.28, now, 1.0);
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    const h = this.ensure();
    if (h.suspendTimer !== null) {
      window.clearTimeout(h.suspendTimer);
      h.suspendTimer = null;
    }

    const now = h.ctx.currentTime;
    if (this.enabled) {
      h.ctx.resume().catch(() => undefined);
      const targetGain = this.scene === 'intro' ? 0.18 : 0.28;
      const targetCut = this.scene === 'intro' ? 420 : 680;
      h.filter.frequency.setTargetAtTime(targetCut, now, 0.9);
      h.out.gain.setTargetAtTime(targetGain, now, 0.95);
    } else {
      h.out.gain.setTargetAtTime(0, now, 0.55);
      h.suspendTimer = window.setTimeout(() => {
        h.suspendTimer = null;
        if (!this.enabled) h.ctx.suspend().catch(() => undefined);
      }, 2200);
    }

    this.listeners.forEach((fn) => fn(this.enabled));
    return this.enabled;
  }
}

export const audioEngine = new AmbientAudioEngine();
