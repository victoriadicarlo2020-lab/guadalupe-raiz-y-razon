export const SITE = {
  name: 'Guadalupe — Raíz y Razón',
  tagline: 'A casinha + amada de RP',
  slogan: 'alegria & comida & cerveja',
  address: 'Rua Visconde do Rio Branco, 710 – Centro, Ribeirão Preto – SP',
  addressShort: 'Rua Visconde do Rio Branco, 710',
  whatsapp: '5516991415984',
  whatsappDisplay: '(16) 99141-5984',
  instagramHandle: '@guadalupe.raizyrazon',
  instagramUrl: 'https://instagram.com/guadalupe.raizyrazon',
  timezone: 'America/Sao_Paulo',
  adminPassword: 'guadalupe710',
} as const;

const query = encodeURIComponent(
  'Guadalupe Raíz y Razón, Rua Visconde do Rio Branco, 710, Centro, Ribeirão Preto, SP',
);

export const LINKS = {
  maps: `https://www.google.com/maps/search/?api=1&query=${query}`,
  mapsEmbed: `https://www.google.com/maps?q=${query}&output=embed`,
  uber: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${query}&dropoff[nickname]=${encodeURIComponent('Guadalupe Raíz y Razón')}`,
};
