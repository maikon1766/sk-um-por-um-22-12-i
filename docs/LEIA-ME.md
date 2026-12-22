# 🔧 SK Um por Um 22/12-I — versão em pastas (modular)

Mesma coisa do arquivo único **SK-Um-por-Um-20-12-D.html**, só que separado em pedaços, para dar para mexer (ou pedir a uma IA) **um pedaço de cada vez**, sem quebrar o resto.

Abra o **index.html** (pelo navegador, pelo Mini SK, pelo Laboratório ou no APK).

## Onde está cada coisa
| Arquivo | O que faz |
|---|---|
| `index.html` | só a casca: abas e a ordem dos pedaços |
| `css/app.css` | cores, tema claro, tamanhos |
| `js/00-base.js` | o núcleo `U` (avisos, abas, utilidades) — carrega primeiro |
| `js/10-projeto.js` | 📂 importar o projeto (.zip / pasta) |
| `js/20-mapa.js` | 🗺 mapa de arquivos e **rotas** (o que chama o quê) |
| `js/30-fatiar.js` | corta arquivo grande em partes para a IA |
| `js/40-ia.js` | 🤖 chat da IA, chaves, prontos, 🎤 voz, 🙌 conversar falando, backup |
| `js/41-voz-kit.js` | 🗣 o servidorzinho da voz Francisco (instalado no Termux pelo botão) |
| `js/45-rascunho.js` | 📝 Rascunho: montar uma versão nova arquivo por arquivo com a IA |
| `js/46-molde.js` | 🧱 o Molde Modular SK (padrão Caça-Bug) que o Rascunho usa |
| `js/47-nuvem.js` | ☁️ backup de TUDO (aparelho e GitHub) — chaves nunca vão |
| `js/50-converter.js` | 🔁 converter arquivo por arquivo |
| `js/55-previa-viva.js` | 👁 prévia que roda o código (Babel) |
| `js/60-previa.js` | aba Prévia, erros e rotas que faltam |
| `js/70-terminal.js` | ⌨️ terminal (Termux/ttyd e programa do PC), 🤖 mostrar à IA, 🔁 automático |
| `js/99-app.js` | liga tudo no fim — carrega por último |
| `js/lib/jszip.min.js` | leitor de .zip (fica junto, funciona sem internet) |

## Regras para não quebrar
- A ORDEM dos `<script>` no `index.html` importa: `00-base` primeiro, `99-app` por último.
- Cada pedaço conversa com os outros só pelo `U` (ex.: `U.termMandar`, `U.aviso`).
- Quando a rota "quebra": o problema costuma estar em **20-mapa** (como acha as rotas) ou **60-previa** (rotas que faltam). Use também o **🧪 Testador de APIs**.

## 🆕 20/12-F — economia
- **📏 medidor** (na aba 🤖 IA, em cima do ➤ Mandar): mostra quanto vai em cada pedido, separado em regras, 🧠 memória, sua mensagem, 📁 projeto junto e conversa anterior. Quando a IA devolve o número **real**, aparece "entrada → resposta". **👁 Ver exatamente o que foi** mostra o texto inteiro que foi (sem a chave).
- **🔁 revezar se falhar** (ligado): se o Gemini der limite/erro, tenta outros modelos Gemini; depois as outras IAs que têm chave (Claude Haiku, Groq, OpenRouter…). Avisa quem respondeu.
- **Claude**: a chave `sk-ant-…` é reconhecida sozinha e usa o **Haiku** (o mais barato).
- Mensagens de erro antigas (❌) não vão mais junto para a IA.
- As "caixinhas" de código: quando a IA escreve código entre ``` ele vira uma caixa com **📋 Copiar** e **▶ Terminal**. Nada roda sozinho — só se você tocar.

## 🆕 20/12-G — 📝 Rascunho (montar uma versão nova juntando funções de outros códigos)
1. Aba 🤖 IA → **📝 Rascunho** → **📥 Pôr arquivos de base** (ex.: o Chat Leve e o Testar IA — pode ser .zip).
2. **📋 Pedido pronto**: escreve na caixa o jeito certo de pedir e anexa a base. Complete "o que eu quero" e mande.
3. A IA manda primeiro o PLANO (lista de arquivos). Depois, a cada **"próximo"**, um arquivo inteiro, com o nome na 1ª linha.
4. Em cada código toque **📝 Rascunho** (o nome do arquivo já vem certo).
5. No 📝 Rascunho: 👁 ver/editar, 📤 mandar um arquivo de volta para a IA corrigir, **▶ Prévia** (junta index.html + css + js e abre) e **⬇ Baixar .zip**.
- Conserto: nos códigos da IA, as quebras de linha viravam `<br>` (estragava 📋 Copiar e ▶ Terminal). Arrumado.

## 🆕 20/12-H — 🧱 Molde Modular SK (padrão do Caça-Bug)
No 📝 Rascunho, **🧱 Começar do molde** põe uma base pronta: `index.html` (abas sozinhas), `js/00-nucleo.js` (o `APP`: os módulos conversam por ele), `js/10-importar.js` (📂 importar .zip/pasta/arquivos e entregar a TODOS os módulos), `js/20-arquivos.js` (módulo de exemplo), `js/99-iniciar.js`, `css/app.css` (tema claro) e **`docs/PADRAO.md`** — as regras que a IA tem que seguir.
Depois: 📥 a base (os códigos de onde tirar funções) → **📋 Pedido pronto** (já anexa o PADRAO + núcleo + exemplo) → a IA cria só os módulos novos `js/NN-nome.js`. Sempre no mesmo padrão.

## 🆕 22/12-I — sua versão de conversa
- **Texto da IA organizado**: parágrafos, títulos, listas e negrito separados (não embola mais). Código continua em caixinha com 📋 / 📝 / ▶ Terminal.
- **☁️ Backup de tudo** (botão ☁️ na aba 🤖 IA, ou 📤 Exportar): conversas, 🧠 cérebro, ajustes, prontos, 📝 rascunho e preferências — e o projeto aberto, se quiser.
  - **No aparelho**: ⬇ baixar e 📂 importar.
  - **No GitHub** (repositório seu, PRIVADO): ☁️⬆ mandar backup, ☁️⬇ puxar backup, 💬⬆ mandar a conversa aberta como .md legível.
  - Importar/puxar **soma** ao que já tem; nada é apagado.
  - 🔐 **As chaves de IA e o token NUNCA vão** para backup nem GitHub: ficam só no aparelho.
- **🦙 Ollama** (botão na aba 🤖 IA): liga o Ollama pelo terminal (1ª vez instala) e passa a usar ele — grátis, no aparelho. Toque de novo para voltar à IA de antes.
- Voz: 🔊 liga/desliga a leitura; ⚙️ → 🗣 Ligar a voz pelo terminal (Francisco).
