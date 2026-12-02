import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { HostAvatar } from '../components/art/HostAvatar';
import { SunFace } from '../components/art/SunFace';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { SITE } from '../config/site';
import { MESSAGES, waLink } from '../lib/whatsapp';

const TICKER = ['Sinuca raiz', 'Breja trincando', 'Espetinho R$ 8 a R$ 10', 'Vinil girando', 'Caipirinha da casa', 'Cumbia', 'Rap nacional', 'Brasilidades', 'Tattoo & Brechó'];

export function Hero() {
  return (
    <section id="topo" className="relative overflow-hidden pb-6 pt-6 sm:pt-10">
      <SunFace className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 opacity-[0.07] motion-safe:animate-[g-spin_60s_linear_infinite]" title="" />
      <div className="container-g grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex -rotate-1 items-center gap-2 rounded bg-vermelho px-3 py-1 font-marker text-sm text-giz sm:text-base"
          >
            {SITE.tagline} · {SITE.slogan}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="mt-5 font-display text-[3.4rem] leading-[0.88] tracking-wide text-giz sm:text-7xl lg:text-[5.6rem]"
          >
            Duvido você me provar melhor date:{' '}
            <span className="text-ambar">sinuca</span> + <span className="text-ambar">breja gelada</span> +{' '}
            <span className="relative inline-block text-[#3DDC84]">
              Guadalupe.
              <svg viewBox="0 0 300 20" className="absolute -bottom-2 left-0 w-full" aria-hidden="true">
                <path d="M4 14 C80 2 200 2 296 12" stroke="#D92B2B" strokeWidth="6" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.6 }}
            className="mt-6 max-w-xl text-lg text-giz/80 sm:text-xl"
          >
            Na casinha + amada de Ribeirão Preto. Chega mais pra curtir um som no vinil, espetinho na brasa e aquela resenha
            que faz você se sentir em casa.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-8 flex flex-col gap-4 sm:flex-row"
          >
            <a
              href={waLink(MESSAGES.reserva)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary animate-pulse-ring"
            >
              <WhatsAppIcon className="h-6 w-6" />
              Reservar mesa / Aniversário
            </a>
            <a href="#cardapio" className="btn-ghost">
              Ver cardápio & agenda
            </a>
          </motion.div>

          <p className="mt-6 flex items-center gap-2 text-sm text-giz/60">
            <MapPin className="h-4 w-4 text-vermelho" aria-hidden="true" />
            {SITE.address}
          </p>
        </div>

        {/* anfitrião */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="relative mx-auto w-full max-w-[440px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: -3 }}
            transition={{ delay: 0.9 }}
            className="relative z-10 mx-auto mb-2 w-[88%] rounded-2xl bg-giz px-5 py-4 text-carvao shadow-2xl sm:absolute sm:-left-6 sm:top-2 sm:mb-0 sm:w-64"
          >
            <p className="font-marker text-base leading-snug">
              “Qualquer coincidência é pura realidade. Cola aí que a resenha já vai começar!”
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-widest text-vermelho">— o anfitrião</p>
            <span className="absolute -bottom-2 right-16 h-5 w-5 rotate-45 bg-giz sm:right-10" aria-hidden="true" />
          </motion.div>
          <HostAvatar className="relative w-full drop-shadow-[0_20px_40px_rgba(0,0,0,.6)]" />
          <p className="mt-1 text-center font-marker text-sm text-giz/50">passa o mouse (ou toca) que ele brinda contigo 🍻</p>
        </motion.div>
      </div>

      {/* faixa corrida */}
      <div className="mt-10 -rotate-1 overflow-hidden border-y-4 border-carvao bg-ambar py-2 text-carvao" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-display text-2xl tracking-wider">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-8">
              {t} <span className="text-vermelho">◆</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
