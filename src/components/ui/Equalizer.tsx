import { useEffect, useRef } from 'react';

type Props = {
  getAnalyser: () => AnalyserNode | null;
  playing: boolean;
  color: string;
  bars?: number;
  className?: string;
};

/** Equalizador que dança com o áudio de verdade (lê o AnalyserNode a cada quadro). */
export function Equalizer({ getAnalyser, playing, color, bars = 16, className = '' }: Props) {
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    const analyser = getAnalyser();
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const draw = () => {
      if (analyser && data && playing) {
        analyser.getByteFrequencyData(data);
        const usable = Math.floor(data.length * 0.7);
        for (let i = 0; i < bars; i++) {
          // escala log: mais barras nos graves
          const a = Math.floor(Math.pow(i / bars, 1.7) * usable);
          const b = Math.max(a + 1, Math.floor(Math.pow((i + 1) / bars, 1.7) * usable));
          let sum = 0;
          for (let k = a; k < b; k++) sum += data[k];
          const v = sum / (b - a) / 255;
          const el = refs.current[i];
          if (el) el.style.transform = `scaleY(${Math.max(0.06, Math.min(1, v * 1.25))})`;
        }
      } else {
        refs.current.forEach((el) => el && (el.style.transform = 'scaleY(0.06)'));
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [getAnalyser, playing, bars]);

  return (
    <div className={`flex items-end gap-[3px] ${className}`} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className="block h-full flex-1 origin-bottom rounded-sm transition-transform duration-75"
          style={{ backgroundColor: color, transform: 'scaleY(0.06)' }}
        />
      ))}
    </div>
  );
}
