/**
 * Motor de grooves da vitrola — música instrumental sintetizada ao vivo com Web Audio API.
 * Nenhum arquivo de áudio e nenhuma música de terceiros: bateria, baixo e acordes
 * são gerados no navegador, então é 100% livre de direitos autorais.
 *
 *  - cumbia (96 BPM): "boom-chick", güira, cowbell, baixo dançante e teclado latino
 *  - rap (90 BPM): boom bap com swing, grave profundo e piano elétrico lo-fi (FM)
 *  - brasilidades (106 BPM): samba rock com chimbal balançado, baixo groovy e violão
 */

export type GrooveStyle = 'cumbia' | 'rap' | 'brasilidades';

type StepFn = (e: GrooveEngine, step: number, t: number, bar: number) => void;
type StyleDef = { bpm: number; swing: number; crackle: number; step: StepFn };

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

type AudioSessionNav = Navigator & { audioSession?: { type: string } };

export class GrooveEngine {
  readonly ctx: AudioContext;
  readonly analyser: AnalyserNode;
  private master: GainNode;
  private bus: GainNode;
  private reverbSend: GainNode;
  private noise: AudioBuffer;
  private crackleGain: GainNode;
  private crackleSrc: AudioBufferSourceNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private bar = 0;
  private style: GrooveStyle = 'cumbia';
  playing = false;

  constructor() {
    // iPhone: toca mesmo com a chave do silencioso ligada (Safari 16.4+)
    const nav = navigator as AudioSessionNav;
    try {
      if (nav.audioSession) nav.audioSession.type = 'playback';
    } catch {
      /* navegador sem audioSession */
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC({ latencyHint: 'interactive' });

    this.bus = this.ctx.createGain();
    this.bus.gain.value = 0.75;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 8;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.7;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.75;

    // reverb curtinho de "salão de boteco"
    const verb = this.ctx.createConvolver();
    verb.buffer = this.impulse(1.6, 2.8);
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 0.22;
    this.reverbSend.connect(verb).connect(comp);

    this.bus.connect(comp).connect(this.master).connect(this.analyser).connect(this.ctx.destination);

    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    this.crackleGain = this.ctx.createGain();
    this.crackleGain.gain.value = 0;
    this.crackleGain.connect(this.master);
  }

  private impulse(seconds: number, decay: number) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  setVolume(v: number) {
    this.master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), this.ctx.currentTime, 0.04);
  }

  /** Troca instantânea: o novo groove começa do compasso 1 em ~30 ms. */
  setStyle(s: GrooveStyle) {
    if (s === this.style) return;
    this.style = s;
    this.step = 0;
    this.bar = 0;
    if (this.playing) {
      this.nextTime = this.ctx.currentTime + 0.03;
      this.crackleGain.gain.setTargetAtTime(STYLES[s].crackle, this.ctx.currentTime, 0.2);
    }
  }

  /** Precisa ser chamado dentro do clique (regra de autoplay do Chrome/Safari/iOS). */
  async start() {
    // destrava o iOS antigo tocando um buffer mudo dentro do gesto
    const silent = this.ctx.createBufferSource();
    silent.buffer = this.ctx.createBuffer(1, 1, 22050);
    silent.connect(this.ctx.destination);
    silent.start(0);
    if (this.ctx.state !== 'running') await this.ctx.resume();
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.bar = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.needleDrop();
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
      const cur = STYLES[this.style];
      const sixteenth = 60 / cur.bpm / 4;
      const swing = this.step % 2 === 1 ? cur.swing * sixteenth : 0;
      cur.step(this, this.step, this.nextTime + swing, this.bar);
      this.nextTime += sixteenth;
      this.step = (this.step + 1) % 16;
      if (this.step === 0) this.bar = (this.bar + 1) % 4;
    }
  }

  /** "Tum" da agulha encostando no disco. */
  private needleDrop() {
    const t = this.ctx.currentTime;
    this.noiseHit(t, { type: 'lowpass', freq: 600, vol: 0.5, decay: 0.12 });
    this.noiseHit(t + 0.01, { type: 'highpass', freq: 3000, vol: 0.12, decay: 0.05 });
  }

  private startCrackle() {
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 3, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const pop = Math.random() > 0.9994 ? (Math.random() * 2 - 1) * 0.8 : 0;
      d[i] = (Math.random() * 2 - 1) * 0.025 + pop;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 0.5;
    src.connect(bp).connect(this.crackleGain);
    src.start();
    this.crackleSrc = src;
    this.crackleGain.gain.setTargetAtTime(STYLES[this.style].crackle, this.ctx.currentTime, 0.3);
  }

  // ================= instrumentos =================

  private env(g: AudioParam, t: number, peak: number, attack: number, decay: number) {
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private out(node: AudioNode, wet = 0) {
    node.connect(this.bus);
    if (wet > 0) {
      const s = this.ctx.createGain();
      s.gain.value = wet;
      node.connect(s).connect(this.reverbSend);
    }
  }

  kick(t: number, vol = 1, tone = 1) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140 * tone, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    this.env(g.gain, t, 0.95 * vol, 0.002, 0.45);
    o.connect(g);
    this.out(g);
    o.start(t);
    o.stop(t + 0.5);
    // clique do batedor
    this.noiseHit(t, { type: 'lowpass', freq: 2500, vol: 0.12 * vol, decay: 0.012 });
  }

  private noiseHit(t: number, o: { type: BiquadFilterType; freq: number; q?: number; vol: number; decay: number; wet?: number }) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = o.type;
    f.frequency.value = o.freq;
    f.Q.value = o.q ?? 0.7;
    const g = this.ctx.createGain();
    this.env(g.gain, t, o.vol, 0.001, o.decay);
    src.connect(f).connect(g);
    this.out(g, o.wet ?? 0);
    src.start(t, Math.random() * 0.6);
    src.stop(t + o.decay + 0.05);
  }

  snare(t: number, vol = 1) {
    this.noiseHit(t, { type: 'bandpass', freq: 2200, q: 0.6, vol: 0.6 * vol, decay: 0.2, wet: 0.5 });
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(200, t);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.07);
    this.env(g.gain, t, 0.4 * vol, 0.001, 0.09);
    o.connect(g);
    this.out(g);
    o.start(t);
    o.stop(t + 0.12);
  }

  rim(t: number, vol = 1) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = 1750;
    this.env(g.gain, t, 0.22 * vol, 0.001, 0.03);
    o.connect(g);
    this.out(g, 0.3);
    o.start(t);
    o.stop(t + 0.05);
    this.noiseHit(t, { type: 'highpass', freq: 3500, vol: 0.12 * vol, decay: 0.02 });
  }

  hat(t: number, vol = 1, open = false) {
    this.noiseHit(t, { type: 'highpass', freq: 8000, vol: 0.2 * vol, decay: open ? 0.25 : 0.04 });
  }

  shaker(t: number, vol = 1) {
    this.noiseHit(t, { type: 'bandpass', freq: 6500, q: 1.3, vol: 0.3 * vol, decay: 0.055 });
  }

  tamborim(t: number, vol = 1) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(980, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.04);
    this.env(g.gain, t, 0.28 * vol, 0.001, 0.06);
    o.connect(g);
    this.out(g, 0.25);
    o.start(t);
    o.stop(t + 0.09);
    this.noiseHit(t, { type: 'bandpass', freq: 4000, vol: 0.1 * vol, decay: 0.02 });
  }

  cowbell(t: number, vol = 1) {
    const g = this.ctx.createGain();
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 820;
    bp.Q.value = 2.2;
    this.env(g.gain, t, 0.16 * vol, 0.001, 0.13);
    for (const f of [562, 845]) {
      const o = this.ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = f;
      o.connect(bp);
      o.start(t);
      o.stop(t + 0.18);
    }
    bp.connect(g);
    this.out(g, 0.2);
  }

  /** Baixo: sub senoidal + serra filtrada (grave redondo com "dedo"). */
  bass(t: number, note: number, dur: number, vol = 1, bright = 700) {
    const f = midi(note);
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = f;
    const saw = this.ctx.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.value = f;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(bright, t);
    lp.frequency.exponentialRampToValueAtTime(160, t + Math.max(0.08, dur));
    lp.Q.value = 2;
    const sawG = this.ctx.createGain();
    sawG.gain.value = 0.35;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55 * vol, t + 0.008);
    g.gain.setValueAtTime(0.55 * vol, t + dur * 0.75);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    sub.connect(g);
    saw.connect(lp).connect(sawG).connect(g);
    this.out(g);
    for (const o of [sub, saw]) {
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  }

  /** Piano elétrico estilo Rhodes via FM, com leve wobble de fita (lo-fi). */
  epiano(t: number, notes: number[], dur: number, vol = 1) {
    const out = this.ctx.createGain();
    out.gain.value = (0.3 * vol) / Math.sqrt(notes.length);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.connect(out);
    this.out(out, 0.6);
    const wobble = this.ctx.createOscillator();
    wobble.frequency.value = 0.6;
    const wobbleAmt = this.ctx.createGain();
    wobbleAmt.gain.value = 7; // cents
    wobble.connect(wobbleAmt);
    wobble.start(t);
    wobble.stop(t + dur + 0.1);
    for (const n of notes) {
      const f = midi(n);
      const car = this.ctx.createOscillator();
      car.type = 'sine';
      car.frequency.value = f;
      wobbleAmt.connect(car.detune);
      const mod = this.ctx.createOscillator();
      mod.type = 'sine';
      mod.frequency.value = f;
      const idx = this.ctx.createGain();
      idx.gain.setValueAtTime(f * 1.6, t);
      idx.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.9);
      mod.connect(idx).connect(car.frequency);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(1, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      car.connect(g).connect(lp);
      for (const o of [car, mod]) {
        o.start(t);
        o.stop(t + dur + 0.05);
      }
    }
  }

  /** Teclado latino (combo organ / acordeão): ondas detunadas com vibrato. */
  organ(t: number, notes: number[], dur: number, vol = 1) {
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime((0.2 * vol) / Math.sqrt(notes.length), t + 0.012);
    out.gain.setValueAtTime((0.2 * vol) / Math.sqrt(notes.length), t + dur * 0.6);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.value = 2600;
    bp.Q.value = 1.2;
    bp.connect(out);
    this.out(out, 0.35);
    const vib = this.ctx.createOscillator();
    vib.frequency.value = 5.6;
    const vibAmt = this.ctx.createGain();
    vibAmt.gain.value = 9;
    vib.connect(vibAmt);
    vib.start(t);
    vib.stop(t + dur + 0.05);
    for (const n of notes) {
      for (const [type, detune] of [['square', -5], ['sawtooth', 5]] as const) {
        const o = this.ctx.createOscillator();
        o.type = type;
        o.frequency.value = midi(n);
        o.detune.value = detune;
        vibAmt.connect(o.detune);
        o.connect(bp);
        o.start(t);
        o.stop(t + dur + 0.05);
      }
    }
  }

  /** Violão dedilhado: parciais com decaimento rápido + ataque de unha. */
  guitar(t: number, notes: number[], vol = 1, strum = 0.012) {
    notes.forEach((n, i) => {
      const ti = t + i * strum;
      const f = midi(n);
      const out = this.ctx.createGain();
      this.env(out.gain, ti, (0.16 * vol) / Math.sqrt(notes.length) * 2, 0.002, 0.45);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4200, ti);
      lp.frequency.exponentialRampToValueAtTime(900, ti + 0.3);
      lp.connect(out);
      this.out(out, 0.3);
      for (const [mult, amp, type] of [[1, 1, 'triangle'], [2, 0.45, 'sine'], [3, 0.2, 'sine']] as const) {
        const o = this.ctx.createOscillator();
        o.type = type;
        o.frequency.value = f * mult;
        const g = this.ctx.createGain();
        g.gain.value = amp;
        o.connect(g).connect(lp);
        o.start(ti);
        o.stop(ti + 0.5);
      }
    });
    this.noiseHit(t, { type: 'highpass', freq: 5000, vol: 0.05 * vol, decay: 0.015 });
  }
}

// ================= grooves (16 semicolcheias, 4 compassos) =================

const hit = (pattern: string, step: number) => pattern[step] === 'x';

/** Cumbia: Am | Dm | E7 | Am */
const CUMBIA_CHORDS = [
  { root: 45, notes: [57, 60, 64] },
  { root: 38, notes: [57, 62, 65] },
  { root: 40, notes: [56, 59, 62, 64] },
  { root: 45, notes: [57, 60, 64] },
];
const cumbia: StepFn = (e, s, t, bar) => {
  const c = CUMBIA_CHORDS[bar];
  if (s === 0 || s === 8) e.kick(t, 0.85, 1.05);
  if (s === 4 || s === 12) e.rim(t, 1);
  if (hit('x.xxx.xxx.xxx.xx', s)) e.shaker(t, s % 4 === 0 ? 1 : 0.5);
  if (s === 2 || s === 6 || s === 10 || s === 14) {
    e.cowbell(t, s === 14 ? 0.8 : 0.5);
    e.organ(t, c.notes, 0.17, 1);
  }
  // baixo de cumbia: tônica, quinta e passagem
  if (s === 0) e.bass(t, c.root, 0.32);
  if (s === 6) e.bass(t, c.root + 7, 0.14, 0.7);
  if (s === 8) e.bass(t, c.root + 7, 0.3, 0.9);
  if (s === 14) e.bass(t, c.root + 12, 0.12, 0.6);
  if (bar === 3 && s === 12) e.organ(t, [69, 72, 76], 0.3, 0.8); // floreio no fim do ciclo
};

/** Boom bap lo-fi: Cm9 | Fm9 | Abmaj9 | G7(#9) */
const RAP_CHORDS = [
  { root: 36, notes: [55, 58, 62, 63] },
  { root: 41, notes: [56, 60, 63, 67] },
  { root: 44, notes: [55, 60, 63, 70] },
  { root: 43, notes: [53, 58, 59, 65] },
];
const rap: StepFn = (e, s, t, bar) => {
  const c = RAP_CHORDS[bar];
  if (hit('x......x..x.....', s) || (bar % 2 === 1 && s === 13)) e.kick(t, 1, 0.9);
  if (s === 4 || s === 12) e.snare(t, 1);
  if (s === 15 && bar === 3) e.snare(t, 0.3);
  if (s % 2 === 0) e.hat(t, s % 4 === 0 ? 0.85 : 0.5, s === 14 && bar % 2 === 1);
  if (s === 0) e.epiano(t, c.notes, 2.5, 1);
  if (s === 11) e.epiano(t, c.notes.slice(1), 0.6, 0.45);
  // grave profundo seguindo o bumbo
  if (s === 0) e.bass(t, c.root, 0.55, 1.1, 260);
  if (s === 7) e.bass(t, c.root, 0.2, 0.8, 260);
  if (s === 10) e.bass(t, c.root + (bar === 3 ? -2 : 3), 0.4, 0.9, 260);
};

/** Samba rock: Dm9 | G13 | Cmaj9 | A7(b13) */
const SAMBA_CHORDS = [
  { root: 38, notes: [57, 60, 64, 65] },
  { root: 43, notes: [53, 59, 64, 65] },
  { root: 36, notes: [55, 59, 62, 64] },
  { root: 45, notes: [55, 61, 65, 67] },
];
const SAMBA_BASS: (number | null)[] = [0, null, null, 7, null, null, 12, null, 0, null, 10, null, 7, null, 5, null];
const brasilidades: StepFn = (e, s, t, bar) => {
  const c = SAMBA_CHORDS[bar];
  if (hit('x..x....x..x....', s)) e.kick(t, 0.85);
  if (s === 4 || s === 12) e.snare(t, 0.75);
  // chimbal balançado em semicolcheias
  e.hat(t, s % 4 === 2 ? 0.75 : s % 2 === 0 ? 0.45 : 0.3, s === 6 && bar % 2 === 0);
  if (hit('x.xx.x.xx.xx.x.x', s)) e.tamborim(t, s % 4 === 0 ? 0.9 : 0.55);
  if (hit('..x..x.x..x..x.x', s)) e.guitar(t, c.notes, s === 2 ? 1 : 0.75);
  const n = SAMBA_BASS[s];
  if (n !== null) e.bass(t, c.root + n, 0.16, 0.95, 950);
};

const STYLES: Record<GrooveStyle, StyleDef> = {
  cumbia: { bpm: 96, swing: 0, crackle: 0.05, step: cumbia },
  rap: { bpm: 90, swing: 0.3, crackle: 0.12, step: rap },
  brasilidades: { bpm: 106, swing: 0.14, crackle: 0.04, step: brasilidades },
};

export const GROOVE_BPM: Record<GrooveStyle, number> = {
  cumbia: STYLES.cumbia.bpm,
  rap: STYLES.rap.bpm,
  brasilidades: STYLES.brasilidades.bpm,
};
