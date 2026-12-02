import { SITE } from '../config/site';

export function waLink(message?: string, phone: string = SITE.whatsapp): string {
  const base = `https://wa.me/${phone}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Link que abre o WhatsApp pra escolher contato, grupo ou lista de transmissão. */
export function waShareLink(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export const MESSAGES = {
  geral: 'Salve, Guadalupe! Vim pelo site e queria trocar uma ideia 🍻',
  reserva: 'Salve, Guadalupe! Quero reservar uma mesa / comemorar meu aniversário aí na casinha 🎉',
  sinuca: 'Salve! Tô colando pra um desafio na sinuca valendo rodada 🎱',
};
