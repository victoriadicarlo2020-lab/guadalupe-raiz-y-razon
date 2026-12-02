import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useRef } from 'react';
import { ZineTitle } from '../components/ui/ZineTitle';
import { TOUR_CHAPTERS, TOUR_PHOTOS, type TourChapter } from '../data/tour';

const N = TOUR_PHOTOS.length;
const SEG = 1 / N;
const FADE = SEG * 0.4;

/** Janela de opacidade com crossfade sobreposto entre quadros vizinhos. */
function windowKeys(start: number, end: number, first: boolean, last: boolean, fade: number) {
  if (first && last) return { input: [0, 1], output: [1, 1] };
  if (first) return { input: [0, end - fade, end + fade], output: [1, 1, 0] };
  if (last) return { input: [start - fade, start + fade, 1], output: [0, 1, 1] };
  return { input: [start - fade, start + fade, end - fade, end + fade], output: [0, 1, 1, 0] };
}

function blurSrc(src: string) {
  return src.replace('/tour/', '/tour/blur/');
}

function Frame({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const photo = TOUR_PHOTOS[i];
  const start = i * SEG;
  const end = (i + 1) * SEG;
  const w = windowKeys(start, end, i === 0, i === N - 1, FADE);
  const opacity = useTransform(progress, w.input, w.output);
  // Ken Burns: zoom lento 1.0 → 1.15 + leve panorâmica alternando o lado
  const scale = useTransform(progress, [Math.max(0, start - FADE), Math.min(1, end + FADE)], [1, 1.15]);
  const dir = i % 2 === 0 ? 1 : -1;
  const x = useTransform(progress, [Math.max(0, start - FADE), Math.min(1, end + FADE)], [`${-2.5 * dir}%`, `${2.5 * dir}%`]);
  const y = useTransform(progress, [Math.max(0, start - FADE), Math.min(1, end + FADE)], ['1.5%', '-1.5%']);
  return (
    <motion.img
      src={photo.src}
      alt={photo.alt}
      loading={i < 2 ? 'eager' : 'lazy'}
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover will-change-transform"
      style={{ opacity, scale, x, y }}
    />
  );
}

function Backdrop({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const w = windowKeys(i * SEG, (i + 1) * SEG, i === 0, i === N - 1, FADE);
  const opacity = useTransform(progress, w.input, w.output);
  return (
    <motion.img
      src={blurSrc(TOUR_PHOTOS[i].src)}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 h-full w-full scale-110 object-cover"
      style={{ opacity }}
    />
  );
}

function ChapterCard({ c, idx, progress }: { c: TourChapter; idx: number; progress: MotionValue<number> }) {
  const f = SEG * 0.3;
  const w = windowKeys(c.from * SEG, (c.to + 1) * SEG, idx === 0, idx === TOUR_CHAPTERS.length - 1, f);
  const opacity = useTransform(progress, w.input, w.output);
  const yOut = w.output.map((o, k) => (o === 1 ? 0 : k === 0 ? 36 : -36));
  const y = useTransform(progress, w.input, yOut);
  const rotate = idx % 2 === 0 ? -1.5 : 1.2;
  const pointerEvents = useTransform(opacity, (v) => (v > 0.5 ? 'auto' : 'none'));
  return (
    <motion.article
      className="lambe absolute inset-x-0 bottom-0 px-4 pb-4 pt-6 sm:px-5 sm:pb-5 sm:pt-7"
      style={{ opacity, y, rotate, pointerEvents }}
    >
      <span className="tape -top-3 left-6 rotate-[-6deg]" aria-hidden="true" />
      <span className="tape -top-2 right-6 w-16 rotate-[7deg]" aria-hidden="true" />
      <p className="mb-2 hidden text-[11px] font-extrabold uppercase tracking-[0.25em] text-carvao/50 sm:block">
        Parada {idx + 1} de {TOUR_CHAPTERS.length}
      </p>
      <ZineTitle text={c.title} className="text-[1.05rem] sm:text-2xl lg:text-[1.7rem]" />
      <p className="mt-2 text-[13px] font-medium leading-snug text-carvao/80 sm:mt-3 sm:text-[15px]">{c.text}</p>
      {c.links && (
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {c.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-sm font-extrabold text-vermelho underline decoration-2 underline-offset-2">
              {l.label}
            </a>
          ))}
        </p>
      )}
    </motion.article>
  );
}

function FrameCounter({ progress }: { progress: MotionValue<number> }) {
  const label = useTransform(progress, (p) => {
    const n = Math.min(N, Math.floor(p * N) + 1);
    return `${String(n).padStart(2, '0')}A`;
  });
  return <motion.span>{label}</motion.span>;
}

function skipTour() {
  document.getElementById('depois-do-tour')?.scrollIntoView({ behavior: 'smooth' });
}

/** Versão estática para quem prefere menos movimento. */
function StaticTour() {
  return (
    <section id="tour" className="py-20" aria-labelledby="tour-titulo">
      <div className="container-g">
        <p className="section-kicker">tour pela casa</p>
        <h2 id="tour-titulo" className="section-title mt-1">Vem conhecer a nossa casinha</h2>
        <div className="mt-10 space-y-14">
          {TOUR_CHAPTERS.map((c) => (
            <div key={c.title}>
              <ZineTitle text={c.title} className="text-2xl" />
              <p className="mt-3 max-w-xl text-giz/75">{c.text}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {TOUR_PHOTOS.slice(c.from, c.to + 1).map((p) => (
                  <img key={p.src} src={p.src} alt={p.alt} loading="lazy" className="aspect-[4/5] w-full rounded-sm object-cover" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Tour() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const sprocketY = useTransform(scrollYProgress, [0, 1], [0, -26 * 60]);
  const sprocketPos = useMotionTemplate`0px ${sprocketY}px`;

  if (reduce) return <StaticTour />;

  return (
    <section id="tour" ref={ref} className="relative h-[480vh]" aria-labelledby="tour-titulo">
      <div className="sticky top-0 h-screen overflow-hidden bg-carvao">
        {/* fundo: a foto atual bem desfocada */}
        <div className="absolute inset-0" aria-hidden="true">
          {TOUR_PHOTOS.map((_, i) => (
            <Backdrop key={i} i={i} progress={scrollYProgress} />
          ))}
          <div className="absolute inset-0 bg-carvao/70" />
          <div className="halftone absolute inset-0 opacity-40" />
        </div>

        <div className="relative flex h-full flex-col items-center justify-center gap-5 px-4 pb-16 pt-[120px] sm:pt-[84px] lg:flex-row lg:gap-14 lg:pb-10">
          {/* título da seção (desktop) */}
          <div className="relative hidden w-[360px] shrink-0 self-stretch lg:block">
            <div className="absolute inset-x-0 top-[6%]">
              <p className="section-kicker">tour pela casa · rola devagar</p>
              <h2 id="tour-titulo" className="mt-1 font-display text-6xl leading-[0.88] tracking-wide">
                Vem conhecer a nossa casinha
              </h2>
            </div>
            <div className="absolute inset-x-0 bottom-[8%] h-[300px]">
              {TOUR_CHAPTERS.map((c, idx) => (
                <ChapterCard key={c.title} c={c} idx={idx} progress={scrollYProgress} />
              ))}
            </div>
          </div>
          <h2 className="sr-only lg:hidden">Vem conhecer a nossa casinha</h2>

          {/* tira de filme 35mm */}
          <div className="relative shrink-0 -rotate-1">
            <div className="relative bg-[#0B0B0B] px-7 py-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)]">
              {/* perfurações */}
              {['left-2', 'right-2'].map((side) => (
                <motion.span
                  key={side}
                  aria-hidden="true"
                  className={`absolute inset-y-0 ${side} w-3`}
                  style={{
                    backgroundImage: 'linear-gradient(to bottom, #E9E2D0 0 14px, transparent 14px 26px)',
                    backgroundSize: '12px 26px',
                    backgroundPosition: sprocketPos,
                    borderRadius: 2,
                    opacity: 0.85,
                  }}
                />
              ))}
              {/* marcações da borda do filme */}
              <span className="absolute left-7 top-1 font-display text-[11px] tracking-[0.3em] text-ambar/90" aria-hidden="true">
                GUADALUPE 400 ▸ RP
              </span>
              <span className="absolute bottom-1 right-7 font-display text-[11px] tracking-[0.3em] text-ambar/90" aria-hidden="true">
                ▸ <FrameCounter progress={scrollYProgress} />
              </span>

              <div className="relative aspect-[4/5] w-[min(calc(100vw-120px),36svh)] overflow-hidden bg-lousa sm:w-[min(calc(100vw-96px),52svh)] lg:w-[min(46vw,58vh)]">
                {TOUR_PHOTOS.map((_, i) => (
                  <Frame key={i} i={i} progress={scrollYProgress} />
                ))}
                {/* grão e vinheta de filme */}
                <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,.55)]" aria-hidden="true" />
              </div>
            </div>
            <span className="tape -left-6 -top-3 rotate-[-28deg]" aria-hidden="true" />
            <span className="tape -bottom-3 -right-6 rotate-[-28deg]" aria-hidden="true" />
          </div>

          {/* cartões (mobile/tablet) */}
          <div className="relative h-[184px] w-full max-w-md sm:h-[190px] lg:hidden">
            {TOUR_CHAPTERS.map((c, idx) => (
              <ChapterCard key={c.title} c={c} idx={idx} progress={scrollYProgress} />
            ))}
          </div>
        </div>

        {/* progresso + pular */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-giz/10" aria-hidden="true">
          <motion.div className="h-full origin-left bg-ambar" style={{ scaleX: scrollYProgress }} />
        </div>
        <button
          type="button"
          onClick={skipTour}
          className="absolute bottom-4 left-4 inline-flex items-center gap-1 rounded-full border border-giz/25 bg-carvao/70 px-3 py-1.5 text-xs font-semibold text-giz/80 backdrop-blur transition hover:border-ambar hover:text-ambar"
        >
          Pular tour <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
