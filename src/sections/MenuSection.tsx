import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Send, Share2, ShoppingBag, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { HostTip } from '../components/ui/HostTip';
import { SectionHeading } from '../components/ui/SectionHeading';
import { SITE } from '../config/site';
import { CATEGORY_LABELS, type MenuCategory, type MenuItem } from '../data/types';
import { formatBRL, formatPrice } from '../lib/format';
import { useSiteData } from '../lib/store';
import { waLink, waShareLink } from '../lib/whatsapp';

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

export function MenuSection() {
  const { data } = useSiteData();
  const [filter, setFilter] = useState<Filter>('todos');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [openCart, setOpenCart] = useState(false);

  const items = useMemo(
    () => data.menu.filter((m) => m.available && (filter === 'todos' || m.category === filter)),
    [data.menu, filter],
  );

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ item: data.menu.find((m) => m.id === id), qty }))
        .filter((l): l is { item: MenuItem; qty: number } => !!l.item && l.qty > 0),
    [cart, data.menu],
  );
  const count = cartLines.reduce((s, l) => s + l.qty, 0);
  const total = cartLines.reduce((s, l) => s + l.qty * l.item.price, 0);

  const change = (id: string, delta: number) =>
    setCart((c) => {
      const next = { ...c, [id]: Math.max(0, (c[id] ?? 0) + delta) };
      if (next[id] === 0) delete next[id];
      return next;
    });

  const listText = cartLines.map((l) => `• ${l.qty}x ${l.item.name} (${formatBRL(l.item.price)})`).join('\n');

  const barMessage = `Salve, Guadalupe! 🍻 Montei meu rolê pelo site:\n\n${listText}\n\nTotal estimado: ${formatBRL(total)}\n\nTô colando aí! Pode ir separando? 😄`;
  const friendsMessage = `Bora pro Guadalupe hoje? 🍻🎱\n\nJá montei o rolê:\n${listText}\n\n📍 ${SITE.address}\nCola com noix!`;

  const shareWithFriends = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Bora pro Guadalupe hoje?', text: friendsMessage });
        return;
      } catch {
        /* cancelado: cai no WhatsApp */
      }
    }
    window.open(waShareLink(friendsMessage), '_blank', 'noopener');
  };

  return (
    <section id="cardapio" className="relative py-20 sm:py-28" aria-labelledby="cardapio-titulo">
      <div className="container-g">
        <SectionHeading
          kicker="sem enrolação, sem fila de QR code"
          title={<span id="cardapio-titulo">Cardápio da casa</span>}
          intro="Escolhe o que vai cair bem hoje, clica em “Adicionar ao meu rolê” e manda a lista pro Zap — pra gente ou pro grupo dos amigos."
        />

        {/* Abas */}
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
            {items.map((item) => {
              const qty = cart[item.id] ?? 0;
              return (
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
                  <p className="mt-1 flex-1 text-sm text-giz/65">{item.description}</p>
                  <div className="mt-4">
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => change(item.id, 1)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-verde-claro px-4 text-sm font-bold text-[#7BE3A8] transition hover:bg-verde-claro hover:text-giz"
                      >
                        <Plus className="h-4 w-4" /> Adicionar ao meu rolê
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-full bg-verde-claro p-1 text-giz">
                        <button type="button" onClick={() => change(item.id, -1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-verde" aria-label={`Tirar um ${item.name}`}>
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-[2.5rem] text-center font-display text-xl" aria-live="polite">
                          {qty}
                        </span>
                        <button type="button" onClick={() => change(item.id, 1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-verde" aria-label={`Mais um ${item.name}`}>
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>

        <HostTip className="mt-10 max-w-xl">
          Pede o espetinho de kafta com uma caipirinha da casa. Se não curtir, a próxima é por minha conta (mentira, mas você vai curtir). 😉
        </HostTip>
        <p className="mt-6 text-xs text-giz/40">Preços e disponibilidade podem mudar. Confirma no balcão ou no Zap.</p>
      </div>

      {/* Barra do "meu rolê" */}
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-3 pr-[5.5rem] sm:pr-3"
          >
            <div className="pointer-events-auto w-full overflow-hidden rounded-2xl border border-ambar/40 sm:w-[460px] bg-carvao/95 shadow-2xl backdrop-blur-md">
              <AnimatePresence initial={false}>
                {openCart && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="max-h-[45vh] overflow-y-auto p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-display text-2xl tracking-wide">Meu rolê</p>
                        <button type="button" onClick={() => setCart({})} className="flex items-center gap-1 text-xs text-giz/60 hover:text-vermelho">
                          <Trash2 className="h-3.5 w-3.5" /> Limpar
                        </button>
                      </div>
                      <ul className="space-y-2">
                        {cartLines.map((l) => (
                          <li key={l.item.id} className="flex items-center justify-between gap-2 text-sm">
                            <span>
                              <strong>{l.qty}x</strong> {l.item.name}
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="text-giz/60">{formatBRL(l.qty * l.item.price)}</span>
                              <button type="button" onClick={() => change(l.item.id, -l.qty)} aria-label={`Remover ${l.item.name}`} className="text-giz/50 hover:text-vermelho">
                                <X className="h-4 w-4" />
                              </button>
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        <a href={waLink(barMessage)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-verde-claro px-4 text-sm font-bold">
                          <WhatsAppIcon className="h-4 w-4" /> Mandar pro bar
                        </a>
                        <button type="button" onClick={shareWithFriends} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-giz/30 px-4 text-sm font-bold hover:border-ambar">
                          <Share2 className="h-4 w-4" /> Chamar a galera
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <button
                type="button"
                onClick={() => setOpenCart((o) => !o)}
                className="flex w-full items-center justify-between gap-3 bg-ambar px-4 py-3 text-carvao"
                aria-expanded={openCart}
              >
                <span className="flex items-center gap-2 font-display text-xl tracking-wide">
                  <ShoppingBag className="h-5 w-5" /> Meu rolê ({count})
                </span>
                <span className="flex items-center gap-2 text-sm font-extrabold">
                  {formatBRL(total)} <Send className="h-4 w-4" />
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
