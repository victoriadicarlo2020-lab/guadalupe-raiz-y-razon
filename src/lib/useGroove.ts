import { useCallback, useEffect, useRef, useState } from 'react';
import { GrooveEngine, type GrooveStyle } from './groove';

const VOL_KEY = 'guadalupe:volume';

function readVolume(): number {
  try {
    const v = Number(localStorage.getItem(VOL_KEY));
    return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.7;
  } catch {
    return 0.7;
  }
}

/** Controla o motor de áudio da vitrola. O AudioContext só nasce no primeiro clique (regra dos navegadores). */
export function useGroove(style: GrooveStyle) {
  const engine = useRef<GrooveEngine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(readVolume);
  const [muted, setMuted] = useState(false);
  const [supported] = useState(() => typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window));

  useEffect(() => {
    engine.current?.setStyle(style);
  }, [style]);

  useEffect(() => {
    engine.current?.setVolume(muted ? 0 : volume);
    try {
      localStorage.setItem(VOL_KEY, String(volume));
    } catch {
      /* ignora */
    }
  }, [volume, muted]);

  const play = useCallback(async (override?: GrooveStyle) => {
    if (!supported) return;
    if (!engine.current) {
      engine.current = new GrooveEngine();
      engine.current.setVolume(muted ? 0 : volume);
    }
    engine.current.setStyle(override ?? style);
    await engine.current.start();
    setPlaying(true);
  }, [style, volume, muted, supported]);

  const pause = useCallback(() => {
    engine.current?.stop();
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => (playing ? pause() : void play()), [playing, play, pause]);

  // pausa quando a aba fica escondida e libera tudo ao sair da página
  useEffect(() => {
    const onHide = () => document.hidden && pause();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [pause]);

  const analyser = useCallback(() => engine.current?.analyser ?? null, []);

  return {
    playing,
    play,
    pause,
    toggle,
    volume,
    setVolume: setVolumeState,
    muted,
    setMuted,
    supported,
    analyser,
  };
}
