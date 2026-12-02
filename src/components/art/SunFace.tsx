type Props = { className?: string; title?: string };

/** Sol místico com raios ondulados — símbolo da casa. */
export function SunFace({ className, title = 'Sol do Guadalupe' }: Props) {
  const rays = Array.from({ length: 16 }, (_, i) => i);
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title}>
      <g transform="translate(100 100)">
        {rays.map((i) => {
          const long = i % 2 === 0;
          return (
            <g key={i} transform={`rotate(${i * 22.5})`}>
              {long ? (
                <path
                  d="M0 -50 q-7 -8 0 -16 q7 -8 0 -16 q-6 -7 0 -14"
                  fill="none"
                  stroke="#F5B700"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              ) : (
                <path d="M-6 -50 L0 -78 L6 -50 Z" fill="#F3E3B5" />
              )}
            </g>
          );
        })}
        <circle r="50" fill="#F5B700" />
        <circle r="44" fill="#F3E3B5" />
        <circle r="44" fill="none" stroke="#E08E00" strokeWidth="2" strokeDasharray="2 5" />
        {/* terceiro olho */}
        <path d="M0 -30 l5 6 -5 6 -5 -6z" fill="#D92B2B" />
        {/* sobrancelhas */}
        <path d="M-28 -12 q10 -8 20 -2 M8 -14 q10 -6 20 2" stroke="#7A3E12" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* olhos fechados com cílios */}
        <path d="M-27 -2 q9 8 18 0 M9 -2 q9 8 18 0" stroke="#3B1E08" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M-24 3 l-2 4 M-18 5 l0 4 M-12 3 l2 4 M12 3 l-2 4 M18 5 l0 4 M24 3 l2 4" stroke="#3B1E08" strokeWidth="1.6" strokeLinecap="round" />
        {/* nariz */}
        <path d="M0 -4 q-5 14 -4 18 q4 3 8 0" stroke="#A64B2A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {/* bochechas */}
        <circle cx="-26" cy="14" r="6" fill="#E08E00" opacity=".45" />
        <circle cx="26" cy="14" r="6" fill="#E08E00" opacity=".45" />
        {/* boca */}
        <path d="M-12 24 q12 9 24 0 q-12 3 -24 0z" fill="#D92B2B" />
      </g>
    </svg>
  );
}
