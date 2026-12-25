# 🎮 Overlays da Live

Site que gera e controla overlays para a live (OBS → Browser Source), com painel que funciona no PC e no celular.

**Site:** https://forkxx.github.io/overlay/

## O que tem

| Overlay | O que faz |
|---|---|
| Placar | Dois times com nome, cor e pontos; inverter lados; título (MD3, Final...) |
| Já volto | Tela cheia ou banner com mensagens prontas, contagem "volto em X min", nome do canal, logo, redes no rodapé e a música do Tocando agora |
| Timer | Contagem regressiva ou cronômetro, com texto ao terminar e posição livre na tela |
| Versus | Tela cheia de apresentação do confronto (usa os times do Placar ou nomes próprios, sigla ou logo) |
| Contador | Vários contadores (mortes, kills, vitórias...) com +1 / −1 pelo celular |
| Desafios | Checklist de metas da live, com barra de progresso |
| Tocando agora | Música e artista num cartão, com capa opcional |
| Redes | Suas redes trocando sozinhas (ou todas juntas) num canto |
| Apoio | Patrocinadores ou parceiros trocando sozinhos, com frase ou cupom |
| Tabela | Classificação de grupo/liga, ordenada pelos pontos, com classificados destacados |
| Chave | Chave de eliminatória de 2 a 32 jogadores, com ou sem losers bracket (dupla eliminação); o vencedor avança sozinho e, se quiser, a raça do Warcraft III aparece antes do nome; 8 fundos de pontinhos para escolher no painel |
| Bolão | O chat aposta pontos de mentira em quem vai vencer (`!palpite azul 200`), com barra ao vivo e ranking do mês |
| Fila | Quem quer jogar com você digita `!jogar` no chat; mostra quem joga agora e os próximos, com raça e pontuação |
| Sorteio | Roleta que gira e para num nome da lista |
| Encerramento | Tela final com destaques da live e a data da próxima |
| Transição | Faixa com seu nome/logo que varre a tela ao trocar de cena |
| **Todos juntos** | **Uma única fonte no OBS com todos os overlays** (recomendado) |

## Como funciona

```
 Celular / PC (painel)  ──►  Firebase Realtime Database  ──►  OBS (páginas de overlay)
```

- **Painel**: `https://forkxx.github.io/overlay/` — você mexe aqui.
- **Overlays**: `.../#/overlay/<nome>?sala=<código>` — fundo transparente, vão no OBS.
- **Sala**: um código aleatório que liga o painel aos overlays. Funciona como senha: não mostre o link do painel na live.

Sem Firebase configurado o site roda em **modo local**: o painel só controla overlays abertos no mesmo navegador
(ex.: painel como *Dock* personalizado dentro do OBS). Para usar pelo celular, configure o Firebase abaixo.

## Configurar o Firebase (uma vez só, ~5 min, grátis)

1. Acesse https://console.firebase.google.com e clique em **Criar um projeto** (pode desativar o Google Analytics).
2. No menu lateral: **Criação → Realtime Database → Criar banco de dados**.
   Escolha a localização (ex.: `us-central1`) e **Iniciar no modo bloqueado**.
3. Na aba **Regras** do Realtime Database, apague tudo, cole o conteúdo de [`database.rules.json`](database.rules.json) e clique em **Publicar**.
4. Volte na **Visão geral do projeto** (⚙️ → Configurações do projeto) → em "Seus apps" clique no ícone **`</>`** (Web),
   dê um nome (ex.: `overlay`) e registre. **Não** precisa ativar o Hosting.
5. Copie o bloco `const firebaseConfig = { ... }` que aparece. Confira se ele tem a linha `databaseURL`
   (se não tiver, recarregue a página de configurações depois de criar o banco do passo 2).
6. No GitHub: **[Settings → Secrets and variables → Actions → aba Variables](https://github.com/forkxx/overlay/settings/variables/actions) → New repository variable**
   - Name: `FIREBASE_CONFIG`
   - Value: cole o bloco copiado (pode colar do jeito que veio)
7. Em **[Actions](https://github.com/forkxx/overlay/actions)** → "Deploy no GitHub Pages" → **Run workflow**.
   Em ~1 min o painel mostra **● Online**.

> A `apiKey` do Firebase não é secreta (ela vai para o navegador de qualquer forma). Quem protege os dados são as regras do passo 3 e o código da sala.

## Usar na live

O jeito mais simples é usar **uma fonte só** no OBS com todos os overlays juntos e ligar/desligar cada um pelo painel:

1. Abra o painel no PC → aba **Links** → copie o link do quadro **Uma fonte só no OBS**
   (`.../#/overlay/tudo?sala=<código>`).
2. No OBS: **Fontes → + → Navegador**, cole o link, largura **1920**, altura **1080**.
   Deixe essa fonte por cima das outras (câmera, jogo). Se usar várias cenas, adicione a mesma fonte em todas
   (no OBS: **Adicionar → Fonte existente**).
3. Escaneie o QR code com o celular para abrir o mesmo painel lá.
4. Mostre e esconda cada overlay pelo painel. Overlay oculto não aparece na live.

Os links separados de cada overlay continuam funcionando (aba **Links → Links separados**), caso queira um overlay
só numa cena ou numa ordem de camadas diferente.

Dicas do painel:

- **Prévia ao vivo**: no topo de cada aba aparece uma miniatura 16:9 igual ao que está no OBS. Se o overlay
  estiver oculto, a prévia fica apagada. "Todos juntos" mostra todos os overlays na mesma tela.
- **Posição**: nos overlays de canto, toque ou arraste na grade. A borda tracejada é a margem segura,
  o ímã gruda na grade e os outros overlays aparecem apagados para não ficar um em cima do outro.
- **Botões**: a primeira aba tem botões grandes (pontos do placar, já volto, timer, transição, sorteio,
  contadores, mostrar/esconder telas e **Esconder tudo**) para usar o celular como um Stream Deck.
- **Transição**: com a fonte única ela já fica por cima de tudo; com links separados, deixe a fonte da transição por cima de todas no OBS, aperte o botão e troque de cena
  quando a faixa cobrir a tela.

## Novidades do painel

- **Menu por grupos com busca**: no PC fica numa barra lateral; no celular, uma barra fixa embaixo com Botões,
  seus favoritos e Menu. Em **Editar menu**, a ★ fixa nos favoritos e o olho tira do menu o que você não usa.
- **Painel de PC**: em telas largas, menu à esquerda, controles no meio e prévia grande à direita.
- **Modo ensaio** (botão no topo): as mudanças ficam num rascunho e só vão ao ar ao apertar **Publicar no ar**.
  Botões rápidos, atalhos e Stream Deck continuam indo direto.
- **Arrastar para reordenar**: segure a alça ⋮⋮ nas listas (redes, desafios, apoio, contadores, times).
- **Times**: cadastre nome, sigla, cor e logo uma vez e escolha na lista no Placar, Versus, Tabela e Chave.
- **Confirmação**: o celular vibra ao tocar e os botões grandes mostram "✓ chegou no OBS". O topo mostra quantos OBS estão conectados.
- **Atalhos de teclado** (PC): `1`/`2` ponto, `Shift+1`/`Shift+2` tira ponto, `B` já volto, `T` timer, `S` sorteio,
  `X` transição, `P` placar, `V` versus, `H` esconder tudo, `?` mostra a lista.
- **Automações**: regras como "quando o timer zerar, mostrar o Já volto" ou "a cada 15 min, mostrar Redes por 20 s".
  Quem executa é o OBS (um overlay aberto nele); sem OBS, o painel aberto assume.
- **Visual**: temas prontos (Padrão, eSports, Neon, Clean, Retrô) para todos os overlays.
- **Tamanho, transparência e posição**: em cada overlay, controles de tamanho (20–200%, com botões prontos de 25% a 125%), opacidade e deslocamento.
- **Tamanho pelo link do OBS**: `&tamanho=60` deixa todos os overlays da fonte a 60%; `&tamanho=placar:50,apoio:70` muda um por um. Vale por cima do painel.

## Stream Deck

Cada botão do Stream Deck manda um comando para a sala pelo Firebase, e o overlay aberto no OBS executa.

1. No app do Stream Deck, abra a **Marketplace** e instale o plugin grátis **API Ninja** (BarRaider).
2. Arraste a ação **API Ninja** para um botão.
3. No painel, aba **Stream Deck**, escolha a ação e copie o **endereço** e o **corpo**. No plugin: método **POST**,
   cole o endereço, tipo de conteúdo `application/json` e cole o corpo.
4. Use **Testar este comando agora** no painel para conferir.

Precisa do Firebase configurado e do OBS aberto com um overlay da sala. Comandos com mais de 30 s de atraso são ignorados.
Também há um **link de ação** por botão (`#/acao/<id>?sala=...`) para atalhos do celular, Touch Portal ou Companion.

## Bolão do chat

Os espectadores apostam pontos de mentira pelo chat e você controla tudo pela aba **Bolão** do painel, no celular ou no PC:
**Abrir palpites → Fechar palpites → tocar em quem venceu**. Cada um começa o mês com 1.000 pontos.

- Quem acerta recebe de volta o que apostou e divide os pontos do outro lado, na proporção do que arriscou (a zebra paga mais).
- Quem erra perde o que apostou, mas nunca fica com menos de 10% do saldo inicial. Se só um lado recebeu palpites, ninguém ganha nem perde.
- O ranking recomeça sozinho a cada mês. Errou o vencedor? **Desfazer** devolve os pontos.
- A mesma pessoa na Twitch, no YouTube e no Kick conta como três, uma por plataforma.
- **Pôr palpites de teste** mostra o overlay funcionando sem live (não entra no ranking).

Quem lê o chat é a fonte do OBS, então ela precisa estar aberta no PC da live:

- **Twitch**: digite o nome do canal na aba Bolão. Não precisa de senha nem de programa.
- **YouTube e Kick**: instale o [Streamer.bot](https://streamer.bot) (grátis, Windows) no mesmo PC e entre com as duas contas em **Platforms**.
  No Kick, ligue também a conta no site do Streamer.bot ([passo a passo](https://docs.streamer.bot/guide/platforms/kick)).
  Em **Servers/Clients → WebSocket Server**, confira se está ligado em `127.0.0.1:8080`, sem senha. Depois ligue
  "YouTube e Kick, pelo Streamer.bot" na aba Bolão. Se abrir o overlay no Chrome em vez do OBS, aceite o pedido de acesso à rede local.

As regras ficam em `src/modules/bolao/logic.ts`; `npm test` confere as contas.

## Fila para jogar

Quem quer jogar com você entra na fila pelo chat (Twitch, YouTube e Kick, com a mesma leitura do Bolão). Na aba **Fila**:
**Abrir a fila → Chamar o próximo**. Se a pessoa não apareceu, **pular** manda ela para o fim e já chama a seguinte.

- `!jogar` entra com o nome do chat; `!jogar nick` entra com o nick do jogo; `!sair` sai. Escrever de novo corrige os dados sem perder o lugar.
- **Raça e pontuação** vêm dos dados públicos do [Top BR](https://forkxx.github.io/top-br/) (Warcraft III, Age of Mythology, Age of Empires II e IV, StarCraft II).
  Se houver dois jogadores com o mesmo nick, use a BattleTag inteira (`!jogar Nome#1234`).
- Quem não está no Top BR pode dizer: `!jogar nick orc 1500`. A pontuação aparece com `~` e a tela mostra o nome do chat,
  para ninguém escrever qualquer coisa na sua live; o nick fica só no painel.
- "Chamar o próximo" também está nos **Botões** e no **Stream Deck**.

## Instalar como app no celular

No rodapé do painel tem o botão **📲 Instalar app no celular**. No Android (Chrome) ele instala direto;
no iPhone mostra o passo a passo (Safari → Compartilhar → Adicionar à Tela de Início).
Abra o painel pelo QR code antes de instalar, para o app já abrir na sua sala.

Os ícones são provisórios: para trocar a logo, substitua os arquivos em `public/icons/` mantendo os mesmos nomes
(`icon-192.png`, `icon-512.png`, `maskable-512.png` com margem de segurança, `apple-touch-icon.png` 180x180, `favicon.png`).

## Rodar no seu PC (desenvolvimento)

```bash
npm install
npm run dev
```

## Adicionar um overlay novo

Cada overlay é um módulo em `src/modules/<nome>/` com 3 partes:

- `index.ts` — os dados (`defaults`) e o registro do módulo
- `Control.tsx` — os controles que aparecem no painel
- `Overlay.tsx` — o visual que aparece no OBS

Depois é só adicionar o módulo em `src/modules/registry.ts`. Ele ganha aba no painel e link para o OBS automaticamente.

Ideias para os próximos: picks & bans, estatísticas da ranked, alertas, enquetes, lower thirds.
