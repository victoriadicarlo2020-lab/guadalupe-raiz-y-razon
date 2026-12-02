import { AnimatePresence, motion } from 'framer-motion';
import { Check, Mail, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { HostAvatar } from '../components/art/HostAvatar';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { ZineTitle } from '../components/ui/ZineTitle';
import { INTERESTS, addSubscriber, isValidEmail, isValidPhone, maskPhone, vipWhatsMessage, type Interest } from '../lib/vip';
import { waLink } from '../lib/whatsapp';

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'interests' | 'consent', string>>;

const PERKS = [
  'Fica sabendo das festas antes de todo mundo',
  'Aviso do Saldão do No Veneno antes das araras esvaziarem',
  'Flash day do Pérola Negra direto no teu Zap',
];

export function VipList() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interests, setInterests] = useState<Interest[]>(['festas']);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<null | { name: string; message: string }>(null);

  const toggle = (id: Interest) => setInterests((cur) => (cur.includes(id) ? cur.filter((i) => i !== id) : [...cur, id]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (name.trim().length < 2) err.name = 'Como a gente te chama?';
    if (!isValidPhone(phone)) err.phone = 'Confere o número com DDD: (16) 99999-9999';
    if (!isValidEmail(email)) err.email = 'Esse e-mail parece incompleto';
    if (interests.length === 0) err.interests = 'Escolhe pelo menos um';
    if (!consent) err.consent = 'Precisa autorizar pra gente te mandar as novidades';
    setErrors(err);
    if (Object.keys(err).length) return;
    const data = { name, phone, email, interests };
    addSubscriber({ ...data, origin: 'site' });
    setDone({ name: name.trim().split(' ')[0], message: vipWhatsMessage(data) });
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <span className="mt-1 block text-xs font-semibold text-[#FF8C8C]" role="alert">
        {errors[k]}
      </span>
    ) : null;

  const field =
    'w-full rounded-xl border-2 border-giz/15 bg-carvao/80 px-4 py-3 text-base text-giz placeholder:text-giz/35 focus:border-ambar focus:outline-none';

  return (
    <section id="lista-vip" className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="vip-titulo">
      <div className="absolute inset-0 bg-gradient-to-b from-verde/0 via-verde/25 to-verde/0" aria-hidden="true" />
      <div className="container-g relative grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="section-kicker">pra quem é de casa</p>
          <h2 id="vip-titulo" className="sr-only">
            Entre pra Lista VIP da Casinha
          </h2>
          <ZineTitle as="p" text="Entre pra Lista VIP da Casinha" className="mt-3 text-3xl sm:text-4xl" />
          <p className="mt-6 max-w-lg text-lg text-giz/80">
            A casa tá sempre aprontando alguma. Deixa teu contato que eu mesmo te aviso — sem spam, só o que vale a pena sair de casa.
          </p>
          <ul className="mt-6 space-y-3">
            {PERKS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-giz/85">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-ambar" aria-hidden="true" /> {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: -1 }}
                className="lambe px-6 pb-7 pt-10 text-center"
                role="status"
              >
                <span className="tape -top-3 left-1/2 -translate-x-1/2" aria-hidden="true" />
                <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-verde-claro bg-ambar">
                  <HostAvatar headOnly interactive={false} className="h-full w-full" />
                </div>
                <p className="mt-4 font-marker text-2xl text-vermelho">Tá na lista, {done.name}! 🎉</p>
                <p className="mx-auto mt-2 max-w-sm font-medium text-carvao/80">
                  Agora manda a confirmação pelo Zap pra eu salvar teu contato aqui do meu lado — aí a novidade chega direitinho.
                </p>
                <a href={waLink(done.message)} target="_blank" rel="noopener noreferrer" className="btn-whats mt-5">
                  <WhatsAppIcon className="h-5 w-5" /> Confirmar pelo Zap
                </a>
                <button type="button" onClick={() => setDone(null)} className="mt-4 block w-full text-xs text-carvao/50 underline">
                  Inscrever outra pessoa
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={submit}
                noValidate
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-3xl border border-giz/10 bg-lousa/90 p-6 shadow-2xl sm:p-8"
              >
                <div className="space-y-4">
                  <label className="block">
                    <span className="mb-1 block text-sm font-bold">Nome</span>
                    <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Teu nome ou apelido" aria-invalid={!!errors.name} />
                    {err('name')}
                  </label>
                  <label className="block">
                    <span className="mb-1 flex items-center gap-1.5 text-sm font-bold">
                      <WhatsAppIcon className="h-4 w-4 text-[#3DDC84]" /> WhatsApp
                    </span>
                    <input
                      className={field}
                      value={phone}
                      onChange={(e) => setPhone(maskPhone(e.target.value))}
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="(16) 99999-9999"
                      aria-invalid={!!errors.phone}
                    />
                    {err('phone')}
                  </label>
                  <label className="block">
                    <span className="mb-1 flex items-center gap-1.5 text-sm font-bold">
                      <Mail className="h-4 w-4 text-ambar" /> E-mail
                    </span>
                    <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="voce@email.com" aria-invalid={!!errors.email} />
                    {err('email')}
                  </label>
                  <fieldset>
                    <legend className="mb-2 text-sm font-bold">Quero saber de</legend>
                    <div className="flex flex-wrap gap-2">
                      {INTERESTS.map((i) => {
                        const on = interests.includes(i.id);
                        return (
                          <label
                            key={i.id}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition ${
                              on ? 'border-ambar bg-ambar text-carvao' : 'border-giz/20 text-giz/80 hover:border-ambar'
                            }`}
                          >
                            <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(i.id)} />
                            {on ? <Check className="h-4 w-4" /> : <span aria-hidden="true">{i.emoji}</span>}
                            {i.label}
                          </label>
                        );
                      })}
                    </div>
                    {err('interests')}
                  </fieldset>
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-giz/70">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#F5B700]" />
                    Topo receber novidades do Guadalupe por WhatsApp e e-mail. Posso sair da lista quando quiser.
                  </label>
                  {err('consent')}
                </div>
                <button type="submit" className="btn-primary mt-6 w-full">
                  Bota meu nome na lista ⭐
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
