# Stile: Notte Incantata

Scelto il 30/12/2026 (era la proposta C). Bosco notturno e magia: legno quasi nero con intarsi luminosi, cristalli, metallo argentato. Il tavolo di riferimento è quello di `proposte/index.html`, stile C. La prima prova con le immagini IA è in `prova-ia/index.html`.

## Forme e materiali

| Elemento | Come appare |
|---|---|
| Tavolo | disegno dell'utente (Gemini): viola, due bordi di legno con le nicchie per oste ed eroe, cerchio di rune al centro |
| Cornice ovale | anello di cristallo sfaccettato con legature d'argento |
| Attacco | rombo d'ambra, in basso a sinistra |
| Salute | cuore di rubino, in basso a destra |
| Livello | stendardo blu notte con filo d'argento e tante stelline d'oro quanto il livello: in cima alle creature, in alto a sinistra sulle carte. Immagini IA |
| Costo | moneta, solo su magie e potere dell'eroe (sulle magie sotto lo stendardo) |
| Locanda | nicchia ad arco di legno scuro con intarsi d'argento e cristallo, con l'oste dentro; tasti a stendardo appeso senza parole, con il costo in cima; non utilizzabili: smorti, senza bagliore, ma col loro colore. Immagini IA |
| Vita e armatura | sui ritratti degli eroi: cornice ad arco; armatura nello scudo a destra (solo se c'è), vita nella goccia sotto; vita persa con numero rosso bordato di chiaro |
| Classifica | colonna di ritratti compatti senza numeri; prossimo avversario con la cornice rossa, sporgente. Immagini IA |
| Mano | carte che sporgono dal bordo in basso; toccata, la carta si solleva grande |
| Targhetta (solo carta grande) | in basso al centro: placchetta di metallo (argento, oro sulle dorate) con smalto scuro e spento. Dispensa: pagnotta, bronzo. Muschio: foglia, verde salvia. Lanterne: a punte, blu acciaio. Gazze: coda di rondine, prugna. Avventore: angoli tagliati, peltro. Magia: cristallo, malva |
| Pulsanti | lastra blu scura con angoli tagliati, bordo azzurro, filo d'argento e piccole gemme |
| Gioca | cerchio di luce |
| Potere dell'eroe | pulsante tondo: eccezione approvata alla forma dei pulsanti |

## Colori e caratteri

| Uso | Colore |
|---|---|
| Testo chiaro | `#e6f1ff` |
| Contorno di numeri e scritte | `#050722` |
| Luce (ciò che si può usare) | `#7ff0ff` |
| Bordo dei riquadri | `#7fb0e8` |
| Fondo dei riquadri (semitrasparente) | `#070a2c` |

Titoli e pulsanti: **MedievalSharp** (le prime proposte e la prova 1B usavano Metamorphous). Testi e numeri: **Philosopher**.

## Regole

- Le creature stanno in cornici ovali.
- Il significato si legge dalla forma, non solo dal colore:
  - Provocazione: uno scudo largo dietro l'ovale;
  - Scudo: un involucro che racchiude la creatura;
  - dorata: bordo sagomato e corona in cima.
- Ciò che si può usare ha un bordo luminoso.
- Testi mai sotto i 12 pixel, aree da toccare di almeno 40 pixel.
- Il disegno parte da 740x360 e si ingrandisce in proporzione. Rispetta tacca e bordi arrotondati.
- Il nome del gioco sta in un solo punto del codice e non è mai disegnato dentro le illustrazioni.
- Testi e numeri li scrive sempre il gioco, mai le immagini.

## Effetti delle carte

Ogni fazione ha colore, marchio e suono d'apertura propri (il marchio cambia forma, non solo colore): Dispensa arancio e anello tratteggiato; Muschio verde e anello irregolare; Lanterne azzurro e raggi; Gazze prugna e rombo; Avventori peltro e anello a punti. Si muovono solo posizione, grandezza e trasparenza. Le scene durano circa 1,5 secondi e un tocco le chiude.

## Immagini IA

L'elenco di cosa si genera e le regole per le richieste sono in [DECISIONI.md](DECISIONI.md). Dalla prova 1B:

- Disegno dipinto, contorno scuro, vista frontale, luce dall'alto a sinistra, argento e cristallo blu.
- Fondo verde pieno per cornici e pulsanti: si toglie bene, purché il disegno non contenga verde. Per oggetti o creature verdi serve un'altra tinta (magenta).
- Creature: immagine verticale con sfondo semplice, muso al centro in alto e spazio attorno, perché l'ovale taglia gli angoli.
- Pulsanti: ornamenti solo alle estremità, centro uniforme.
- Cornici della serie: stesse dimensioni dell'immagine e ovale nella stessa posizione, così la creatura si allinea sempre allo stesso modo.
- Sul tavolo del telefono il posto di una creatura è largo 78 pixel e l'immagine 88 (la cornice ne occupa circa l'80%, il resto è trasparente). Le immagini montate sono in `public/immagini`; i pezzi si costruiscono con `src/immagini.ts` e `src/immagini.css`.
