type Props = { text: string; className?: string; as?: 'h2' | 'h3' | 'p' };

const PALETTE = [
  { bg: '#F8F6F0', fg: '#121212' },
  { bg: '#F5B700', fg: '#121212' },
  { bg: '#D92B2B', fg: '#F8F6F0' },
  { bg: '#121212', fg: '#F8F6F0' },
  { bg: '#167A4B', fg: '#F8F6F0' },
  { bg: '#A64B2A', fg: '#F8F6F0' },
  { bg: '#EFE7D6', fg: '#D92B2B' },
];
const FONTS = [
  "'Bebas Neue', Impact, sans-serif",
  "'Permanent Marker', cursive",
  "Georgia, 'Times New Roman', serif",
  "'Plus Jakarta Sans', sans-serif",
];

/** Pseudo-aleatório estável: a mesma letra na mesma posição sempre sai igual. */
function seed(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Título com letras recortadas de revista, estilo fanzine / bilhete de resgate. */
export function ZineTitle({ text, className = '', as: Tag = 'h3' }: Props) {
  const words = text.split(' ');
  let k = 0;
  return (
    <Tag className={`flex flex-wrap gap-x-3 gap-y-1.5 ${className}`} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-flex flex-wrap gap-0.5" aria-hidden="true">
          {[...word].map((ch, ci) => {
            k += 1;
            const r = seed(k + text.length);
            const c = PALETTE[Math.floor(r * PALETTE.length)];
            const font = FONTS[Math.floor(seed(k * 3) * FONTS.length)];
            const rot = (seed(k * 7) - 0.5) * 12;
            const big = seed(k * 5) > 0.7;
            return (
              <span
                key={ci}
                className="inline-block px-[0.18em] py-[0.02em] leading-none shadow-[1px_2px_0_rgba(0,0,0,.35)]"
                style={{
                  backgroundColor: c.bg,
                  color: c.fg,
                  fontFamily: font,
                  transform: `rotate(${rot.toFixed(1)}deg)`,
                  fontSize: big ? '1.15em' : '1em',
                  fontWeight: font.includes('Jakarta') ? 800 : 400,
                  textTransform: seed(k * 11) > 0.4 ? 'uppercase' : 'lowercase',
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
