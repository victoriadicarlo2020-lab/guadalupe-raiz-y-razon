import { SunFace } from './SunFace';

type Props = { className?: string };

/** Logo oficial: GUADALUPE em arco + sol + RAÍZ Y RAZÓN sublinhado em vermelho. */
export function Logo({ className }: Props) {
  return (
    <svg viewBox="0 0 320 160" className={className} role="img" aria-label="Guadalupe — Raíz y Razón">
      <defs>
        <path id="guadalupe-arc" d="M28 112 A 220 220 0 0 1 292 112" />
      </defs>
      <text
        fill="#F8F6F0"
        fontFamily="'Bebas Neue', Impact, sans-serif"
        fontSize="50"
        letterSpacing="5"
        textAnchor="middle"
      >
        <textPath href="#guadalupe-arc" startOffset="50%">
          GUADALUPE
        </textPath>
      </text>
      {/* losangos vermelhos nas pontas */}
      <rect x="10" y="104" width="10" height="10" fill="#D92B2B" transform="rotate(45 15 109)" />
      <rect x="300" y="104" width="10" height="10" fill="#D92B2B" transform="rotate(45 305 109)" />
      <svg x="128" y="70" width="64" height="64" viewBox="0 0 200 200" overflow="visible">
        <SunFace />
      </svg>
      <text
        x="160"
        y="150"
        fill="#F8F6F0"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontWeight="800"
        fontSize="14"
        letterSpacing="5"
        textAnchor="middle"
      >
        RAÍZ Y RAZÓN
      </text>
      <line x1="96" y1="157" x2="224" y2="157" stroke="#D92B2B" strokeWidth="1.6" />
    </svg>
  );
}
