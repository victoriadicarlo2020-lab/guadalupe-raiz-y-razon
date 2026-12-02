import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CalendarDays,
  Clock,
  Download,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/art/Logo';
import { SITE } from '../config/site';
import { DEFAULT_DATA } from '../data/defaults';
import {
  CATEGORY_LABELS,
  WEEKDAYS,
  type EventColor,
  type EventItem,
  type MenuCategory,
  type MenuItem,
  type SiteData,
} from '../data/types';
import { uid } from '../lib/format';
import { getOpenStatus } from '../lib/hours';
import { parseSiteData, useSiteData } from '../lib/store';
import { VipPanel } from './admin/VipPanel';

const SESSION_KEY = 'guadalupe:admin-session';
type Tab = 'horarios' | 'cardapio' | 'agenda' | 'vip' | 'backup';

const input = 'w-full rounded-lg border border-giz/15 bg-carvao px-3 py-2 text-sm text-giz placeholder:text-giz/30 focus:border-ambar focus:outline-none';
const label = 'mb-1 block text-xs font-bold uppercase tracking-wider text-giz/50';

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function Login({ onOk }: { onOk: () => void }) {
  const [pwd, setPwd] = useState('');
  const [err, setErr] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pwd === SITE.adminPassword) {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        /* ignora */
      }
      onOk();
    } else setErr(true);
  };
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-giz/10 bg-lousa p-8 text-center">
        <Logo className="mx-auto h-24 w-auto" />
        <h1 className="mt-4 font-display text-4xl tracking-wide">Área do dono</h1>
        <p className="mt-1 text-sm text-giz/60">Atualiza horários, cardápio e agenda sem mexer em código.</p>
        <input
          type="password"
          value={pwd}
          onChange={(e) => {
            setPwd(e.target.value);
            setErr(false);
          }}
          placeholder="Senha"
          autoFocus
          className={`${input} mt-6 py-3 text-base`}
          aria-invalid={err}
        />
        {err && <p className="mt-2 text-sm text-vermelho">Senha errada, chefe. Tenta de novo.</p>}
        <button type="submit" className="btn-primary mt-4 w-full">
          Entrar
        </button>
        <Link to="/" className="mt-4 inline-block text-sm text-giz/50 hover:text-ambar">
          ← Voltar pro site
        </Link>
      </form>
    </div>
  );
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-giz/10 bg-lousa p-4 sm:p-5 ${className}`}>{children}</div>;
}

function HoursEditor({ draft, setDraft }: { draft: SiteData; setDraft: (d: SiteData) => void }) {
  const status = getOpenStatus(draft.hours);
  const update = (i: number, patch: Partial<SiteData['hours'][number]>) => {
    const hours = draft.hours.map((h, idx) => (idx === i ? { ...h, ...patch } : h));
    setDraft({ ...draft, hours });
  };
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div className="space-y-3">
      <Card>
        <p className="text-sm text-giz/70">
          Com esses horários, o selo do site mostraria agora:{' '}
          <strong className={status.open ? 'text-[#7BE3A8]' : 'text-[#FF8C8C]'}>
            {status.open ? '🟢 ABERTA AGORA' : `🔴 FECHADA — ${status.label}`}
          </strong>
        </p>
        <p className="mt-1 text-xs text-giz/40">Se o horário de fechar for menor que o de abrir (ex.: 01:00), o sistema entende que fecha de madrugada.</p>
      </Card>
      {order.map((i) => {
        const h = draft.hours[i];
        return (
          <Card key={i} className="flex flex-wrap items-center gap-4">
            <label className="flex w-36 cursor-pointer items-center gap-3">
              <input type="checkbox" checked={h.open} onChange={(e) => update(i, { open: e.target.checked })} className="h-5 w-5 accent-[#167A4B]" />
              <span className="font-display text-2xl tracking-wide">{WEEKDAYS[i]}</span>
            </label>
            {h.open ? (
              <div className="flex items-center gap-2">
                <input type="time" value={h.from} onChange={(e) => update(i, { from: e.target.value })} className={`${input} w-32`} aria-label={`${WEEKDAYS[i]} abre`} />
                <span className="text-giz/50">até</span>
                <input type="time" value={h.to} onChange={(e) => update(i, { to: e.target.value })} className={`${input} w-32`} aria-label={`${WEEKDAYS[i]} fecha`} />
              </div>
            ) : (
              <span className="text-sm text-giz/40">Fechado</span>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function MenuEditor({ draft, setDraft }: { draft: SiteData; setDraft: (d: SiteData) => void }) {
  const [cat, setCat] = useState<MenuCategory | 'todos'>('todos');
  const setMenu = (menu: MenuItem[]) => setDraft({ ...draft, menu });
  const update = (id: string, patch: Partial<MenuItem>) => setMenu(draft.menu.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const add = () => {
    const category: MenuCategory = cat === 'todos' ? 'espetinhos' : cat;
    setMenu([
      { id: uid('item'), name: 'Novo item', description: '', category, price: 10, featured: false, available: true },
      ...draft.menu,
    ]);
  };

  const visible = draft.menu.map((m, i) => ({ m, i })).filter(({ m }) => cat === 'todos' || m.category === cat);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(['todos', ...Object.keys(CATEGORY_LABELS)] as (MenuCategory | 'todos')[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${cat === c ? 'bg-ambar text-carvao' : 'bg-giz/10 text-giz/70'}`}
          >
            {c === 'todos' ? 'Todos' : CATEGORY_LABELS[c]}
          </button>
        ))}
        <button type="button" onClick={add} className="ml-auto inline-flex items-center gap-1 rounded-full bg-verde-claro px-4 py-2 text-sm font-bold">
          <Plus className="h-4 w-4" /> Novo item
        </button>
      </div>

      {visible.map(({ m, i }) => (
        <Card key={m.id} className={m.available ? '' : 'opacity-60'}>
          <div className="grid gap-3 sm:grid-cols-[1fr_180px_110px_110px]">
            <div>
              <span className={label}>Nome</span>
              <input className={input} value={m.name} onChange={(e) => update(m.id, { name: e.target.value })} />
            </div>
            <div>
              <span className={label}>Categoria</span>
              <select className={input} value={m.category} onChange={(e) => update(m.id, { category: e.target.value as MenuCategory })}>
                {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className={label}>Preço R$</span>
              <input
                className={input}
                type="number"
                min="0"
                step="0.5"
                inputMode="decimal"
                value={m.price}
                onChange={(e) => update(m.id, { price: Number(e.target.value) || 0 })}
              />
            </div>
            <div>
              <span className={label}>Até R$ (opc.)</span>
              <input
                className={input}
                type="number"
                min="0"
                step="0.5"
                inputMode="decimal"
                value={m.priceMax ?? ''}
                placeholder="—"
                onChange={(e) => update(m.id, { priceMax: e.target.value ? Number(e.target.value) : undefined })}
              />
            </div>
          </div>
          <div className="mt-3">
            <span className={label}>Descrição</span>
            <input className={input} value={m.description} onChange={(e) => update(m.id, { description: e.target.value })} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={m.featured} onChange={(e) => update(m.id, { featured: e.target.checked })} className="h-4 w-4 accent-[#F5B700]" />
              <Star className="h-4 w-4 text-ambar" /> Pedida do Dono
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={m.available} onChange={(e) => update(m.id, { available: e.target.checked })} className="h-4 w-4 accent-[#167A4B]" />
              Disponível hoje
            </label>
            <div className="ml-auto flex items-center gap-1">
              <button type="button" onClick={() => setMenu(move(draft.menu, i, -1))} className="rounded p-2 hover:bg-giz/10" aria-label="Subir item">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setMenu(move(draft.menu, i, 1))} className="rounded p-2 hover:bg-giz/10" aria-label="Descer item">
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => confirm(`Apagar "${m.name}"?`) && setMenu(draft.menu.filter((x) => x.id !== m.id))}
                className="rounded p-2 text-vermelho hover:bg-vermelho/10"
                aria-label="Apagar item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

const COLORS: { id: EventColor; name: string; hex: string }[] = [
  { id: 'ambar', name: 'Âmbar', hex: '#F5B700' },
  { id: 'verde', name: 'Verde', hex: '#0E5A36' },
  { id: 'vermelho', name: 'Vermelho', hex: '#D92B2B' },
  { id: 'terracota', name: 'Terracota', hex: '#A64B2A' },
  { id: 'giz', name: 'Papel', hex: '#EFE7D6' },
];

function EventsEditor({ draft, setDraft }: { draft: SiteData; setDraft: (d: SiteData) => void }) {
  const setEvents = (events: EventItem[]) => setDraft({ ...draft, events });
  const update = (id: string, patch: Partial<EventItem>) => setEvents(draft.events.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const add = (kind: EventItem['kind']) =>
    setEvents([
      ...draft.events,
      {
        id: uid('ev'),
        kind,
        when: kind === 'semanal' ? 'SEXTA' : 'SÁB 00/00',
        tag: kind === 'semanal' ? '#NOVO' : 'ESPECIAL',
        title: 'Novo evento',
        description: '',
        time: '18h à 01h',
        color: 'ambar',
      },
    ]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => add('semanal')} className="inline-flex items-center gap-1 rounded-full bg-verde-claro px-4 py-2 text-sm font-bold">
          <Plus className="h-4 w-4" /> Dia da semana
        </button>
        <button type="button" onClick={() => add('especial')} className="inline-flex items-center gap-1 rounded-full bg-ambar px-4 py-2 text-sm font-bold text-carvao">
          <Plus className="h-4 w-4" /> Evento especial
        </button>
      </div>
      {draft.events.map((ev, i) => (
        <Card key={ev.id}>
          <div className="mb-3 flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest ${ev.kind === 'especial' ? 'bg-ambar text-carvao' : 'bg-verde-claro'}`}>
              {ev.kind}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button type="button" onClick={() => setEvents(move(draft.events, i, -1))} className="rounded p-2 hover:bg-giz/10" aria-label="Subir evento">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setEvents(move(draft.events, i, 1))} className="rounded p-2 hover:bg-giz/10" aria-label="Descer evento">
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => confirm(`Apagar "${ev.title}"?`) && setEvents(draft.events.filter((x) => x.id !== ev.id))}
                className="rounded p-2 text-vermelho hover:bg-vermelho/10"
                aria-label="Apagar evento"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <span className={label}>Quando</span>
              <input className={input} value={ev.when} onChange={(e) => update(ev.id, { when: e.target.value })} placeholder="QUINTA / SÁB 14/12" />
            </div>
            <div>
              <span className={label}>Chamada (#tag)</span>
              <input className={input} value={ev.tag} onChange={(e) => update(ev.id, { tag: e.target.value })} placeholder="#QUINTOU" />
            </div>
            <div>
              <span className={label}>Horário</span>
              <input className={input} value={ev.time} onChange={(e) => update(ev.id, { time: e.target.value })} placeholder="18h à 01h" />
            </div>
            <div>
              <span className={label}>Tipo</span>
              <select className={input} value={ev.kind} onChange={(e) => update(ev.id, { kind: e.target.value as EventItem['kind'] })}>
                <option value="semanal">Dia da semana</option>
                <option value="especial">Evento especial</option>
              </select>
            </div>
          </div>
          <div className="mt-3 grid gap-3">
            <div>
              <span className={label}>Título</span>
              <input className={input} value={ev.title} onChange={(e) => update(ev.id, { title: e.target.value })} />
            </div>
            <div>
              <span className={label}>Descrição</span>
              <textarea className={`${input} min-h-[64px]`} value={ev.description} onChange={(e) => update(ev.id, { description: e.target.value })} />
            </div>
            <div>
              <span className={label}>Mensagem do Zap (opcional — se vazio, o site gera sozinho)</span>
              <textarea className={`${input} min-h-[56px]`} value={ev.whatsMessage ?? ''} onChange={(e) => update(ev.id, { whatsMessage: e.target.value || undefined })} />
            </div>
            <div>
              <span className={label}>Cor do cartaz</span>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => update(ev.id, { color: c.id })}
                    className={`flex items-center gap-2 rounded-full border-2 px-3 py-1 text-xs font-bold ${ev.color === c.id ? 'border-giz' : 'border-transparent bg-giz/5'}`}
                  >
                    <span className="h-4 w-4 rounded-full" style={{ backgroundColor: c.hex }} /> {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function BackupPanel({ draft, onImport, onResetLocal, onRestoreDefaults }: {
  draft: SiteData;
  onImport: (d: SiteData) => void;
  onResetLocal: () => void;
  onRestoreDefaults: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...draft, updatedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    const parsed = parseSiteData(await file.text());
    if (!parsed) {
      setMsg('Esse arquivo não parece um data.json do Guadalupe.');
      return;
    }
    onImport(parsed);
    setMsg('Arquivo carregado! Confere e clica em “Salvar alterações”.');
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-display text-2xl tracking-wide">Como publicar pra todo mundo ver</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-giz/70">
          <li>“Salvar alterações” guarda tudo <strong>neste navegador</strong> — serve pra conferir como ficou.</li>
          <li>Pra valer pra todos os clientes, clica em <strong>Baixar data.json</strong>.</li>
          <li>
            <strong>Hostinger:</strong> no Gerenciador de Arquivos, envia o <code>data.json</code> pra pasta <code>public_html</code> (substituindo o antigo).
          </li>
          <li>
            <strong>Vercel:</strong> coloca o <code>data.json</code> na pasta <code>public/</code> do projeto e faz o deploy.
          </li>
        </ol>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={exportJson} className="btn-primary !text-lg">
          <Download className="h-5 w-5" /> Baixar data.json
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost !text-lg">
          <Upload className="h-5 w-5" /> Importar data.json
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importJson(f);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => confirm('Apagar o que foi salvo neste navegador e voltar pra versão publicada?') && onResetLocal()}
          className="btn-ghost !text-lg"
        >
          <RotateCcw className="h-5 w-5" /> Descartar o salvo aqui
        </button>
        <button
          type="button"
          onClick={() => confirm('Restaurar cardápio, agenda e horários originais do site? (Ainda precisa salvar depois.)') && onRestoreDefaults()}
          className="btn-ghost !border-vermelho/60 !text-lg !text-[#FF8C8C]"
        >
          <RotateCcw className="h-5 w-5" /> Restaurar padrão de fábrica
        </button>
      </div>
      {msg && <p className="text-sm text-ambar">{msg}</p>}
    </div>
  );
}

export default function Admin() {
  const { data, source, save, resetLocal } = useSiteData();
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [tab, setTab] = useState<Tab>('cardapio');
  const [draft, setDraft] = useState<SiteData>(() => clone(data));
  const [toast, setToast] = useState('');
  const sig = (d: SiteData) => JSON.stringify({ ...d, updatedAt: '' });
  const dirty = sig(draft) !== sig(data);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = 'Admin | Guadalupe Raíz y Razón';
    return () => {
      meta.remove();
      document.title = prevTitle;
    };
  }, []);

  // se os dados mudarem por fora (ex.: data.json carregou) e não há edição pendente, atualiza o rascunho
  useEffect(() => {
    if (!dirty) setDraft(clone(data));
  }, [data]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const flash = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(''), 2500);
  };

  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
    { id: 'cardapio', label: 'Cardápio', icon: <UtensilsCrossed className="h-4 w-4" /> },
    { id: 'agenda', label: 'Agenda', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'horarios', label: 'Horários', icon: <Clock className="h-4 w-4" /> },
    { id: 'vip', label: 'Lista VIP & Divulgação', icon: <Users className="h-4 w-4" /> },
    { id: 'backup', label: 'Publicar / Backup', icon: <Download className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-30 border-b border-giz/10 bg-carvao/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-giz/60 hover:text-ambar">
            <ArrowLeft className="h-4 w-4" /> Site
          </Link>
          <h1 className="font-display text-2xl tracking-wide">Painel do Guadalupe</h1>
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.removeItem(SESSION_KEY);
              } catch {
                /* ignora */
              }
              setAuthed(false);
            }}
            className="ml-auto inline-flex items-center gap-1 text-sm text-giz/60 hover:text-vermelho"
          >
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </div>
        <nav className="scrollbar-none mx-auto flex max-w-4xl gap-1 overflow-x-auto px-4 pb-2" aria-label="Seções do painel">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ${
                tab === t.id ? 'bg-ambar text-carvao' : 'text-giz/70 hover:bg-giz/10'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">
        <p className="mb-5 text-xs text-giz/50">
          Fonte dos dados agora:{' '}
          <strong className="text-giz/80">
            {source === 'navegador' ? 'salvo neste navegador' : source === 'data.json' ? 'data.json publicado' : 'padrão do site'}
          </strong>{' '}
          · última atualização {new Date(data.updatedAt).toLocaleString('pt-BR')}
        </p>
        {tab === 'horarios' && <HoursEditor draft={draft} setDraft={setDraft} />}
        {tab === 'cardapio' && <MenuEditor draft={draft} setDraft={setDraft} />}
        {tab === 'agenda' && <EventsEditor draft={draft} setDraft={setDraft} />}
        {tab === 'vip' && <VipPanel data={data} />}
        {tab === 'backup' && (
          <BackupPanel
            draft={draft}
            onImport={(d) => setDraft(d)}
            onResetLocal={() => {
              resetLocal();
              flash('Pronto! Voltou pra versão publicada.');
            }}
            onRestoreDefaults={() => setDraft(clone(DEFAULT_DATA))}
          />
        )}
      </main>

      <div className={`fixed inset-x-0 bottom-0 z-30 border-t border-giz/10 bg-carvao/95 backdrop-blur ${tab === 'vip' ? 'hidden' : ''}`}>
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <p className="text-sm text-giz/60" aria-live="polite">
            {toast || (dirty ? '● Alterações não salvas' : 'Tudo salvo ✔')}
          </p>
          {dirty && (
            <button type="button" onClick={() => setDraft(clone(data))} className="ml-auto text-sm text-giz/60 hover:text-giz">
              Desfazer
            </button>
          )}
          <button
            type="button"
            disabled={!dirty}
            onClick={() => {
              save(draft);
              flash('Salvo! Abre o site neste navegador pra conferir.');
            }}
            className={`btn-primary !min-h-[44px] !py-2 !text-lg disabled:opacity-40 ${dirty ? '' : 'ml-auto'}`}
          >
            <Save className="h-5 w-5" /> Salvar alterações
          </button>
        </div>
      </div>
    </div>
  );
}
