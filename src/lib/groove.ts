/**
 * Motor de grooves da vitrola — tudo sintetizado ao vivo com Web Audio API.
 * Nenhum arquivo de áudio: bateria, baixo e acordes são gerados no navegador.
 *
 * Estilos:
 *  - cumbia: "boom-chick" com güira, cowbell e acordeão nos contratempos
 *  - rap: boom bap com swing, Rhodes empoeirado e chiado de vinil
 *  - brasilidades: samba rock com tamborim, baixo sincopado e violão
 */

export type GrooveStyle = 'cumbia' | 'rap' | 'brasilidades';

type StepFn = (e: GrooveEngine, step: number, t: number, bar: number) => void;

type StyleDef = { bpm: number; swing: number; crackle: number; step: StepFn };

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

export class GrooveEngine {
  readonly ctx: AudioContext;
  readonly analyser: AnalyserNode;
  private master: GainNode;
  private bus: GainNode;
  private noise: AudioBuffer;
  private crackleGain: GainNode;
  private crackleSrc: AudioBufferSourceNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private bar = 0;
  private style: GrooveStyle = 'cumbia';
  private pending: GrooveStyle | null = null;
  playing = false;

  constructor() {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.bus = this.ctx.createGain();
    this.bus.gain.value = 0.8;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.15;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.7;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.78;
    this.bus.connect(comp).connect(this.master).connect(this.analyser).connect(this.ctx.destination);

    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    this.crackleGain = this.ctx.createGain();
    this.crackleGain.gain.value = 0;
    this.crackleGain.connect(this.master);
  }

  setVolume(v: number) {
    this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), this.ctx.currentTime, 0.05);
  }

  setStyle(s: GrooveStyle) {
    if (s === this.style) return;
    if (!this.playing) {
      this.style = s;
      this.step = 0;
      this.bar = 0;
    } else this.pending = s; // troca no começo do próximo compasso
  }

  async start() {
    if (this.ctx.state !== 'running') await this.ctx.resume();
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.bar = 0;
    this.nextTime = this.ctx.currentTime + 0.08;
    this.startCrackle();
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.crackleGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    this.crackleSrc?.stop(this.ctx.currentTime + 0.3);
    this.crackleSrc = null;
  }

  dispose() {
    this.stop();
    void this.ctx.close();
  }

  private schedule() {
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      if (this.step === 0 && this.pending) {
        this.style = this.pending;
        this.pending = null;
        this.bar = 0;
        this.crackleGain.gain.setTargetAtTime(STYLES[this.style].crackle, this.ctx.currentTime, 0.3);
      }
      const cur = STYLES[this.style];
      // swing nas semicolcheias "fracas" (2ª e 4ª de cada tempo)
      const swing = this.step % 2 === 1 ? cur.swing * (60 / cur.bpm / 4) : 0;
      cur.step(this, this.step, this.nextTime + swing, this.bar);
      this.nextTime += 60 / cur.bpm / 4;
      this.step = (this.step + 1) % 16;
      if (this.step === 0) this.bar += 1;
    }
  }

  private startCrackle() {
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 2, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const r = Math.random();
      d[i] = (Math.random() * 2 - 1) * 0.04 + (r > 0.9993 ? (Math.random() * 2 - 1) * 0.9 : 0);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 3000;
    lp.Q.value = 0.6;
    src.connect(lp).connect(this.crackleGain);
    src.start();
    this.crackleSrc = src;
    this.crackleGain.gain.setTargetAtTime(STYLES[this.style].crackle, this.ctx.currentTime, 0.3);
  }

  // ---------- instrumentos ----------

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  kick(t: number, vol = 1, punch = 1) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150 * punch, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.13);
    this.env(g, t, 0.95 * vol, 0.003, 0.42);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.5);
  }

  private noiseHit(t: number, opts: { type: BiquadFilterType; freq: number; q?: number; vol: number; decay: number }) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = opts.type;
    f.frequency.value = opts.freq;
    f.Q.value = opts.q ?? 0.8;
    const g = this.ctx.createGain();
    this.env(g, t, opts.vol, 0.002, opts.decay);
    src.connect(f).connect(g).connect(this.bus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + opts.decay + 0.05);
  }

  snare(t: number, vol = 1) {
    this.noiseHit(t, { type: 'highpass', freq: 1400, vol: 0.55 * vol, decay: 0.18 });
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    this.env(g, t, 0.35 * vol, 0.002, 0.1);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.15);
  }

  hat(t: number, vol = 1, open = false) {
    this.noiseHit(t, { type: 'highpass', freq: 7500, vol: 0.22 * vol, decay: open ? 0.22 : 0.045 });
  }

  shaker(t: number, vol = 1) {
    this.noiseHit(t, { type: 'bandpass', freq: 6200, q: 1.4, vol: 0.32 * vol, decay: 0.06 });
  }

  clave(t: number, freq = 1700, vol = 1) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    this.env(g, t, 0.3 * vol, 0.001, 0.05);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.08);
  }

  cowbell(t: number, vol = 1) {
    const g = this.ctx.createGain();
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 800;
    bp.Q.value = 2;
    this.env(g, t, 0.18 * vol, 0.002, 0.14);
    for (const f of [587, 845]) {
      const o = this.ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = f;
      o.connect(bp);
      o.start(t);
      o.stop(t + 0.2);
    }
    bp.connect(g).connect(this.bus);
  }

  bass(t: number, note: number, dur: number, vol = 1, bright = 600) {
    const o = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = midi(note);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(bright, t);
    lp.frequency.exponentialRampToValueAtTime(140, t + dur);
    lp.Q.value = 3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.01);
    g.gain.setValueAtTime(0.5 * vol, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  chord(t: number, notes: number[], dur: number, opts: { type?: OscillatorType; vol?: number; cutoff?: number; attack?: number } = {}) {
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = opts.cutoff ?? 1800;
    const g = this.ctx.createGain();
    const vol = (opts.vol ?? 0.25) / Math.sqrt(notes.length);
    const attack = opts.attack ?? 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(vol * 0.5, t + attack + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g).connect(this.bus);
    for (const n of notes) {
      for (const detune of [-6, 6]) {
        const o = this.ctx.createOscillator();
        o.type = opts.type ?? 'triangle';
        o.frequency.value = midi(n);
        o.detune.value = detune;
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.05);
      }
    }
  }
}

// ---------- padrões (16 semicolcheias por compasso) ----------

const has = (pattern: string, step: number) => pattern[step] === 'x';

/** Cumbia em Lá menor: Am | E7, "boom-chick" e acordeão nos contratempos. */
const cumbia: StepFn = (e, s, t, bar) => {
  const am = bar % 2 === 0;
  const root = am ? 45 : 40; // A2 / E2
  const chord = am ? [57, 60, 64] : [56, 59, 62, 64]; // Am | E7
  if (s === 0 || s === 8) e.kick(t, 0.9);
  if (s === 4 || s === 12) e.clave(t, 900, 0.9); // timbal seco
  // güira: tchic-tchiqui-tchic
  if (has('x.xxx.xxx.xxx.xx', s)) e.shaker(t, s % 4 === 0 ? 1 : 0.55);
  if (s === 2 || s === 6 || s === 10 || s === 14) {
    e.cowbell(t, 0.55);
    e.chord(t, chord, 0.16, { type: 'sawtooth', vol: 0.16, cutoff: 2400 });
  }
  // baixo: tônica no 1, quinta no 3, passagem no fim
  if (s === 0) e.bass(t, root, 0.35, 1, 700);
  if (s === 8) e.bass(t, root + 7, 0.35, 0.9, 700);
  if (s === 14) e.bass(t, root + (am ? 7 : 4), 0.12, 0.7, 700);
};

/** Boom bap em Dó menor: Cm9 | Abmaj7, Rhodes empoeirado. */
const rap: StepFn = (e, s, t, bar) => {
  const first = bar % 2 === 0;
  const root = first ? 36 : 32; // C2 / Ab1
  const chord = first ? [60, 63, 67, 70, 74] : [56, 60, 63, 67];
  if (has('x......x..x.....', s)) e.kick(t, 1, 0.9);
  if (s === 4 || s === 12) e.snare(t, 1);
  if (s === 15 && bar % 4 === 3) e.snare(t, 0.35);
  if (s % 2 === 0) e.hat(t, s % 4 === 0 ? 0.9 : 0.55, s === 14 && bar % 2 === 1);
  if (s === 0) e.chord(t, chord, 2.4, { type: 'sine', vol: 0.32, cutoff: 1300, attack: 0.02 });
  if (s === 10) e.chord(t, chord, 0.4, { type: 'triangle', vol: 0.12, cutoff: 1000 });
  if (s === 0) e.bass(t, root, 0.5, 1, 320);
  if (s === 7) e.bass(t, root, 0.2, 0.8, 320);
  if (s === 10) e.bass(t, root + (first ? 3 : 7), 0.4, 0.85, 320);
};

/** Samba rock em Ré: Dm7 | G7, tamborim e violão sincopados. */
const brasilidades: StepFn = (e, s, t, bar) => {
  const first = bar % 2 === 0;
  const root = first ? 38 : 43; // D2 / G2
  const chord = first ? [62, 65, 69, 72] : [59, 62, 65, 67];
  if (has('x..x....x..x....', s)) e.kick(t, 0.85);
  if (s === 4 || s === 12) e.snare(t, 0.8);
  if (has('x.xx.x.xx.xx.x.x', s)) e.clave(t, 2300, s % 4 === 0 ? 0.55 : 0.35); // tamborim
  if (s % 2 === 1) e.hat(t, 0.35);
  if (has('..x..x.x..x..x.x', s)) e.chord(t, chord, 0.14, { type: 'triangle', vol: 0.22, cutoff: 3200 });
  const line = [0, null, null, 7, null, null, 12, null, 0, null, 10, null, null, null, 7, null] as (number | null)[];
  const n = line[s];
  if (n !== null) e.bass(t, root + n, 0.18, 0.9, 900);
};

const STYLES: Record<GrooveStyle, StyleDef> = {
  cumbia: { bpm: 94, swing: 0, crackle: 0.05, step: cumbia },
  rap: { bpm: 88, swing: 0.28, crackle: 0.12, step: rap },
  brasilidades: { bpm: 108, swing: 0.12, crackle: 0.04, step: brasilidades },
};

export const GROOVE_BPM: Record<GrooveStyle, number> = {
  cumbia: STYLES.cumbia.bpm,
  rap: STYLES.rap.bpm,
  brasilidades: STYLES.brasilidades.bpm,
};
