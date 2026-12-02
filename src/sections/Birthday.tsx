import { motion } from 'framer-motion';
import { CalendarHeart, PartyPopper } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { HostTip } from '../components/ui/HostTip';
import { WEEKDAYS } from '../data/types';
import { useSiteData } from '../lib/store';
import { waLink } from '../lib/whatsapp';

const GUESTS = ['Até 10 pessoas', '10 a 20 pessoas', '20 a 30 pessoas', '30 a 50 pessoas', 'Mais de 50 pessoas'];

/** Bandeirinhas de papel picado em SVG */
function PapelPicado() {
  const colors = ['#D92B2B', '#F5B700', '#167A4B', '#F8F6F0', '#A64B2A', '#F5B700', '#D92B2B', '#167A4B'];
  return (
    <svg viewBox="0 0 400 60" className="absolute inset-x-0 -top-1 h-12 w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 6 Q200 26 400 6" stroke="#121212" strokeWidth="1.5" fill="none" />
      {colors.map((c, i) => {
        const x = 12 + i * 48;
        const y = 6 + 20 * Math.sin((Math.PI * (x + 18)) / 400) * 0.5;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 0 H36 V30 L30 40 L24 30 L18 40 L12 30 L6 40 L0 30 Z" fill={c} stroke="#121212" strokeOpacity=".15" />
            <circle cx="10" cy="12" r="3" fill="#121212" opacity=".25" />
            <circle cx="26" cy="12" r="3" fill="#121212" opacity=".25" />
            <path d="M12 21 h12" stroke="#121212" strokeOpacity=".25" strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
}

function formatDate(iso: string): { text: string; weekday: number } | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return null;
  return { text: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`, weekday: date.getDay() };
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function Birthday() {
  const { data } = useSiteData();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState(GUESTS[1]);
  const [notes, setNotes] = useState('');

  const parsed = formatDate(date);
  const closedDay = parsed ? !data.hours[parsed.weekday]?.open : false;

  const message = useMemo(() => {
    const who = name.trim() || '[nome do aniversariante]';
    const when = parsed ? `${WEEKDAYS[parsed.weekday].toLowerCase()}, ${parsed.text}` : '[data]';
    return [
      'Salve, Guadalupe! 🎉🎂',
      '',
      `Quero comemorar o aniversário de *${who}* aí na casinha!`,
      `📅 Data: ${when}`,
      `👥 Galera: ${guests.toLowerCase()}`,
      notes.trim() ? `📝 Ideia: ${notes.trim()}` : '',
      '',
      'Bora fechar? Como funciona a reserva do espaço?',
    ]
      .filter((l, i, arr) => !(l === '' && arr[i - 1] === ''))
      .join('\n');
  }, [name, parsed, guests, notes]);

  const ready = name.trim().length > 1 && !!parsed;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    const url = waLink(message);
    const win = window.open(url, '_blank', 'noopener');
    if (!win) window.location.href = url;
  };

  return (
    <section id="aniversario" className="py-20 sm:py-28" aria-labelledby="niver-titulo">
      <div className="container-g">
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: -0.6 }}
          viewport={{ once: true, margin: '-60px' }}
          className="lambe relative overflow-hidden rounded-sm px-5 pb-10 pt-16 sm:px-10 sm:pt-20"
        >
          <PapelPicado />
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="font-marker text-xl text-vermelho">convite oficial</p>
              <h2 id="niver-titulo" className="mt-1 font-display text-6xl leading-[0.85] tracking-wide sm:text-7xl">
                Bora comemorar com a gente?
              </h2>
              <p className="mt-5 text-lg font-medium text-carvao/80">
                Aniversário no Guadalupe é outro nível: sinuca liberada, espetinho saindo sem parar, breja trincando e um som que
                faz até tio dançar cumbia. Preenche aqui que a mensagem vai prontinha pro Zap.
              </p>
              <ul className="mt-6 space-y-2 text-carvao/80">
                <li className="flex items-center gap-2"><PartyPopper className="h-5 w-5 text-vermelho" /> Espaço separado pra tua galera</li>
                <li className="flex items-center gap-2"><PartyPopper className="h-5 w-5 text-vermelho" /> Playlist no vinil com a tua cara</li>
                <li className="flex items-center gap-2"><PartyPopper className="h-5 w-5 text-vermelho" /> Combos de espetinho e breja pra mesa</li>
              </ul>
              <HostTip className="mt-8" title="Recado do anfitrião">
                Aniversariante nunca fica de copo vazio aqui. Fala comigo antes que eu preparo uma surpresa. 🎂
              </HostTip>
            </div>

            <form onSubmit={onSubmit} className="rounded-2xl bg-white/70 p-5 shadow-inner sm:p-7" noValidate>
              <div className="space-y-4">
                <label className="block">
                  <span className="mb-1 block text-sm font-bold">Nome do aniversariante</span>
                  <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Juju" autoComplete="name" required />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-bold">Data pretendida</span>
                  <input className="field" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} required />
                  {closedDay && (
                    <span className="mt-1 block text-xs font-semibold text-terracota">
                      Esse dia a casa normalmente tá fechada — manda assim mesmo que a gente conversa!
                    </span>
                  )}
                </label>
                <fieldset>
                  <legend className="mb-2 text-sm font-bold">Estimativa de convidados</legend>
                  <div className="flex flex-wrap gap-2">
                    {GUESTS.map((g) => (
                      <label
                        key={g}
                        className={`cursor-pointer rounded-full border-2 px-3 py-2 text-sm font-semibold transition ${
                          guests === g ? 'border-verde bg-verde text-giz' : 'border-carvao/15 bg-white hover:border-verde'
                        }`}
                      >
                        <input type="radio" name="guests" value={g} checked={guests === g} onChange={() => setGuests(g)} className="sr-only" />
                        {g}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="block">
                  <span className="mb-1 block text-sm font-bold">
                    Alguma ideia? <span className="font-normal text-carvao/50">(opcional)</span>
                  </span>
                  <textarea className="field min-h-[80px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bolo, decoração, horário de chegada…" />
                </label>
              </div>

              <div className="mt-5 rounded-xl border border-dashed border-carvao/25 bg-papel p-4">
                <p className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-carvao/50">
                  <CalendarHeart className="h-3.5 w-3.5" /> Prévia da mensagem
                </p>
                <p className="whitespace-pre-line text-sm text-carvao/80">{message}</p>
              </div>

              <button type="submit" disabled={!ready} className="btn-whats mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">
                <WhatsAppIcon className="h-5 w-5" /> Fechar reserva no Zap
              </button>
              {!ready && <p className="mt-2 text-center text-xs text-carvao/60">Preenche o nome e a data pra liberar o botão.</p>}
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
