/**
 * Física 2D da sinuca: bolas com colisão elástica, tabelas com rebote,
 * 6 caçapas e atrito até parar. Sem DOM aqui — o desenho fica no componente.
 * Unidades: a área de jogo (dentro das tabelas) mede W x H.
 */

export const W = 1000;
export const H = 500;
export const R = 12.5;
export const HEAD = { x: W * 0.25, y: H / 2 };
export const FOOT = { x: W * 0.72, y: H / 2 };
export const MAX_SPEED = 2300;

const BALL_E = 0.95; // restituição bola-bola
const RAIL_E = 0.78; // restituição na tabela
const ROLL_DAMP = 0.55; // atrito proporcional (1/s)
const ROLL_DECEL = 95; // atrito constante (unid/s²)
const STOP = 5;
const CORNER_GAP = 46; // boca da caçapa de canto, ao longo da tabela
const SIDE_GAP = 25; // meia-boca da caçapa do meio
const MAX_OUT = R + 7; // quanto a bola pode passar da linha da tabela na boca

export const POCKETS = [
  { x: -5, y: -5, r: 30 },
  { x: W / 2, y: -15, r: 23 },
  { x: W + 5, y: -5, r: 30 },
  { x: -5, y: H + 5, r: 30 },
  { x: W / 2, y: H + 15, r: 23 },
  { x: W + 5, y: H + 5, r: 30 },
];

export type Ball = {
  n: number; // 0 = branca
  x: number;
  y: number;
  vx: number;
  vy: number;
  inPlay: boolean;
  /** animação de queda na caçapa: 0..1 */
  sink: number;
  sinkTo?: { x: number; y: number };
};

export type StepEvents = {
  clacks: number[]; // força dos choques
  cushions: number[];
  potted: number[]; // números encaçapados neste passo
};

export const BALL_COLORS: Record<number, string> = {
  0: '#F8F6F0',
  1: '#F5B700',
  2: '#1E4FB8',
  3: '#E03A2F',
  4: '#6B2FA3',
  5: '#F07D00',
  6: '#167A4B',
  7: '#7A1C1C',
  8: '#121212',
  9: '#F5B700',
  10: '#1E4FB8',
  11: '#E03A2F',
  12: '#6B2FA3',
  13: '#F07D00',
  14: '#167A4B',
  15: '#7A1C1C',
};

export const isStripe = (n: number) => n >= 9;

/** Triângulo de 15 bolas com a 8 no meio e cantos variados. */
export function rack(): Ball[] {
  const balls: Ball[] = [{ n: 0, x: HEAD.x, y: HEAD.y, vx: 0, vy: 0, inPlay: true, sink: 0 }];
  const others = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].sort(() => Math.random() - 0.5);
  const dx = R * 2 * Math.cos(Math.PI / 6) + 0.4;
  const dy = R * 2 + 0.4;
  let k = 0;
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i <= row; i++) {
      const isEight = row === 2 && i === 1;
      const n = isEight ? 8 : others[k++];
      balls.push({
        n,
        x: FOOT.x + row * dx,
        y: FOOT.y + (i - row / 2) * dy,
        vx: 0,
        vy: 0,
        inPlay: true,
        sink: 0,
      });
    }
  }
  return balls;
}

export function moving(balls: Ball[]): boolean {
  return balls.some((b) => (b.inPlay && (b.vx !== 0 || b.vy !== 0)) || (b.sink > 0 && b.sink < 1));
}

function inCornerGap(along: number, len: number) {
  return along < CORNER_GAP || along > len - CORNER_GAP;
}

/** Avança a simulação em dt segundos (internamente em sub-passos pequenos). */
export function step(balls: Ball[], dt: number): StepEvents {
  const ev: StepEvents = { clacks: [], cushions: [], potted: [] };
  const live = balls.filter((b) => b.inPlay);
  const maxV = live.reduce((m, b) => Math.max(m, Math.hypot(b.vx, b.vy)), 0);
  // sub-passos suficientes pra nenhuma bola andar mais que R/3 por passo (sem atravessar)
  const n = Math.min(40, Math.max(2, Math.ceil((maxV * dt) / (R / 3))));
  const h = dt / n;

  for (let s = 0; s < n; s++) {
    for (const b of live) {
      if (!b.inPlay) continue;
      b.x += b.vx * h;
      b.y += b.vy * h;
    }

    // bola x bola
    for (let i = 0; i < live.length; i++) {
      const a = live[i];
      if (!a.inPlay) continue;
      for (let j = i + 1; j < live.length; j++) {
        const b = live[j];
        if (!b.inPlay) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= 4 * R * R) continue;
        let d = Math.sqrt(d2);
        let nx: number;
        let ny: number;
        if (d < 1e-6) {
          nx = 1;
          ny = 0;
          d = 0;
        } else {
          nx = dx / d;
          ny = dy / d;
        }
        const overlap = 2 * R - d;
        a.x -= (nx * overlap) / 2;
        a.y -= (ny * overlap) / 2;
        b.x += (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel > 0) {
          const imp = (rel * (1 + BALL_E)) / 2;
          a.vx -= imp * nx;
          a.vy -= imp * ny;
          b.vx += imp * nx;
          b.vy += imp * ny;
          ev.clacks.push(Math.min(1, rel / 1400));
        }
      }
    }

    // caçapas e tabelas
    for (const b of live) {
      if (!b.inPlay) continue;
      const pocket = POCKETS.find((p) => Math.hypot(b.x - p.x, b.y - p.y) < p.r);
      if (pocket) {
        b.inPlay = false;
        b.vx = 0;
        b.vy = 0;
        b.sink = 0.001;
        b.sinkTo = { x: pocket.x, y: pocket.y };
        ev.potted.push(b.n);
        continue;
      }
      const inTopBottomGap = inCornerGap(b.x, W) || Math.abs(b.x - W / 2) < SIDE_GAP;
      const inSideGap = inCornerGap(b.y, H);

      // esquerda / direita
      if (b.x < R && (!inSideGap || b.x < -MAX_OUT + R)) {
        const lim = inSideGap ? -MAX_OUT + R : R;
        if (b.vx < 0) ev.cushions.push(Math.min(1, -b.vx / 1500));
        b.x = lim;
        b.vx = Math.abs(b.vx) * RAIL_E;
      } else if (b.x > W - R && (!inSideGap || b.x > W + MAX_OUT - R)) {
        const lim = inSideGap ? W + MAX_OUT - R : W - R;
        if (b.vx > 0) ev.cushions.push(Math.min(1, b.vx / 1500));
        b.x = lim;
        b.vx = -Math.abs(b.vx) * RAIL_E;
      }
      // cima / baixo
      if (b.y < R && (!inTopBottomGap || b.y < -MAX_OUT + R)) {
        const lim = inTopBottomGap ? -MAX_OUT + R : R;
        if (b.vy < 0) ev.cushions.push(Math.min(1, -b.vy / 1500));
        b.y = lim;
        b.vy = Math.abs(b.vy) * RAIL_E;
      } else if (b.y > H - R && (!inTopBottomGap || b.y > H + MAX_OUT - R)) {
        const lim = inTopBottomGap ? H + MAX_OUT - R : H - R;
        if (b.vy > 0) ev.cushions.push(Math.min(1, b.vy / 1500));
        b.y = lim;
        b.vy = -Math.abs(b.vy) * RAIL_E;
      }
      // rede de segurança: nunca deixa uma bola sumir da mesa sem cair numa caçapa
      if (b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) {
        const p = POCKETS.reduce((best, q) => (Math.hypot(b.x - q.x, b.y - q.y) < Math.hypot(b.x - best.x, b.y - best.y) ? q : best));
        b.inPlay = false;
        b.vx = 0;
        b.vy = 0;
        b.sink = 0.001;
        b.sinkTo = { x: p.x, y: p.y };
        ev.potted.push(b.n);
      }
    }
  }

  // atrito
  for (const b of live) {
    if (!b.inPlay) continue;
    const v = Math.hypot(b.vx, b.vy);
    if (v < STOP) {
      b.vx = 0;
      b.vy = 0;
      continue;
    }
    const nv = Math.max(0, v - (v * ROLL_DAMP + ROLL_DECEL) * dt);
    b.vx *= nv / v;
    b.vy *= nv / v;
  }

  // animação de queda
  for (const b of balls) if (b.sink > 0 && b.sink < 1) b.sink = Math.min(1, b.sink + dt * 4);

  return ev;
}

/** Recoloca a branca na marca inicial (ou o mais perto possível, sem encostar em outra bola). */
export function respawnCue(balls: Ball[]) {
  const cue = balls.find((b) => b.n === 0)!;
  const others = balls.filter((b) => b.inPlay && b.n !== 0);
  const free = (x: number, y: number) => others.every((o) => Math.hypot(o.x - x, o.y - y) > 2 * R + 1);
  let spot = { ...HEAD };
  outer: for (let ring = 0; ring < 40; ring++) {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const x = HEAD.x + Math.cos(a) * ring * R;
      const y = HEAD.y + Math.sin(a) * ring * R;
      if (x > R && x < W - R && y > R && y < H - R && free(x, y)) {
        spot = { x, y };
        break outer;
      }
    }
  }
  Object.assign(cue, { x: spot.x, y: spot.y, vx: 0, vy: 0, inPlay: true, sink: 0, sinkTo: undefined });
}

/** Mira: até onde a branca vai antes de bater em algo (para a linha pontilhada). */
export function aimTrace(balls: Ball[], dirX: number, dirY: number) {
  const cue = balls.find((b) => b.n === 0)!;
  let best = Infinity;
  let target: Ball | null = null;
  for (const b of balls) {
    if (!b.inPlay || b.n === 0) continue;
    // interseção do raio com círculo de raio 2R ao redor da bola alvo
    const ox = cue.x - b.x;
    const oy = cue.y - b.y;
    const bq = ox * dirX + oy * dirY;
    const c = ox * ox + oy * oy - 4 * R * R;
    const disc = bq * bq - c;
    if (disc < 0) continue;
    const t = -bq - Math.sqrt(disc);
    if (t > 0 && t < best) {
      best = t;
      target = b;
    }
  }
  // tabelas
  const tx = dirX > 0 ? (W - R - cue.x) / dirX : dirX < 0 ? (R - cue.x) / dirX : Infinity;
  const ty = dirY > 0 ? (H - R - cue.y) / dirY : dirY < 0 ? (R - cue.y) / dirY : Infinity;
  const wall = Math.min(tx, ty);
  if (wall < best) {
    return { x: cue.x + dirX * wall, y: cue.y + dirY * wall, target: null as Ball | null };
  }
  return { x: cue.x + dirX * best, y: cue.y + dirY * best, target };
}
