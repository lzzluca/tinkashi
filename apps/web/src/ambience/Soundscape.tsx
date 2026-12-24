/**
 * The wallpaper's sounds: each file decoded once and looped through the Web Audio API while the sound is on, because
 * an <audio loop> leaves a moment of silence each time it starts again. Files come from the app's own origin (fetch).
 */
import { useEffect, useRef } from "react";
import { loopEdges } from "./loop-edges";
import { soundsFor } from "./sounds";
import { seasonShown, useAmbienceStore, wallpaperShown } from "./store";

const GESTURES = ["pointerdown", "keydown"] as const;

let shared: AudioContext | undefined;
const audioContext = (): AudioContext => (shared ??= new AudioContext());

const decoded = new Map<string, Promise<AudioBuffer>>();
function load(src: string): Promise<AudioBuffer> {
  const known = decoded.get(src);
  if (known) return known;
  const loading = fetch(src)
    .then((response) => {
      if (!response.ok) throw new Error(`The sound ${src} could not be loaded (${response.status}).`);
      return response.arrayBuffer();
    })
    .then((bytes) => audioContext().decodeAudioData(bytes))
    .catch((error: unknown) => {
      // Not kept: the next time the sound is asked for, it is fetched again.
      decoded.delete(src);
      throw error;
    });
  decoded.set(src, loading);
  return loading;
}

function Loop({ src, volume }: { src: string; volume: number }) {
  const gain = useRef<GainNode>(null);

  useEffect(() => {
    const context = audioContext();
    const out = context.createGain();
    out.connect(context.destination);
    gain.current = out;
    let source: AudioBufferSourceNode | undefined;
    let left = false;
    void load(src).then((buffer) => {
      if (left) return;
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, channel) => buffer.getChannelData(channel));
      const { start, end } = loopEdges(channels, buffer.sampleRate);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = start;
      source.loopEnd = end;
      source.connect(out);
      source.start(0, start);
    });
    // A browser plays nothing before a gesture (a reload with the sound on): the next click or key starts it.
    const wake = () => void context.resume();
    if (context.state === "suspended") GESTURES.forEach((gesture) => document.addEventListener(gesture, wake, { once: true }));
    return () => {
      left = true;
      GESTURES.forEach((gesture) => document.removeEventListener(gesture, wake));
      source?.stop();
      out.disconnect();
      gain.current = null;
    };
  }, [src]);

  useEffect(() => {
    if (gain.current) gain.current.gain.value = volume;
  }, [volume]);

  return null;
}

export default function Soundscape() {
  const on = useAmbienceStore((s) => s.sound);
  const volume = useAmbienceStore((s) => s.volume);
  const wallpaper = useAmbienceStore(wallpaperShown);
  const season = useAmbienceStore(seasonShown);
  if (!on) return null;
  return soundsFor(wallpaper, season).map((src) => <Loop key={src} src={src} volume={volume} />);
}
