/** Efeitos sonoros da sinuca, sintetizados (sem arquivos). O contexto nasce no primeiro toque. */

type AudioSessionNav = Navigator & { audioSession?: { type: string } };

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let enabled = true;
let lastClick = 0;

export function unlockSfx() {
  if (!ctx) {
    try {
      const nav = navigator as AudioSessionNav;
      if (nav.audioSession) nav.audioSession.type = 'playback';
    } catch {
      /* ignora */
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.6;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') void ctx.resume();
}

export function setSfxEnabled(v: boolean) {
  enabled = v;
}

function ready() {
  return enabled && ctx && out && noise && ctx.state === 'running' ? { ctx, out, noise } : null;
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', drop = 1) {
  const r = ready();
  if (!r) return;
  const t = r.ctx.currentTime;
  const o = r.ctx.createOscillator();
  const g = r.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (drop !== 1) o.frequency.exponentialRampToValueAtTime(freq * drop, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(r.out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function burst(freq: number, dur: number, vol: number, type: BiquadFilterType = 'bandpass', delay = 0) {
  const r = ready();
  if (!r) return;
  const t = r.ctx.currentTime + delay;
  const s = r.ctx.createBufferSource();
  s.buffer = r.noise;
  const f = r.ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = r.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(r.out);
  s.start(t, Math.random() * 0.3);
  s.stop(t + dur + 0.02);
}

/** Taco na bola branca. power 0–1 */
export function sfxCue(power: number) {
  burst(1800, 0.05, 0.25 + power * 0.4);
  tone(220, 0.08, 0.15 + power * 0.25, 'triangle', 0.6);
}

/** Choque bola com bola. strength 0–1 */
export function sfxClack(strength: number) {
  const now = performance.now();
  if (now - lastClick < 25 || strength < 0.04) return; // evita metralhadora de cliques
  lastClick = now;
  const v = Math.min(0.55, 0.08 + strength * 0.6);
  tone(2600 + Math.random() * 600, 0.035, v, 'sine', 0.9);
  burst(5000, 0.02, v * 0.6, 'highpass');
}

/** Bola na tabela. */
export function sfxCushion(strength: number) {
  if (strength < 0.05) return;
  tone(110, 0.09, Math.min(0.35, strength * 0.4), 'sine', 0.7);
}

/** Bola caindo na caçapa. */
export function sfxPocket() {
  tone(140, 0.18, 0.4, 'sine', 0.5);
  burst(900, 0.08, 0.15, 'bandpass', 0.06);
  burst(700, 0.08, 0.1, 'bandpass', 0.13);
}
