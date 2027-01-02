# Prompt delle immagini IA (compito 4B-1)

`index.html` è la pagina da usare sul telefono: contiene tutto. Non va modificata a mano.

Copia privata per l'utente, con il link: https://claude.ai/artifact/E6duRmmuAkmvnMUFvGWpDk

- 79 voci: 3 già fatte nella prova 1B, 76 da generare. L'utente le ha generate tutte (30/12/2026); il 4B-2 le prende dalla cartella `Mestolune-immagini`, con lo scenario comune per i fondi magenta.
- `elenco.json`: numero, nome del file, formato e fondo di ogni immagine (serve al compito 4B-2).
- Per la chat Costruttore: i prompt stanno in `prompt.py`, l'aspetto in `modello.html`; `python3 genera.py` ricrea la pagina e l'elenco (serve Pillow). I numeri e i nomi dei file non vanno cambiati dopo che l'utente ha iniziato. Se si ripubblica la pagina, va aggiornato lo stesso link: le spunte restano.

## Tavolo nuovo (5B)

Voci 80–94, senza scritte né numeri (li scrive il gioco). Le 80–85 sono state generate il 01/01/2027 e montate con `python3 strumenti/locanda.py CARTELLA`. **Prova chiesta dall'utente:** scudo (86), segno della vita (87) e uno stendardo (81, già fatto); le altre dopo le sue immagini. Il 01/01/2027 l'utente ha generato anche le 86–94, montate: la pagina non ha più nulla da fare, tutto è chiuso in fondo (`fatta` in `genera.py`). Il testo dei prompt 80–85 nella pagina è riscritto: quello usato era stato dato in chat.

Il 01/01/2027 l'utente ha generato anche il fondo del tavolo (prompt dato in un'altra chat), il tasto Menu (95) e il quadrante del tempo (96), montati: nella pagina non resta nulla da generare.

## Miccia (02/01/2027)

Voci 97 (corda) e 98 (fiamma), richieste dall'utente: generate e montate il 02/01/2027 con `strumenti/miccia-immagini.py`.

## Coerenza grafica (5C, 02/01/2027)

Voci 99–112. Da generare solo 99 (Finestra), 100 (Tassello) e 101 (icona Mestolata): `PROVA_5C` in `prompt.py`. Le altre (`ATTESA_5C`) la pagina le elenca senza prompt da copiare; dopo il sì dell'utente si spostano tra quelle da fare in `genera.py`.

**Aggiornamento del 02/01/2027.** 99, 100, 101 e 112 generate e montate (`strumenti/coerenza-immagini.py` e `strumenti/icone.py`). 113–116 generate e montate (`strumenti/colpo-immagini.py`). L'utente ha approvato le tre prove e l'icona: da generare ora 102–111 e 117–120 (icone del menu, `MENU_5C`).

## Fazioni ed eroi nuovi (10A, 02/01/2027)

Voci 121-183: le sei fazioni approvate, il Vermetto e gli 8 eroi. Soggetti in `prompt_fazioni.py`. Da generare. Le 102-111 e 117-120 sono in pausa, in fondo a quelle da fare. Dal 02/01/2027 ogni fazione ha il suo sfondo (`SFONDI`), chiesto dall'utente; anche gli eroi di fazione. La Rana da Pentolone è marrone, per avere lo sfondo della palude.

Voci 184-188: i cinque gettoni approvati dopo (`GETTONI_NUOVI`), in cima alla pagina. Da generare.

## Aggiunte del 4B-2

Gli scenari per i fondi magenta non avevano un prompt: eccoli (generati dall'utente il 30/12/2026). File `scenario-bosco` (riferimento: `riferimento-topo`) e `scenario-taverna` (riferimento: l'immagine 21).

```
Vertical 3:4 image. Empty background scenery only: a moonlit night forest, simple, soft and blurred, deep midnight blue with a shaft of cool moonlight from the upper left, dark tree trunks and leaves at the sides, a few small fireflies, a mossy earth path in the lower third. The centre is calm and completely empty, because a character will be placed there later. No characters, no animals, no creatures, no objects, no frame, no border, no text, no letters, no numbers, no watermark. Match the painting style and lighting of the attached picture (style reference only: do not draw its character).
```

```
Vertical 3:4 image. Empty background scenery only: a dim fantasy tavern interior at night, simple, soft and blurred, dark wooden beams, a leaded window with cool moonlight on the upper left, shelves and a few warm candles. The centre is calm and completely empty, because a character will be placed there later. No people, no characters, no animals, no frame, no border, no text, no letters, no numbers, no watermark. Match the painting style and lighting of the attached picture (style reference only: do not draw its character).
```

## Immagini da rifare

Si salvano nella cartella con lo stesso nome di prima.

`79-magia-ricetta-segreta` (consigliata):

```
Still-life illustration of one magic object for a game spell card, with no characters and no hands. Subject: A rolled parchment tied with cord and closed by a plain smooth violet wax seal stamped only with a simple crescent moon, spice smoke rising from it and forming the vague shape of a figure. No stars, no runes, no symbols. Vertical 3:4 image, subject centred with generous empty space on all sides. No frame, no border. Background: simple, soft and blurred, a dark wooden tavern table at night. Hand-painted fantasy game art with a clean dark outline and soft painterly shading. No text, no letters, no numbers, no watermark.
```

`23-eroe-dama-rosalinda` (facoltativa):

```
Portrait of one game hero, waist-up, facing the viewer. Subject: An elegant, haughty green frog lady in a blue court gown with a delicate tiara, holding an open fan. Vertical 3:4 image, face in the upper middle. The body and dress continue down and reach the bottom edge of the image: no oval or round cut. Background: one flat, uniform, pure magenta (#FF00FF), no scenery, no gradient, no shadow. No magenta or pink on the subject. Hand-painted fantasy game art with a clean dark outline and soft painterly shading. No text, no watermark.
```

`48-creatura-cervo-fiorito` (facoltativa):

```
Portrait of one game creature, facing the viewer. Subject: A young stag whose branching antlers are full of white blossoms and green leaves, wearing a short violet cape. Vertical 3:4 image, face in the upper middle, space around the antlers. The chest and cape continue down and reach the bottom edge of the image: no pointed or ragged cut. Background: one flat, uniform, pure magenta (#FF00FF), no scenery, no gradient, no shadow. No magenta or pink on the subject. Hand-painted fantasy game art with a clean dark outline and soft painterly shading. No text, no watermark.
```

## Icone dei poteri nuovi e 10E (02/01/2027)

Voci 189-196: icone dei poteri degli 8 eroi nuovi. Da 197: carte approvate del 10E, una fazione alla volta. Soggetti in `prompt_ondata1.py`; si aggiungono in coda. Le voci fino alla 188 sono fatte e la pagina le tiene chiuse in fondo.
