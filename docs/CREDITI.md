# Crediti e licenze

Licenze controllate alla fonte il 30/12/2026.

## Immagini generate con IA

Strumento: **app Gemini di Google, versione gratuita**. Usato per `prova-ia/originali` (pulsante, cornice Provocazione, topo con il mestolo) e per le versioni ritagliate dentro `prova-ia/index.html`. I file originali portano le credenziali di contenuto (C2PA) e la filigrana invisibile SynthID di Google.

Condizioni controllate:

- [Termini di servizio Google](https://policies.google.com/terms?hl=it) (in vigore dal 30/07/2026): Google non rivendica la proprietà dei contenuti generati. Vietato far credere che siano opera umana e usarli per addestrare altri modelli.
- [Norme sull'uso vietato dell'IA generativa](https://policies.google.com/terms/generative-ai/use-policy?hl=it) (17/12/2024): tra l'altro vietano di violare diritti d'autore e altri diritti altrui.

Cosa ne segue per il gioco: si possono usare, dichiarando che sono fatte con l'IA. Le condizioni non danno garanzie che un'immagine sia unica o protetta da diritto d'autore.

Limiti: la versione gratuita ha un tetto di immagini che cambia nel tempo. Alcuni utenti segnalano sul forum di Google una decina di immagini o meno ogni 5 ore: per la serie 4B conviene prevedere più giorni.

### Serie completa (compito 4B-2)

`public/immagini` contiene le versioni ritagliate e ridotte di 81 immagini generate il 30/12/2026 dall'utente con la stessa app e alle stesse condizioni: le 76 della serie, le 3 della prova e i 2 scenari. I prompt sono in `immagini-ia`. Modifiche fatte con `strumenti/immagini.py`: fondo verde o magenta tolto, scenario dietro i soggetti, cornici allineate, aspetti premuto e spento dei pulsanti, riduzione in WebP. Nel ridurle si perdono le credenziali di contenuto (C2PA) dei file originali; la dichiarazione che sono fatte con l'IA è nei Crediti del gioco.

`public/immagini/locanda` e `public/immagini/tavolo` contengono immagini (fondo del tavolo tagliato in fasce, tasto Menu, quadrante del tempo, tasto Fine turno, stendardi, stellina, scudo, segno della vita, cornici dei ritratti, zona di vendita, tre segni) generate dall'utente il 01/01/2027 con la stessa app e alle stesse condizioni, montate con `strumenti/locanda.py`, `strumenti/fondo-tavolo.py` e `strumenti/tasti-tavolo.py`: fondo verde o magenta tolto, ritagli, sfumature ai bordi dei tagli e riduzione in WebP.

`public/immagini/tavolo/targa.webp` e `targa-gemma.webp`: targa delle spiegazioni, generata dall'utente con Gemini il 01/01/2027 alle stesse condizioni, montata con `strumenti/targa.py` (fondo verde tolto, ritagli, riduzione in WebP).

`public/immagini/tavolo/stendardo-fase.webp`: stendardo di «Scontro!» e «Reclutamento», generato dall'utente con Gemini il 02/01/2027 alle stesse condizioni, montato con `strumenti/stendardo-fase.py` (fondo verde tolto, ritaglio, riduzione in WebP).

`public/immagini/tavolo/miccia-corda.webp` e `miccia-fiamma.webp`: corda e fiamma della miccia, generate dall'utente con Gemini il 02/01/2027 alle stesse condizioni, montate con `strumenti/miccia-immagini.py` (fondo verde tolto, ritaglio, riduzione in WebP).

## Icona (compito 3)

L'icona (mestolo e luna) è un'immagine fatta dall'utente con Gemini il 02/01/2027 (voce 112), adattata da `strumenti/icone.py`; ha sostituito il disegno provvisorio. Finestra, Tassello e icona della Mestolata (voci 99–101) vengono dalla stessa fonte. `public/immagini/colpo` (cometa, medaglione, scoppio, segno del danno: voci 113–116) viene dalla stessa fonte, montata il 02/01/2027 con `strumenti/colpo-immagini.py`. I disegni provvisori della pagina iniziale sono stati tolti nel 4B-2. Le licenze sono riassunte in [LICENZE_CONTENUTI.md](LICENZE_CONTENUTI.md).

## Suoni e musica (compito 8)

In `public/suoni`, rifatti da `strumenti/suoni.py`. Licenze controllate il 31/12/2026.

**Effetti: Kenney** (kenney.nl), licenza [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (uso libero, citazione non obbligatoria). Modifiche: tagli, miscele, altezza, volume, conversione in MP3 mono.

| Pacchetto | Licenza controllata in |
|---|---|
| [RPG Audio](https://kenney.nl/assets/rpg-audio) | pagina ufficiale e `License.txt` del pacchetto |
| [Casino Audio](https://kenney.nl/assets/casino-audio) | pagina ufficiale e `License.txt` |
| [Interface Sounds](https://kenney.nl/assets/interface-sounds) | pagina ufficiale e `License.txt` |
| [Impact Sounds](https://kenney.nl/assets/impact-sounds) | `License.txt` del pacchetto; testo della pagina ufficiale riletto il 31/12/2026 tramite un motore di ricerca (CC0, 130 file), perché il sito non permette l'apertura automatica |

I file vengono dalla copia su GitHub [ETdoFresh/kenney.nl](https://github.com/ETdoFresh/kenney.nl) (versione `45df48c`, 17/07/2020), non dal sito di Kenney, che non era raggiungibile per il download. Ogni pacchetto ha il suo `License.txt`.

**Originali:** le campanelle e le fanfare sono note scritte e suoni calcolati in `strumenti/suoni.py`, senza campioni di altri. Seguono la licenza di [LICENZE_CONTENUTI.md](LICENZE_CONTENUTI.md).

**Effetti e suoni delle singole carte (compito 8B): originali.** I disegni (`src/carte-effetti/forme.ts`) sono fatti per questo progetto; i suoni sono calcolati dal gioco (`src/audio/sintesi.ts` e `src/carte-effetti/schede.ts`), senza campioni né registrazioni di altri. Il codice è sotto MIT.

### Suoni dello scontro (compito 8C)

In `public/suoni` (colpi, sibili, morti, Scudo, evocazioni, eroe, vittoria e sconfitta), rifatti da `strumenti/suoni-scontro.py`. Licenze controllate il 01/01/2027.

| Fonte | Cosa | Licenza |
|---|---|---|
| [Versilian Community Sample Library](https://github.com/sgossner/VCSL) (Versilian Studios), versione `7f9e4b5` | cajón, tamburo a fessura (tronco), frusta di legno, tamburo a cornice, grancassa: registrazioni vere | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), file `LICENSE` e `README.md` della raccolta |
| Kenney, Impact Sounds e RPG Audio (vedi sopra) | legno, colpi sordi | CC0 1.0, `License.txt` dei pacchetti |

I sibili e il corno sono calcolati nello script (originali). Modifiche: altezza, code smorzate, filtri, miscele, eco, volume, MP3 mono.

Da valutare, non ancora scaricate né usate (CC0 secondo le pagine): «Medieval sound effects» di Ben Jaszczak e Brian Nelson, [Weapon impacts](https://opengameart.org/node/146863) e [Weapon textures](https://opengameart.org/content/medieval-sound-effects-weapon-textures).

### Musiche (Suno, piano gratuito): materiale non riutilizzabile da altri

Fatte con [Suno](https://suno.com) il 31/12/2026, con due account di due persone diverse: l'utente e un suo amico. Secondo quanto dichiarato dall'utente, l'amico è d'accordo sulla pubblicazione. **Non sono coperte dalla licenza MIT e nessuno può riusarle.**

| File | Titolo su Suno | Dove suona |
|---|---|---|
| `musica-menu.mp3` | Notturna alla Taverna | menu |
| `musica-tavolo.mp3` | Merry ale and mirth | taverna |
| `musica-scontro.mp3` | Sword Song of the Round Table | scontro |

Modifiche fatte con `strumenti/musiche.py`: un giro di 73-84 secondi ritagliato e richiuso su se stesso, volume pareggiato, mono. Le etichette e la copertina del file di Suno restano.

Condizioni controllate il 31/12/2026:

- [Termini di Suno](https://suno.com/terms) (rivisti il 10/08/2026, in vigore dal 03/09/2026): con il piano gratuito il brano si usa solo per scopi leciti, personali e non commerciali; non si ottiene dal sito in modi diversi dal download previsto; non si tolgono filigrane o etichette.
- [Diritti del piano gratuito](https://help.suno.com/en/articles/9601601): si può usare il brano in un progetto personale che non guadagna.
- [Proprietà](https://help.suno.com/en/articles/2746945): con il piano gratuito il proprietario dei brani è Suno.

Incerto: nessuna pagina letta permette o vieta di mettere i file in una repository pubblica o su un sito da cui si possono scaricare. Se il gioco guadagnasse qualcosa, queste musiche andrebbero tolte. L'utente, avvisato, il 31/12/2026 ha scelto di pubblicarle. Vanno tolte anche se Suno lo chiede.

## Strumenti per il codice

Vite, TypeScript, Vitest, vite-plugin-pwa e Workbox: liberi, installati con npm con le versioni fissate in `package-lock.json`. Nel gioco pubblicato entra una piccola parte di Workbox (Google, licenza MIT).

## Disegni

Creature, personaggi, taverne, cornici, carte, distintivi, legni e pergamena sono disegni originali fatti per questo progetto (`proposte/sorgenti`). Nessun disegno di altri giochi.

## Icone: game-icons.net

Fonte: https://github.com/game-icons/icons (file `license.txt`). Licenza: [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Modifiche: colore, dimensione ed effetti di luce; fondo nero tolto.

- Icons made by **Lorc** (http://lorcblog.blogspot.com): cauldron, cog, crossed-swords, crown, crystal-growth, cycle, empty-hourglass, frozen-orb, gears, hourglass, laurel-crown, lightning-tear, open-book, punch, return-arrow, rune-stone, scroll-unfurled, snowflake-1, snowflake-2, spoon, star-cycle, two-shadows.
- Icons made by **Delapouite** (http://delapouite.com): anticlockwise-rotation, backward-time, card-exchange, clockwise-rotation, ladle, moon-orbit, scroll-quill, settings-knobs, shaking-hands, spell-book, stairs-goal, three-friends, trophy-cup, upgrade.

## Caratteri

Tutti con licenza [SIL Open Font License 1.1](https://openfontlicense.org), controllata nel file `LICENSE` di ogni pacchetto. Usati senza modifiche nel sottoinsieme latino e inclusi dentro la pagina. I testi completi delle licenze sono in [`docs/licenze`](licenze).

| Carattere | Uso | Copyright | Pacchetto |
|---|---|---|---|
| Bree Serif | A, testi | 2011, TypeTogether | `@fontsource/bree-serif` 6.0.0 |
| Ribeye | A, titoli | 2011, Brian J. Bonislawsky (Astigmatic) | `@fontsource/ribeye` 6.0.0 |
| Almendra | B, testi | 2011-2012, Ana Sanfelippo | `@fontsource/almendra` 6.0.0 |
| Uncial Antiqua | B, titoli | 2011, Brian J. Bonislawsky (Astigmatic) | `@fontsource/uncial-antiqua` 6.0.0 |
| Grenze | B, cifre | 2019, The Grenze Project Authors | `@fontsource/grenze` 6.0.1 |
| Philosopher | C, testi | 2011, The Philosopher Project Authors | `@fontsource/philosopher` 6.0.1 |
| Metamorphous | C, titoli | 2011-2012, Sorkin Type Co | `@fontsource/metamorphous` 6.0.0 |

## Caratteri valutati per i titoli (compito 2)

Scelto **MedievalSharp** per titoli e pulsanti.

Usati solo nella pagina `documento/index.html`, con Philosopher e Metamorphous. Licenza SIL OFL 1.1, controllata il 30/12/2026 nel file `LICENSE` di ogni pacchetto.

| Carattere | Copyright | Pacchetto |
|---|---|---|
| MedievalSharp | 2011, wmk69 | `@fontsource/medievalsharp` 6.0.0 |
| Berkshire Swash | 2012, Brian J. Bonislawsky (Astigmatic) | `@fontsource/berkshire-swash` 6.0.0 |
| Fondamento | 2011, Brian J. Bonislawsky (Astigmatic) | `@fontsource/fondamento` 6.0.0 |

Fazioni ed eroi del compito 10: le immagini delle voci 102–111 e 117–188 sono generate dall'utente con Gemini il 02/01/2027 alle stesse condizioni, montate con `strumenti/fazioni-immagini.py` (fondo verde tolto dove serve, riduzione in WebP).
