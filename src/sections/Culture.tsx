import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { PoolTable } from '../components/art/PoolTable';
import { Turntable } from '../components/art/Turntable';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { HostTip } from '../components/ui/HostTip';
import { SectionHeading } from '../components/ui/SectionHeading';
import { VIBES } from '../data/vibes';
import { MESSAGES, waLink } from '../lib/whatsapp';

const POT_LINES = [
  'Mesa arrumada. Mira na bola 1 e manda ver.',
  'Encaçapou uma! Tá aquecendo…',
  'Duas! Já pode desafiar alguém no balcão.',
  'Três de uma vez?! Joga muito.',
];

export function Culture() {
  const [vibeIdx, setVibeIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [potted, setPotted] = useState(0);
  const vibe = VIBES[vibeIdx];

  return (
    <section id="som" className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="som-titulo">
      <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-lousa/0 via-lousa to-lousa/0" aria-hidden="true" />
      <div className="container-g relative">
        <SectionHeading
          kicker="som, sinuca e resenha"
          title={<span id="som-titulo">O vinil não para, a mesa também não</span>}
          intro="Escolhe a vibe e solta o bolachão. Cada noite a casa tem uma trilha — e cada trilha pede uma bebida."
        />

        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Vitrola */}
          <div>
            <Turntable vibe={vibe} playing={playing} onToggle={() => setPlaying((p) => !p)} className="w-full drop-shadow-2xl" />
            <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Escolha a vibe sonora">
              {VIBES.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={i === vibeIdx}
                  onClick={() => {
                    setVibeIdx(i);
                    setPlaying(true);
                  }}
                  className="rounded-full border-2 px-4 py-2 font-display text-xl tracking-wide transition"
                  style={
                    i === vibeIdx
                      ? { backgroundColor: v.color, borderColor: v.color, color: v.ink }
                      : { borderColor: 'rgba(248,246,240,.25)', color: '#F8F6F0' }
                  }
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          {/* Info da vibe */}
          <div className="rounded-3xl border border-giz/10 bg-carvao/70 p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={vibe.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 items-end gap-1" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((b) => (
                      <span
                        key={b}
                        className="eq-bar block w-1.5 rounded-sm"
                        style={{
                          height: '100%',
                          backgroundColor: vibe.color,
                          animationDelay: `${b * 0.12}s`,
                          animationPlayState: playing ? 'running' : 'paused',
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-giz/60">
                    {playing ? 'Tocando agora na casa' : 'Vinil pausado'}
                  </p>
                </div>
                <h3 className="mt-4 font-display text-4xl tracking-wide sm:text-5xl" style={{ color: vibe.color === '#167A4B' ? '#3DDC84' : vibe.color }}>
                  {vibe.name}
                </h3>
                <p className="mt-2 text-lg font-semibold">♪ {vibe.track}</p>
                <p className="mt-3 text-giz/75">{vibe.mood}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {vibe.artists.map((a) => (
                    <li key={a} className="rounded-full bg-giz/10 px-3 py-1 text-sm">
                      {a}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 rounded-xl bg-giz/5 p-4 text-sm">
                  <span className="font-marker text-ambar">Combina com: </span>
                  <strong>{vibe.pairing}</strong>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Sinuca */}
        <div className="mt-24 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="section-kicker">🎱 a mesa mais disputada do Centro</p>
            <h3 className="mt-1 font-display text-5xl leading-[0.9] tracking-wide sm:text-6xl">Sinuca raiz, desafio valendo rodada</h3>
            <p className="mt-4 text-giz/75">
              Pano vermelho, giz no taco e aquela torcida da galera em volta. Treina aqui na mesa virtual — clica pra dar a tacada —
              e depois vem provar no feltro de verdade.
            </p>
            <p className="mt-4 font-marker text-lg text-ambar" aria-live="polite">
              {potted >= 9 ? 'Limpou a mesa! Agora quero ver aqui no bar 😎' : POT_LINES[Math.min(potted, POT_LINES.length - 1)]}
            </p>
            <a href={waLink(MESSAGES.sinuca)} target="_blank" rel="noopener noreferrer" className="btn-whats mt-6">
              <WhatsAppIcon className="h-5 w-5" />
              Topo o desafio
            </a>
          </div>
          <div>
            <PoolTable onPot={setPotted} />
            <HostTip className="mt-6">
              Quem perde na sinuca paga a próxima breja. Regra antiga, ninguém nunca reclamou… de quem ganhou. 😂
            </HostTip>
          </div>
        </div>
      </div>
    </section>
  );
}
