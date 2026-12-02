# Guadalupe — Raíz y Razón

Landing page oficial do bar e espaço cultural **Guadalupe — Raíz y Razón**
(Rua Visconde do Rio Branco, 710 – Centro, Ribeirão Preto – SP).

Vite + React + TypeScript + Tailwind CSS + Framer Motion + Lucide React.
Todas as ilustrações (logo, sol, anfitrião, vitrola, mesa de sinuca, papel picado) são SVG feitos em código. Não tem nenhuma imagem externa.

## Rodar

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera a pasta dist/
npm run preview   # testa o build
```

## Estrutura

```
src/
  config/site.ts         # WhatsApp, Instagram, endereço, senha do admin
  data/defaults.ts       # cardápio, agenda e horários padrão
  data/vibes.ts          # vibes da vitrola (cumbia, rap, samba rock)
  lib/hours.ts           # status "aberta agora" no fuso America/Sao_Paulo
  lib/store.tsx          # dados: localStorage > /data.json > padrão
  components/art/        # SVGs: Logo, SunFace, HostAvatar, Turntable, PoolTable
  sections/              # Header, Hero, Pillars, MenuSection, Agenda, Culture, Collective, Birthday, Footer, FloatingWhats
  pages/Admin.tsx        # painel /admin
```

## Painel `/admin`

Senha padrão: `guadalupe710` (dá pra trocar em `src/config/site.ts`).

No painel, o dono edita **cardápio** (preço, faixa de preço, "Pedida do Dono", disponível hoje), **agenda** (dias da semana e eventos especiais, cor do cartaz, mensagem do Zap) e **horários**, que alimentam o selo "ABERTA AGORA".

### Como as alterações chegam em todo mundo

O botão **Salvar alterações** grava no `localStorage`, ou seja, **só no navegador de quem salvou**. Serve pra conferir como ficou.

Para publicar para todos os clientes:

1. No admin, aba **Publicar / Backup** → **Baixar data.json**.
2. **Hostinger:** no Gerenciador de Arquivos, envie o `data.json` para `public_html/`, substituindo o antigo.
3. **Vercel:** coloque o `data.json` em `public/` e faça um novo deploy.

O site sempre tenta carregar `/data.json`. Se o arquivo não existir, usa os dados padrão de `src/data/defaults.ts`.

> ⚠️ A senha do admin fica no código do navegador, então ela só impede o acesso casual. O painel não guarda nada no servidor: quem publica de verdade é quem sobe o `data.json`. Se um dia precisar de login real ou de edição online direta, o próximo passo é um backend (ex.: Supabase/Firebase).

## Deploy

- **Vercel:** importe o repositório. Build `npm run build`, saída `dist`. O `vercel.json` faz `/admin` funcionar sem 404.
- **Hostinger:** rode `npm run build` e envie o **conteúdo** de `dist/` para `public_html/`. O `.htaccess` (copiado de `public/`) faz o fallback de SPA.

## Antes de ir pro ar, confira

- **Preços do cardápio**: os valores atuais são de referência. Ajuste pelo admin.
- **Instagram dos parceiros** (`@perolanegra.tattoo`, `@no.veneno`, `@gxarchives`): os links seguem o padrão `instagram.com/<usuario>`.
- **Datas dos eventos especiais** (Barminhada, Saldão, Festa de los Muertos): edite no admin.
- Domínio final: adicione `<link rel="canonical">` e `og:url` no `index.html` quando tiver o domínio.
