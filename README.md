# 🎮 Overlays da Live

Site que gera e controla overlays para a live (OBS → Browser Source), com painel que funciona no PC e no celular.

**Site:** https://forkxx.github.io/overlay/

## O que tem

| Overlay | O que faz |
|---|---|
| 🏆 Placar | Dois times com nome, cor e pontos; inverter lados; título (MD3, Final...) |
| ⏸️ Já volto | Tela cheia ou banner com mensagens prontas (JÁ VOLTO, INTERVALO...) e contagem "volto em X min" |
| ⏱️ Timer | Contagem regressiva ou cronômetro, com texto ao terminar e posição na tela |
| ✨ Todos juntos | Uma única fonte no OBS com todos os overlays |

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

1. Abra o painel no PC → aba **🔗 Links**.
2. No OBS: **Fontes → + → Navegador**, cole o link do overlay, largura **1920**, altura **1080**.
3. Escaneie o QR code com o celular para abrir o mesmo painel lá.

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
