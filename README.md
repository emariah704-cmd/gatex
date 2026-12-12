# Gatex ♡

A revistinha de passatempos da Mariah — papel lilás pontilhado, estrelinhas,
patinhas de gato e um gatinho torcendo por você. Site estático, sem backend,
sem login e sem depender do Muse: é só publicar esta pasta (ex.: GitHub
Pages) e abrir no Safari. No iPhone, **Compartilhar → Adicionar à Tela de
Início** vira um app com o ícone do gatinho jogando.

**Funciona sem internet** depois da primeira abertura: o service worker
guarda todos os arquivos locais (página, estilos, jogos, ícones e as fontes
Baloo 2/Nunito, que moram na pasta `fonts/`). Com internet, ele sempre busca
a versão nova primeiro, para nunca ficar preso numa versão velha.

## Jogos (♡ Fácil · ★ Médio · ✦ Difícil, partida nova a cada vez)

- **Palavra Cruzada** (pág. 4) — dicas fofinhas em português, teclado na tela,
  toque de novo na casinha para virar a direção.
- **Caça-Palavras** (pág. 8) — toque na primeira e na última letra; temas gostosos.
- **Numerex** (pág. 12) — encaixe cada número da lista na grade cruzada, uma única vez.
- **Letrex** (pág. 16) — encaixe cada palavra da lista na grade, cruzando as letras.
- **Sudoku** (pág. 20) — solução única garantida, modo notas.
- **Criptograma** (pág. 24) — cada número esconde uma letra; decifre a frase.
- **Senha Secreta** (pág. 28) — adivinhe o código nos modos **✦ Símbolos**
  (★ ♡ ☾ ☀ ✿ ◆) ou **123 Números**; trocar de modo não reinicia a partida.
  ★ = item certo no lugar certo, ☆ = item certo no lugar errado.

Todos têm cronômetro (◷), **✦ diquinha** (ilimitada), **✓ conferir**,
**⌫ apagar** e diálogo de vitória com confete, “Jogar de novo”, “Tentar o
nível seguinte” e “Voltar à capa”. Níveis já concluídos ganham um ✓ na capa
e no seletor de nível; vitórias e melhores tempos ficam salvos **no aparelho**
(localStorage `gatexProgressoV1` + reserva em IndexedDB). Nada é enviado
para servidor. Só símbolos tipográficos na interface, nenhum emoji.

## Arquivos

- `index.html` — capa (“Sua revistinha de passatempos”) e tela de jogo
- `styles.css` — papel lilás pontilhado, cartões grandes de revista,
  Baloo 2 + Nunito, tema escuro via `prefers-color-scheme`
- `app.js` — geradores de puzzles + interface dos 7 jogos
- `fonts/` — Baloo 2 e Nunito variáveis (latin + latin-ext), locais p/ offline
- `manifest.json` + `sw.js` — PWA instalável; service worker *network-first*
  com precache completo (cache `gatex-v2`)
- `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` — gatinho lilás
  segurando a grade do jogo, com estrelinha
