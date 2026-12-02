import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, User, Users, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE } from '../../config/site';
import {
  BALL_COLORS,
  H,
  MAX_SPEED,
  POCKETS,
  R,
  W,
  aimTrace,
  isStripe,
  moving,
  rack,
  respawnCue,
  step,
  type Ball,
} from '../../lib/pool';
import { setSfxEnabled, sfxClack, sfxCue, sfxCushion, sfxPocket, unlockSfx } from '../../lib/sfx';
import { waShareLink } from '../../lib/whatsapp';
import { HostAvatar } from '../art/HostAvatar';
import { WhatsAppIcon } from '../ui/BrandIcons';

const RAIL = 46;
const FW = W + RAIL * 2;
const FH = H + RAIL * 2;
const PULL_MAX = 240; // arrasto (em unidades da mesa) para força máxima

type Mode = 'solo' | 'duo';
type Potted = { n: number; player: 0 | 1 };

type View = { s: number; vertical: boolean; cssW: number; cssH: number };

// ---------- desenho ----------

function drawTable(c: CanvasRenderingContext2D) {
  // madeira
  const wood = c.createLinearGradient(0, -RAIL, 0, H + RAIL);
  wood.addColorStop(0, '#7A3A1F');
  wood.addColorStop(0.5, '#5C2A16');
  wood.addColorStop(1, '#3E1C0E');
  c.fillStyle = wood;
  c.beginPath();
  c.roundRect(-RAIL, -RAIL, W + RAIL * 2, H + RAIL * 2, 34);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.08)';
  c.lineWidth = 2;
  c.stroke();
  // tabela de borracha (pano mais escuro)
  c.fillStyle = '#7E161C';
  c.fillRect(-14, -14, W + 28, H + 28);
  // pano vermelho
  const felt = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.62);
  felt.addColorStop(0, '#D3343A');
  felt.addColorStop(1, '#951B22');
  c.fillStyle = felt;
  c.fillRect(0, 0, W, H);
  // marcações
  c.strokeStyle = 'rgba(255,255,255,.12)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(W * 0.25, 0);
  c.lineTo(W * 0.25, H);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.25)';
  for (const p of [
    { x: W * 0.25, y: H / 2 },
    { x: W * 0.72, y: H / 2 },
  ]) {
    c.beginPath();
    c.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    c.fill();
  }
  c.save();
  c.globalAlpha = 0.1;
  c.fillStyle = '#000';
  c.font = "64px 'Bebas Neue', Impact, sans-serif";
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('GUADALUPE', W / 2, H / 2);
  c.restore();
  // diamantes
  c.fillStyle = '#F5B700';
  const diamond = (x: number, y: number) => {
    c.beginPath();
    c.moveTo(x, y - 5);
    c.lineTo(x + 5, y);
    c.lineTo(x, y + 5);
    c.lineTo(x - 5, y);
    c.fill();
  };
  for (let i = 1; i < 8; i++) {
    if (i === 4) continue;
    diamond((W / 8) * i, -RAIL / 2 - 6);
    diamond((W / 8) * i, H + RAIL / 2 + 6);
  }
  for (let i = 1; i < 4; i++) {
    diamond(-RAIL / 2 - 6, (H / 4) * i);
    diamond(W + RAIL / 2 + 6, (H / 4) * i);
  }
  // caçapas
  for (const p of POCKETS) {
    c.fillStyle = '#0A0A0A';
    c.beginPath();
    c.arc(p.x, p.y, p.r - 3, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#2A1408';
    c.lineWidth = 4;
    c.stroke();
  }
}

function drawBall(c: CanvasRenderingContext2D, b: Ball) {
  let x = b.x;
  let y = b.y;
  let scale = 1;
  let alpha = 1;
  if (!b.inPlay) {
    if (!(b.sink > 0 && b.sink < 1) || !b.sinkTo) return;
    x = b.x + (b.sinkTo.x - b.x) * b.sink;
    y = b.y + (b.sinkTo.y - b.y) * b.sink;
    scale = 1 - b.sink * 0.6;
    alpha = 1 - b.sink;
  }
  const r = R * scale;
  c.save();
  c.globalAlpha = alpha;
  // sombra
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath();
  c.ellipse(x + 3, y + 4, r, r * 0.85, 0, 0, Math.PI * 2);
  c.fill();
  // corpo
  const color = BALL_COLORS[b.n];
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = isStripe(b.n) ? '#F8F6F0' : color;
  c.fill();
  if (isStripe(b.n)) {
    c.save();
    c.clip();
    c.fillStyle = color;
    c.fillRect(x - r, y - r * 0.5, r * 2, r);
    c.restore();
  }
  if (b.n > 0) {
    c.fillStyle = '#F8F6F0';
    c.beginPath();
    c.arc(x, y, r * 0.46, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#121212';
    c.font = `800 ${r * 0.62}px 'Plus Jakarta Sans', sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(b.n), x, y + r * 0.04);
  }
  // brilho
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x - r * 0.4, y - r * 0.45, r);
  g.addColorStop(0, 'rgba(255,255,255,.75)');
  g.addColorStop(0.35, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)';
  c.lineWidth = 1;
  c.stroke();
  c.restore();
}

function drawAim(c: CanvasRenderingContext2D, balls: Ball[], dirX: number, dirY: number, power: number) {
  const cue = balls[0];
  const tr = aimTrace(balls, dirX, dirY);
  // linha pontilhada
  c.save();
  c.setLineDash([7, 9]);
  c.lineWidth = 2.5;
  c.strokeStyle = 'rgba(248,246,240,.85)';
  c.beginPath();
  c.moveTo(cue.x + dirX * R, cue.y + dirY * R);
  c.lineTo(tr.x, tr.y);
  c.stroke();
  c.setLineDash([]);
  // bola fantasma
  c.strokeStyle = 'rgba(248,246,240,.7)';
  c.beginPath();
  c.arc(tr.x, tr.y, R, 0, Math.PI * 2);
  c.stroke();
  if (tr.target) {
    const nx = tr.target.x - tr.x;
    const ny = tr.target.y - tr.y;
    const d = Math.hypot(nx, ny) || 1;
    c.strokeStyle = 'rgba(245,183,0,.9)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(tr.target.x, tr.target.y);
    c.lineTo(tr.target.x + (nx / d) * 70, tr.target.y + (ny / d) * 70);
    c.stroke();
  }
  c.restore();

  // taco recuando conforme a força
  const gap = 10 + power * 90;
  const len = 430;
  c.save();
  c.translate(cue.x, cue.y);
  c.rotate(Math.atan2(-dirY, -dirX));
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(R + gap + 4, -2, len, 9);
  const stick = c.createLinearGradient(R + gap, 0, R + gap + len, 0);
  stick.addColorStop(0, '#F1DDB0');
  stick.addColorStop(0.62, '#D9B77A');
  stick.addColorStop(0.63, '#D92B2B');
  stick.addColorStop(0.67, '#D92B2B');
  stick.addColorStop(0.68, '#2A1408');
  stick.addColorStop(1, '#1A0C05');
  c.fillStyle = stick;
  c.beginPath();
  c.moveTo(R + gap, -3);
  c.lineTo(R + gap + len, -6.5);
  c.lineTo(R + gap + len, 6.5);
  c.lineTo(R + gap, 3);
  c.closePath();
  c.fill();
  c.fillStyle = '#3F7FBF';
  c.fillRect(R + gap - 1, -3, 5, 6);
  c.restore();
}

function MiniBall({ n, size = 22 }: { n: number; size?: number }) {
  const color = BALL_COLORS[n];
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} aria-label={`Bola ${n}`} role="img">
      <defs>
        <clipPath id={`mb-${n}`}>
          <circle r="11" />
        </clipPath>
      </defs>
      <circle r="11" fill={isStripe(n) ? '#F8F6F0' : color} stroke="rgba(0,0,0,.3)" />
      {isStripe(n) && <rect x="-11" y="-5.5" width="22" height="11" fill={color} clipPath={`url(#mb-${n})`} />}
      <circle r="5" fill="#F8F6F0" />
      <text y="2.4" textAnchor="middle" fontSize="7" fontWeight="800" fill="#121212" fontFamily="sans-serif">
        {n}
      </text>
    </svg>
  );
}

function Tray({ items, label, active }: { items: Potted[]; label?: string; active?: boolean }) {
  return (
    <div className={`rounded-xl border px-3 py-2 ${active ? 'border-ambar bg-ambar/10' : 'border-giz/10 bg-carvao/60'}`}>
      {label && (
        <p className="mb-1 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-widest text-giz/60">
          <span>{label}</span>
          <span className="font-display text-lg text-ambar">{items.length}</span>
        </p>
      )}
      <div className="flex min-h-[24px] flex-wrap gap-1">
        {items.length === 0 ? (
          <span className="text-xs text-giz/35">nenhuma bola ainda</span>
        ) : (
          items.map((p) => <MiniBall key={p.n} n={p.n} />)
        )}
      </div>
    </div>
  );
}

// ---------- componente ----------

export function PoolGame() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const powerRef = useRef<HTMLDivElement>(null);
  const balls = useRef<Ball[]>(rack());
  const view = useRef<View>({ s: 1, vertical: false, cssW: FW, cssH: FH });
  const aim = useRef<{ id: number; dirX: number; dirY: number; power: number } | null>(null);
  const shot = useRef<{ potted: number; foul: boolean } | null>(null);
  const visible = useRef(true);

  const [mode, setMode] = useState<Mode>('solo');
  const [turn, setTurn] = useState<0 | 1>(0);
  const [shots, setShots] = useState(0);
  const [potted, setPotted] = useState<Potted[]>([]);
  const [toast, setToast] = useState('');
  const [won, setWon] = useState(false);
  const [sound, setSound] = useState(true);
  const [hint, setHint] = useState(true);

  const turnRef = useRef(turn);
  turnRef.current = turn;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const flash = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((cur) => (cur === m ? '' : cur)), 2600);
  }, []);

  const reset = useCallback(() => {
    balls.current = rack();
    aim.current = null;
    shot.current = null;
    setPotted([]);
    setShots(0);
    setTurn(0);
    setWon(false);
    setHint(true);
  }, []);

  useEffect(() => setSfxEnabled(sound), [sound]);

  // tamanho do canvas: deitado no desktop, em pé no celular
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const fit = () => {
      const cw = wrap.clientWidth;
      const vertical = cw < 640;
      const s = vertical ? Math.min(cw / FH, (window.innerHeight * 0.72) / FW) : cw / FW;
      const cssW = (vertical ? FH : FW) * s;
      const cssH = (vertical ? FW : FH) * s;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      view.current = { s, vertical, cssW, cssH };
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    window.addEventListener('resize', fit);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  // pausa o loop quando a mesa sai da tela (economiza bateria)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // fim da tacada: falta, troca de vez, vitória
  const endShot = useCallback(() => {
    const s = shot.current;
    shot.current = null;
    if (!s) return;
    const all = balls.current;
    if (s.foul) {
      respawnCue(all);
      flash('Falta! A branca caiu — voltou pra marca inicial.');
    }
    const remaining = all.filter((b) => b.n !== 0 && b.inPlay).length;
    if (remaining === 0) {
      setWon(true);
      return;
    }
    if (modeRef.current === 'duo' && (s.foul || s.potted === 0)) {
      const next = turnRef.current === 0 ? 1 : 0;
      setTurn(next);
      if (!s.foul) flash(`Passou a vez: Jogador ${next + 1}`);
    }
  }, [flash]);

  // loop de jogo
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(1 / 30, (now - last) / 1000);
      last = now;
      if (!visible.current) return;
      const all = balls.current;

      if (moving(all)) {
        const ev = step(all, dt);
        if (ev.clacks.length) sfxClack(Math.max(...ev.clacks));
        if (ev.cushions.length) sfxCushion(Math.max(...ev.cushions));
        for (const n of ev.potted) {
          sfxPocket();
          if (!shot.current) shot.current = { potted: 0, foul: false };
          if (n === 0) shot.current.foul = true;
          else {
            shot.current.potted += 1;
            const player = turnRef.current;
            setPotted((p) => (p.some((x) => x.n === n) ? p : [...p, { n, player }]));
          }
        }
      } else if (shot.current) {
        endShot();
      }

      const canvas = canvasRef.current;
      const c = canvas?.getContext('2d');
      if (!canvas || !c) return;
      const { s, vertical, cssW } = view.current;
      const dpr = canvas.width / cssW;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      if (vertical) {
        c.translate(cssW, 0);
        c.rotate(Math.PI / 2);
      }
      c.scale(s, s);
      c.translate(RAIL, RAIL);
      drawTable(c);
      for (const b of all) if (b.n !== 0) drawBall(c, b);
      drawBall(c, all[0]);
      const a = aim.current;
      if (a) drawAim(c, all, a.dirX, a.dirY, a.power);
      else if (!moving(all) && all[0].inPlay) {
        // anel pulsando na branca pra mostrar onde tocar
        const pulse = (Math.sin(now / 280) + 1) / 2;
        c.strokeStyle = `rgba(245,183,0,${0.35 + pulse * 0.5})`;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(all[0].x, all[0].y, R + 6 + pulse * 6, 0, Math.PI * 2);
        c.stroke();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [endShot]);

  // ---------- entrada (mouse e toque) ----------

  const toTable = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { s, vertical } = view.current;
    if (vertical) return { x: sy / s - RAIL, y: H + RAIL - sx / s };
    return { x: sx / s - RAIL, y: sy / s - RAIL };
  }, []);

  const canAimAt = useCallback(
    (clientX: number, clientY: number) => {
      const all = balls.current;
      if (won || moving(all) || !all[0].inPlay) return false;
      const p = toTable(clientX, clientY);
      const grab = Math.max(R * 3.2, 30 / view.current.s); // fácil de pegar no dedo
      return Math.hypot(p.x - all[0].x, p.y - all[0].y) < grab;
    },
    [toTable, won],
  );

  const updateAim = useCallback(
    (clientX: number, clientY: number) => {
      const a = aim.current;
      if (!a) return;
      const cue = balls.current[0];
      const p = toTable(clientX, clientY);
      const dx = cue.x - p.x;
      const dy = cue.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        a.dirX = dx / d;
        a.dirY = dy / d;
      }
      a.power = Math.min(1, Math.max(0, (d - R) / PULL_MAX));
      if (powerRef.current) powerRef.current.style.transform = `scaleX(${a.power})`;
    },
    [toTable],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    unlockSfx();
    if (!canAimAt(e.clientX, e.clientY)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    aim.current = { id: e.pointerId, dirX: 1, dirY: 0, power: 0 };
    // começa mirando na bola mais próxima, pra ninguém dar tacada no vazio
    const cue = balls.current[0];
    const near = balls.current
      .filter((b) => b.inPlay && b.n !== 0)
      .sort((a, b) => Math.hypot(a.x - cue.x, a.y - cue.y) - Math.hypot(b.x - cue.x, b.y - cue.y))[0];
    if (near) {
      const d = Math.hypot(near.x - cue.x, near.y - cue.y) || 1;
      aim.current.dirX = (near.x - cue.x) / d;
      aim.current.dirY = (near.y - cue.y) / d;
    }
    setHint(false);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (aim.current?.id === e.pointerId) updateAim(e.clientX, e.clientY);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const a = aim.current;
    if (!a || a.id !== e.pointerId) return;
    aim.current = null;
    if (powerRef.current) powerRef.current.style.transform = 'scaleX(0)';
    if (a.power < 0.04) return; // soltou sem puxar: cancela
    const cue = balls.current[0];
    const speed = MAX_SPEED * (0.08 + 0.92 * a.power * a.power);
    cue.vx = a.dirX * speed;
    cue.vy = a.dirY * speed;
    shot.current = { potted: 0, foul: false };
    sfxCue(a.power);
    setShots((n) => n + 1);
  };

  const onPointerCancel = () => {
    aim.current = null;
    if (powerRef.current) powerRef.current.style.transform = 'scaleX(0)';
  };

  // no celular: só bloqueia a rolagem da página quando o dedo está mirando a branca
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const start = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && canAimAt(t.clientX, t.clientY)) e.preventDefault();
    };
    const move = (e: TouchEvent) => {
      if (aim.current) e.preventDefault();
    };
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    return () => {
      canvas.removeEventListener('touchstart', start);
      canvas.removeEventListener('touchmove', move);
    };
  }, [canAimAt]);

  const changeMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    reset();
  };

  const p1 = potted.filter((p) => p.player === 0);
  const p2 = potted.filter((p) => p.player === 1);
  const winner = mode === 'duo' ? (p1.length === p2.length ? null : p1.length > p2.length ? 1 : 2) : null;
  const shareText = `Zerei a mesa de sinuca no site do Guadalupe${mode === 'solo' ? ` em ${shots} tacadas` : ''} 🎱🔥 Duvido você! Bora provar na mesa real?\n📍 ${SITE.address}`;

  const btn = (active: boolean) =>
    `inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-bold transition ${
      active ? 'bg-ambar text-carvao' : 'border border-giz/20 text-giz/80 hover:border-ambar hover:text-ambar'
    }`;

  return (
    <div className="relative">
      {/* topo da mesa: modos e reset */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" className={btn(mode === 'solo')} onClick={() => changeMode('solo')} aria-pressed={mode === 'solo'}>
          <User className="h-4 w-4" /> Solo (Treino)
        </button>
        <button type="button" className={btn(mode === 'duo')} onClick={() => changeMode('duo')} aria-pressed={mode === 'duo'}>
          <Users className="h-4 w-4" /> 2 Jogadores (Local)
        </button>
        <button type="button" className={btn(false)} onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Arrumar Bolas
        </button>
        <button
          type="button"
          onClick={() => setSound((v) => !v)}
          className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-giz/20 text-giz/70 hover:text-ambar"
          aria-label={sound ? 'Desligar sons da sinuca' : 'Ligar sons da sinuca'}
          aria-pressed={sound}
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* placar */}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-live="polite">
        {mode === 'solo' ? (
          <p className="text-giz/70">
            Tacadas: <strong className="text-giz">{shots}</strong> · Encaçapadas: <strong className="text-giz">{potted.length}/15</strong>
          </p>
        ) : (
          <p className="font-display text-xl tracking-wide">
            Vez do <span className="text-ambar">Jogador {turn + 1}</span>
          </p>
        )}
        <div className="flex h-2 w-28 overflow-hidden rounded-full bg-giz/10" title="Força da tacada" aria-hidden="true">
          <div ref={powerRef} className="h-full w-full origin-left bg-gradient-to-r from-ambar to-vermelho" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>

      <div ref={wrapRef} className="relative flex w-full justify-center">
        <canvas
          ref={canvasRef}
          className="block max-w-full select-none rounded-[28px] shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)]"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          role="img"
          aria-label="Mesa de sinuca jogável: toque na bola branca e arraste para trás para mirar e dar a tacada"
        />
        <AnimatePresence>
          {hint && !won && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-carvao/85 px-4 py-2 font-marker text-sm text-ambar"
            >
              Toca na bola branca e puxa pra trás 🎱
            </motion.p>
          )}
          {toast && (
            <motion.p
              key={toast}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-giz px-4 py-2 text-sm font-bold text-carvao shadow-xl"
              role="status"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>

        {/* vitória */}
        <AnimatePresence>
          {won && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 grid place-items-center rounded-[28px] bg-carvao/70 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.85, rotate: -3 }}
                animate={{ scale: 1, rotate: -1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14 }}
                className="lambe max-w-sm px-6 pb-6 pt-8 text-center"
                role="alertdialog"
                aria-label="Mesa zerada"
              >
                <span className="tape -top-3 left-1/2 -translate-x-1/2" aria-hidden="true" />
                <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-4 border-verde-claro bg-ambar">
                  <HostAvatar headOnly interactive={false} className="h-full w-full" />
                </div>
                {mode === 'duo' && (
                  <p className="mt-3 font-display text-2xl tracking-wide text-verde">
                    {winner ? `Jogador ${winner} venceu! (${p1.length} x ${p2.length})` : `Empate! (${p1.length} x ${p2.length})`}
                  </p>
                )}
                <p className="mt-2 font-marker text-lg leading-snug text-carvao">
                  “Zerou a mesa! Agora vem provar na mesa real da Visconde do Rio Branco, 710!”
                </p>
                {mode === 'solo' && <p className="mt-1 text-sm text-carvao/60">Em {shots} tacadas.</p>}
                <a href={waShareLink(shareText)} target="_blank" rel="noopener noreferrer" className="btn-whats mt-4 w-full !text-lg">
                  <WhatsAppIcon className="h-5 w-5" /> Chamar a galera
                </a>
                <button type="button" onClick={reset} className="mt-3 text-sm font-semibold text-carvao/60 underline">
                  Jogar de novo
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* bandeja */}
      <div className={`mt-4 grid gap-3 ${mode === 'duo' ? 'sm:grid-cols-2' : ''}`}>
        {mode === 'solo' ? (
          <Tray items={potted} label="Bandeja" />
        ) : (
          <>
            <Tray items={p1} label="Jogador 1" active={turn === 0} />
            <Tray items={p2} label="Jogador 2" active={turn === 1} />
          </>
        )}
      </div>
    </div>
  );
}
