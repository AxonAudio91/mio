# Il server: accesso e amici

Cloudflare Workers con un Durable Object (database SQLite), piano gratuito. Codice in `server/`, parte nel gioco in `src/online/`.

## Limiti del piano gratuito (controllati sulla documentazione ufficiale il 31/12/2026)

- 100.000 richieste al giorno; i messaggi in arrivo su un collegamento aperto contano 1 ogni 20.
- Durable Objects: 13.000 GB-s al giorno, 5 milioni di righe lette e 100.000 scritte al giorno, 5 GB in tutto.
- 10 ms di calcolo per richiesta nel Worker, 30 secondi nel Durable Object.
- Oltre il limite le operazioni falliscono fino alle 00:00 UTC: nessun addebito. Non serve una carta.
- Cloudflare può chiudere i servizi gratuiti a sua discrezione.
- Per un gruppo di amici il margine è molto largo. Con il 9B vanno ricontati i 10 ms: oggi il motore sta nel Durable Object.

Pagine: developers.cloudflare.com/workers/platform/limits, /workers/platform/pricing, /durable-objects/platform/pricing, /durable-objects/platform/limits, cloudflare.com/terms.

## Pubblicazione

Automatica, a ogni salvataggio su `main` (`.github/workflows/pubblica.yml`): prima il server, poi il gioco, che riceve l'indirizzo del server. Servono tre segreti del repository (Settings → Secrets and variables → Actions):

| Segreto | Che cos'è |
|---|---|
| `CLOUDFLARE_API_TOKEN` | gettone creato con il modello «Edit Cloudflare Workers» |
| `CLOUDFLARE_ACCOUNT_ID` | identificativo dell'account Cloudflare |
| `CHIAVE_PROPRIETARIO` | chiave inventata dal proprietario, almeno 20 caratteri |

Senza i tre segreti il gioco si pubblica lo stesso e il tasto «Amici» resta «in arrivo».

## Come funziona l'accesso

- Si entra con un invito (vale una volta, 14 giorni, lo crea solo il proprietario) e un soprannome. Niente email.
- Il dispositivo conserva un gettone; il server solo la sua impronta. Così per inviti e codici di recupero.
- Il codice di recupero collega un telefono nuovo, scollega il vecchio e viene sostituito.
- Il proprietario entra con la sua chiave; con la stessa chiave rientra da un telefono nuovo. Per cambiarla si cambia il segreto e si ripubblica.
- La rimozione cancella il giocatore e chiude i suoi collegamenti. Il soprannome torna libero.

## Protezioni

Solo il sito del gioco è ammesso dal browser; richieste piccole e controllate; 10 tentativi di ingresso ogni 10 minuti per indirizzo (tenuto solo in memoria, mai salvato); 60 richieste al minuto per giocatore; al massimo 50 giocatori, 20 inviti in attesa, 3 collegamenti a testa. Nessun registro delle richieste.

## Dati conservati

Soprannome, impronte di gettone e codice di recupero, se è il proprietario. Degli inviti: impronta e scadenza.

## Preparazione del 9B (non realizzato)

- Il motore (`src/motore/`, `src/tavolo/arbitro.ts`) gira già nell'ambiente del server: lo prova `test/server/motore.test.ts`. Lo stato è tutto JSON.
- Piano: un Durable Object per partita che tiene lo stato, riceve le mosse dal collegamento aperto, le controlla con il motore e manda a ciascuno solo la sua `vista`. Il caso lo decide il server.
- `src/online/protocollo.ts` è il contratto tra gioco e server: lì andranno i messaggi della partita.
- Da decidere: quanti giocatori veri per partita, posti vuoti al computer, tempo dei turni, chi si scollega.

## Prove

`npm test` comprende il server (`test/server/`). `npm run prova` comprende accesso e amici con due telefoni (`strumenti/prova-amici.py`).
