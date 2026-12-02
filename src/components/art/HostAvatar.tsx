import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';

type Props = {
  className?: string;
  /** Recorta só o rosto (para avatar redondo do botão flutuante e das dicas) */
  headOnly?: boolean;
  interactive?: boolean;
};

const SKIN = '#8A5A3B';
const SKIN_DARK = '#6E4329';
const BEARD = '#2A2421';
const GREY = '#A7A099';

/** Pontos do colar de contas (guias) ao longo de uma curva em U. */
function beads(n: number, x0: number, x1: number, y0: number, depth: number) {
  const colors = ['#D92B2B', '#F5B700', '#167A4B', '#F8F6F0', '#121212'];
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return { x: x0 + (x1 - x0) * t, y: y0 + depth * Math.sin(Math.PI * t), c: colors[i % colors.length] };
  });
}

/**
 * O anfitrião do "Bar do DJ": óculos retangulares, barba cheia grisalha,
 * boné, guias no pescoço, abridor pendurado, tattoo na mão e no pescoço,
 * segurando um vinil e um copo de breja.
 */
export function HostAvatar({ className, headOnly = false, interactive = true }: Props) {
  const reduce = useReducedMotion();
  const [cheers, setCheers] = useState(false);
  const animate = !reduce;

  const longGuia = beads(17, 164, 236, 300, 62);
  const shortGuia = beads(13, 172, 228, 298, 34);

  return (
    <motion.svg
      viewBox={headOnly ? '98 70 204 204' : '0 0 400 440'}
      preserveAspectRatio={headOnly ? 'xMidYMid slice' : 'xMidYMid meet'}
      className={className}
      role="img"
      aria-label="Ilustração do anfitrião do Guadalupe, de boné, óculos e barba, segurando um vinil e um copo de cerveja"
      onHoverStart={() => interactive && setCheers(true)}
      onHoverEnd={() => interactive && setCheers(false)}
      onTap={() => interactive && setCheers((c) => !c)}
      style={{ overflow: 'visible', cursor: interactive && !headOnly ? 'pointer' : undefined }}
    >
      <defs>
        <radialGradient id="host-halo" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#F5B700" stopOpacity=".55" />
          <stop offset="70%" stopColor="#E08E00" stopOpacity=".12" />
          <stop offset="100%" stopColor="#E08E00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="host-beer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD54A" />
          <stop offset="100%" stopColor="#E08E00" />
        </linearGradient>
        <linearGradient id="host-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDEDED" />
          <stop offset="50%" stopColor="#9C9C9C" />
          <stop offset="100%" stopColor="#D8D8D8" />
        </linearGradient>
        <pattern id="host-plaid" width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="#0E5A36" />
          <rect width="22" height="6" fill="#167A4B" opacity=".7" />
          <rect width="6" height="22" fill="#0A4329" opacity=".8" />
          <rect x="14" width="2" height="22" fill="#121212" opacity=".35" />
        </pattern>
      </defs>

      {!headOnly && (
        <>
          <circle cx="200" cy="200" r="190" fill="url(#host-halo)" />
          <circle cx="200" cy="200" r="168" fill="none" stroke="#F5B700" strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 10" />
        </>
      )}
      {headOnly && <rect x="98" y="70" width="204" height="204" fill="#F5B700" />}

      {/* ===== Corpo ===== */}
      <g>
        {/* camiseta preta */}
        <path d="M128 300 C150 292 250 292 272 300 L286 440 L114 440 Z" fill="#161616" />
        {/* camisa xadrez aberta */}
        <path d="M44 440 C52 350 100 306 160 296 L150 440 Z" fill="url(#host-plaid)" />
        <path d="M356 440 C348 350 300 306 240 296 L250 440 Z" fill="url(#host-plaid)" />
        <path d="M160 296 L140 330 L168 318 Z M240 296 L260 330 L232 318 Z" fill="#0A4329" />
        {/* pescoço + tattoo */}
        <path d="M170 248 L230 248 L234 304 Q200 322 166 304 Z" fill={SKIN} />
        <path d="M166 304 Q200 322 234 304 L232 296 Q200 312 168 296 Z" fill={SKIN_DARK} opacity=".5" />
        <g stroke="#1F1F1F" strokeOpacity=".7" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M214 268 l4 10 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 -1 z" />
          <path d="M176 272 q4 -6 8 0 q4 6 8 0" />
          <path d="M178 282 q6 4 12 0" />
        </g>
        {/* guias (colares de contas) */}
        {longGuia.map((b, i) => (
          <circle key={`l${i}`} cx={b.x} cy={b.y} r="4.6" fill={b.c} stroke="#000" strokeOpacity=".25" />
        ))}
        {shortGuia.map((b, i) => (
          <circle key={`s${i}`} cx={b.x} cy={b.y} r="3.4" fill={i % 2 ? '#F8F6F0' : '#D92B2B'} stroke="#000" strokeOpacity=".2" />
        ))}
        {/* abridor de garrafa pendurado */}
        <g>
          <line x1="200" y1="362" x2="200" y2="368" stroke="#9C9C9C" strokeWidth="2" />
          <path
            fillRule="evenodd"
            fill="url(#host-metal)"
            stroke="#5A5A5A"
            strokeWidth="1.2"
            d="M190 368 h20 a4 4 0 0 1 4 4 v26 a14 14 0 0 1 -28 0 v-26 a4 4 0 0 1 4 -4 z M200 392 m-7 0 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0 z"
          />
          <rect x="196" y="374" width="8" height="10" rx="2" fill="#6B6B6B" />
        </g>
      </g>

      {/* ===== Braço esquerdo + vinil ===== */}
      {!headOnly && (
        <g>
          <path d="M40 440 L78 356 L132 366 L112 440 Z" fill="url(#host-plaid)" />
          <motion.g
            animate={animate ? { rotate: 360 } : undefined}
            transition={{ duration: cheers ? 2 : 8, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="88" cy="296" r="64" fill="#0F0F0F" stroke="#2C2C2C" strokeWidth="2" />
            {[56, 50, 44, 38, 32].map((r) => (
              <circle key={r} cx="88" cy="296" r={r} fill="none" stroke="#2A2A2A" strokeWidth="1.2" />
            ))}
            <path d="M50 270 A 46 46 0 0 1 82 252" stroke="#FFFFFF" strokeOpacity=".18" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="88" cy="296" r="21" fill="#D92B2B" />
            <circle cx="88" cy="296" r="21" fill="none" stroke="#F5B700" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="88" y="293" textAnchor="middle" fontSize="8" fontFamily="'Bebas Neue', sans-serif" fill="#F8F6F0" letterSpacing="1">
              GUADALUPE
            </text>
            <text x="88" y="305" textAnchor="middle" fontSize="6" fontFamily="'Plus Jakarta Sans', sans-serif" fill="#F8F6F0">
              LADO A
            </text>
            <circle cx="88" cy="296" r="2.5" fill="#121212" />
          </motion.g>
          {/* mão segurando o disco + tattoo */}
          <path d="M96 336 C104 322 132 322 140 336 C146 350 136 368 118 368 C100 368 90 352 96 336 Z" fill={SKIN} />
          <path d="M104 334 q-2 -10 6 -12 M114 330 q-1 -12 7 -12 M124 332 q1 -11 8 -10" stroke={SKIN_DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <g stroke="#1F1F1F" strokeOpacity=".75" strokeWidth="1.5" fill="none">
            <path d="M112 350 l6 -6 l6 6 l-6 6 z" />
            <path d="M118 344 v12" />
          </g>
        </g>
      )}

      {/* ===== Braço direito + copo de breja ===== */}
      {!headOnly && (
        <motion.g
          animate={{ rotate: cheers ? -14 : 0, y: cheers ? -14 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14 }}
        >
          <path d="M360 440 L330 350 L282 360 L292 440 Z" fill="url(#host-plaid)" />
          {/* copo */}
          <path d="M284 248 L340 248 L334 352 L290 352 Z" fill="url(#host-beer)" stroke="#F8F6F0" strokeOpacity=".7" strokeWidth="2.5" />
          <path d="M290 256 L296 344" stroke="#FFFFFF" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
          {[{ x: 310, y: 330 }, { x: 320, y: 300 }, { x: 304, y: 286 }, { x: 324, y: 270 }].map((b, i) => (
            <motion.circle
              key={i}
              cx={b.x}
              r={2.2}
              fill="#FFF6D0"
              opacity=".8"
              initial={{ cy: b.y }}
              animate={animate ? { cy: [b.y, 262] } : undefined}
              transition={{ duration: 2 + i * 0.4, repeat: Infinity, ease: 'easeIn', delay: i * 0.3 }}
            />
          ))}
          {/* espuma */}
          <path d="M280 252 C276 236 292 230 298 238 C302 226 320 226 324 236 C332 228 348 236 342 252 Z" fill="#FFFDF4" />
          {/* mão */}
          <path d="M276 330 C276 312 296 306 312 310 C330 312 344 318 344 334 C344 352 324 360 304 358 C286 356 276 346 276 330 Z" fill={SKIN} />
          <path d="M282 322 h22 M282 334 h24 M284 346 h20" stroke={SKIN_DARK} strokeWidth="2.6" strokeLinecap="round" />
          <g fill="#1F1F1F" opacity=".75">
            <circle cx="314" cy="322" r="1.6" />
            <circle cx="320" cy="334" r="1.6" />
            <circle cx="326" cy="322" r="1.6" />
          </g>
          {cheers && (
            <text x="312" y="222" textAnchor="middle" fontFamily="'Permanent Marker', cursive" fontSize="20" fill="#F5B700">
              Saúde!
            </text>
          )}
        </motion.g>
      )}

      {/* ===== Cabeça ===== */}
      <motion.g
        animate={animate ? { rotate: [0, -2.5, 0, 2, 0] } : undefined}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* orelhas */}
        <ellipse cx="134" cy="186" rx="11" ry="17" fill={SKIN_DARK} />
        <ellipse cx="266" cy="186" rx="11" ry="17" fill={SKIN_DARK} />
        <circle cx="132" cy="200" r="2.5" fill="#F5B700" />
        {/* rosto */}
        <ellipse cx="200" cy="182" rx="66" ry="78" fill={SKIN} />
        {/* costeleta */}
        <path d="M134 150 L144 150 L146 186 L136 178 Z M266 150 L256 150 L254 186 L264 178 Z" fill={BEARD} />

        {/* barba cheia */}
        <path
          d="M136 170 C132 244 160 296 200 300 C240 296 268 244 264 170 C258 206 244 224 224 228 C214 216 186 216 176 228 C156 224 142 206 136 170 Z"
          fill={BEARD}
        />
        {/* fios grisalhos */}
        <g stroke={GREY} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".75">
          <path d="M150 220 q4 10 2 18" />
          <path d="M160 246 q6 8 4 18" />
          <path d="M178 268 q4 8 2 14" />
          <path d="M200 274 v16" />
          <path d="M222 268 q-4 8 -2 14" />
          <path d="M240 246 q-6 8 -4 18" />
          <path d="M250 220 q-4 10 -2 18" />
          <path d="M190 254 q2 6 0 10" />
          <path d="M210 254 q-2 6 0 10" />
        </g>
        {/* boca sorrindo */}
        <path d="M182 240 Q200 258 218 240 Q200 248 182 240 Z" fill="#4A1414" />
        <path d="M186 242 Q200 248 214 242" stroke="#F8F6F0" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* bigode */}
        <path d="M166 232 C176 214 194 216 200 224 C206 216 224 214 234 232 C222 228 210 232 200 230 C190 232 178 228 166 232 Z" fill="#1C1816" />
        {/* nariz */}
        <path d="M198 180 C194 198 186 206 190 212 C194 218 206 218 210 212" stroke={SKIN_DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* sobrancelhas grossas */}
        <path d="M150 158 Q168 146 190 156" stroke={BEARD} strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M210 156 Q232 146 250 158" stroke={BEARD} strokeWidth="7" fill="none" strokeLinecap="round" />

        {/* olhos (piscam) */}
        <motion.g
          animate={animate ? { scaleY: [1, 1, 0.1, 1, 1] } : undefined}
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
        >
          <ellipse cx="172" cy="178" rx="6" ry="6.5" fill="#1A1A1A" />
          <ellipse cx="228" cy="178" rx="6" ry="6.5" fill="#1A1A1A" />
          <circle cx="174" cy="176" r="2" fill="#FFF" />
          <circle cx="230" cy="176" r="2" fill="#FFF" />
        </motion.g>

        {/* óculos retangulares */}
        <g fill="#FFFFFF" fillOpacity=".08" stroke="#0D0D0D" strokeWidth="5" strokeLinejoin="round">
          <rect x="146" y="162" width="50" height="32" rx="5" />
          <rect x="204" y="162" width="50" height="32" rx="5" />
        </g>
        <path d="M196 172 Q200 166 204 172" stroke="#0D0D0D" strokeWidth="4.5" fill="none" />
        <path d="M146 170 L134 168 M254 170 L266 168" stroke="#0D0D0D" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M152 168 l12 -2 M210 168 l12 -2" stroke="#FFFFFF" strokeOpacity=".45" strokeWidth="2.5" strokeLinecap="round" />

        {/* boné */}
        <path d="M128 154 C126 96 164 70 200 70 C236 70 274 96 272 154 Z" fill="#0E5A36" />
        <path d="M200 72 C190 92 188 126 190 154" stroke="#0A4329" strokeWidth="2" fill="none" />
        <path d="M200 72 C210 92 212 126 210 154" stroke="#0A4329" strokeWidth="2" fill="none" />
        <path d="M128 150 C160 142 240 142 272 150" stroke="#0A4329" strokeWidth="5" fill="none" />
        <circle cx="200" cy="72" r="5" fill="#0A4329" />
        {/* aba */}
        <path d="M118 152 Q200 128 282 152 Q288 166 272 168 Q200 148 128 168 Q112 166 118 152 Z" fill="#0A4329" />
        <path d="M124 160 Q200 140 276 160" stroke="#F5B700" strokeWidth="1.5" strokeDasharray="4 4" fill="none" opacity=".7" />
        {/* sol bordado no boné */}
        <g transform="translate(200 112)">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="0" y1="-11" x2="0" y2="-17" stroke="#F5B700" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
          <circle r="9" fill="#F5B700" />
          <path d="M-4 -1 q2 2 3 0 M1 -1 q2 2 3 0 M-3 3 q3 3 6 0" stroke="#7A3E12" strokeWidth="1.3" fill="none" />
        </g>
      </motion.g>
    </motion.svg>
  );
}
