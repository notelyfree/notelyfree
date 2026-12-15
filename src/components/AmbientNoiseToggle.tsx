import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface NoiseEngine {
  context: AudioContext;
  source: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
}

function stopNoise(engine: NoiseEngine | null) {
  if (!engine) return;
  try {
    engine.source.stop();
  } catch {
    // The source may already have stopped during browser cleanup.
  }
  engine.source.disconnect();
  engine.filter.disconnect();
  engine.gain.disconnect();
  void engine.context.close();
}

function createNoise(): NoiseEngine | null {
  const AudioContextConstructor = window.AudioContext
    || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextConstructor) return null;

  const context = new AudioContextConstructor();
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  let previous = 0;

  for (let index = 0; index < data.length; index += 1) {
    const white = Math.random() * 2 - 1;
    previous = (previous + 0.035 * white) / 1.035;
    data[index] = previous * 2.8;
  }

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = 680;
  filter.Q.value = 0.55;
  gain.gain.value = 0.012;
  source.connect(filter).connect(gain).connect(context.destination);

  return { context, source, filter, gain };
}

export default function AmbientNoiseToggle() {
  const [enabled, setEnabled] = useState(false);
  const engineRef = useRef<NoiseEngine | null>(null);

  useEffect(() => {
    return () => stopNoise(engineRef.current);
  }, []);

  const toggleNoise = async () => {
    if (enabled) {
      stopNoise(engineRef.current);
      engineRef.current = null;
      setEnabled(false);
      return;
    }

    const engine = createNoise();
    if (!engine) return;

    engineRef.current = engine;
    try {
      await engine.context.resume();
      engine.source.start();
      setEnabled(true);
    } catch {
      stopNoise(engine);
      engineRef.current = null;
    }
  };

  return (
    <button
      type="button"
      className={`ambient-noise-toggle${enabled ? ' is-active' : ''}`}
      onClick={toggleNoise}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn ambient noise off' : 'Turn ambient noise on'}
      title={enabled ? 'Turn ambient noise off' : 'Turn ambient noise on'}
    >
      {enabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
      <span>Noise</span>
    </button>
  );
}
