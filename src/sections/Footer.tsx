import { Car, Clock, MapPin, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/art/Logo';
import { InstagramIcon, WhatsAppIcon } from '../components/ui/BrandIcons';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LINKS, SITE } from '../config/site';
import { groupHours } from '../lib/hours';
import { useSiteData } from '../lib/store';
import { MESSAGES, waLink } from '../lib/whatsapp';

export function Footer() {
  const { data } = useSiteData();
  const hours = groupHours(data.hours);

  return (
    <footer className="border-t-4 border-verde bg-[#0C0C0C] pb-28 pt-16 sm:pb-16" aria-labelledby="rodape-titulo">
      <div className="container-g">
        <h2 id="rodape-titulo" className="sr-only">Endereço, horários e contato</h2>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Logo className="h-24 w-auto" />
            <p className="mt-4 max-w-sm font-marker text-lg text-giz/80">alegria & comida & cerveja — pra vc ser feliz com noix.</p>

            <div className="mt-8 space-y-6">
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-vermelho" aria-hidden="true" />
                <address className="not-italic">
                  <p className="font-semibold">Rua Visconde do Rio Branco, 710 – Centro</p>
                  <p className="text-giz/70">Ribeirão Preto – SP</p>
                </address>
              </div>
              <div className="flex gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ambar" aria-hidden="true" />
                <div>
                  <ul className="space-y-1">
                    {hours.map((h) => (
                      <li key={h.days}>
                        <span className="font-semibold">{h.days}:</span> <span className="text-giz/70">{h.time}</span>
                      </li>
                    ))}
                  </ul>
                  <StatusBadge className="mt-3" />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={waLink(MESSAGES.geral)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-verde-claro px-4 py-2.5 text-sm font-bold">
                  <WhatsAppIcon className="h-4 w-4" /> {SITE.whatsappDisplay}
                </a>
                <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-giz/25 px-4 py-2.5 text-sm font-bold hover:border-ambar hover:text-ambar">
                  <InstagramIcon className="h-4 w-4" /> {SITE.instagramHandle}
                </a>
              </div>
            </div>
          </div>

          <div>
            <div className="overflow-hidden rounded-2xl border border-giz/10 bg-lousa">
              <iframe
                title="Mapa do Guadalupe Raíz y Razón no Centro de Ribeirão Preto"
                src={LINKS.mapsEmbed}
                className="h-72 w-full grayscale-[40%] invert-[0.9] hue-rotate-180 sm:h-80"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <a href={LINKS.maps} target="_blank" rel="noopener noreferrer" className="btn-primary !text-lg">
                <Navigation className="h-5 w-5" /> Abrir no Google Maps
              </a>
              <a href={LINKS.uber} target="_blank" rel="noopener noreferrer" className="btn-ghost !text-lg">
                <Car className="h-5 w-5" /> Chamar Uber pra cá
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-giz/10 pt-6 text-xs text-giz/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Guadalupe — Raíz y Razón · Ribeirão Preto – SP · Beba com moderação.</p>
          <Link to="/admin" className="hover:text-giz/70">
            área do dono
          </Link>
        </div>
      </div>
    </footer>
  );
}
