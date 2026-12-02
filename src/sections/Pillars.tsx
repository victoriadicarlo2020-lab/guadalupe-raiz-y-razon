import { motion } from 'framer-motion';
import { SectionHeading } from '../components/ui/SectionHeading';

const PILLARS = [
  {
    emoji: '🎱',
    title: 'Sinuca Raiz',
    text: 'Mesa de pano vermelho, ficha na mão e desafio valendo rodada. Perdeu? Paga a próxima, é lei da casa.',
    bg: '#EFE7D6',
    accent: '#D92B2B',
    rotate: -2,
  },
  {
    emoji: '🍢',
    title: 'Espetinhos & Laricas',
    text: 'Feitos na hora, na faixa de R$ 8,00 a R$ 10,00. E tem porção de boteco pra dividir com a mesa toda.',
    bg: '#F5B700',
    accent: '#121212',
    rotate: 1.5,
  },
  {
    emoji: '🍹',
    title: 'Caipirinha da Casa & Breja Trincando',
    text: 'Drinks autorais, cachaça boa, shots e cerveja sempre estupidamente gelada. Aqui copo quente não tem vez.',
    bg: '#EFE7D6',
    accent: '#0E5A36',
    rotate: -1,
  },
  {
    emoji: '🎶',
    title: 'Discotecagem & Cultura',
    text: 'Vinil girando com cumbia, rap e brasilidades. E as festas da casa: Festa de los Muertos, Barminhada e Bloco do Guadalupe.',
    bg: '#167A4B',
    accent: '#F5B700',
    rotate: 2,
    dark: true,
  },
];

export function Pillars() {
  return (
    <section id="depois-do-tour" className="py-20 sm:py-28" aria-labelledby="pilares-titulo">
      <div className="container-g">
        <SectionHeading
          kicker="pergunta boa, resposta melhor"
          title={<span id="pilares-titulo">Por que colar no Guadalupe?</span>}
          intro="Quatro motivos colados na parede (literalmente). O resto você descobre no balcão comigo."
        />
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <motion.article
              key={p.title}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: p.rotate }}
              whileHover={{ rotate: 0, scale: 1.03 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 120, damping: 14 }}
              className="lambe px-6 pb-7 pt-10"
              style={{ backgroundColor: p.bg, color: p.dark ? '#F8F6F0' : '#121212' }}
            >
              <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" aria-hidden="true" />
              <span className="text-5xl" aria-hidden="true">
                {p.emoji}
              </span>
              <h3 className="mt-3 font-display text-4xl leading-[0.95] tracking-wide">{p.title}</h3>
              <div className="my-3 h-1 w-14" style={{ backgroundColor: p.accent }} />
              <p className="text-[15px] font-medium leading-relaxed opacity-90">{p.text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
