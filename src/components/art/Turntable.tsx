import { motion } from 'framer-motion';
import type { Vibe } from '../../data/vibes';

type Props = {
  vibe: Vibe;
  playing: boolean;
  onToggle: () => void;
  className?: string;
};

/** Toca-discos em SVG: o vinil gira, o braço desce e o selo muda de cor com a vibe. */
export function Turntable({ vibe, playing, onToggle, className }: Props) {
  return (
    <svg
      viewBox="0 0 420 300"
      className={className}
      role="button"
      tabIndex={0}
      aria-pressed={playing}
      aria-label={playing ? `Pausar o vinil (${vibe.name})` : `Soltar o vinil (${vibe.name})`}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      style={{ cursor: 'pointer' }}
    >
      <defs>
        <linearGradient id="tt-wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7A3A1F" />
          <stop offset="50%" stopColor="#A64B2A" />
          <stop offset="100%" stopColor="#5C2A16" />
        </linearGradient>
        <radialGradient id="tt-vinyl" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E1E1E" />
          <stop offset="100%" stopColor="#060606" />
        </radialGradient>
      </defs>

      {/* base em madeira */}
      <rect x="6" y="10" width="408" height="282" rx="20" fill="#000" opacity=".35" />
      <rect x="4" y="4" width="408" height="282" rx="20" fill="url(#tt-wood)" />
      <g stroke="#000" strokeOpacity=".12" fill="none">
        <path d="M20 40 C120 30 240 52 400 38" />
        <path d="M14 120 C140 110 260 140 404 118" />
        <path d="M18 220 C150 210 280 236 402 214" />
      </g>
      <rect x="14" y="14" width="388" height="262" rx="14" fill="#1A1714" opacity=".88" />

      {/* prato */}
      <circle cx="160" cy="145" r="122" fill="#2B2B2B" />
      {Array.from({ length: 48 }, (_, i) => (
        <circle
          key={i}
          cx={160 + 118 * Math.cos((i / 48) * Math.PI * 2)}
          cy={145 + 118 * Math.sin((i / 48) * Math.PI * 2)}
          r="1.6"
          fill="#6B6B6B"
        />
      ))}

      {/* vinil girando */}
      <g
        style={{
          transformOrigin: '160px 145px',
          animation: 'g-spin 1.8s linear infinite',
          animationPlayState: playing ? 'running' : 'paused',
        }}
      >
        <circle cx="160" cy="145" r="112" fill="url(#tt-vinyl)" />
        {[104, 96, 88, 80, 72, 64, 56, 48].map((r) => (
          <circle key={r} cx="160" cy="145" r={r} fill="none" stroke="#2E2E2E" strokeWidth="1" />
        ))}
        <path d="M80 90 A 100 100 0 0 1 150 46" stroke="#FFF" strokeOpacity=".16" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M240 200 A 100 100 0 0 1 190 240" stroke="#FFF" strokeOpacity=".08" strokeWidth="6" fill="none" strokeLinecap="round" />
        <motion.circle cx="160" cy="145" r="38" initial={false} animate={{ fill: vibe.color }} transition={{ duration: 0.5 }} />
        <circle cx="160" cy="145" r="34" fill="none" stroke={vibe.ink} strokeOpacity=".35" strokeDasharray="2 4" />
        <text x="160" y="140" textAnchor="middle" fontFamily="'Bebas Neue', sans-serif" fontSize="15" letterSpacing="1.5" fill={vibe.ink}>
          {vibe.label}
        </text>
        <text x="160" y="160" textAnchor="middle" fontFamily="'Plus Jakarta Sans', sans-serif" fontSize="7" fontWeight="700" fill={vibe.ink}>
          GUADALUPE · 33⅓
        </text>
        <circle cx="160" cy="145" r="3.5" fill="#D9D9D9" />
      </g>

      {/* braço da agulha */}
      <circle cx="352" cy="56" r="24" fill="#3A3A3A" stroke="#555" strokeWidth="2" />
      <circle cx="352" cy="56" r="10" fill="#9C9C9C" />
      <g
        style={{
          transformOrigin: '352px 56px',
          transform: `rotate(${playing ? 26 : 0}deg)`,
          transition: 'transform .9s cubic-bezier(.34,1.3,.64,1)',
        }}
      >
        <path d="M352 56 L346 190 L300 232" stroke="#CFCFCF" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="282" y="222" width="28" height="16" rx="3" fill="#D92B2B" transform="rotate(-42 296 230)" />
        <rect x="364" y="30" width="20" height="14" rx="3" fill="#6B6B6B" />
      </g>

      {/* controles */}
      <circle cx="42" cy="252" r="16" fill={playing ? '#167A4B' : '#3A3A3A'} stroke="#111" strokeWidth="2" />
      <text x="42" y="256" textAnchor="middle" fontSize="9" fontWeight="800" fontFamily="'Plus Jakarta Sans', sans-serif" fill="#F8F6F0">
        {playing ? '■' : '▶'}
      </text>
      <circle cx="78" cy="262" r="4" fill={playing ? '#F5B700' : '#555'} />
      <text x="88" y="265" fontSize="8" fontFamily="'Plus Jakarta Sans', sans-serif" fill="#BDB6A8">33</text>
      <circle cx="108" cy="262" r="4" fill="#555" />
      <text x="118" y="265" fontSize="8" fontFamily="'Plus Jakarta Sans', sans-serif" fill="#BDB6A8">45</text>
      <rect x="372" y="120" width="10" height="120" rx="5" fill="#0D0D0D" />
      <rect x="366" y="170" width="22" height="12" rx="3" fill="#BDB6A8" />
    </svg>
  );
}
