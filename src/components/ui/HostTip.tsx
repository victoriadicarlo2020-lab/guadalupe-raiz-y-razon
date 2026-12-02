import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { HostAvatar } from '../art/HostAvatar';

type Props = { children: ReactNode; className?: string; title?: string };

/** Balão "Dica do Chefe" com o rostinho do anfitrião. */
export function HostTip({ children, className = '', title = 'Dica do Chefe' }: Props) {
  return (
    <motion.aside
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
      className={`flex items-start gap-3 ${className}`}
    >
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-ambar bg-ambar shadow-lg">
        <HostAvatar headOnly interactive={false} className="h-full w-full" />
      </div>
      <div className="relative rounded-2xl rounded-tl-sm bg-giz px-4 py-3 text-carvao shadow-xl">
        <span className="absolute -left-2 top-3 h-4 w-4 rotate-45 bg-giz" aria-hidden="true" />
        <p className="relative font-marker text-sm text-vermelho">{title}</p>
        <p className="relative text-sm font-medium leading-snug">{children}</p>
      </div>
    </motion.aside>
  );
}
