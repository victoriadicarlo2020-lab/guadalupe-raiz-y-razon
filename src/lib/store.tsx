import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_DATA } from '../data/defaults';
import type { SiteData } from '../data/types';

export const STORAGE_KEY = 'guadalupe:site-data:v1';

export type DataSource = 'padrão' | 'data.json' | 'navegador';

type Ctx = {
  data: SiteData;
  source: DataSource;
  save: (next: SiteData) => void;
  resetLocal: () => void;
};

const DataContext = createContext<Ctx | null>(null);

function isSiteData(v: unknown): v is SiteData {
  const d = v as SiteData;
  return !!d && Array.isArray(d.hours) && d.hours.length === 7 && Array.isArray(d.menu) && Array.isArray(d.events);
}

export function parseSiteData(raw: string): SiteData | null {
  try {
    const parsed = JSON.parse(raw);
    return isSiteData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readLocal(): SiteData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parseSiteData(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Ordem de prioridade dos dados:
 * 1. localStorage (o que o dono salvou no /admin neste navegador)
 * 2. /data.json publicado no servidor (vale para todo mundo)
 * 3. dados padrão do código
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const [remote, setRemote] = useState<SiteData | null>(null);
  const [local, setLocal] = useState<SiteData | null>(() => readLocal());

  useEffect(() => {
    let alive = true;
    fetch(`/data.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((txt) => {
        const parsed = parseSiteData(txt);
        if (alive && parsed) setRemote(parsed);
      })
      .catch(() => {});
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLocal(readLocal());
    };
    window.addEventListener('storage', onStorage);
    return () => {
      alive = false;
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const save = useCallback((next: SiteData) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      /* armazenamento bloqueado: mantém só em memória */
    }
    setLocal(stamped);
  }, []);

  const resetLocal = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignora */
    }
    setLocal(null);
  }, []);

  const value = useMemo<Ctx>(() => {
    if (local) return { data: local, source: 'navegador', save, resetLocal };
    if (remote) return { data: remote, source: 'data.json', save, resetLocal };
    return { data: DEFAULT_DATA, source: 'padrão', save, resetLocal };
  }, [local, remote, save, resetLocal]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useSiteData(): Ctx {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useSiteData precisa estar dentro de <DataProvider>');
  return ctx;
}
