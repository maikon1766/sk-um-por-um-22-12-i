# 🧬 Receita para recriar: SK Um por Um

_Gerada sem IA, lendo 43 arquivo(s). Serve para remontar este app como HTML modular — com qualquer IA, um arquivo por vez._

## 1. O que é

- **Nome:** SK Um por Um
- **Partes de código:** 17 (2 tela, 14 logica, 0 servidor, 0 dados, 1 estilo)
- **Tem servidor (rotas /api):** não — dá para ser só HTML
- **Peças de fora (bibliotecas):** react, react-dom

## 2. Estrutura modular proposta

```
index.html            ← a página; chama os módulos NA ORDEM
css/app.css           ← o visual
js/00-core.js         ← a "locomotiva": cria window.APP (registrar, guardar, avisar)
js/10-base.js         ← logica (era js/00-base.js)
js/15-projeto.js      ← 10-projeto (era js/10-projeto.js)
js/20-mapa.js         ← logica (era js/20-mapa.js)
js/25-fatiar.js       ← 30-fatiar (era js/30-fatiar.js)
js/30-ia.js           ← logica (era js/40-ia.js)
js/35-voz-kit.js      ← 41-voz-kit — o servidorzinho de voz Francisco (voz-francisco.py) em ba (era js/41-voz-kit.js)
js/40-rascunho.js     ← 45-rascunho (20/12-G) · 📝 RASCUNHO — montar uma VERSÃO NOVA, arquivo  (era js/45-rascunho.js)
js/45-molde.js        ← 46-molde (20/12-H) · 🧱 o MOLDE MODULAR SK (jeito do Caça-Bug): index  (era js/46-molde.js)
js/50-nuvem.js        ← 47-nuvem (22/12-I) · ☁️ BACKUP DE TUDO + GITHUB 💾 Backup completo: co (era js/47-nuvem.js)
js/55-converter.js    ← 50-converter (era js/50-converter.js)
js/60-previa-viva.js  ← previa-viva (era js/55-previa-viva.js)
js/65-previa.js       ← 60-previa (era js/60-previa.js)
js/70-terminal.js     ← 70-terminal (era js/70-terminal.js)
js/75-hub.js          ← SK-Um-por-Um-22-12-I — SK-Um-por-Um-22-12-I (era hub.html)
js/80-inicio.js       ← SK Um por Um (era index.html)
js/99-app.js          ← o último: monta a tela com o que embarcou
```

## 3. As partes, uma por uma

| # | Era | Vira | Tipo | O que faz | Usa |
|---|---|---|---|---|---|
| 1 | `js/00-base.js` | `js/10-base.js` | logica | abrirDB | — |
| 2 | `js/10-projeto.js` | `js/15-projeto.js` | logica | 10-projeto | — |
| 3 | `js/20-mapa.js` | `js/20-mapa.js` | logica | dir, juntarCaminho, achar, resolver | — |
| 4 | `js/30-fatiar.js` | `js/25-fatiar.js` | logica | 30-fatiar | — |
| 5 | `js/40-ia.js` | `js/30-ia.js` | logica | detectarProv, cfg, salvarCfg, tkn | — |
| 6 | `js/41-voz-kit.js` | `js/35-voz-kit.js` | logica | 41-voz-kit — o servidorzinho de voz Francisco (voz-francisco.py) em base64, gravado no Ter | — |
| 7 | `js/45-rascunho.js` | `js/40-rascunho.js` | logica | 45-rascunho (20/12-G) · 📝 RASCUNHO — montar uma VERSÃO NOVA, arquivo por arquivo, com a I | — |
| 8 | `js/46-molde.js` | `js/45-molde.js` | logica | 46-molde (20/12-H) · 🧱 o MOLDE MODULAR SK (jeito do Caça-Bug): index + núcleo APP + impor | — |
| 9 | `js/47-nuvem.js` | `js/50-nuvem.js` | logica | 47-nuvem (22/12-I) · ☁️ BACKUP DE TUDO + GITHUB 💾 Backup completo: conversas, 🧠 cérebro, | — |
| 10 | `js/50-converter.js` | `js/55-converter.js` | logica | 50-converter | — |
| 11 | `js/55-previa-viva.js` | `js/60-previa-viva.js` | logica | previa-viva | — |
| 12 | `js/60-previa.js` | `js/65-previa.js` | logica | 60-previa | , main.jsx |
| 13 | `js/70-terminal.js` | `js/70-terminal.js` | logica | 70-terminal | — |
| 14 | `js/99-app.js` | css/app.css | logica | pinta | — |
| 15 | `hub.html` | `js/75-hub.js` | tela | SK-Um-por-Um-22-12-I — SK-Um-por-Um-22-12-I | hub.webmanifest, favicon.ico, icon.svg, apple-touch-icon.png |
| 16 | `css/app.css` | css/app.css | estilo | SK Um por Um 20/12-E — estilos (antes estavam dentro do HTML) | — |
| 17 | `index.html` | `js/80-inicio.js` | tela | SK Um por Um | app.css, manifest.json, favicon.ico, icon.svg |

## 4. Montar passo a passo (cada bloco é um pedido pronto: 📋 Copiar → colar na IA)

### Passo 0 — combinar as regras com a IA

```text
Vamos recriar o app "SK Um por Um" como HTML MODULAR, que abre pelo index.html, sem servidor e sem nada da Replit.
Regras: (1) index.html chama os arquivos js/ na ordem, antes do </body>; (2) js/00-core.js cria window.APP com APP.registrar(modulo), APP.guardar(chave, valor) em IndexedDB/localStorage e APP.avisar(texto); (3) cada arquivo js/NN-nome.js cuida de UM assunto, começa com (function (APP) { e termina com })(window.APP); (4) js/99-app.js vem por último e monta a tela com os módulos registrados; (5) textos em português do Brasil.
Vou pedir UM arquivo por vez. Responda só com o arquivo completo, sem cortar nada. Primeiro: crie index.html, css/app.css e js/00-core.js.
```

### Passo 1 — `js/10-base.js` (era `js/00-base.js`, 29 linhas)

```text
Crie js/10-base.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: abrirDB.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 2 — `js/15-projeto.js` (era `js/10-projeto.js`, 26 linhas)

```text
Crie js/15-projeto.js. Ele faz: 10-projeto.
No app original ele tinha estas funções/partes: lerZip, importar, ghTok, b64txt, importarRepo, pega, ligarGH, grupo, desenhar.
Ele chamava estes endereços: https://raw.githubusercontent.com/. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 3 — `js/20-mapa.js` (era `js/20-mapa.js`, 21 linhas)

```text
Crie js/20-mapa.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: dir, juntarCaminho, achar, resolver, aliasesDe, calcular, desenhar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 4 — `js/25-fatiar.js` (era `js/30-fatiar.js`, 6 linhas)

```text
Crie js/25-fatiar.js. Ele faz: 30-fatiar.
No app original ele tinha estas funções/partes: fatiar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 5 — `js/30-ia.js` (era `js/40-ia.js`, 310 linhas)

```text
Crie js/30-ia.js. Ele é uma parte de logica do app.
No app original ele tinha estas funções/partes: detectarProv, cfg, salvarCfg, tkn, medirPedido, anotarUso, pintarMedidor, abrirMedidor, chamar, revezar, trocavel, perguntar, perguntarUm, listarModelos, carregarTudo, salvarConversas, salvarCerebro, novaConversa.
Ele chamava estes endereços: /proxy/ia, https://api.groq.com/openai/v1/audio/transcriptions, https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent, http://127.0.0.1:7790/ping, http://127.0.0.1:7790/falar, http://127.0.0.1:11434/api/tags. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 6 — `js/35-voz-kit.js` (era `js/41-voz-kit.js`, 3 linhas)

```text
Crie js/35-voz-kit.js. Ele faz: 41-voz-kit — o servidorzinho de voz Francisco (voz-francisco.py) em base64, gravado no Termux pelo botão 🗣 Ligar a voz.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 7 — `js/40-rascunho.js` (era `js/45-rascunho.js`, 85 linhas)

```text
Crie js/40-rascunho.js. Ele faz: 45-rascunho (20/12-G) · 📝 RASCUNHO — montar uma VERSÃO NOVA, arquivo por arquivo, com a IA Como funciona: 1. 📥 Pôr arquivos de base: os códigos de onde quer tirar funções (ex.: Chat Leve, Testar IA). 2. 📋 Pedido pronto: escreve na caixa da IA o jeito certo de pedir (um arquivo por resposta,.
No app original ele tinha estas funções/partes: ler, gravar, contar, atualizaBotao, nomeDoCodigo, guardar, abrir, linha, pega.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 8 — `js/45-molde.js` (era `js/46-molde.js`, 4 linhas)

```text
Crie js/45-molde.js. Ele faz: 46-molde (20/12-H) · 🧱 o MOLDE MODULAR SK (jeito do Caça-Bug): index + núcleo APP + importar + módulo de exemplo + docs/PADRAO.md. O 📝 Rascunho usa isto no botão "🧱 Começar do molde".
No app original ele tinha estas funções/partes: desenhar, menu, lerZip, lerLista.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 9 — `js/50-nuvem.js` (era `js/47-nuvem.js`, 64 linhas)

```text
Crie js/50-nuvem.js. Ele faz: 47-nuvem (22/12-I) · ☁️ BACKUP DE TUDO + GITHUB 💾 Backup completo: conversas, 🧠 cérebro, ajustes, prontos, 📝 rascunho, preferências (e o projeto aberto, se quiser). ☁️ GitHub: manda o backup (e cada conversa como .md legível) para um repositório SEU (de preferência PRIVADO) e puxa de volta. 🔐 As CHAVES de IA e o token NUNCA vão para o backup nem para o GitHub — ficam só neste aparelho.
No app original ele tinha estas funções/partes: ghTok, repoBk, b64, deb64, juntar, aplicar, baixar, mandar, slug, convMd, abrir, repo.
Ele chamava estes endereços: https://api.github.com. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 10 — `js/55-converter.js` (era `js/50-converter.js`, 28 linhas)

```text
Crie js/55-converter.js. Ele faz: 50-converter.
No app original ele tinha estas funções/partes: TAM, nomeSaida, assinatura, pedido, codigoDe, linhas, guardar, preparar, desenhar, pacote.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 11 — `js/60-previa-viva.js` (era `js/55-previa-viva.js`, 26 linhas)

```text
Crie js/60-previa-viva.js. Ele faz: previa-viva.
No app original ele tinha estas funções/partes: ext, b64, carregarBabel, montar, dirDe, norm, achar, resolver, dataUri, cssCom, modulo, visita, aviso, bin.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 12 — `js/65-previa.js` (era `js/60-previa.js`, 17 linhas)

```text
Crie js/65-previa.js. Ele faz: 60-previa.
No app original ele tinha estas funções/partes: conjunto, lista, achaIndex, espiar, rodar, pintarLista, desenhar, paginaMontada.
O original usava as bibliotecas react, react-dom: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 13 — `js/70-terminal.js` (era `js/70-terminal.js`, 39 linhas)

```text
Crie js/70-terminal.js. Ele faz: 70-terminal.
No app original ele tinha estas funções/partes: auto, tok, ligado, escrever, status, conectar, mandar, cmd, levarProjeto, desenhar, rodar, verificar, gerarExe, __init__, log_message.
Ele chamava estes endereços: /pc/verificar, http://127.0.0.1:, /pc/preparar-exe. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 14 — `js/75-hub.js` (era `hub.html`, 81 linhas)

```text
Crie js/75-hub.js. Ele faz: SK-Um-por-Um-22-12-I — SK-Um-por-Um-22-12-I.
No app original ele tinha estas funções/partes: rec, esc, card, show.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 15 — `js/80-inicio.js` (era `index.html`, 67 linhas)

```text
Crie js/80-inicio.js. Ele faz: SK Um por Um.
Ele usa o que já foi criado em: js/10-base.js, js/15-projeto.js, js/20-mapa.js, js/25-fatiar.js, js/35-voz-kit.js, js/30-ia.js, js/40-rascunho.js, js/45-molde.js, js/50-nuvem.js, js/55-converter.js, js/60-previa-viva.js, js/65-previa.js, js/70-terminal.js (pelo APP).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 16 — `js/99-app.js` e conferir

```text
Crie js/99-app.js: ele olha APP.modulos e monta o menu/abas com um botão para cada módulo. Depois, me mande o index.html atualizado com todos os <script src="js/…"> na ordem certa: js/00-core.js, js/10-base.js, js/15-projeto.js, js/20-mapa.js, js/25-fatiar.js, js/30-ia.js, js/35-voz-kit.js, js/40-rascunho.js, js/45-molde.js, js/50-nuvem.js, js/55-converter.js, js/60-previa-viva.js, js/65-previa.js, js/70-terminal.js, js/75-hub.js, js/80-inicio.js, js/99-app.js.
```

## 5. Conferir no final

- [ ] Abrir o index.html na prévia: aparece a tela sem erro (▤ console vazio)?
- [ ] Cada botão abre a sua parte?
- [ ] Fechar e abrir de novo: os dados continuam?
- [ ] Nada com "replit", "REPL_", "@workspace" no código (🏗️ Preparar confere).
- [ ] 📱 PWA → deixar instalável; 📦 APK ou 🖥️ .exe.
