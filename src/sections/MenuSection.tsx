import { AnimatePresence, motion } from 'framer-motion';
import { Navigation } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HostTip } from '../components/ui/HostTip';
import { SectionHeading } from '../components/ui/SectionHeading';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LINKS } from '../config/site';
import { CATEGORY_LABELS, type MenuCategory } from '../data/types';
import { formatPrice } from '../lib/format';
import { useSiteData } from '../lib/store';

type Filter = 'todos' | MenuCategory;

const TABS: { id: Filter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  ...(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((c) => ({ id: c, label: CATEGORY_LABELS[c] })),
];

const CATEGORY_EMOJI: Record<MenuCategory, string> = {
  espetinhos: '🍢',
  drinks: '🍹',
  cervejas: '🍺',
  porcoes: '🍟',
};

/** Cardápio vitrine: mostra o que tem de bom pra dar vontade de colar. Sem pedidos. */
export function MenuSection() {
  const { data } = useSiteData();
  const [filter, setFilter] = useState<Filter>('todos');

  const items = useMemo(
    () => data.menu.filter((m) => m.available && (filter === 'todos' || m.category === filter)),
    [data.menu, filter],
  );

  return (
    <section id="cardapio" className="relative py-20 sm:py-28" aria-labelledby="cardapio-titulo">
      <div className="container-g">
        <SectionHeading
          kicker="de dar água na boca"
          title={<span id="cardapio-titulo">Cardápio da casa</span>}
          intro="Espetinho na brasa de R$ 8 a R$ 10, caipirinha da casa, breja trincando e aquela dose pra brindar. Dá uma olhada e já vai escolhendo o que vai pedir no balcão."
        />

        <div className="scrollbar-none -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2" role="tablist" aria-label="Categorias do cardápio">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={filter === t.id}
              onClick={() => setFilter(t.id)}
              className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                filter === t.id ? 'text-carvao' : 'text-giz/80 hover:text-giz'
              }`}
            >
              {filter === t.id && (
                <motion.span layoutId="menu-tab" className="absolute inset-0 rounded-full bg-ambar" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>

        <motion.ul layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.li
                layout
                key={item.id}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.25 }}
                className={`relative flex flex-col rounded-2xl border p-5 ${
                  item.featured ? 'border-ambar/60 bg-ambar/[0.07]' : 'border-giz/10 bg-lousa/80'
                }`}
              >
                {item.featured && (
                  <span className="absolute -top-3 right-4 rotate-2 rounded bg-ambar px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide text-carvao shadow">
                    ⭐ Pedida do Dono
                  </span>
                )}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-2xl leading-tight tracking-wide">
                    <span aria-hidden="true">{CATEGORY_EMOJI[item.category]} </span>
                    {item.name}
                  </h3>
                  <p className="shrink-0 font-display text-2xl text-ambar">{formatPrice(item.price, item.priceMax)}</p>
                </div>
                <p className="mt-1 text-sm text-giz/65">{item.description}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <div className="mt-14 flex flex-col items-start justify-between gap-8 rounded-3xl border border-ambar/30 bg-gradient-to-br from-ambar/15 via-lousa to-lousa p-6 sm:p-8 lg:flex-row lg:items-center">
          <HostTip className="max-w-xl" title="Dica do Chefe">
            Pede o espetinho de kafta com uma caipirinha da casa. Se não curtir, a próxima é por minha conta (mentira, mas você vai curtir). 😉
          </HostTip>
          <div className="flex w-full flex-col items-start gap-3 lg:w-auto lg:items-end">
            <StatusBadge />
            <a href={LINKS.maps} target="_blank" rel="noopener noreferrer" className="btn-primary w-full animate-pulse-ring lg:w-auto">
              <Navigation className="h-5 w-5" /> Bateu vontade? Cola pra cá hoje!
            </a>
          </div>
        </div>
        <p className="mt-6 text-xs text-giz/40">Preços e disponibilidade podem mudar. Confirma no balcão.</p>
      </div>
    </section>
  );
}
