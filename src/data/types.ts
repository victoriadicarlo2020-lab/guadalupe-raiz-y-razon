export type DayHours = {
  open: boolean;
  /** "HH:MM" */
  from: string;
  /** "HH:MM" — se for menor ou igual a "from", fecha no dia seguinte */
  to: string;
};

export type MenuCategory = 'espetinhos' | 'drinks' | 'cervejas' | 'porcoes';

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: MenuCategory;
  price: number;
  /** Preço máximo opcional para itens com faixa (ex.: R$ 8 a R$ 10) */
  priceMax?: number;
  featured: boolean;
  available: boolean;
};

export type EventColor = 'ambar' | 'verde' | 'vermelho' | 'terracota' | 'giz';

export type EventItem = {
  id: string;
  kind: 'semanal' | 'especial';
  /** Ex.: "QUARTA" ou "SÁB 14/12" */
  when: string;
  tag: string;
  title: string;
  description: string;
  time: string;
  color: EventColor;
  /** Mensagem que vai pro WhatsApp. Se vazio, é gerada automaticamente. */
  whatsMessage?: string;
};

export type SiteData = {
  version: number;
  updatedAt: string;
  /** índice 0 = domingo ... 6 = sábado */
  hours: DayHours[];
  menu: MenuItem[];
  events: EventItem[];
};

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  espetinhos: 'Espetinhos (R$ 8 a R$ 10)',
  drinks: 'Drinks & Caipirinhas',
  cervejas: 'Cervejas & Doses',
  porcoes: 'Porções',
};

export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
