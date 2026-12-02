const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(value: number): string {
  return brl.format(value);
}

export function formatPrice(price: number, priceMax?: number): string {
  if (priceMax && priceMax > price) return `${formatBRL(price)} a ${formatBRL(priceMax)}`;
  return formatBRL(price);
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
