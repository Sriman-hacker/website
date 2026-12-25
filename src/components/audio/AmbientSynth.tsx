import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface SynthHandles {
  ctx: AudioContext;
  out: GainNode;
}

const FREQUENCIES = [110, 164.81, 220, 277.18, 329.63];

export function AmbientSynth() {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<SynthHandles | null>(null);

  useEffect(() => {
    return () => {
      ref.current?.ctx.close().catch(() => undefined);
    };
  }, []);

  const toggle = () => {
    if (!ref.current) {
      const ctx = new AudioContext();
      const out = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      out.gain.value = 0;
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.connect(out).connect(ctx.destination);

      FREQUENCIES.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        osc.type = idx % 2 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = idx * 3 - 6;
        gain.gain.value = 0.16 / (idx + 1);

        lfo.frequency.value = 0.05 + idx * 0.023;
        lfoGain.gain.value = 0.07 / (idx + 1);

        lfo.connect(lfoGain).connect(gain.gain);
        osc.connect(gain).connect(filter);
        osc.start();
        lfo.start();
      });

      ref.current = { ctx, out };
    }

    const { ctx, out } = ref.current;
    ctx.resume().catch(() => undefined);
    out.gain.setTargetAtTime(playing ? 0 : 0.35, ctx.currentTime, 0.8);
    setPlaying((p) => !p);
  };

  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={playing}
      aria-label={playing ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      onClick={toggle}
    >
      {playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  );
}
