import type { SiteData } from './types';

/**
 * Dados padrão da casa. O painel /admin sobrescreve isso sem mexer em código.
 * Os preços abaixo são de referência: confira e ajuste no /admin.
 */
export const DEFAULT_DATA: SiteData = {
  version: 1,
  updatedAt: '2026-12-02T00:00:00.000Z',
  hours: [
    { open: false, from: '18:00', to: '00:00' }, // domingo
    { open: false, from: '18:00', to: '00:00' }, // segunda
    { open: true, from: '18:00', to: '00:00' }, // terça
    { open: true, from: '18:00', to: '00:00' }, // quarta
    { open: true, from: '18:00', to: '01:00' }, // quinta
    { open: true, from: '18:00', to: '01:00' }, // sexta
    { open: true, from: '18:00', to: '01:00' }, // sábado
  ],
  menu: [
    // Espetinhos
    { id: 'esp-carne', name: 'Espetinho de Carne', description: 'Contra-filé temperado na casa, direto da brasa.', category: 'espetinhos', price: 10, featured: true, available: true },
    { id: 'esp-frango', name: 'Espetinho de Frango', description: 'Suculento, com aquele toque de alho.', category: 'espetinhos', price: 8, featured: false, available: true },
    { id: 'esp-kafta', name: 'Espetinho de Kafta', description: 'Carne moída temperada com hortelã e especiarias.', category: 'espetinhos', price: 9, featured: true, available: true },
    { id: 'esp-queijo', name: 'Espetinho de Queijo Coalho', description: 'Douradinho por fora, puxa-puxa por dentro.', category: 'espetinhos', price: 9, featured: true, available: true },
    { id: 'esp-linguica', name: 'Espetinho de Linguiça Toscana', description: 'Clássico de boteco que nunca falha.', category: 'espetinhos', price: 8, featured: false, available: true },
    { id: 'esp-coracao', name: 'Espetinho de Coração', description: 'Pra quem é raiz de verdade.', category: 'espetinhos', price: 9, featured: false, available: true },
    { id: 'esp-medalhao', name: 'Medalhão de Frango com Bacon', description: 'Frango envolvido no bacon. Precisa falar mais?', category: 'espetinhos', price: 10, featured: false, available: true },
    // Drinks
    { id: 'drk-caipi-casa', name: 'Caipirinha da Casa Guadalupe', description: 'A receita secreta do balcão. Pergunta a fruta do dia.', category: 'drinks', price: 18, featured: true, available: true },
    { id: 'drk-caipi-limao', name: 'Caipirinha de Limão (Cachaça)', description: 'Limão, açúcar, gelo e cachaça boa. Simples e perfeita.', category: 'drinks', price: 15, featured: false, available: true },
    { id: 'drk-caipiroska', name: 'Caipiroska', description: 'Com vodka, na fruta que você escolher.', category: 'drinks', price: 18, featured: false, available: true },
    { id: 'drk-gin', name: 'Gin Tônica', description: 'Gin, tônica e especiarias. Refrescante.', category: 'drinks', price: 25, featured: false, available: true },
    { id: 'drk-michelada', name: 'Michelada Guadalupe', description: 'Breja, limão, sal na borda e o tempero da casa. Viva México!', category: 'drinks', price: 20, featured: false, available: true },
    // Cervejas & doses
    { id: 'cer-600', name: 'Cerveja 600ml Trincando', description: 'Estupidamente gelada, do jeito que tem que ser.', category: 'cervejas', price: 15, featured: true, available: true },
    { id: 'cer-long', name: 'Long Neck', description: 'Pergunta as marcas do dia no balcão.', category: 'cervejas', price: 10, featured: false, available: true },
    { id: 'dose-jack', name: "Dose Jack Daniel's", description: 'Puro ou com gelo. Clássico.', category: 'cervejas', price: 20, featured: true, available: true },
    { id: 'dose-cachaca', name: 'Dose de Cachaça Mineira', description: 'Pra brindar à resenha.', category: 'cervejas', price: 8, featured: false, available: true },
    { id: 'dose-tequila', name: 'Shot de Tequila', description: 'Sal, limão e coragem.', category: 'cervejas', price: 12, featured: false, available: true },
    // Porções
    { id: 'por-batata', name: 'Porção de Batata Frita', description: 'Sequinha e crocante.', category: 'porcoes', price: 28, featured: false, available: true },
    { id: 'por-mandioca', name: 'Porção de Mandioca Frita', description: 'Macia por dentro, crocante por fora.', category: 'porcoes', price: 28, featured: false, available: true },
    { id: 'por-calabresa', name: 'Calabresa Acebolada', description: 'A rainha das mesas de boteco.', category: 'porcoes', price: 35, featured: true, available: true },
    { id: 'por-torresmo', name: 'Torresmo Pururuca', description: 'Estalando. Acompanha limão.', category: 'porcoes', price: 32, featured: false, available: true },
    { id: 'por-pastel', name: 'Pastelzinho (6 un.)', description: 'Carne ou queijo, pra dividir (ou não).', category: 'porcoes', price: 30, featured: false, available: true },
  ],
  events: [
    { id: 'ev-ter', kind: 'semanal', when: 'TERÇA', tag: '#TERÇOU', title: 'Abre a semana com noix', description: 'Breja trincando, sinuca liberada e vinil no talo pra começar a semana do jeito certo.', time: '18h às 00h', color: 'verde' },
    { id: 'ev-qua', kind: 'semanal', when: 'QUARTA', tag: '#QUARTOU', title: 'Meio de semana, meio de resenha', description: 'Desafio na sinuca valendo rodada. Quem perde paga a próxima!', time: '18h às 00h', color: 'ambar' },
    { id: 'ev-qui', kind: 'semanal', when: 'QUINTA', tag: '#QUINTOU', title: 'Noite de Vinil', description: 'Discotecagem só no bolachão: cumbia, rap nacional e brasilidades do acervo da casa.', time: '18h à 01h', color: 'terracota' },
    { id: 'ev-sex', kind: 'semanal', when: 'SEXTA', tag: 'SEXTOU', title: 'Sextou no Guadalupe', description: 'Casa cheia, espetinho saindo da brasa e a caipirinha da casa rodando a mesa.', time: '18h à 01h', color: 'vermelho' },
    { id: 'ev-sab', kind: 'semanal', when: 'SÁBADO', tag: 'SÁBADO DE RESENHA', title: 'Sábado de Resenha', description: 'O dia oficial de comemorar. Aniversário? Chama no Zap que a gente separa o espaço.', time: '18h à 01h', color: 'giz' },
    { id: 'ev-barminhada', kind: 'especial', when: 'EM BREVE', tag: 'ESPECIAL', title: 'Barminhada', description: 'O rolê que caminha pelo Centro e termina, claro, aqui na casinha. Fica de olho no Insta!', time: 'Data no Insta', color: 'ambar' },
    { id: 'ev-saldao', kind: 'especial', when: '2º ANDAR', tag: 'ESPECIAL', title: 'Saldão do Brechó No Veneno', description: 'Garimpo com preço de banana no 2º andar. Chega cedo que as melhores peças voam.', time: 'A partir das 18h', color: 'verde' },
    { id: 'ev-muertos', kind: 'especial', when: 'NOVEMBRO', tag: 'TRADIÇÃO', title: 'Festa de los Muertos', description: 'Nossa homenagem às raízes: decoração, cumbia, maquiagem e muita celebração da vida.', time: 'Anual', color: 'vermelho' },
  ],
};
