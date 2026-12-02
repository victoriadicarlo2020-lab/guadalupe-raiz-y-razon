import { Copy, Download, Mail, Plus, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WhatsAppIcon } from '../../components/ui/BrandIcons';
import { SITE } from '../../config/site';
import type { SiteData } from '../../data/types';
import { groupHours } from '../../lib/hours';
import {
  INTERESTS,
  copyText,
  isValidEmail,
  isValidPhone,
  maskPhone,
  subscribersToCSV,
  useSubscribers,
  type Interest,
} from '../../lib/vip';
import { waShareLink } from '../../lib/whatsapp';

const input = 'w-full rounded-lg border border-giz/15 bg-carvao px-3 py-2 text-sm text-giz placeholder:text-giz/30 focus:border-ambar focus:outline-none';

type Template = 'agenda' | 'evento' | 'brecho' | 'tattoo' | 'livre';

const TEMPLATES: { id: Template; label: string }[] = [
  { id: 'agenda', label: 'Agenda da semana' },
  { id: 'evento', label: 'Evento especial' },
  { id: 'brecho', label: 'Saldão do Brechó' },
  { id: 'tattoo', label: 'Flash Tattoo' },
  { id: 'livre', label: 'Recado livre' },
];

function buildMessages(t: Template, data: SiteData, eventId: string, custom: string) {
  const hours = groupHours(data.hours).map((h) => `${h.days}: ${h.time}`).join(' | ');
  const footer = `📍 ${SITE.address}\n🕕 ${hours}\n📲 ${SITE.instagramHandle}`;
  const ev = data.events.find((e) => e.id === eventId);
  let subject = '';
  let body = '';
  switch (t) {
    case 'agenda': {
      const lines = data.events
        .filter((e) => e.kind === 'semanal')
        .map((e) => `• *${e.when}* ${e.tag} — ${e.title} (${e.time})`)
        .join('\n');
      subject = 'A semana no Guadalupe tá on 🍻';
      body = `Salve, VIP da Casinha! 🌞\n\nOlha o que rola essa semana aqui no Guadalupe:\n\n${lines}\n\nEspetinho de R$ 8 a R$ 10, breja trincando e sinuca liberada. Cola com noix!`;
      break;
    }
    case 'evento':
      subject = ev ? `${ev.title} no Guadalupe — ${ev.when}` : 'Evento especial no Guadalupe';
      body = ev
        ? `Salve, VIP da Casinha! 🔥\n\nTá chegando: *${ev.title}* (${ev.tag})\n🗓️ ${ev.when} · ${ev.time}\n\n${ev.description}\n\nResponde essa mensagem que eu já coloco teu nome na lista!`
        : 'Escolha um evento acima.';
      break;
    case 'brecho':
      subject = 'Saldão do Brechó No Veneno 👗';
      body = `Salve, VIP da Casinha! 👗\n\nVai rolar *Saldão do Brechó No Veneno* no 2º andar do Guadalupe. Peça com história e preço de banana — chega cedo que as melhores voam!\n\nSegue lá: @no.veneno`;
      break;
    case 'tattoo':
      subject = 'Flash Tattoo no Studio Pérola Negra 🖋️';
      body = `Salve, VIP da Casinha! 🖋️\n\nTem *Flash Tattoo* no Studio Pérola Negra, no 2º andar do Guadalupe. Escolhe o desenho, tatua e desce pra brindar.\n\nAgenda pelo Insta: @perolanegra.tattoo`;
      break;
    case 'livre':
      subject = 'Novidade no Guadalupe';
      body = custom.trim() || 'Escreve o recado aqui do lado ✍️';
      break;
  }
  const whats = `${body}\n\n${footer}`;
  const email = `${body.replace(/\*/g, '')}\n\n${footer}\n\n—\nVocê recebe esta mensagem porque entrou na Lista VIP do Guadalupe. Pra sair, é só responder "SAIR".`;
  return { subject, whats, email };
}

export function VipPanel({ data }: { data: SiteData }) {
  const { list, add, remove } = useSubscribers();
  const [filter, setFilter] = useState<Interest | 'todos'>('todos');
  const [tpl, setTpl] = useState<Template>('agenda');
  const specials = data.events.filter((e) => e.kind === 'especial');
  const [eventId, setEventId] = useState(specials[0]?.id ?? '');
  const [custom, setCustom] = useState('');
  const [copied, setCopied] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', interests: ['festas'] as Interest[] });

  const filtered = useMemo(() => (filter === 'todos' ? list : list.filter((s) => s.interests.includes(filter))), [list, filter]);
  const msg = useMemo(() => buildMessages(tpl, data, eventId, custom), [tpl, data, eventId, custom]);
  const emails = filtered.map((s) => s.email).filter(Boolean);
  const phones = filtered.map((s) => maskPhone(s.phone));

  const doCopy = async (key: string, text: string) => {
    if (await copyText(text)) {
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1800);
    }
  };

  const exportCsv = () => {
    const blob = new Blob([subscribersToCSV(filtered)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lista-vip-guadalupe-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formOk = form.name.trim().length > 1 && isValidPhone(form.phone) && (!form.email || isValidEmail(form.email));

  const copyBtn = (key: string, text: string, label: string) => (
    <button
      type="button"
      onClick={() => doCopy(key, text)}
      className="inline-flex items-center gap-1.5 rounded-full border border-giz/20 px-3 py-1.5 text-xs font-bold hover:border-ambar hover:text-ambar"
    >
      <Copy className="h-3.5 w-3.5" /> {copied === key ? 'Copiado!' : label}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-ambar/40 bg-ambar/10 p-4 text-sm text-giz/80">
        <strong className="text-ambar">Importante:</strong> o site não tem servidor, então a lista abaixo mostra só quem se inscreveu{' '}
        <strong>neste navegador</strong>. Toda inscrição feita no site termina com o botão “Confirmar pelo Zap”, que te manda os dados no
        WhatsApp. Quando chegar, cadastra aqui em <em>Adicionar inscrito</em> e a lista fica completa. Os inscritos nunca vão pro
        data.json público.
      </div>

      {/* Inscritos */}
      <section className="rounded-2xl border border-giz/10 bg-lousa p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-auto flex items-center gap-2 font-display text-2xl tracking-wide">
            <Users className="h-5 w-5 text-ambar" /> Inscritos ({filtered.length})
          </h3>
          <button type="button" onClick={() => setAdding((a) => !a)} className="inline-flex items-center gap-1 rounded-full bg-verde-claro px-3 py-1.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> Adicionar inscrito
          </button>
          <button type="button" onClick={exportCsv} disabled={!filtered.length} className="inline-flex items-center gap-1 rounded-full bg-ambar px-3 py-1.5 text-xs font-bold text-carvao disabled:opacity-40">
            <Download className="h-3.5 w-3.5" /> Exportar CSV
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {[{ id: 'todos' as const, label: 'Todos' }, ...INTERESTS].map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => setFilter(i.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${filter === i.id ? 'bg-giz text-carvao' : 'bg-giz/10 text-giz/70'}`}
            >
              {i.label}
            </button>
          ))}
        </div>

        {adding && (
          <div className="mt-4 grid gap-3 rounded-xl border border-giz/10 p-3 sm:grid-cols-3">
            <input className={input} placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className={input} placeholder="(16) 99999-9999" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: maskPhone(e.target.value) })} />
            <input className={input} placeholder="E-mail (opcional)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <div className="flex flex-wrap gap-3 text-xs sm:col-span-2">
              {INTERESTS.map((i) => (
                <label key={i.id} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    className="accent-[#F5B700]"
                    checked={form.interests.includes(i.id)}
                    onChange={(e) =>
                      setForm({ ...form, interests: e.target.checked ? [...form.interests, i.id] : form.interests.filter((x) => x !== i.id) })
                    }
                  />
                  {i.label}
                </label>
              ))}
            </div>
            <button
              type="button"
              disabled={!formOk}
              onClick={() => {
                add({ ...form, origin: 'manual' });
                setForm({ name: '', phone: '', email: '', interests: ['festas'] });
                setAdding(false);
              }}
              className="rounded-lg bg-verde-claro px-3 py-2 text-sm font-bold disabled:opacity-40"
            >
              Salvar inscrito
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <p className="mt-6 text-center text-sm text-giz/40">Ninguém na lista ainda{filter !== 'todos' ? ' com esse interesse' : ''}.</p>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-giz/40">
                  <tr>
                    <th className="py-2 pr-3">Nome</th>
                    <th className="py-2 pr-3">WhatsApp</th>
                    <th className="py-2 pr-3">E-mail</th>
                    <th className="py-2 pr-3">Interesses</th>
                    <th className="py-2 pr-3">Desde</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id} className="border-t border-giz/10">
                      <td className="py-2 pr-3 font-semibold">{s.name}</td>
                      <td className="py-2 pr-3">
                        <a className="hover:text-ambar" href={`https://wa.me/55${s.phone}`} target="_blank" rel="noopener noreferrer">
                          {maskPhone(s.phone)}
                        </a>
                      </td>
                      <td className="py-2 pr-3 text-giz/70">{s.email || '—'}</td>
                      <td className="py-2 pr-3">
                        {INTERESTS.filter((i) => s.interests.includes(i.id)).map((i) => (
                          <span key={i.id} title={i.label} className="mr-1">
                            {i.emoji}
                          </span>
                        ))}
                      </td>
                      <td className="py-2 pr-3 text-xs text-giz/50">{new Date(s.createdAt).toLocaleDateString('pt-BR')}</td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => confirm(`Tirar ${s.name} da lista?`) && remove(s.id)}
                          className="rounded p-1.5 text-vermelho hover:bg-vermelho/10"
                          aria-label={`Remover ${s.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {copyBtn('phones', phones.join('\n'), `Copiar números (${phones.length})`)}
              {copyBtn('emails', emails.join(', '), `Copiar e-mails (${emails.length})`)}
            </div>
          </>
        )}
      </section>

      {/* Gerador */}
      <section className="rounded-2xl border border-giz/10 bg-lousa p-4 sm:p-5">
        <h3 className="font-display text-2xl tracking-wide">Gerador de divulgação</h3>
        <p className="mt-1 text-sm text-giz/60">Escolhe o assunto, confere o texto e dispara pela lista de transmissão do WhatsApp ou por e-mail.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTpl(t.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${tpl === t.id ? 'bg-ambar text-carvao' : 'bg-giz/10 text-giz/70'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tpl === 'evento' && (
          <select className={`${input} mt-3`} value={eventId} onChange={(e) => setEventId(e.target.value)}>
            {specials.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} — {e.when}
              </option>
            ))}
          </select>
        )}
        {tpl === 'livre' && (
          <textarea className={`${input} mt-3 min-h-[90px]`} placeholder="Escreve teu recado…" value={custom} onChange={(e) => setCustom(e.target.value)} />
        )}

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl bg-[#0B141A] p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#3DDC84]">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </p>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-[#005C4B] p-3 font-sans text-sm text-giz">{msg.whats}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              {copyBtn('whats', msg.whats, 'Copiar texto')}
              <a
                href={waShareLink(msg.whats)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-verde-claro px-3 py-1.5 text-xs font-bold"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" /> Abrir no WhatsApp
              </a>
            </div>
          </div>
          <div className="rounded-xl bg-giz p-4 text-carvao">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-vermelho">
              <Mail className="h-4 w-4" /> E-mail
            </p>
            <p className="text-sm">
              <span className="text-carvao/50">Assunto:</span> <strong>{msg.subject}</strong>
            </p>
            <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded-lg bg-white p-3 font-sans text-sm">{msg.email}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => doCopy('subject', msg.subject)} className="inline-flex items-center gap-1.5 rounded-full border border-carvao/20 px-3 py-1.5 text-xs font-bold">
                <Copy className="h-3.5 w-3.5" /> {copied === 'subject' ? 'Copiado!' : 'Copiar assunto'}
              </button>
              <button type="button" onClick={() => doCopy('email', msg.email)} className="inline-flex items-center gap-1.5 rounded-full border border-carvao/20 px-3 py-1.5 text-xs font-bold">
                <Copy className="h-3.5 w-3.5" /> {copied === 'email' ? 'Copiado!' : 'Copiar texto'}
              </button>
              {emails.length > 0 && (
                <a
                  href={`mailto:?bcc=${encodeURIComponent(emails.join(','))}&subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.email)}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-vermelho px-3 py-1.5 text-xs font-bold text-giz"
                >
                  <Mail className="h-3.5 w-3.5" /> Abrir no e-mail (CCO)
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
