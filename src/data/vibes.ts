export type Vibe = {
  id: string;
  name: string;
  label: string;
  color: string;
  ink: string;
  track: string;
  artists: string[];
  mood: string;
  pairing: string;
};

export const VIBES: Vibe[] = [
  {
    id: 'cumbia',
    name: 'Cumbia Sound',
    label: 'CUMBIA',
    color: '#F5B700',
    ink: '#121212',
    track: 'Cumbia Sobre el Río — Celso Piña',
    artists: ['Celso Piña', 'Los Mirlos', 'Bomba Estéreo'],
    mood: 'Quadril solto, roda de dança no meio do salão e sotaque latino no ar.',
    pairing: 'Michelada Guadalupe',
  },
  {
    id: 'rap',
    name: 'Rap Nacional',
    label: 'RAP BR',
    color: '#D92B2B',
    ink: '#F8F6F0',
    track: 'Respeito É Pra Quem Tem — Sabotage',
    artists: ['Sabotage', 'Criolo', 'Racionais MCs', 'Emicida'],
    mood: 'Rima pesada no vinil e desafio na sinuca valendo rodada.',
    pairing: 'Cerveja 600ml Trincando',
  },
  {
    id: 'brasilidades',
    name: 'Brasilidades & Samba Rock',
    label: 'SAMBA ROCK',
    color: '#167A4B',
    ink: '#F8F6F0',
    track: 'Mas Que Nada — Jorge Ben Jor',
    artists: ['Jorge Ben Jor', 'Tim Maia', 'Seu Jorge', 'Bebeto'],
    mood: 'Samba rock no pé, sorriso no rosto e a mesa inteira cantando junto.',
    pairing: 'Caipirinha da Casa Guadalupe',
  },
];
