import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { audioEngine } from '../../lib/audioEngine';

export function AmbientSynth() {
  const [playing, setPlaying] = useState(() => audioEngine.isEnabled());

  useEffect(() => audioEngine.subscribe(setPlaying), []);

  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={playing}
      aria-label={playing ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      onClick={() => audioEngine.toggle()}
    >
      {playing ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  );
}
