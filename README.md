# Guadalupe — Raíz y Razón

Landing page oficial do bar e espaço cultural **Guadalupe — Raíz y Razón**
(Rua Visconde do Rio Branco, 710 – Centro, Ribeirão Preto – SP).

Vite + React + TypeScript + Tailwind CSS + Framer Motion + Lucide React.
As ilustrações (logo, sol, anfitrião, vitrola, papel picado) são SVG feitos em código, e a mesa de sinuca é desenhada em Canvas. As fotos reais da casa ficam em `public/images/tour/` (`01.jpg` a `13.jpg`), com miniaturas para o fundo desfocado em `public/images/tour/blur/`.

O site é uma vitrine: não tem carrinho nem pedidos. O cardápio só mostra o que tem de bom e chama a pessoa pra colar no bar.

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
  data/tour.ts           # fotos e textos do tour "Vem conhecer a nossa casinha"
  lib/vip.ts             # Lista VIP: máscara de telefone, validação, CSV
  lib/hours.ts           # status "aberta agora" no fuso America/Sao_Paulo
  lib/store.tsx          # dados: localStorage > /data.json > padrão
  components/art/        # SVGs: Logo, SunFace, HostAvatar, Turntable, PoolTable
  sections/              # Header, Hero, Tour, Pillars, MenuSection, Agenda, Culture, Collective, Birthday, VipList, Footer, FloatingWhats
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

## Tour pela casa

A seção "Vem conhecer a nossa casinha" fica presa na tela enquanto a pessoa rola: as 13 fotos passam numa tira de filme 35mm com zoom lento (Ken Burns) e transição suave, e 5 cartões de fanzine acompanham cada parte da casa. Quem prefere clicar em vez de rolar usa as setas Anterior/Próxima e as bolinhas embaixo do filme (no celular, elas ficam por cima da base da foto). Para trocar fotos ou textos, edite `src/data/tour.ts` (o campo `from`/`to` de cada capítulo diz quais fotos ele cobre). Quem tem "reduzir movimento" ligado no celular vê uma galeria simples.

## Vitrola com som

A vitrola toca grooves de verdade, sintetizados ao vivo no navegador com a Web Audio API (`src/lib/groove.ts`). Não tem nenhum arquivo de áudio nem sample de terceiros, então é 100% livre de direitos:

- **Cumbia Sound** (96 BPM): "boom-chick", güira, cowbell, baixo dançante e órgão/teclado latino quente em Am | Dm | E7 | Am.
- **Rap Nacional** (90 BPM): boom bap com swing, baixo grave, Rhodes lo-fi em Cm9 | Fm9 | Abmaj9 | G7#9 e chiado de vinil.
- **Brasilidades & Samba Rock** (106 BPM): chimbal sincopado com swing, tamborim, baixo groovado e violão em Dm9 | G13 | Cmaj9 | A7(b13).

Ao dar Play rola o "drop" da agulha com um chiadinho de vinil. A troca de estilo é instantânea, o volume é lembrado no navegador e o equalizador lê o áudio real. O som só começa com um clique (regra dos navegadores) e pausa sozinho quando a aba fica escondida. No iPhone o áudio é liberado no próprio toque e toca mesmo com a chave do silencioso ligada (nas versões do iOS que suportam). As faixas citadas na vitrola (Celso Piña, Sabotage, Jorge Ben Jor) são indicações do que toca no vinil da casa: o site não reproduz essas músicas.

## Sinuca jogável

A mesa da seção "Som & Sinuca" é um minigame em Canvas com física 2D própria (`src/lib/pool.ts` para a física e `src/components/game/PoolGame.tsx` para o desenho e os controles):

- Com todas as bolas paradas, toque/clique na bola branca e arraste para trás: aparece a linha de mira pontilhada, a bola fantasma e o taco recuando conforme a força. Soltou, tacou.
- Colisão elástica entre bolas, rebote nas tabelas, atrito até parar e 6 caçapas. Sons sintetizados (tacada, batida, caçapa) em `src/lib/sfx.ts`, com botão de mudo.
- Bolas encaçapadas vão para a bandeja. Se a branca cair é falta: ela volta para a marca inicial.
- Modos **Solo (Treino)** (conta tacadas) e **2 Jogadores (Local)** (troca a vez quando o jogador erra ou faz falta, cada um com sua bandeja). **Arrumar Bolas** recomeça.
- Zerou a mesa: o anfitrião aparece com o convite para a mesa real e um botão para chamar a galera no WhatsApp.
- No celular a mesa fica em pé. A página só deixa de rolar quando o dedo começa na bola branca.

## Lista VIP

A pessoa preenche nome, WhatsApp, e-mail e interesses no site e depois toca em **Confirmar pelo Zap**, que manda os dados pro WhatsApp do bar.

> ⚠️ Como o site não tem servidor, a aba **Lista VIP & Divulgação** do admin só mostra quem se inscreveu **naquele navegador**. A forma de não perder ninguém é cadastrar no admin (botão *Adicionar inscrito*) quem confirmar pelo Zap. Os inscritos ficam só no `localStorage` e nunca entram no `data.json` público. Para receber inscrições automaticamente de qualquer celular, o próximo passo é um backend (ex.: Supabase ou um formulário tipo Formspree).

A mesma aba tem exportação CSV (abre direto no Excel) e um gerador de textos prontos para WhatsApp e e-mail: agenda da semana, evento especial, saldão do brechó, flash tattoo ou recado livre.

## Deploy

- **Vercel:** importe o repositório. Build `npm run build`, saída `dist`. O `vercel.json` faz `/admin` funcionar sem 404.
- **Hostinger:** rode `npm run build` e envie o **conteúdo** de `dist/` para `public_html/`. O `.htaccess` (copiado de `public/`) faz o fallback de SPA.

## Antes de ir pro ar, confira

- **Preços do cardápio**: os valores atuais são de referência. Ajuste pelo admin.
- **Instagram dos parceiros** (`@perolanegra.tattoo`, `@no.veneno`, `@gxarchives`): os links seguem o padrão `instagram.com/<usuario>`.
- **Datas dos eventos especiais** (Barminhada, Saldão, Festa de los Muertos): edite no admin.
- Domínio final: adicione `<link rel="canonical">` e `og:url` no `index.html` quando tiver o domínio.
