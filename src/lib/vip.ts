import { useCallback, useEffect, useState } from 'react';
import { uid } from './format';

export type Interest = 'festas' | 'brecho' | 'tattoo';

export const INTERESTS: { id: Interest; label: string; emoji: string }[] = [
  { id: 'festas', label: 'Festas & Vinil', emoji: '🎶' },
  { id: 'brecho', label: 'Saldão do Brechó', emoji: '👗' },
  { id: 'tattoo', label: 'Flash Tattoo', emoji: '🖋️' },
];

export type Subscriber = {
  id: string;
  name: string;
  /** só dígitos, com DDD: 16999999999 */
  phone: string;
  email: string;
  interests: Interest[];
  createdAt: string;
  origin: 'site' | 'manual';
};

export const VIP_KEY = 'guadalupe:lista-vip:v1';

export function onlyDigits(v: string): string {
  return v.replace(/\D/g, '');
}

/** Máscara (16) 99999-9999 — aceita fixo (16) 3333-3333 também. */
export function maskPhone(v: string): string {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  if (rest.length <= 4) return `(${ddd}) ${rest}`;
  if (d.length <= 10) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
}

export function isValidPhone(v: string): boolean {
  const d = onlyDigits(v);
  return d.length === 11 ? d[2] === '9' : d.length === 10;
}

export function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

export function readSubscribers(): Subscriber[] {
  try {
    const raw = localStorage.getItem(VIP_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSubscribers(list: Subscriber[]) {
  try {
    localStorage.setItem(VIP_KEY, JSON.stringify(list));
  } catch {
    /* armazenamento bloqueado */
  }
}

/** Adiciona (ou atualiza, se o WhatsApp/e-mail já existir) um inscrito. */
export function addSubscriber(input: Omit<Subscriber, 'id' | 'createdAt'>): Subscriber {
  const list = readSubscribers();
  const phone = onlyDigits(input.phone);
  const email = input.email.trim().toLowerCase();
  const existing = list.find((s) => s.phone === phone || (email && s.email === email));
  const sub: Subscriber = {
    ...input,
    phone,
    email,
    name: input.name.trim(),
    id: existing?.id ?? uid('vip'),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  writeSubscribers(existing ? list.map((s) => (s.id === existing.id ? sub : s)) : [sub, ...list]);
  return sub;
}

export function useSubscribers() {
  const [list, setList] = useState<Subscriber[]>(() => readSubscribers());
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === VIP_KEY && setList(readSubscribers());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const add = useCallback((s: Omit<Subscriber, 'id' | 'createdAt'>) => {
    addSubscriber(s);
    setList(readSubscribers());
  }, []);
  const remove = useCallback((id: string) => {
    const next = readSubscribers().filter((s) => s.id !== id);
    writeSubscribers(next);
    setList(next);
  }, []);
  return { list, add, remove };
}

export function interestLabels(ids: Interest[]): string {
  return INTERESTS.filter((i) => ids.includes(i.id)).map((i) => i.label).join(', ');
}

/** CSV com ";" e BOM — abre certinho no Excel em português. */
export function subscribersToCSV(list: Subscriber[]): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = ['Nome', 'WhatsApp', 'E-mail', 'Interesses', 'Inscrito em', 'Origem'];
  const rows = list.map((s) =>
    [
      s.name,
      maskPhone(s.phone),
      s.email,
      interestLabels(s.interests),
      new Date(s.createdAt).toLocaleString('pt-BR'),
      s.origin === 'site' ? 'Site' : 'Manual',
    ]
      .map(esc)
      .join(';'),
  );
  return '﻿' + [header.map(esc).join(';'), ...rows].join('\r\n');
}

export function vipWhatsMessage(s: { name: string; phone: string; email: string; interests: Interest[] }): string {
  return [
    'Salve, Guadalupe! ⭐ Quero entrar pra Lista VIP da Casinha:',
    '',
    `Nome: ${s.name.trim()}`,
    `WhatsApp: ${maskPhone(s.phone)}`,
    `E-mail: ${s.email.trim()}`,
    `Curto: ${interestLabels(s.interests) || 'tudo!'}`,
  ].join('\n');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
