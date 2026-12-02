import { SITE } from '../config/site';
import type { DayHours } from '../data/types';

const DAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const DAY_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** "18:00" -> "18h" | "18:30" -> "18h30" | "00:00" -> "00h" */
export function formatHour(hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return `${h.padStart(2, '0')}h${m && m !== '00' ? m : ''}`;
}

/** Dia da semana e minutos do dia agora, no fuso de Ribeirão Preto. */
export function nowInBrazil(date = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SITE.timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0';
  const hour = Number(get('hour')) % 24;
  return { day: DAY_INDEX[get('weekday')] ?? 0, minutes: hour * 60 + Number(get('minute')) };
}

function span(d: DayHours): [number, number] {
  const start = toMinutes(d.from);
  let end = toMinutes(d.to);
  if (end <= start) end += 1440; // fecha depois da meia-noite
  return [start, end];
}

export type OpenStatus =
  | { open: true; closesAt: string }
  | { open: false; label: string; opensAt: string | null };

export function getOpenStatus(hours: DayHours[], date = new Date()): OpenStatus {
  const { day, minutes } = nowInBrazil(date);

  const today = hours[day];
  if (today?.open) {
    const [s, e] = span(today);
    if (minutes >= s && minutes < e) return { open: true, closesAt: formatHour(today.to) };
  }
  const yesterday = hours[(day + 6) % 7];
  if (yesterday?.open) {
    const [s, e] = span(yesterday);
    if (minutes + 1440 >= s && minutes + 1440 < e) return { open: true, closesAt: formatHour(yesterday.to) };
  }

  for (let k = 0; k < 8; k++) {
    const d = (day + k) % 7;
    const h = hours[d];
    if (!h?.open) continue;
    if (k === 0 && minutes >= toMinutes(h.from)) continue;
    const at = formatHour(h.from);
    const when = k === 0 ? '' : k === 1 ? 'amanhã ' : `${DAY_NAMES[d]} `;
    return { open: false, label: `Abrimos ${when}às ${at}`, opensAt: at };
  }
  return { open: false, label: 'Fique de olho no Insta', opensAt: null };
}

/** Agrupa dias seguidos com o mesmo horário: "Terça e Quarta: 18h às 00h" */
export function groupHours(hours: DayHours[]): { days: string; time: string }[] {
  const names = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  // começa na segunda pra ficar natural
  const order = [1, 2, 3, 4, 5, 6, 0];
  const groups: { idx: number[]; key: string }[] = [];
  for (const i of order) {
    const h = hours[i];
    if (!h?.open) continue;
    const key = `${h.from}-${h.to}`;
    const last = groups[groups.length - 1];
    const prevIdx = last?.idx[last.idx.length - 1];
    const consecutive = last && order.indexOf(i) === order.indexOf(prevIdx!) + 1;
    if (last && last.key === key && consecutive) last.idx.push(i);
    else groups.push({ idx: [i], key });
  }
  return groups.map((g) => {
    const first = names[g.idx[0]];
    const lastName = names[g.idx[g.idx.length - 1]];
    const days = g.idx.length === 1 ? first : g.idx.length === 2 ? `${first} e ${lastName}` : `${first} a ${lastName}`;
    const h = hours[g.idx[0]];
    const to = formatHour(h.to);
    return { days, time: `${formatHour(h.from)} ${to.startsWith('01') ? 'à' : 'às'} ${to}` };
  });
}
