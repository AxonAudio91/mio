# Stato dei compiti

Stati possibili: da fare, in corso, da provare, approvato. Aggiornato il 02/01/2027.

| N. | Compito | Stato |
|---|---|---|
| 1 | Proposte grafiche | approvato |
| 1B | Prova grafica con IA (pulsante, cornice Provocazione, creatura) | approvato |
| 2 | Documento di gioco: nome, regole, mondo, 8 eroi, 40 creature | approvato |
| 4B-1 | Pagina dei prompt per le immagini IA | approvato |
| 3 | Base web installabile, licenze, pubblicazione di prova | approvato |
| 4 | Motore della Battaglia con test | approvato |
| 4B-2 | Montaggio delle immagini IA nella grafica | approvato |
| 5 | Tavolo di reclutamento | approvato |
| 6 | Combattimento animato | approvato |
| 7 | Partita contro 7 avversari del computer | approvato |
| 8 | Effetti, suoni, menu, ricerca avversari | approvato |
| 8B | Effetti e suoni propri per ogni carta | approvato |
| 9A | Accesso e amici | approvato |
| 5B | Ritocco del tavolo | approvato |
| 8C | Suoni e scontri più seri | approvato |
| 9B | Partite online | da provare |
| 10A | Sei fazioni nuove e 8 eroi: solo progetto | approvato |
| 10B | Prime due fazioni giocabili (Zannaferro, Stirpe del Gelo) | da provare |
| 10C | Le altre quattro fazioni giocabili | da provare |
| 10D | Gli 8 eroi nuovi (16 in tutto) | da provare |
| 10E | Più carte per ogni fazione (circa 22 creature per tutte le 10) | in corso |
| 5C | Coerenza grafica (immagini 102–111 e 117–120 montate) | da provare |
| 7B | Difficoltà del computer | da fare |
| 9C | Duello 1 contro 1 | da fare |
| 11 | Missioni e classifica | da fare |
| 12 | Editor delle carte e votazioni con limiti di forza | da fare |
| 13 | Tornei | da fare |
| 14 | Avventura | da fare |
| 15 | Modalità classica con mazzi (8 eroi, circa 250 carte) | da fare |
| 16 | Collezione, pacchetti senza soldi veri, scambi | da fare |
| 17 | Rifiniture e guida | da fare |
| 18 | Aggiornamenti periodici | da fare |

I compiti grandi verranno divisi dall'Architetto. La tabella è nell'ordine di lavoro. Il 02/01/2027 l'utente ha deciso di fare subito fazioni, carte ed eroi nuovi (10A–10D), poi il resto del 5C, il 7B, il 9C e i compiti dall'11 al 18. Il 31/12/2026 il compito 9 è stato diviso in 9A (account e amici) e 9B (partite online); ordine: 9A, 5B, 9B. Il 01/01/2027 l'utente ha aggiunto l'8C, da fare prima del 9B: ordine 9A, 5B, 8C, 9B.

## Compito 1: approvato

Scelto lo stile C, Notte Incantata.

## Compito 1B: approvato

Prova approvata dall'utente il 30/12/2026. La serie 4B può partire dopo l'approvazione del compito 2.

## Compito 2: approvato

Approvato dall'utente il 30/12/2026, con il nome **Mestolune** e le scelte consigliate.

Documenti: [mondo](MONDO.md), [eroi, creature e magie](CARTE.md), [regole](REGOLE_BATTAGLIA.md), [dati per il motore](dati/carte.json), [scelte fatte](SCELTE.md) e la pagina `documento/index.html`.

La serie 4B può partire. Il conto delle immagini è in [SCELTE.md](SCELTE.md).

## Compito 4B-1: approvato

Approvato dall'utente il 30/12/2026. [Pagina dei prompt](../immagini-ia/index.html) ([note](../immagini-ia/LEGGIMI.md)). L'utente ha generato tutte le 76 immagini (79 con le 3 della prova). Non sono ancora nella repository: le consegna nel 4B-2.

## Compito 3: approvato

Approvato dall'utente il 30/12/2026.

Indirizzo: **https://axonaudio91.github.io/mio/**

- Base: Vite, TypeScript, test con Vitest. Nome del gioco solo in `gioco.config.json`. I dati delle carte si leggono da `src/dati/carte.ts`.
- Pagina iniziale in stile C con disegni provvisori, in orizzontale, con avviso in verticale, pulsanti «Installa» e «Crediti». «Gioca» e le altre voci dicono che arriveranno.
- Installabile, funziona senza rete, si aggiorna da sola alla riapertura.
- Pubblicazione a ogni salvataggio su `main` (`.github/workflows/pubblica.yml`): se i test falliscono non pubblica.
- Licenze: [MIT](../LICENSE) per il codice, [il resto a parte](LICENZE_CONTENUTI.md).

Per chi sviluppa: `npm test`, `npm run build`, `npm run prova` (prove nel browser), `npm run icone`.

### Controllo del nome «Mestolune» (30/12/2026)

| Dove | Esito |
|---|---|
| EUIPO eSearch (marchi e disegni dell'Unione Europea) | nessun risultato |
| USPTO (marchi degli Stati Uniti, attivi e non) | nessun risultato |
| WIPO Global Brand Database (nome contenuto nel marchio) | nessun risultato |
| Ricerche sul web (nome, giochi, negozi di giochi) | nessun gioco con questo nome |
| TMview | non si è aperto (errore di connessione) |

Limiti: cercato il nome esatto, non nomi simili o dal suono vicino; il registro italiano (UIBM) non è stato interrogato direttamente; non è un parere legale.

## Compito 4: approvato

Provato e approvato dall'utente il 30/12/2026.

Compito 4C (30/12/2026):
- Corretta una regola: l'avversario si conosce dall'inizio del reclutamento. Il motore lo dà in `vista(...).avversario` e con l'evento privato `avversario`; la pagina di prova mostra le «Sfide del turno».
- Prove di bilanciamento e proposta in [BILANCIAMENTO.md](BILANCIAMENTO.md). **Proposta approvata il 30/12/2026 e applicata alle carte** (14 modifiche). Il compito 4 è stato approvato dopo la prova.

Pagina di prova: **https://axonaudio91.github.io/mio/prova-motore.html** (si apre anche dal tasto «Prova motore» nella pagina iniziale).

- Motore in `src/motore/` (la porta d'ingresso è `indice.ts`): regole, 8 eroi, 40 creature, 2 gettoni, 8 magie, scontro con elenco ordinato degli eventi, vista con le informazioni nascoste, avversario automatico.
- Test in `test/motore/`: regole, ogni carta normale e dorata, eroi, magie, effetti insieme, catene senza fine, partite intere con controllo della riserva.
- Regole chiarite al punto 9 di [REGOLE_BATTAGLIA.md](REGOLE_BATTAGLIA.md).
- Bilanciamento: [BILANCIAMENTO.md](BILANCIAMENTO.md).

Per chi sviluppa: `npm test`, `npm run bilancia` (circa 20 minuti con il valore `-- 20000`).

Per il compito 5: la ricarica automatica va rimandata durante una partita; il tavolo parla col motore solo tramite `mosseValide`, `muovi`, `vista` ed `eventiPer`.

### Cosa è stato provato

Aprire la pagina di prova dal telefono, toccare «Simula una partita», aprire qualche turno e un «Colpo per colpo» e controllare che il racconto si capisca. Con «Rivedi» e lo stesso numero torna la stessa partita.

## Compito 4B-2: approvato

Approvato dall'utente il 30/12/2026. Le immagini restano come sono, compresa Ricetta Segreta; la somiglianza della carta grande va bene; nessun permesso di riuso delle immagini IA.

Pagina: **https://axonaudio91.github.io/mio/galleria.html** (anche dal tasto «Galleria» nella pagina iniziale).

- Controllo dei file: 76 immagini nuove, le 3 della prova (i file `riferimento-…`) e i 2 scenari. Nessuna mancante, doppia o sbagliata. Gli originali non sono stati modificati.
- Versioni leggere in `public/immagini` (91 file, circa 2 MB). Gli originali restano sul Mac, non nella repository.
- La pagina iniziale usa lo sfondo del menu, il cerchio «Gioca» e il pulsante disegnati con l'IA. Il tavolo di gioco non è stato costruito.
- Galleria: eroi, oste, creature, gettoni e magie (in piccolo alla grandezza del telefono, al tocco la carta grande), dorate, pulsanti nei tre aspetti, simboli, cornici, carte vuote e fondi.

Da segnalare:

- **Ricetta Segreta**: il sigillo di ceralacca ha una stella a sei punte con piccoli segni, che può sembrare un simbolo religioso o una scritta. L'utente ha deciso di tenerla così.
- **Dama Rosalinda** e **Cervo Fiorito**: nell'originale il busto finisce con un taglio netto. Ingranditi e spostati per nasconderlo; rifarli è facoltativo.
- **Scritte**: nessuna lettera o numero trovato nelle immagini.
- **Somiglianze con il gioco di riferimento**: nessun personaggio, disegno o icona riconoscibile come suo. L'impostazione è però simile per le scelte già approvate: cornici ovali, scudo per la Provocazione, involucro per lo Scudo, attacco in basso a sinistra e salute in basso a destra, carta con ovale in alto, nastro del nome e riquadro del testo (la più vicina).

Per chi sviluppa: `python3 strumenti/immagini.py CARTELLA_ORIGINALI [CARTELLA_CONTROLLO]` rifà tutte le versioni leggere (Pillow, numpy, scipy, opencv). Per il compito 5: i pezzi si montano con `src/immagini.ts` e `src/immagini.css`.

## Compito 5: approvato

Provato e approvato dall'utente il 30/12/2026.

Dal gioco: **https://axonaudio91.github.io/mio/**, tasto «Gioca».

- Scelta tra tutti gli 8 eroi, poi il tavolo contro 7 avversari del computer.
- Si compra, si vende, si gioca e si riordina trascinando (dito o mouse). Un tocco (o il tasto destro) apre la carta grande con le parole chiave.
- Magie, potere dell'eroe, triple e dorate, premio e «scegline una» (si può nascondere per guardare il campo).
- Tempo a scadenza, rosso con la miccia negli ultimi 10 secondi. Allo scadere le scelte aperte si risolvono a caso.
- A fine turno un riepilogo (vincitore e danni). Il combattimento animato è il compito 6.
- Durante una partita la ricarica automatica aspetta il ritorno alla pagina iniziale.

Dopo la prima occhiata dell'utente: creature, eroe, mano e magie ingranditi e più vicini, come nel video di riferimento.

Provato: `npm test`; `npm run prova` (schermi da 740x360 a 1440x900 senza sovrapposizioni, trascinamenti col mouse, tempo scaduto, ricarica rimandata); 25 partite intere giocate in automatico con dito e mouse, senza errori. Non ancora provato su un telefono vero.

Limiti: la partita non si salva (chiudendo la pagina si perde); niente suoni; l'eroe eliminato vede il proprio piazzamento e non il resto della partita.

Pubblicazione: quella di «Compito 4 approvato» era fallita perché una prova delle partite aveva superato i 5 secondi sul computer di GitHub, più lento. Il tempo massimo delle prove è ora di 60 secondi.

Per chi sviluppa: `src/tavolo/` (`arbitro.ts` crea la partita e muove gli avversari; `tavolo.ts` la conosce solo tramite vista, mosse valide, muovi ed eventi del giocatore). Per il compito 6: gli eventi dello scontro arrivano a `riepilogo()` in `tavolo.ts`.

## Compito 6: approvato

Approvato dall'utente il 31/12/2026, dopo il ritocco di fluidità.

Dal gioco: **https://axonaudio91.github.io/mio/**, tasto «Gioca».

- A fine turno il tavolo passa allo scontro: squadra ed eroe del giocatore in basso, avversario in alto. Il riepilogo di 8 secondi non c'è più.
- Gli eventi del motore si vedono nel loro ordine: attacchi, danni, Provocazione, Scudo dato e rotto, Veleno, Rinascita, Doppio attacco, Inizio scontro, Commiato, evocazioni, bonus, monete. «Arrivo» si vede sul tavolo di reclutamento, quando si gioca la creatura.
- Alla fine i superstiti caricano il proprio eroe (livello taverna più livelli), che colpisce quello sconfitto; poi «Reclutamento».
- Tasti «Velocità ×1/×2/×3» (ricordata sul telefono) e «Salta» (un tocco va al risultato, due tornano subito). Dopo 8 attacchi il ritmo sale da solo, fino a 2,2 volte.
- Scelta iniziale tra 4 eroi a caso. Chi è eliminato vede il piazzamento e può guardare gli altri fino al vincitore, turno per turno (solo risultati, non gli scontri animati).
- Niente suoni né online.

Provato: `npm test` (su 3000 scontri a caso, rivedere gli eventi porta alle stesse creature decise dal motore); `npm run prova` su schermi da 740x360 a 1440x900; uno scontro 7 contro 7 registrato e controllato a immagini. Fluidità misurata solo nel browser di prova con processore rallentato, non su un telefono vero.

Tempi: uno scontro molto pieno (19 attacchi, 21 morti) dura circa 35 secondi a velocità ×1.

Per chi sviluppa: `src/tavolo/regia.ts` (passi presi dagli eventi, senza grafica) e `src/tavolo/animazione.ts`. `Posto.prosegui()` fa giocare un turno quando il giocatore è fuori.

Ritocco del 31/12/2026, dopo la richiesta di più fluidità: attacco e colpo all'eroe sono un movimento solo, senza stacchi; l'anello rosso segue chi attacca; spostamenti più morbidi; chi muore sfuma; immagini preparate prima, per non sfarfallare; corretto il salto del tavolo quando viene colpito l'eroe.

## Compito 7: approvato dall'utente il 31/12/2026

Dal gioco: **https://axonaudio91.github.io/mio/**, tasto «Gioca».

- **Tre difficoltà**, scelte sotto gli eroi (si ricorda l'ultima; la prima volta è Normale). Cambia solo la bravura: regole, carte, monete e tempo sono uguali, e nessun avversario vede ciò che è nascosto.
  - Facile: compra d'impulso, potenzia tardi, usa poco il potere, non riordina le creature.
  - Normale: gioca con ordine, segue una fazione, cerca le triple.
  - Difficile: sceglie la fazione in base a quello che trova, insegue triple e combinazioni, potenzia al momento giusto, mira con magie e potere, dispone le creature.
- **Salvataggio**: la partita si salva a ogni mossa. Riaprendo, «Gioca» chiede se continuare o abbandonare. Uno scontro già deciso non si rifà e il tempo del turno non riparte da capo. Se dopo un aggiornamento la partita non si può recuperare, il gioco avvisa. Se si apre in due finestre, quella rimasta indietro si ferma.
- **Menu in partita** (tasto in alto a destra): Opzioni (velocità degli scontri, schermo intero), Resa con conferma, «Esci e salva», «Torna alla partita». Il video di riferimento, per come è descritto in [RIFERIMENTO_VIDEO.md](RIFERIMENTO_VIDEO.md), non mostra questo menu: la disposizione è una scelta del Costruttore.
- **Schermata finale**: piazzamento, squadra con cui si è usciti, «Gioca ancora», «Menu» e, se la partita continua, «Guarda chi vince».

### Difficoltà misurate

6.000 partite per riga, quattro avversari di un tipo contro quattro dell'altro (posto medio: più basso è meglio, 4,5 è la parità).

| Sfida | Più forte: posto, vittorie | Più debole: posto, vittorie |
|---|---|---|
| Normale contro Facile | 2,60 · 25,0% | 6,40 · 0,0% |
| Difficile contro Normale | 3,22 · 22,1% | 5,78 · 2,9% |
| Difficile contro Facile | 2,55 · 25,0% | 6,45 · 0,0% |

Un solo giocatore che gioca come Normale, contro sette avversari (2.000 partite): contro Facile vince sempre, contro Normale arriva in media 4,53, contro Difficile 6,70.

Bilanciamento con gli avversari nuovi, con cinque correzioni alle carte approvate e applicate: [BILANCIAMENTO.md](BILANCIAMENTO.md).

Sono misure tra avversari automatici: quanto sia difficile per una persona si vede solo giocando.

Provato: `npm test`; `npm run prova` (menu, ripresa, resa e finale su schermi da 740x360 a 1440x900); `npm run partite` (cinque partite intere nel browser, da 740x360 a 1440x900, con ricariche a metà). Provato dall'utente con esito positivo.

Limiti: niente suoni né online; la partita salvata resta solo sul dispositivo e sul browser usati.

Per chi sviluppa: avversari in `src/motore/bot/`, salvataggio in `src/tavolo/salvataggio.ts` (alzare `FORMATO` se cambia la forma dei dati salvati).

## Targhetta della fazione sulla carta grande: approvata dall'utente il 31/12/2026

Aggiunta chiesta dall'utente dopo il compito 7. Tocca una carta (tavolo, scontro, premio per la dorata, Galleria): in basso al centro c'è la fazione, «Avventore» o «Magia», con forma e simbolo diversi. Controllato in automatico che non copra testo né numeri su tutte le carte, normali e dorate. In una seconda passata è diventata una placchetta di metallo con smalti spenti.

## Compito 8: approvato dall'utente il 31/12/2026

Dal gioco: **https://axonaudio91.github.io/mio/**.

- **Menu principale** con «Battaglia»; partita classica, avventura, tornei, collezione, missioni e amici sono «in arrivo».
- **Menu Battaglia**: illustrazione (immagini già nostre), «Gioca» tondo, difficoltà (ora si sceglie qui), «Riprendi» quando c'è una partita salvata.
- **Ricerca avversari** con rullo di frasi nostre e consigli, poi scelta dell'eroe, «8/8 giocatori pronti» con le fazioni e il primo avversario. Un tocco salta le attese. È solo scena: gli avversari sono del computer, niente online.
- **Effetti** per comprare, vendere, potenziare, ricambiare, congelare, giocare, tripla, dorata, magie, potere, vittoria, piazzamento alto e sconfitta.
- **Suoni** per le stesse azioni, per il combattimento e per gli ultimi 5 secondi; **musica** per i menu, per il tavolo e per lo scontro. Ritocco del 31/12, dopo la prima prova: suoni e musiche di gusto medievale notturno e attacchi più spettacolari (fendente, scoppio, faville, scossa, contraccolpo).
- **Opzioni** (nel menu e in partita): volume di musica ed effetti, silenzio, effetti ridotti. Restano salvate. Se il telefono chiede di ridurre il movimento, gli effetti partono ridotti.
- L'audio parte al primo tocco e si ferma in secondo piano. Funziona senza rete (circa 2,4 MB in più).

Provato: `npm test`; `npm run prova` (menu e ricerca su più schermi; audio che si accende, si ferma a pagina nascosta e riparte; opzioni ricordate; in silenzio nessun suono; suoni disponibili senza rete; con le stesse mosse la partita è identica con e senza effetti); `npm run partite`. Tutto in un browser di prova su computer.

Limiti: **non provato su un iPhone o un telefono vero**; i suoni non sono stati giudicati a orecchio da nessuno. Su iPhone, con il tasto del silenzioso attivo il gioco non si sente (scelta voluta).

Per chi sviluppa: `src/audio/audio.ts`, `src/tavolo/effetti.ts`, `src/tavolo/attesa.ts`, `src/inizio.ts`, `src/effetti.css`. `python3 strumenti/suoni.py CARTELLA_KENNEY` rifà i suoni.

Gli effetti per singola carta sono diventati il compito 8B.

### Musiche di Suno (31/12/2026)

Menu, taverna e scontro hanno le musiche fatte con Suno dall'utente e da un suo amico (due account), al posto di quelle composte dal Costruttore. Di ogni brano suona un giro di 73-84 secondi richiuso su se stesso, tutti allo stesso volume. I suoni pesano circa 2,4 MB in tutto (prima 1,1) e funzionano senza rete.

Le condizioni di Suno ammettono l'uso in un progetto personale senza guadagno, ma non dicono se i file si possono mettere in una repository pubblica. L'utente, avvisato, il 31/12/2026 ha deciso di pubblicarle. Dettaglio in [CREDITI.md](CREDITI.md).

Provato con `npm test` e `npm run prova`; non ancora ascoltato sul telefono. Il compito 8 è approvato.

Per chi sviluppa: `python3 strumenti/musiche.py CARTELLA_ORIGINALI` rifà i tre file e stampa le durate da copiare in `src/audio/audio.ts`.

## Compito 8B: approvato dall'utente il 31/12/2026

Dal gioco: **https://axonaudio91.github.io/mio/** e **galleria.html** (tocca una carta, poi «Prova effetto»).

- **Stile di fazione**, riconoscibile da forma, colore e suono d'apertura: Dispensa (arancio, anello tratteggiato, pentolino), Muschio (verde, anello irregolare, legnetto), Lanterne (azzurro, raggi, campanella), Gazze (prugna, rombo, monetine), Avventori (peltro, anello a punti, liuto).
- **40 creature e 2 gettoni**: ingresso in campo, attacco, abilità e morte con disegni e suono propri (la morte è la voce della carta, più bassa e lenta). **8 magie e 8 poteri** (attivi e passivi) con un effetto e un suono ciascuno.
- **10 scene** di circa un secondo e mezzo, un tocco le salta: Sua Maestà la Credenza, Grande Rospo Lunare, Faro Errante, Re dei Borsaioli, Gran Calderone, Vecchia Quercia Ciarliera, Lampionaio Gigante, Baronessa Cornacchia, Drago da Salotto, Torta a Sorpresa. Partono quando le giochi; nello scontro, una volta per creatura, quelle di Credenza, Faro, Re, Lampionaio, Drago e Torta.
- **Fine turno**: i bonus di «Fine turno» ora si vedono sul tavolo, circa un secondo (meno a ×2 e ×3), prima dello scontro. Un tocco passa subito.
- Valgono velocità degli scontri (per scontro e fine turno), Salta, effetti ridotti e volumi.
- Regole e carte non sono cambiate.

Provato: `npm test` (ogni carta ha scheda e suoni propri, udibili, brevi e senza distorsione); `npm run prova`; `npm run partite`; in un browser su computer, le 58 voci di «Prova effetto», le scene, una partita con carte forti in campo, Salta ed effetti ridotti. Con il processore rallentato 4 volte lo scontro più pieno resta intorno a 60 fotogrammi al secondo, con qualche scatto isolato.

L'utente ha provato e ha risposto «tutti ok», senza modifiche richieste.

Nota: «Ingresso» per gli eroi non c'è: hanno solo il potere.

Per chi sviluppa: schede in `src/carte-effetti/schede.ts` (una riga per carta), disegni in `forme.ts`, suoni calcolati nel gioco da `src/audio/sintesi.ts` (nessun file da scaricare).

## Compito 5B: ritocco del tavolo (approvato dall'utente il 01/01/2027)

Provato su iPhone e approvato il 01/01/2027. Chiesto dall'utente il 31/12/2026, realizzato e ritoccato il 01/01/2027. Regole e carte non sono cambiate.

Dal gioco: **https://axonaudio91.github.io/mio/**, «Battaglia», «Gioca».

- **Tavolo:** il fondo è il disegno dell'utente (Gemini), uguale in reclutamento e scontro: in alto l'oste (nello scontro l'eroe avversario) sulla nicchia con stendardi e livello ai lati; al centro le creature in vendita e le mie; in basso il mio eroe sulla nicchia, potere a destra, mano e monete in basso a destra. Per non deformarlo le fasce sono tagliate e la parte centrale riempie lo spazio.
- **Menu e tempo:** disegni dell'utente (targa e quadrante con clessidra).
- **Scontro:** tolti la scritta «Scontro» e i tasti «Velocità» e «Salta» (chiesto il 01/01/2027); la velocità si sceglie in Menu, Opzioni.
- **Al centro:** creature, eroi e nicchie stanno al centro dello schermo.
- **Locanda:** in alto al centro l'oste nella cornice ad arco, accanto lo stendardo del livello della taverna. Potenzia a sinistra, Ricambia e Congela a destra: stendardi senza parole col costo in cima (grigio: non si può; Potenzia grigio senza moneta: livello massimo; Congela acceso: taverna congelata). Disegni dell'utente (Gemini), più piccoli dei precedenti.
- **Vita e armatura:** sui ritratti degli eroi (tavolo, scontro, scelta, scheda) cornice ad arco, armatura nello scudo a destra e vita nella goccia sotto; senza armatura lo scudo non c'è; la vita persa è un numero rosso bordato di chiaro.
- **Colore:** il tavolo è viola, come lo scontro (chiesto dall'utente il 01/01/2027).
- **Classifica:** colonna di ritratti compatti senza numeri; il prossimo avversario è in rosso e sporge; toccando un ritratto compaiono nome, vita e armatura.
- **Carte in mano:** sporgono dal bordo in basso. Un tocco solleva la carta grande sopra la mano, con le parole chiave; il bordo è luminoso se si può giocare. Si trascina dalla mano o dalla carta grande. Un altro tocco (sulla carta o altrove) la abbassa.
- **Livello:** stendardo con le stelline su creature e carte. Il costo resta solo sulle magie (sotto lo stendardo, visibile anche a mano piena) e sul potere dell'eroe.
- **Vendita:** si vende solo sopra la nicchia dell'oste, nella zona «Vendi»; mentre si trascina gli stendardi si fanno da parte. Il riordino è quello di prima.

Provato: `npm test`; `npm run prova` (667x375 e 844x390 col tocco simulato: ognuna delle 10 carte si solleva, testo intero, spiegazioni dentro lo schermo, trascinamento dalla mano e dalla carta grande, riordino e vendita; mano piena e sovrapposizioni da 740x360 a 1440x900). Tutto in un browser su computer, **non su un telefono vero**. La prova degli amici (`strumenti/prova-amici.py`) non è partita nell'ambiente di lavoro, che non raggiunge il servizio; il compito non tocca gli amici.

Da sapere:

- In mano si vede solo la parte alta delle carte: attacco e salute si leggono sollevandole.
- Sulle dorate in campo lo stendardo copre in parte la corona; il bordo sagomato resta.
- Con 7 o più carte in mano le carte si stringono molto (l'eroe resta sulla sua nicchia); toccandole si leggono come prima.
- «Fine turno» ha il disegno nuovo dell'utente (montato il 01/01/2027).
- Nello scontro il bonus (per esempio +2/+0) compare in basso sulla creatura e non copre più «Inizio scontro».
- Corretto il difetto del 01/01/2027 (video dell'utente, iPhone): a ogni colpo lo scontro saltava in su di metà schermo. Era la scossa dei colpi, che ricentrava il tavolo come nella vecchia disposizione. Riprodotto e ricontrollato con il motore di Safari su computer (WebKit); `npm run prova` ora controlla che durante gli attacchi, miei e avversari, il tavolo resti fermo.
- La Galleria mostra ancora i vecchi pulsanti Potenzia, Ricambia e Congela, non più usati sul tavolo.
### Disegni

Tutti i pezzi del tavolo nuovo (voci 80–96 e il fondo del tavolo) sono generati dall'utente con Gemini e montati il 01/01/2027: fondo, tasto Menu, quadrante del tempo, stendardi, stelline, scudo, segno della vita, cornice del ritratto dell'eroe, cornici della classifica, zona «Vendi», segni Veleno, Rinascita e Doppio attacco. Nella pagina dei prompt non resta nulla da generare.

Per chi sviluppa: `src/tavolo/locanda.ts` (stendardi-tasto), `strumenti/locanda.py` (immagini 81–94), `strumenti/fondo-tavolo.py` (fondo a fasce), `strumenti/tasti-tavolo.py` (95–96), `eroe()` in `pezzi.ts` (vita e armatura), `stendardo()` in `src/immagini.ts`, carta sollevata (`alza`, `abbassa`) in `tavolo.ts`.

### Tutorial di Battaglia (da provare)

Chiesto dall'utente il 01/01/2027. Compare solo la prima volta che si gioca in Battaglia.

- Nove passi brevi, ognuno quando serve: comprare, giocare, tempo del turno e «Fine turno», vita e scudo, Potenzia, Ricambia, Congela, vendere e riordinare, potere dell'eroe. Il pezzo spiegato resta illuminato.
- Durante una spiegazione il tempo è fermo. «Ho capito» (o un tocco) la chiude; «Salta» chiude tutto il tutorial.
- Chi l'ha finito o saltato non lo rivede. Si rivede con «Rivedi il tutorial» in Opzioni (pagina iniziale o Menu in partita).
- Si ricorda su ogni telefono, non sul conto: su un telefono nuovo ricompare.
- Anche chi giocava già lo vede una volta, alla prossima partita.
- Nessun disegno nuovo.

Provato in un browser su computer (667x375 e 844x390), non su un telefono vero. Per chi sviluppa: `src/tavolo/guida.ts`.

## Correzione: riordino delle creature (approvata dall'utente il 01/01/2027)

Difetto segnalato dall'utente: spostando una creatura verso destra veniva venduta.

- **Causa:** la vendita scattava ovunque appena il dito saliva di 6 pixel sopra la fila, senza guardare l'oste. Presa nella parte alta, una creatura si vendeva con un movimento di 25 pixel verso l'alto. Con un dito perfettamente orizzontale i due versi funzionavano: che verso destra il dito salga (l'arco del pollice destro) è la spiegazione probabile, non verificata sul telefono dell'utente.
- **Ora:** si vende solo lasciando la creatura nella zona «Vendi» sopra l'oste; si riordina lasciandola nella fila, anche un po' più in alto o più in basso, nel posto più vicino al dito; altrove non succede nulla.
- **Provato:** `test/rilascio.test.ts` e `npm run prova`, col tocco simulato su 667x375 e 844x390, con 2 e 7 creature, da ogni posto a ogni posto. Non su un telefono vero.

Per chi sviluppa: la regola sta in `src/tavolo/rilascio.ts`.


## Compito 9A: accesso e amici (approvato dall'utente il 01/01/2027)

Fatto: server su Cloudflare (`server/`), finestra «Amici» con invito, soprannome, codice di recupero, lista con chi è collegato, inviti e rimozione riservati al proprietario; pubblicazione automatica; prove. Dettagli in `docs/SERVER.md`.

Da fare dall'utente, una volta: account Cloudflare e i tre segreti del repository (vedi `docs/SERVER.md`), poi Actions → «Pubblica il gioco» → Run workflow. Finché mancano, «Amici» resta «in arrivo». Il 01/01/2027 l'utente ha creato account e segreti: server e gioco pubblicati con successo. Provato dall'utente: funziona.

Non compreso: partite online (9B).

## Compito 8C: suoni e scontri più seri (approvato dall'utente il 02/01/2027)

Chiesto dall'utente il 01/01/2027. Scelta fatta lo stesso giorno sulla pagina di prova (poi tolta): suono **A «Legno secco»**, movimento **«Semplice»**. Le prime versioni con ferro e scudi erano state scartate («troppo metallico, una roba più legnosa senza troppi fronzoli»).

Nel gioco:

- **Colpo tra creature:** sibilo breve e colpo di legno, 4 varianti del colpo e 3 del sibilo, mai la stessa due volte di fila. Da 6 di attacco in su un colpo più grave (3 varianti).
- **Stesso stile:** colpo all'eroe, morte, Scudo che si rompe, evocazione, rinascita. Vittoria, sconfitta e fine di ogni scontro: tamburi di guerra e, a fine partita, un corno basso. Musica invariata.
- **Animazioni:** rincorsa, scatto, un istante fermo sull'urto, scossa breve, schegge di legno e polvere; chi muore si spezza in due e cade. Via il cerchio rosso, la stella, il fendente azzurro e le scintille.
- **Voci delle carte:** in attacco, morte ed evocazione restano i disegni propri di ogni carta ma non i suoni, che coprivano il legno. I suoni delle abilità restano.
- La scossa muove creature ed effetti, mai il tavolo. Con effetti ridotti niente schegge, scosse né pezzi. Regole e carte invariate, nessun disegno nuovo.

Provato: `npm test`, `npm run build`, `python3 strumenti/prova.py`, scontri veri a 844x390 e 667x375 (tavolo fermo, nessun errore, nessun pezzo rimasto). Non provato su un telefono vero; i suoni di vittoria, sconfitta, eroe, morte, Scudo ed evocazione **non li ha ancora ascoltati nessuno**.

Per chi sviluppa: `python3 strumenti/suoni-scontro.py CARTELLA_KENNEY CARTELLA_VCSL` rifà suoni di prova e del gioco; le varianti sono in `VARIANTI` (`src/audio/audio.ts`). La pagina di prova è stata tolta il 02/01/2027.

## Targa delle spiegazioni (approvata dall'utente il 02/01/2027)

Chiesta dall'utente il 01/01/2027, fuori dai compiti numerati.

- La targa disegnata dall'utente (Gemini) fa da riquadro delle spiegazioni accanto alla carta grande (dalla mano, dal campo, in vendita, magie, eroe) e negli altri riquadri uguali: oste, potere degli avversari, scelta dell'eroe. Una targa per potere: gli angoli e la gemma non si deformano, la treccia si ripete. Oltre due, su due colonne.
- Accanto alle carte si spiegano solo Provocazione, Scudo, Veleno, Rinascita, Doppio attacco, Arrivo, Commiato e Inizio scontro. Tolti «Fine turno», «Evocare» e «Dorata»; il potere dell'eroe non si ripete più. Senza poteri speciali non c'è riquadro.
- Il riquadro dell'oste (Potenzia, Ricambia, Congela) e quello del potere di un avversario tengono il loro testo: non c'è una carta che lo dica.

Provato: `npm test`, `npm run build`, `python3 strumenti/prova.py`, schermate a 844x390 e 667x375. Non provato su un telefono vero.

Per chi sviluppa: `python3 strumenti/targa.py targa.jpg` rifà `public/immagini/tavolo/targa.webp` e `targa-gemma.webp`.

## Compito 9B: partite online (da provare)

Chiesto dall'utente il 02/01/2027. Dentro Battaglia c'è «Con gli amici»: stanza, invito agli amici collegati, «Inizia», scelta dell'eroe, turni e scontri uguali alla partita contro il computer. Nei menu compare un riquadro per l'invito o per rientrare. Dettagli tecnici in `docs/SERVER.md`, regole in `docs/DECISIONI.md`. Regole del gioco e carte invariate, nessun disegno nuovo. Tolta la pagina di prova dei suoni.

Provato: `npm test` (anche stanze e server con più giocatori); `strumenti/prova-online.py` con tre telefoni simulati nel browser e il server in locale (invito, turni, rete che cade, rientro, uscita di chi ha creato la stanza, resa, fine partita, versione diversa, partita contro il computer senza rete). **Non provato** su telefoni veri né con 8 persone; il server pubblicato non è stato provato con una partita.

Corretto il 02/01/2027: nello scontro l’eroe, ingrandendosi per il colpo finale, usciva di circa 10 punti dallo schermo (difetto del gioco, non della prova). Ora cresce verso il centro (`tavolo.css`). `strumenti/prova.py` guarda anche ogni passo delle animazioni degli eroi; tutte le prove passano.

Come si prova con un amico:

1. Entrambi chiudono e riaprono il gioco.
2. Si apre «Amici»: tu come proprietario, l'amico con il suo invito (se non è mai entrato, prima gli crei l'invito lì).
3. Battaglia → «Con gli amici» → «Crea una stanza» → «Invita» accanto al suo nome.
4. Lui tocca «Entra» nel riquadro che gli compare; tu premi «Inizia».
5. Durante la partita: l'amico chiude il gioco, dopo un turno lo riapre e tocca «Rientra».

## Correzioni del 02/01/2027 (approvate dall'utente il 02/01/2027)

Chieste dall'utente il 02/01/2027, con due video da iPhone. Regole e carte invariate.

1. **Vendita senza buchi:** comprata una carta, le altre tornano al centro scivolando.
2. **Cambio di fase:** «Scontro!» e «Reclutamento» sullo stendardo disegnato dall'utente (Gemini); la scritta la mette il gioco. Taverna, mano e colonna di destra si ritirano ai bordi e rientrano; l'avversario appare e si ritira.
3. **Miccia a scatti, causa:** il video mostra che su iPhone la fiamma, ogni 100 ms, tornava all'inizio della corda e correva fino al punto giusto. Veniva da una transizione di `left` calcolata da una variabile, riavviata a ogni passo dell'orologio. Nel motore di Safari su computer (WebKitGTK) il difetto non si riproduce: la causa è letta dal video e dal codice. Ora corda e fiamma hanno un'unica animazione lineare lunga 10 secondi, che si ferma col tempo. Il numero dei secondi nel video cambiava già circa una volta al secondo.
4. **Titoli** «Battaglia» e «Scegli il tuo eroe» staccati dal bordo in alto.
5. **«Inizio scontro»** e le altre scritte sulle creature avversarie restano sulla creatura, senza coprire l'eroe.
6. **Stendardi non utilizzabili:** smorti e senza bagliore, ma col colore e il simbolo riconoscibili.

Provato: `npm test`, `npm run prova` (compresi amici e online), e una partita online con il server in locale nel motore di Safari su computer (WebKitGTK): carte riallineate, 253 fotogrammi di miccia senza ritorni (passo massimo 1,1 punti), nessun errore. **Non provato su un iPhone.**

### Miccia disegnata (da provare)

Corda e fiamma generate dall'utente (voci 97 e 98), montate con `strumenti/miccia-immagini.py`. Il movimento è quello approvato. Provata nel motore di Safari su computer, non su un iPhone.

## Compito 9C: Duello 1 contro 1 (rimandato dall'utente il 02/01/2027, non realizzato)

Deciso il 02/01/2027: 30 di vita, limite al colpo 5/10/15, attesa di 2 minuti se uno si scollega.

Si fa dopo il 7B. Stima su 200 partite tra due avversari automatici: con 30 di vita e il tetto 5/10/15, mediana 11 turni (8 su 10 tra 8 e 13); senza tetto, mediana 10 turni e colpi fino a 35.

## Compito 5C: coerenza grafica (da provare)

Chiesto dall'utente il 02/01/2027, da fare prima del 9C (Duello, rimandato). Elenco di ciò che stona: [COERENZA.md](COERENZA.md). Regole e carte non sono cambiate.

**Fatto il 02/01/2027 (da provare):**
- Montati Finestra (99: Opzioni, Crediti, Installa, Amici, menu di partita, fine partita, ricerca, tutorial, schede, riquadro laterale di Battaglia) e Tassello (100: tasti piccoli di menu, Battaglia, Opzioni, Amici). Si allungano senza deformare angoli e decori (`strumenti/coerenza-immagini.py`, `src/interfaccia.css`). Scritte piccole dei tasti da 10 a 12 punti.
- Icona della Mestolata (101): tasto del potere, scelta dell'eroe, scheda del giocatore.
- Icona dell'app (112) per iPhone, Android e computer (`strumenti/icone.py`); per Android il disegno è rimpicciolito perché il ritaglio a cerchio non lo tagli.
- «Galleria» e «Prova motore» spostate dentro «Crediti».
- Ritratto vuoto nella scelta dell'eroe online: non è un difetto, la schermata era scattata prima che l'immagine fosse caricata. La prova ora aspetta e controlla che tutti i ritratti compaiano.

**Aggiunta del 02/01/2027: colpo finale e segni dei danni** (dal video dell'utente).
- Da rifare: il pallino arancione col numero sull'eroe vincitore, il colpo che vola dalle creature superstiti all'eroe sconfitto, il segno del danno all'impatto, le macchie rosse sulle creature. Volo e impatto più belli, suono coerente con quelli dello scontro.
- **Fatto (da provare):** disegni 113–116 montati (`strumenti/colpo-immagini.py`, `public/immagini/colpo`). Il conteggio sta in un medaglione accanto al vincitore; piccole comete di cristallo partono dalle creature superstiti; una cometa grande va sull'eroe sconfitto, con scoppio di cristalli e il numero sul rubino. Lo stesso rubino segna i danni sulle creature. Suoni: quelli dello scontro (sibilo, colpo forte, colpo sull'eroe). Regole e carte non sono cambiate.

Approvati dall'utente il 02/01/2027: le tre prove (99–101) e l'icona dell'app (112). Il 5C nel suo insieme resta «da provare».

**Sbloccate il 02/01/2027:** l'utente può generare 102–111 (targhetta, casella, fondo, 7 icone dei poteri) e 117–120 (icone del menu). Finché non ci sono, le voci larghe del menu, la difficoltà e gli avvisi restano lisci.

Cosa prova l'utente: il finale di qualche scontro, vinto e perso, con il volume acceso; genera le 102–111 e 117–120.

## Compito 7B: difficoltà del computer (da fare)

Chiesto dall'utente il 02/01/2027, da fare dopo il 5C e prima del 9C. Per ora solo annotato.

Il problema: contro il computer a Normale fa fatica a vincere; dopo pochi turni l'avversario ha già creature di taverna 4.

Quando si farà:

- Controllare che il computer rispetti davvero monete, costi di potenziamento e regole come l'utente.
- Misurare turno per turno il suo livello taverna nelle tre difficoltà e confrontarlo con ciò che può ottenere una persona.
- Verificare anche le creature che schiera, comprese quelle avute da triple e magie.
- Poi proporre in parole semplici come ammorbidire Facile e Normale. Non cambiare niente senza il sì dell'utente.

## Compito 10: sei categorie nuove (10A approvato)

Diviso il 02/01/2027 in 10A (solo progetto), 10B (prime due fazioni giocabili), 10C (altre quattro) e 10D (8 eroi).

Chiesto dall'utente il 01/01/2027. Solo annotato, non realizzato.

- Zannaferro (orchi da guerra), Figli della Mezzanotte, Spaccamonti (giganti di roccia), Megere della Palude, Vermi di Brace, Stirpe del Gelo.
- Niente non morti e niente nomi del gioco di riferimento.
- In ogni partita si sorteggiano 5 categorie; gli Avventori ci sono sempre.
- Nomi e carte li approva l'utente; le immagini le genera lui con Gemini.

Aggiunto il 02/01/2027, solo annotato, non realizzato: **8 nuovi eroi** (16 in tutto).

- Originali, alcuni legati alle nuove categorie, ognuno con un potere diverso.
- Nessun nome o potere copiato dal gioco di riferimento.
- Nomi, poteri e numeri li approva l'utente **prima** di realizzarli; i ritratti li genera lui con Gemini.

### 10A: progetto (approvato dall'utente il 02/01/2027, fazioni ed eroi tutti)

Prompt Gemini nella pagina delle immagini, voci 121-183 (54 creature, 1 gettone, 8 eroi), da generare. Gli orchi hanno la pelle grigia (scelta del Costruttore).

Sei fazioni (9 creature ciascuna, livelli 1-6 come Dispensa e Lanterne) e 8 eroi: [FAZIONI_NUOVE.md](FAZIONI_NUOVE.md), pagina da telefono in `proposte/fazioni/`. Copia privata dell'utente: https://claude.ai/artifact/KJ2HPqeatuBzC71fd1BnBu (si ripubblica sullo stesso link). Gioco e dati del gioco non toccati.

Regole nuove proposte: «Quando attacca» (Zannaferro), «Al gelo» e «perde attacco» (Stirpe del Gelo), posti vuoti e dare Rinascita (Figli della Mezzanotte), «Macigno» (Spaccamonti), «Quando vendi» e dare Veleno (Megere). Vermi di Brace: nessuna, solo un gettone nuovo (Vermetto).

Confermato con l'approvazione: l'eroe di una fazione compare solo se la fazione è sorteggiata.

Da controllare nel 10B-10D:
- numeri non ancora provati con le simulazioni;
- con 5 fazioni le creature in gioco sono 49 invece di 40: le triple saranno un po' più rare;
- gli avversari del computer vanno istruiti a congelare, vendere e lasciare posti vuoti;
- il regolamento dice «4 fazioni» per «una creatura di ogni fazione»: diventerà «ogni fazione presente»;
- nomi controllati solo a memoria contro il gioco di riferimento, non con una ricerca.

### Aggiunta al 10A: gettoni (approvati dall'utente il 02/01/2027)

Gemello Superstite, Testa di Pupazzo, Gufetto Spettinato, Masso e Barattolo Saltellante (i Vermi di Brace hanno il Vermetto), con le cinque carte modificate che li evocano: Gemelli delle Mannaie, Pupazzo di Guardia, Ululatore, Frana Ambulante, Megera Apprendista. Valgono i testi e i numeri di [FAZIONI_NUOVE.md](FAZIONI_NUOVE.md). Regola nuova approvata: evocare durante il reclutamento (Barattolo, serve nel 10C). Prompt Gemini: voci 184-188, da generare. Numeri da provare con le simulazioni.

### 10B, 10C e 10D: montati il 02/01/2027 (da provare)

Fatti insieme, su richiesta dell'utente.

- 6 fazioni nuove (54 creature, 6 gettoni) e 8 eroi (16 in tutto), con le immagini dell'utente. 5 fazioni per partita.
- Regole nuove in [REGOLE_BATTAGLIA.md](REGOLE_BATTAGLIA.md); avversari del computer istruiti a congelare, vendere e lasciare posti vuoti.
- Effetti, suoni, targhette e scene per le carte nuove.
- Immagini 102–111 e 117–120: montate (targhetta per titoli e avvisi, caselle per le voci del menu, sfondo delle attese, icone dei poteri e del menu). La casella per ora non è usata su righe e campi da compilare.
- Online: si sceglie l'eroe fino a 5 persone di sicuro; in 6-8 può capitare che sia sorteggiato, perché gli eroi non si ripetono (da 10 a 15 possibili secondo le fazioni).
- Gli eroi nuovi non hanno un'icona del potere.
- Le partite salvate prima dell'aggiornamento continuano con le 4 fazioni di prima.

Prove: 382 automatiche, quelle nel browser (gioco, amici, online), 6000 partite simulate senza errori. Le 10 fazioni sono equilibrate (tra 11,3% e 14,5% di vittorie). **Agata la Doratrice** era troppo forte (34% di vittorie con «+3/+3»): portata a «+1/+1» con il sì dell'utente il 02/01/2027 (circa 18%, 3000 partite). Deboli: Gruna 7,5%, Orsolo 7,2%, Ferrante 7,3% (come Rosalinda e Ottavia, 6-7%).

Cosa prova l'utente: qualche partita contro il computer, poi una online.

## Compito 10E: più carte per ogni fazione (in corso: prima ondata, solo progetto)

### Prima ondata (02/01/2027)

4 creature nuove per ognuna delle 10 fazioni (40, più 6 gettoni): [ONDATA_1.md](ONDATA_1.md), pagina da telefono in `proposte/ondata1/`, copia privata dell'utente: https://claude.ai/artifact/RUHaHWnAAafD7fTUQ3PVhx (si ripubblica sullo stesso link). Gioco e dati del gioco non toccati; 10B, 10C e 10D restano «da provare».

- **Approvate tutte le 10 fazioni** il 02/01/2027, gettoni compresi. Prompt Gemini: voci 197-242, da generare. Manca il montaggio nel gioco, con le prove di bilanciamento.
- Icone dei poteri degli 8 eroi nuovi: prompt alle voci 189-196, da generare; poi vanno montate.
- Piccole novità per il motore, quando si monterà: dare Provocazione (Lanterne) e Rinascita (Figli della Mezzanotte) durante lo scontro.
- Numeri non provati. Nomi controllati a memoria, non con una ricerca.
- Triple: misura su 300 partite con carte finte in [ONDATA_1.md](ONDATA_1.md); da decidere prima della seconda ondata (4 fazioni per partita, quante creature in tutto).

- Obiettivo: circa 22 creature per ciascuna delle 10 fazioni, vecchie e nuove.
- Si aggiungono a ondate di 4-5 per fazione, ognuna approvata dall'utente e bilanciata.
- Dati e codice vanno preparati fin dal 10B per aggiungerle senza rifare il gioco. Oggi una carta nuova richiede: i dati in `dati/carte.json`, l'effetto in `src/motore/effetti.ts` (solo se ha un testo speciale), la scheda di suoni ed effetti in `src/carte-effetti/`, l'immagine e le prove. Alcune prove contano le carte di oggi e andranno aggiornate.
- Le carte attuali non cambiano.

## Compito 18: aggiornamenti periodici (da fare)

Chiesto dall'utente il 02/01/2027. Solo annotato, non realizzato.

- Finito il gioco, pubblicare a intervalli nuove categorie, eroi, carte, eventi e sfide.
- Dal compito 10 in poi, dati e codice vanno preparati perché si possano aggiungere contenuti senza rifare il gioco e senza rompere partite e collezioni già salvate.

## Galleria per fazione (da provare)

Chiesta il 02/01/2027 tramite l'Architetto. Nella Galleria le creature sono raggruppate per fazione (le 10 più gli Avventori), dal livello più basso al più alto; in alto un tasto per ciascuna, «Su ↑» per tornare ai tasti. Eroi e oste, gettoni e magie restano a parte. Regole e carte invariate.

Provata in un browser su computer a 390x844, 844x390 e 667x375 col tocco simulato, non su un telefono vero.
