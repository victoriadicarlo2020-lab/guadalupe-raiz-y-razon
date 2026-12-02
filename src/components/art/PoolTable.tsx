import { useCallback, useState } from 'react';

type Ball = { n: number; color: string; stripe?: boolean };
type Pos = { x: number; y: number; in: boolean };

const BALLS: Ball[] = [
  { n: 0, color: '#F8F6F0' },
  { n: 1, color: '#F5B700' },
  { n: 2, color: '#1E4FB8' },
  { n: 3, color: '#E5662B' },
  { n: 4, color: '#6B2FA3' },
  { n: 5, color: '#F08A00' },
  { n: 6, color: '#167A4B' },
  { n: 7, color: '#7A1C1C' },
  { n: 8, color: '#121212' },
  { n: 9, color: '#F5B700', stripe: true },
];

const R = 8;
const FELT = { x0: 34 + R, x1: 366 - R, y0: 34 + R, y1: 196 - R };
const POCKETS = [
  { x: 30, y: 30 }, { x: 200, y: 26 }, { x: 370, y: 30 },
  { x: 30, y: 200 }, { x: 200, y: 204 }, { x: 370, y: 200 },
];

/** Rack em losango (bola 9) + bola branca. */
function rack(): Pos[] {
  const cx = 270, cy = 115, dx = 14, dy = 8.4;
  const spots = [
    [0, 0],
    [1, -1], [1, 1],
    [2, -2], [2, 0], [2, 2],
    [3, -1], [3, 1],
    [4, 0],
  ];
  // bola 1 na frente, 9 no meio
  const order = [1, 2, 3, 4, 9, 5, 6, 7, 8];
  const pos: Pos[] = Array(10);
  pos[0] = { x: 110, y: 115, in: false };
  spots.forEach(([c, r], i) => {
    pos[order[i]] = { x: cx + c * dx, y: cy + r * dy, in: false };
  });
  return pos;
}

function scatter(prev: Pos[]): Pos[] {
  const placed: Pos[] = [];
  return prev.map((p, i) => {
    if (p.in) return p;
    if (i !== 0 && Math.random() < 0.28) {
      const pk = POCKETS[Math.floor(Math.random() * POCKETS.length)];
      return { x: pk.x, y: pk.y, in: true };
    }
    let cand = p;
    for (let t = 0; t < 30; t++) {
      cand = {
        x: FELT.x0 + Math.random() * (FELT.x1 - FELT.x0),
        y: FELT.y0 + Math.random() * (FELT.y1 - FELT.y0),
        in: false,
      };
      if (placed.every((q) => Math.hypot(q.x - cand.x, q.y - cand.y) > R * 2.4)) break;
    }
    placed.push(cand);
    return cand;
  });
}

type Props = { className?: string; onPot?: (count: number) => void };

/** Mesa de sinuca top-down com pano vermelho, igual à da casa. */
export function PoolTable({ className, onPot }: Props) {
  const [pos, setPos] = useState<Pos[]>(rack);
  const [cue, setCue] = useState<'idle' | 'aim' | 'strike'>('idle');
  const potted = pos.filter((p) => p.in).length;
  const broken = pos.some((p, i) => p.x !== rack()[i].x);

  const shoot = useCallback(() => {
    if (potted >= 9) {
      setPos(rack());
      onPot?.(0);
      return;
    }
    setCue('strike');
    window.setTimeout(() => {
      setPos((prev) => {
        const next = scatter(prev);
        onPot?.(next.filter((p) => p.in).length);
        return next;
      });
      setCue('idle');
    }, 180);
  }, [potted, onPot]);

  const reset = () => {
    setPos(rack());
    onPot?.(0);
  };

  const cueBall = pos[0];
  const cueShift = cue === 'aim' ? -22 : cue === 'strike' ? 6 : 0;

  return (
    <div className={className}>
      <svg
        viewBox="-60 -6 466 242"
        className="h-auto w-full touch-manipulation select-none"
        role="button"
        tabIndex={0}
        aria-label="Mesa de sinuca interativa: clique para dar a tacada"
        onClick={shoot}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            shoot();
          }
        }}
        onMouseEnter={() => setCue('aim')}
        onMouseLeave={() => setCue('idle')}
        style={{ cursor: 'pointer' }}
      >
        <defs>
          <radialGradient id="felt" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#E0383A" />
            <stop offset="100%" stopColor="#A01C22" />
          </radialGradient>
          <linearGradient id="rail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7A3A1F" />
            <stop offset="100%" stopColor="#4A2010" />
          </linearGradient>
          <clipPath id="ball-clip">
            <circle r={R} />
          </clipPath>
          <radialGradient id="ball-shine" cx="35%" cy="30%" r="60%">
            <stop offset="0%" stopColor="#FFF" stopOpacity=".85" />
            <stop offset="40%" stopColor="#FFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="4" y="6" width="400" height="230" rx="24" fill="#000" opacity=".4" />
        <rect x="0" y="0" width="400" height="230" rx="24" fill="url(#rail)" />
        <rect x="18" y="18" width="364" height="194" rx="8" fill="#8E1A1F" />
        <rect x="26" y="26" width="348" height="178" rx="4" fill="url(#felt)" />
        {/* marca do pano + linha de saída */}
        <line x1="110" y1="30" x2="110" y2="200" stroke="#FFF" strokeOpacity=".12" />
        <circle cx="270" cy="115" r="2" fill="#FFF" opacity=".25" />
        <text x="200" y="122" textAnchor="middle" fontFamily="'Bebas Neue', sans-serif" fontSize="26" letterSpacing="4" fill="#000" opacity=".12">
          GUADALUPE
        </text>
        {/* diamantes do trilho */}
        {[70, 110, 150, 250, 290, 330].map((x) => (
          <g key={x} fill="#F5B700" opacity=".85">
            <rect x={x - 2} y="7" width="4" height="4" transform={`rotate(45 ${x} 9)`} />
            <rect x={x - 2} y="219" width="4" height="4" transform={`rotate(45 ${x} 221)`} />
          </g>
        ))}
        {/* caçapas */}
        {POCKETS.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="13" fill="#0B0B0B" stroke="#2A1408" strokeWidth="3" />
        ))}

        {/* bolas */}
        {BALLS.map((b, i) => {
          const p = pos[i];
          return (
            <g
              key={b.n}
              style={{
                transform: `translate(${p.x}px, ${p.y}px) scale(${p.in ? 0.4 : 1})`,
                opacity: p.in ? 0 : 1,
                transition: 'transform 1.1s cubic-bezier(.12,.85,.25,1), opacity .4s ease 0.9s',
              }}
            >
              <circle r={R} fill={b.stripe ? '#F8F6F0' : b.color} stroke="#000" strokeOpacity=".3" />
              {b.stripe && <rect x={-R} y={-4} width={R * 2} height="8" fill={b.color} clipPath="url(#ball-clip)" />}
              {b.n > 0 && (
                <>
                  <circle r="3.6" fill="#F8F6F0" />
                  <text y="2.2" textAnchor="middle" fontSize="5.5" fontWeight="800" fontFamily="sans-serif" fill="#121212">
                    {b.n}
                  </text>
                </>
              )}
              <circle r={R} fill="url(#ball-shine)" />
            </g>
          );
        })}

        {/* taco */}
        {!broken && !cueBall.in && (
          <g
            style={{
              transform: `translate(${cueShift}px, 0px)`,
              transition: cue === 'strike' ? 'transform .12s ease-in' : 'transform .4s ease-out',
            }}
          >
            <g transform={`translate(${cueBall.x - R - 4} ${cueBall.y}) rotate(4)`}>
              <rect x="-200" y="-3.5" width="200" height="7" rx="3.5" fill="#E7C98F" />
              <rect x="-200" y="-4.5" width="70" height="9" rx="4.5" fill="#2A1408" />
              <rect x="-130" y="-4" width="14" height="8" fill="#D92B2B" />
              <rect x="-6" y="-3.5" width="6" height="7" rx="1.5" fill="#3F7FBF" />
            </g>
          </g>
        )}
      </svg>
      {broken && (
        <button
          type="button"
          onClick={reset}
          className="mt-3 text-sm font-semibold text-giz/70 underline decoration-ambar underline-offset-4 hover:text-ambar"
        >
          Arrumar a mesa de novo
        </button>
      )}
    </div>
  );
}
