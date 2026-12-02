import { Agenda } from '../sections/Agenda';
import { Birthday } from '../sections/Birthday';
import { Collective } from '../sections/Collective';
import { Culture } from '../sections/Culture';
import { FloatingWhats } from '../sections/FloatingWhats';
import { Footer } from '../sections/Footer';
import { Header } from '../sections/Header';
import { Hero } from '../sections/Hero';
import { MenuSection } from '../sections/MenuSection';
import { Pillars } from '../sections/Pillars';

export default function Home() {
  return (
    <>
      <a href="#cardapio" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-ambar focus:px-4 focus:py-2 focus:text-carvao">
        Pular para o cardápio
      </a>
      <Header />
      <main>
        <Hero />
        <Pillars />
        <MenuSection />
        <Agenda />
        <Culture />
        <Collective />
        <Birthday />
      </main>
      <Footer />
      <FloatingWhats />
    </>
  );
}
