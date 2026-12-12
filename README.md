# Gatex 💜🐾

Site estático de passatempos da Mariah — lilás, com estrelinhas e patinhas de gato.
Sem backend, sem login, sem depender do Muse: é só publicar esta pasta
(ex.: GitHub Pages) e abrir no Safari. No iPhone, **Compartilhar → Adicionar à
Tela de Início** vira um app com o ícone do gatinho jogando.

## Jogos (Fácil · Médio · Difícil, partida nova a cada vez)

- **Palavra Cruzada** — dicas em português, teclado na tela, toque de novo na casinha para virar a direção.
- **Caça-Palavras** — toque na primeira e na última letra; temas fofos.
- **Numerex** — encaixe cada número da lista na grade cruzada, uma única vez.
- **Letrex** — encaixe cada palavra da lista na grade, cruzando as letras.
- **Sudoku** — solução única garantida, modo notas, contador de números que faltam.
- **Criptograma** — cada número é uma letra; decifre a frase.
- **Senha Secreta** — descubra a sequência de cores (★ lugar certo, ☆ cor certa fora do lugar).

Todos têm cronômetro, **Conferir**, **Diquinha** e tela de vitória com confete.
Vitórias e melhores tempos ficam salvos **no aparelho** (localStorage + reserva
em IndexedDB) e aparecem como selinhos na capa. Nada é enviado para servidor.

## Arquivos

- `index.html` — estrutura da capa e da tela de jogo
- `styles.css` — visual lilás mobile-first (fontes do sistema, sem CDN)
- `app.js` — geradores de puzzles + interface dos 7 jogos
- `manifest.json` + `sw.js` — PWA instalável; service worker *network-first*
  (busca a versão nova sempre, cache só para offline — nunca prende em versão velha)
- `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` — gatinho lilás
  segurando a grade do jogo, com estrelinha
