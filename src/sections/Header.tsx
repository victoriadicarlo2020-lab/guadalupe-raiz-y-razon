import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Logo } from '../components/art/Logo';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MESSAGES, waLink } from '../lib/whatsapp';

const NAV = [
  { href: '#tour', label: 'A Casa' },
  { href: '#cardapio', label: 'Cardápio' },
  { href: '#agenda', label: 'Agenda' },
  { href: '#som', label: 'Som & Sinuca' },
  { href: '#segundo-andar', label: '2º Andar' },
  { href: '#aniversario', label: 'Aniversário' },
  { href: '#lista-vip', label: 'Lista VIP' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled ? 'border-b border-giz/10 bg-carvao/90 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="container-g flex h-[72px] items-center justify-between gap-3">
        <a href="#topo" className="shrink-0" aria-label="Guadalupe — voltar ao topo">
          <Logo className="h-14 w-auto sm:h-16" />
        </a>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Seções">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-sm font-semibold text-giz/80 transition-colors hover:text-ambar">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <StatusBadge compact className="hidden sm:inline-flex" />
          <a
            href={waLink(MESSAGES.geral)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-verde-claro px-4 font-display text-lg tracking-wide text-giz transition hover:bg-[#1B8E58]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Chamar no Zap</span>
            <span className="sm:hidden">Zap</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-giz/20 xl:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* barra de status no mobile */}
      <div className="container-g pb-2 sm:hidden">
        <StatusBadge className="w-full justify-center" />
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-giz/10 bg-carvao/95 backdrop-blur-md xl:hidden"
            aria-label="Seções"
          >
            <ul className="container-g flex flex-col py-3">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="block py-3 font-display text-3xl tracking-wide text-giz hover:text-ambar"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
