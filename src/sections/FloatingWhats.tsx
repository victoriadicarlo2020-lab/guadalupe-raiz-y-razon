import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HostAvatar } from '../components/art/HostAvatar';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { MESSAGES, waLink } from '../lib/whatsapp';

export function FloatingWhats() {
  const [tip, setTip] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setTip(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-end gap-2">
      <AnimatePresence>
        {tip && !dismissed && (
          <motion.div
            initial={{ opacity: 0, x: 10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.9 }}
            className="relative mb-3 hidden rounded-2xl rounded-br-sm bg-giz px-4 py-2 pr-8 text-carvao shadow-xl sm:block"
          >
            <p className="font-marker text-sm">Fala comigo no Zap!</p>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="absolute right-1.5 top-1.5 rounded-full p-1 text-carvao/50 hover:text-carvao"
              aria-label="Fechar aviso"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.a
        href={waLink(MESSAGES.geral)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fala comigo no Zap! Abrir conversa no WhatsApp"
        title="Fala comigo no Zap!"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.6 }}
        className="relative block h-16 w-16 rounded-full border-[3px] border-verde-claro bg-ambar shadow-[0_10px_30px_rgba(0,0,0,.6)] animate-pulse-ring"
      >
        <span className="block h-full w-full overflow-hidden rounded-full">
          <HostAvatar headOnly interactive={false} className="h-full w-full" />
        </span>
        <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-[#25D366] text-white ring-2 ring-carvao">
          <WhatsAppIcon className="h-4 w-4" />
        </span>
      </motion.a>
    </div>
  );
}
