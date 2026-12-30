# Stato dei compiti

Stati possibili: da fare, in corso, da provare, approvato. Aggiornato il 30/12/2026.

| N. | Compito | Stato |
|---|---|---|
| 1 | Proposte grafiche | approvato |
| 1B | Prova grafica con IA (pulsante, cornice Provocazione, creatura) | approvato |
| 2 | Documento di gioco: nome, regole, mondo, 8 eroi, 40 creature | approvato |
| 4B-1 | Pagina dei prompt per le immagini IA | approvato |
| 3 | Base web installabile, licenze, pubblicazione di prova | approvato |
| 4 | Motore della Battaglia con test | approvato |
| 4B-2 | Montaggio delle immagini IA nella grafica | da fare |
| 5 | Tavolo di reclutamento | da fare |
| 6 | Combattimento animato | da fare |
| 7 | Partita contro 7 avversari del computer | da fare |
| 8 | Effetti, suoni, menu, ricerca avversari | da fare |
| 9 | Accesso, amici, partite online | da fare |
| 10 | Più eroi, creature, fazioni, bilanciamento | da fare |
| 11 | Missioni e classifica | da fare |
| 12 | Editor delle carte e votazioni con limiti di forza | da fare |
| 13 | Tornei | da fare |
| 14 | Avventura | da fare |
| 15 | Modalità classica con mazzi (8 eroi, circa 250 carte) | da fare |
| 16 | Collezione, pacchetti senza soldi veri, scambi | da fare |
| 17 | Rifiniture e guida | da fare |

I compiti grandi verranno divisi dall'Architetto. La tabella è nell'ordine di lavoro: 4B-1, 3, 4, 4B-2, 5.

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

