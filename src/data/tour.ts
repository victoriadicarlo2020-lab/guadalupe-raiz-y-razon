export type TourPhoto = { src: string; alt: string };

export type TourChapter = {
  title: string;
  text: string;
  /** índices (0-based) da primeira e da última foto do capítulo */
  from: number;
  to: number;
  links?: { label: string; href: string }[];
};

export const TOUR_PHOTOS: TourPhoto[] = [
  { src: '/images/tour/01.jpg', alt: 'Placa do Guadalupe Raíz y Razón no muro externo, com colagem “Vem conhecer a nossa casinha”' },
  { src: '/images/tour/02.jpg', alt: 'Entrada do 1º andar com a mesa de sinuca ao fundo' },
  { src: '/images/tour/03.jpg', alt: '1º andar: mesa de sinuca de pano vermelho e paredes cheias de quadros' },
  { src: '/images/tour/04.jpg', alt: '1º andar: sinuca, espelho antigo e decoração de boteco' },
  { src: '/images/tour/05.jpg', alt: '1º andar: parede com cartazes de cinema e telefone antigo' },
  { src: '/images/tour/06.jpg', alt: 'Studio Pérola Negra: sala de tatuagem com luz neon rosa' },
  { src: '/images/tour/07.jpg', alt: 'Studio Pérola Negra: tatuador trabalhando sob luz neon rosa' },
  { src: '/images/tour/08.jpg', alt: '2º andar: porta do estúdio de tatuagem' },
  { src: '/images/tour/09.jpg', alt: '2º andar: corredor com pintura de Nossa Senhora de Guadalupe' },
  { src: '/images/tour/10.jpg', alt: 'Brechó No Veneno: araras cheias de roupas garimpadas' },
  { src: '/images/tour/11.jpg', alt: 'Brechó No Veneno: araras coloridas e logo do brechó' },
  { src: '/images/tour/12.jpg', alt: 'Porta do estúdio de fotografia GX' },
  { src: '/images/tour/13.jpg', alt: 'Obra de arte colorida exposta no 2º andar' },
];

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    title: 'ARTE DE RUA & IDENTIDADE',
    text: 'Os murais coloridos na Rua Visconde do Rio Branco, 710. Se viu a placa verde, chegou.',
    from: 0,
    to: 0,
  },
  {
    title: 'VEM CONHECER A NOSSA CASINHA',
    text: 'Portas abertas para a resenha mais amada de RP. Entra, que a casa é tua.',
    from: 1,
    to: 1,
  },
  {
    title: '1º ANDAR: SINUCA, BREJA & SOM',
    text: 'Mesa de pano vermelho, espetinho na brasa, quadros de cinema na parede e discotecagem em vinil.',
    from: 2,
    to: 4,
  },
  {
    title: '2º ANDAR: STUDIO PÉROLA NEGRA',
    text: 'Sobe a escada: arte na pele sob luz neon, flash tattoo e muito estilo.',
    from: 5,
    to: 9,
    links: [{ label: '@perolanegra.tattoo', href: 'https://instagram.com/perolanegra.tattoo' }],
  },
  {
    title: 'BRECHÓ NO VENENO & COLETIVO',
    text: 'Araras de garimpo, peças com história e os super saldões. E a memória da cena registrada pelo GX.',
    from: 10,
    to: 12,
    links: [
      { label: '@no.veneno', href: 'https://instagram.com/no.veneno' },
      { label: '@gxarchives', href: 'https://instagram.com/gxarchives' },
    ],
  },
];
