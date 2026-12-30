# Le tre proposte grafiche

`index.html` è la pagina da aprire: contiene tutto (disegni, caratteri, icone) e non si collega a niente.
Non va modificata a mano: si costruisce dalla cartella `sorgenti`.

| File in `sorgenti` | Cosa contiene |
|---|---|
| `soggetti.mjs` | i disegni vettoriali di creature e personaggi |
| `scene.mjs` | le tre taverne del menu |
| `stili.mjs` | i tre modi di disegnare: pittura, incisione, cristallo |
| `cornici.mjs` | cornici, distintivi, carte, pulsante Gioca, ghiaccio |
| `legni.mjs` | i fondi dei tavoli |
| `icone.json` | quale icona libera usa ogni proposta |
| `pagina.html` | struttura, aspetto e interazioni; il nome del gioco è nella riga `const NOME` |
| `genera.mjs`, `immagini.py` | costruiscono `index.html` |
| `prova.py` | prove automatiche su sette formati, con dito e con mouse |

Per la chat Costruttore: servono Node, Python con Playwright e Pillow, i pacchetti npm `@fontsource/*` elencati in `docs/CREDITI.md` e una copia di `github.com/game-icons/icons`.
`node genera.mjs <cartella di lavoro> <node_modules> <game-icons>`, poi `python3 prova.py`.

Le tre immagini di ogni soggetto nascono dallo stesso disegno, interpretato con tecniche diverse. Nella pagina sono salvate come immagini WebP, così hanno lo stesso aspetto su ogni telefono.
