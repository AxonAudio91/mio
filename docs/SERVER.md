# Il server: accesso, amici e partite online

Cloudflare Workers con un solo Durable Object (database SQLite), piano gratuito. Codice in `server/`, parte nel gioco in `src/online/`.

## Limiti del piano gratuito (controllati sulla documentazione ufficiale il 31/12/2026)

- 100.000 richieste al giorno; i messaggi in arrivo su un collegamento aperto contano 1 ogni 20.
- Durable Objects: 13.000 GB-s al giorno, 5 milioni di righe lette e 100.000 scritte al giorno, 5 GB in tutto.
- 10 ms di calcolo per richiesta nel Worker. Durable Object: la pagina dei suoi limiti dice 30 secondi per ogni richiesta, messaggio o sveglia (ricontrollata il 02/01/2027).
- Oltre il limite le operazioni falliscono fino alle 00:00 UTC: nessun addebito. Non serve una carta.
- Cloudflare può chiudere i servizi gratuiti a sua discrezione.
- La pagina dei Workers non dice chiaramente se i 10 ms del piano gratuito valgano anche per i Durable Object. Se valessero, il turno più pesante (sotto) non ci starebbe sempre.

Misura del motore (02/01/2027, computer di lavoro e non Cloudflare, 300 partite per difficoltà, 8 posti): con difficoltà normale nessuna azione oltre 17 ms; con difficile un turno di 8 giocatori del computer sta sotto 23 ms nel 99% dei casi, massimo 52 ms; scontri e salvataggio sotto 11 ms. Stato fino a 18 KB, messaggio fino a 24 KB, al massimo 25 turni. Contro 30 secondi il margine è larghissimo. La prova vera è la partita sul server pubblicato.

Righe scritte: circa una per mossa e una per sveglia. Stima non misurata: qualche decina di partite intere al giorno con 100.000 righe.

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

Solo il sito del gioco è ammesso dal browser; richieste piccole e controllate; 10 tentativi di ingresso ogni 10 minuti per indirizzo (tenuto solo in memoria, mai salvato); 60 richieste e 600 messaggi di partita al minuto per giocatore; messaggi di partita fino a 512 caratteri; al massimo 20 stanze insieme; al massimo 50 giocatori, 20 inviti in attesa, 3 collegamenti a testa. Nessun registro delle richieste.

## Dati conservati

Soprannome, impronte di gettone e codice di recupero, se è il proprietario. Degli inviti: impronta e scadenza. Delle stanze: chi c’è (soprannomi), chi è invitato e lo stato della partita; la stanza si cancella dopo 30 minuti di attesa, 10 minuti dopo la fine o comunque dopo 2 ore.

## Partite online (9B)

- Le stanze stanno nello stesso Durable Object degli amici e usano lo stesso collegamento aperto: niente nuovi servizi, account o migrazioni. (Il piano di un oggetto per partita è stato lasciato: per un gruppo chiuso non serve.)
- `server/src/stanza.ts`: le regole della stanza, con l'orologio dato da fuori. `server/src/tavolate.ts`: salvataggio, invio, sveglia. `src/online/protocollo.ts`: i messaggi.
- Decide il server: caso, mosse (accettate solo se il motore le considera valide) e tempo. Ognuno riceve solo la sua `vista`.
- La versione è l'impronta di `src/`, `docs/dati/` e `server/`, calcolata dalla pubblicazione e data a server e gioco: se differiscono, il gioco chiede di riaprirlo. Chi pubblica durante una partita la fa finire per chi ha la versione vecchia.
- Il turno 1 dura 3 secondi in più. Dopo ogni scontro il conto parte quando tutti i presenti l'hanno guardato, al massimo dopo 45 secondi.
- Chi manca da 10 secondi non fa aspettare chi ha finito. Se tra chi è ancora in gara non c'è nessuno ma qualcuno guarda, i turni durano 6 secondi.

## Prove

`npm test` comprende il server (`test/server/`). `npm run prova` comprende accesso e amici con due telefoni (`strumenti/prova-amici.py`) e le partite online con tre telefoni (`strumenti/prova-online.py`).
