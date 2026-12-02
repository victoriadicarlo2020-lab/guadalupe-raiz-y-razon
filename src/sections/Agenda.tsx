import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { HostTip } from '../components/ui/HostTip';
import { SectionHeading } from '../components/ui/SectionHeading';
import type { EventColor, EventItem } from '../data/types';
import { useSiteData } from '../lib/store';
import { waLink } from '../lib/whatsapp';

const POSTER: Record<EventColor, { bg: string; fg: string; accent: string }> = {
  ambar: { bg: '#F5B700', fg: '#121212', accent: '#D92B2B' },
  verde: { bg: '#0E5A36', fg: '#F8F6F0', accent: '#F5B700' },
  vermelho: { bg: '#D92B2B', fg: '#F8F6F0', accent: '#F5B700' },
  terracota: { bg: '#A64B2A', fg: '#F8F6F0', accent: '#F5B700' },
  giz: { bg: '#EFE7D6', fg: '#121212', accent: '#0E5A36' },
};

function messageFor(ev: EventItem): string {
  if (ev.whatsMessage?.trim()) return ev.whatsMessage;
  return `Salve, Guadalupe! Quero garantir presença no ${ev.tag} — ${ev.title} (${ev.when}, ${ev.time}). Coloca meu nome na lista? 🙌\n\nNome: \nQuantas pessoas: `;
}

function Poster({ ev, i }: { ev: EventItem; i: number }) {
  const c = POSTER[ev.color] ?? POSTER.ambar;
  const tilt = [-1.5, 1, -0.5, 1.8, -1.2][i % 5];
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={{ rotate: 0, y: -4 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: (i % 4) * 0.06, type: 'spring', stiffness: 120, damping: 15 }}
      className="relative flex flex-col overflow-hidden rounded-sm shadow-[0_18px_36px_-14px_rgba(0,0,0,.85)]"
      style={{ backgroundColor: c.bg, color: c.fg }}
    >
      <div className="halftone absolute inset-0 opacity-60" aria-hidden="true" />
      <span className="tape -top-2 right-6 rotate-[8deg]" aria-hidden="true" />
      <div className="relative flex flex-1 flex-col p-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em] opacity-80">{ev.when}</p>
        <p className="mt-1 font-display text-5xl leading-[0.85] tracking-wide sm:text-[3.4rem]" style={{ color: c.accent }}>
          {ev.tag}
        </p>
        <h3 className="mt-3 font-marker text-xl leading-tight">{ev.title}</h3>
        <p className="mt-2 flex-1 text-sm font-medium leading-relaxed opacity-90">{ev.description}</p>
        <p className="mt-4 flex items-center gap-2 text-sm font-bold">
          <Clock className="h-4 w-4" aria-hidden="true" /> {ev.time}
        </p>
        <a
          href={waLink(messageFor(ev))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold transition hover:scale-[1.02]"
          style={{ backgroundColor: c.fg, color: c.bg }}
        >
          <WhatsAppIcon className="h-4 w-4" /> Garantir presença / Lista no Zap
        </a>
      </div>
    </motion.article>
  );
}

export function Agenda() {
  const { data } = useSiteData();
  const weekly = data.events.filter((e) => e.kind === 'semanal');
  const special = data.events.filter((e) => e.kind === 'especial');

  return (
    <section id="agenda" className="relative py-20 sm:py-28" aria-labelledby="agenda-titulo">
      <div className="brick absolute inset-0 opacity-[0.12]" aria-hidden="true" />
      <div className="container-g relative">
        <SectionHeading
          kicker="colado no poste da esquina"
          title={<span id="agenda-titulo">Agenda da semana</span>}
          intro="Cada dia tem sua cara. Escolhe o teu e garante o nome na lista — é só um clique pro Zap."
        />
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {weekly.map((ev, i) => (
            <Poster key={ev.id} ev={ev} i={i} />
          ))}
        </div>

        {special.length > 0 && (
          <>
            <h3 className="mt-20 font-display text-4xl tracking-wide sm:text-5xl">
              Eventos especiais <span className="font-marker text-2xl text-ambar">não perde!</span>
            </h3>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {special.map((ev, i) => (
                <Poster key={ev.id} ev={ev} i={i + 2} />
              ))}
            </div>
          </>
        )}

        <HostTip className="mt-12 max-w-xl">
          Quinta é Noite de Vinil: traz teu disco preferido que, se for bom, a gente toca. Se for ruim… a gente toca também. 🎶
        </HostTip>
      </div>
    </section>
  );
}
