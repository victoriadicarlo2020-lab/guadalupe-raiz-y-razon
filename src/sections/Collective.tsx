import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { InstagramIcon } from '../components/ui/BrandIcons';
import { SectionHeading } from '../components/ui/SectionHeading';

const PARTNERS = [
  {
    name: 'Studio Pérola Negra',
    handle: '@perolanegra.tattoo',
    url: 'https://instagram.com/perolanegra.tattoo',
    text: 'Flash tattoos e arte na pele no 2º andar. Sobe, escolhe o flash e desce tatuado(a) pra brindar.',
    color: '#D92B2B',
    art: 'tattoo',
  },
  {
    name: 'Brechó No Veneno',
    handle: '@no.veneno',
    url: 'https://instagram.com/no.veneno',
    text: 'Peças com história, garimpos certeiros e os super saldões que esvaziam a arara em minutos.',
    color: '#F5B700',
    art: 'brecho',
  },
  {
    name: 'GX Archives',
    handle: '@gxarchives',
    url: 'https://instagram.com/gxarchives',
    text: 'Fotografia, memória visual e registro da cena. Se rolou no Guadalupe, provavelmente tá no arquivo.',
    color: '#167A4B',
    art: 'foto',
  },
] as const;

function PartnerArt({ kind, color }: { kind: (typeof PARTNERS)[number]['art']; color: string }) {
  if (kind === 'tattoo')
    return (
      <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill={color} opacity=".15" />
        <path d="M60 22 C70 40 92 44 92 64 C92 82 76 94 60 98 C44 94 28 82 28 64 C28 44 50 40 60 22 Z" fill="none" stroke={color} strokeWidth="4" />
        <path d="M60 46 C66 56 76 58 76 68 C76 78 68 84 60 86 C52 84 44 78 44 68 C44 58 54 56 60 46 Z" fill={color} />
        <path d="M30 30 l8 8 M90 30 l-8 8 M60 6 v10" stroke="#F8F6F0" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (kind === 'brecho')
    return (
      <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill={color} opacity=".15" />
        <path d="M60 30 a8 8 0 1 1 8 8 v6" fill="none" stroke="#F8F6F0" strokeWidth="4" strokeLinecap="round" />
        <path d="M68 44 L104 72 H16 L52 44" fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round" />
        <path d="M30 72 L36 100 H84 L90 72" fill={color} opacity=".85" />
        <text x="60" y="94" textAnchor="middle" fontFamily="'Bebas Neue', sans-serif" fontSize="16" fill="#121212">
          GARIMPO
        </text>
      </svg>
    );
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill={color} opacity=".2" />
      <rect x="22" y="40" width="76" height="52" rx="8" fill="none" stroke="#3DDC84" strokeWidth="4" />
      <path d="M44 40 l6 -10 h20 l6 10" fill="none" stroke="#3DDC84" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="60" cy="66" r="15" fill="none" stroke="#F8F6F0" strokeWidth="4" />
      <circle cx="60" cy="66" r="6" fill="#F5B700" />
      <circle cx="88" cy="50" r="3" fill="#D92B2B" />
    </svg>
  );
}

export function Collective() {
  return (
    <section id="segundo-andar" className="py-20 sm:py-28" aria-labelledby="andar-titulo">
      <div className="container-g">
        <SectionHeading
          kicker="sobe a escada que tem mais"
          title={<span id="andar-titulo">2º Andar & Coletivo Cultural</span>}
          intro="O Guadalupe é bar, mas também é casa de quem cria. No andar de cima mora uma galera que faz a economia criativa do Centro girar."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {PARTNERS.map((p, i) => (
            <motion.a
              key={p.handle}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative flex flex-col rounded-3xl border border-giz/10 bg-lousa p-6 transition-colors hover:border-giz/30"
            >
              <span className="absolute right-5 top-5 rounded-full bg-giz/10 px-3 py-1 text-xs font-bold">2º andar</span>
              <PartnerArt kind={p.art} color={p.color} />
              <h3 className="mt-4 font-display text-4xl leading-none tracking-wide">{p.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold" style={{ color: p.color === '#167A4B' ? '#3DDC84' : p.color }}>
                <InstagramIcon className="h-4 w-4" /> {p.handle}
              </p>
              <p className="mt-3 flex-1 text-giz/70">{p.text}</p>
              <span className="mt-5 inline-flex items-center gap-1 font-display text-xl tracking-wide text-giz group-hover:text-ambar">
                Ver no Insta / agendar <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
