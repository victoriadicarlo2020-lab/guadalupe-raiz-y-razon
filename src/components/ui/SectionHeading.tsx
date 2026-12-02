import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

type Props = { kicker: string; title: ReactNode; intro?: ReactNode; align?: 'left' | 'center' };

export function SectionHeading({ kicker, title, intro, align = 'left' }: Props) {
  const center = align === 'center';
  return (
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55 }}
      className={`mb-10 ${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}
    >
      <p className="section-kicker -rotate-1">{kicker}</p>
      <h2 className="section-title mt-1">{title}</h2>
      {intro && <p className="mt-4 text-base text-giz/75 sm:text-lg">{intro}</p>}
    </motion.header>
  );
}
