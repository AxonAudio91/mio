# Regole della Battaglia

**Compito 2: approvato. Motore scritto nel compito 4** (`src/motore/`, chiarimenti al punto 9). Questo documento serve a scrivere il motore: dove un caso non è descritto, va aggiunto qui prima di programmarlo.

I testi delle carte sono in [CARTE.md](CARTE.md) e in [`dati/carte.json`](dati/carte.json).

## 1. Partita

- 8 giocatori, ognuno con un eroe diverso. I posti liberi vanno al computer.
- Ogni eroe ha 30 salute, un'armatura (scritta sulla sua scheda) e un potere.
- Ogni giro ha due fasi: **reclutamento** (tutti insieme) e **scontro** (a coppie).
- Vince l'ultimo eroe rimasto.
- **Fazioni**: ce ne sono 10; in ogni partita se ne sorteggiano **5**, uguali per tutti, dal numero della partita. Gli Avventori ci sono sempre. In riserva ci sono solo le carte di queste (49 creature).
- L'eroe legato a una fazione compare solo se la sua fazione è sorteggiata.

## 2. Parole usate

| Parola | Significato |
|---|---|
| Turno | Un reclutamento e lo scontro che lo segue |
| Campo | La fila delle proprie creature, massimo 7, da sinistra a destra |
| Mano | Creature e magie non ancora usate, massimo 10 carte. Ciò che non ci sta è perso |
| Vicine | Le creature vive subito a sinistra e subito a destra |
| Altra, altre | Esclude la creatura di cui si legge il testo |
| A caso | Scelta con la stessa probabilità tra chi è vivo e valido |
| +2/+3 | +2 attacco e +3 salute. La salute aggiunta alza anche il massimo |
| Valori base | Attacco e salute stampati sulla carta (raddoppiati se dorata) |
| Gettone | Creatura evocata che non è in vendita (Briciola, Moccolo e gli altri in [CARTE.md](CARTE.md)). Livello 1 |

Un bonus dato in reclutamento è **permanente**. Un bonus dato nello scontro dura fino alla fine dello scontro.
L'attacco non scende sotto 0.

## 3. Parole chiave

| Parola | Cosa fa |
|---|---|
| **Provocazione** | I nemici che attaccano devono scegliere tra le creature con Provocazione, finché ce n'è una viva. Vale solo per gli attacchi, non per gli effetti |
| **Scudo** | Il primo danno maggiore di 0 viene annullato e lo Scudo sparisce. Chi ha già lo Scudo non ne prende un secondo |
| **Veleno** | La prima volta in uno scontro che la creatura toglie salute a una creatura attaccando o difendendosi, la distrugge. Poi il Veleno è consumato. Se il danno è fermato da uno Scudo, il Veleno resta |
| **Doppio attacco** | Quando è il suo turno attacca due volte di fila, se è ancora viva e c'è un bersaglio. Tra i due attacchi si risolve tutto |
| **Rinascita** | La prima volta che muore in uno scontro, torna con 1 salute e l'attacco base, senza bonus e senza Rinascita. Le altre parole chiave stampate tornano |
| **Arrivo** | Succede quando la creatura è giocata dalla mano al campo. Non vale per le creature evocate |
| **Commiato** | Succede quando la creatura muore in uno scontro. Vendere non è morire |
| **Inizio scontro** | Succede una volta, prima del primo attacco |
| **Fine turno** | Succede alla fine del reclutamento |
| **Quando attacca** | Ogni volta che la creatura parte all'attacco, prima del colpo (con Doppio attacco due volte) |
| **Al gelo** | A fine turno, solo se la taverna è congelata e ha ancora almeno 2 creature in vendita |
| **Quando vendi** | Quando vendi una creatura dal campo. La venduta non reagisce come «altra» |
| **Macigno** | Inizio scontro: attacco pari in più a metà della salute, per difetto (dorata: tutta la salute) |
| **Posto vuoto** | Ogni posto del campo (7) senza una creatura viva |
| **Evocare** | Mettere in campo una creatura senza giocarla dalla mano. Senza posto libero (7), non compare. La Rinascita non è un'evocazione |

## 4. Reclutamento

### Ordine all'inizio del turno

1. Monete: 3 al primo turno, poi 1 in più a turno, massimo 10. Quelle non spese si perdono. Poi si aggiungono le monete promesse ("nel prossimo turno hai…"), che possono superare 10.
2. Dal secondo turno, il costo di potenziamento scende di 1 (minimo 0).
3. La taverna si riempie. Se era congelata, le carte rimaste restano, si riempiono solo i posti vuoti e il congelamento finisce.

### Azioni, in qualsiasi ordine

| Azione | Costo | Note |
|---|---|---|
| Comprare una creatura | 3 | Va in mano. Serve un posto in mano |
| Comprare una magia | scritto sulla carta | Va in mano. Serve un posto in mano |
| Giocare una creatura | 0 | Serve un posto in campo. Si sceglie dove. Non torna in mano |
| Lanciare una magia | 0 | La magia sparisce. Se chiede un bersaglio e non ce n'è, resta in mano |
| Vendere | guadagna 1 | Solo dal campo |
| Spostare | 0 | Si riordina il campo |
| Ricambiare | 1 | Cambia tutte le carte in vendita e toglie il congelamento |
| Congelare o scongelare | 0 | Vale per tutte le carte in vendita |
| Potenziare | vedi tabella | I nuovi posti si riempiono al prossimo ricambio o turno |
| Potere dell'eroe | scritto | Al massimo una volta a turno. Senza un effetto possibile non si può usare (Testa o croce si può sempre) |

### Taverna

| Per arrivare al livello | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Costo di partenza | 5 | 7 | 8 | 11 | 11 |

Dopo un potenziamento il costo riparte dal valore di partenza del livello successivo.

| Livello taverna | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Creature in vendita | 3 | 4 | 4 | 5 | 5 | 6 |

In più c'è **una magia**, scelta a caso (stessa probabilità) tra quelle di livello non superiore alla taverna. Le magie non finiscono mai.

### Riserva comune

| Livello della creatura | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Copie di ogni creatura | 15 | 15 | 13 | 11 | 9 | 7 |

- Ogni posto in vendita pesca una copia a caso tra tutte quelle rimaste di livello non superiore alla taverna.
- Le copie in vendita, in mano o in campo non sono nella riserva. Tornano con la vendita, il ricambio o l'eliminazione del giocatore.

### Creature dorate

- Tre copie uguali non dorate, tra mano e campo, si uniscono subito in una dorata, che va in mano.
- Attacco dorato = 2 × base + i bonus di tutte e tre (bonus = valore attuale meno base). Lo stesso per la salute. Minimo 0 attacco e 1 salute.
- Tiene tutte le parole chiave delle tre.
- **I numeri scritti nell'effetto raddoppiano**: il testo dorato di ogni carta è già scritto.
- I gettoni non formano dorate.
- Con la mano piena non si può comprare, nemmeno la terza copia.
- **Ricompensa**: quando giochi una dorata si risolve prima il suo Arrivo, poi scegli 1 tra 3 creature diverse del livello taverna successivo (massimo 6), prese dalla riserva. Va in mano; le altre tornano nella riserva. Se ce ne sono meno di 3, si offrono quelle.
- Vendere una dorata vale 1 moneta e rimette 3 copie nella riserva.

### Ordine degli effetti nel reclutamento

1. Si risolve l'azione (la creatura è in campo, la magia ha effetto, la carta è in mano).
2. Gli effetti che reagiscono a quell'azione si mettono in coda: **da sinistra a destra** sul campo.
3. Si risolvono uno alla volta. Gli effetti nati intanto vanno in fondo alla coda.
4. Alla fine si controllano le dorate.

Una magia che dà attacco o salute riceve il bonus del Procione Alchimista una volta per ogni creatura che ne beneficia. Poi si risolvono i "dopo che lanci una magia". Due Procioni si sommano. La Lievito di Luna conta come "dare salute". Il bonus extra aggiunge +1/+1 (dorato +2/+2) anche se la magia dà solo uno dei due valori.

### Magie e poteri che cercano carte

| Carta | Precisazione |
|---|---|
| Campanella di Servizio | È un ricambio: toglie il congelamento e cambia anche la magia. Fazioni in parità: una a caso. Senza fazioni in campo è un ricambio normale |
| Oroscopo | È un ricambio. Il posto più a sinistra pesca solo tra le creature del tuo livello taverna; se non ce ne sono, pesca normale |
| Lanterna dei Desideri | 3 creature diverse dalla riserva; quelle non scelte tornano. Se sono meno di 3, si offrono quelle |
| Ricetta Segreta | La copia esce dalla riserva, con valori base. Se non ne restano, la magia non si può lanciare su quella creatura |

### Fine del turno

- Tempo: 40 secondi al primo turno, 5 in più a turno, massimo 90 (scelta nostra). Contro il solo computer si può chiudere prima.
- Allo scadere, le scelte aperte si risolvono a caso.
- Poi i "Fine turno": prima le creature da sinistra a destra (insieme a «Al gelo»), poi l'eroe.
- **Vendere**: prima la creatura venduta («Quando la vendi»), poi i «Quando vendi» da sinistra a destra, poi l'eroe.
- **Evocare nel reclutamento** (Barattolo Saltellante): il gettone compare subito a destra di chi lo evoca, solo se c'è posto.

## 5. Scontro

Si combatte su **copie** dei due campi. Finito lo scontro le squadre tornano com'erano: cambiano solo armatura e salute degli eroi e le monete promesse.

### La regola unica della coda

Tutto ciò che scatta si mette in **una sola coda** e si risolve uno alla volta, nell'ordine di entrata. Quando più effetti scattano insieme, entrano così:

1. prima il **lato di turno** (chi sta attaccando; all'inizio dello scontro, chi attaccherà per primo), poi l'altro;
2. dentro ogni lato, prima l'eroe, poi le creature **da sinistra a destra**.

Dopo ogni attacco e dopo ogni singolo effetto si fa il **controllo delle morti**. Il nuovo attacco parte solo con la coda vuota.

### Controllo delle morti

1. Muore chi ha salute 0 o meno, o è stato distrutto. Tutte insieme.
2. Le morte non si possono più scegliere né contano tra le 7, ma **tengono il posto** nella fila finché Commiato e Rinascita non sono risolti.
3. In coda entrano: le reazioni alle morti delle creature **ancora vive** (es. Paiolo), poi, per ogni morta nell'ordine della regola unica, il suo Commiato seguito dalla sua Rinascita.
4. Le creature evocate da un Commiato compaiono nel posto della morta, da sinistra a destra. Chi rinasce compare subito a destra di quelle evocate.
5. Chi muore per un Commiato forma una nuova ondata, in fondo alla coda.

Un Commiato si risolve anche se la creatura non è più in vita: è normale. Gli altri effetti di una creatura morta mentre erano in coda si annullano.

### Inizio dello scontro

1. Attacca per primo chi ha più creature; a parità si sorteggia.
2. In coda, con la regola unica: i poteri d'eroe "Inizio scontro", poi gli "Inizio scontro" delle creature. L'ordine è: eroe del primo lato, eroe dell'altro, creature del primo lato, creature dell'altro.
3. Gli effetti "alle vicine" o "alle più a sinistra" guardano il campo nel momento in cui si risolvono.

### Attacchi

- I due lati si alternano.
- Ogni creatura ha un segno "ha già attaccato". Attacca **la più a sinistra senza il segno e con almeno 1 attacco**. Se non ce n'è, si tolgono i segni del proprio lato e si ricomincia. Le creature evocate o rinate arrivano senza segno.
- Il segno si mette quando la creatura inizia ad attaccare.
- Un lato senza creature con attacco salta il turno.
- Bersaglio: a caso tra le nemiche vive con Provocazione; se non ce ne sono, a caso tra tutte. Si può colpire anche chi ha 0 attacco.
- Attaccante e bersaglio si fanno danno **insieme**, ciascuno pari al proprio attacco. Un danno di 0 non toglie Scudo e non attiva Veleno.
- "Quando perde lo Scudo" va in coda nel momento in cui lo Scudo sparisce, anche se la creatura poi muore (in quel caso si annulla).

### Casi particolari

| Caso | Cosa succede |
|---|---|
| Bonus "a chi evochi" (Gran Calderone) | Si applica nell'istante in cui la creatura compare, prima di ogni altra cosa. Vale solo se il Calderone è vivo. Due Calderoni si sommano |
| "Evoca finché hai posto" | Si contano i posti liberi in quel momento; le morte in attesa non contano |
| Posto finito durante una Rinascita | La creatura non rinasce |
| "Ruba N attacco" | Il bersaglio perde fino a N, mai sotto 0; il ladro guadagna quanto rubato davvero |
| "Più salute" o "più attacco" alla pari | Si sceglie a caso tra le pari |
| Effetto che infligge danni | Uno Scudo li ferma. Il Veleno non si applica |
| Effetto senza bersaglio valido | Non succede nulla |
| "Una creatura di ogni fazione" | Una a caso per ciascuna fazione presente sul campo. Gli Avventori non sono una fazione. La creatura con l'effetto può essere scelta |

### Fine dello scontro

- Finisce quando un lato non ha più creature vive e la coda è vuota.
- **Pareggio** se muoiono entrambi, se nessuno dei due ha attacco, o dopo 200 attacchi (protezione del motore).

## 6. Danni all'eroe

- Danno = livello taverna del vincitore + livello di ogni sua creatura sopravvissuta. I gettoni contano 1. Le dorate contano il livello della carta.
- Si toglie prima l'armatura, poi la salute.
- Limite, se all'inizio dello scontro sono vivi **più di 4** giocatori: 5 nei turni 1-3, 10 nei turni 4-7, 15 dal turno 8. Con 4 o meno, nessun limite.
- Salute a 0 o meno: eliminato.
- Più eliminati nello stesso giro: si piazza peggio chi è sceso più in basso; a parità si sorteggia. Se cadono tutti i rimasti, vince chi è sceso meno.

## 7. Avversari

- A ogni giro le coppie sono a caso, evitando di ripetere l'avversario del giro prima quando è possibile.
- Le coppie si decidono all'inizio del reclutamento: ogni giocatore sa subito chi affronterà. Vede solo il proprio avversario, e di lui le stesse cose che vede di tutti (non il campo).
- Chi affronta il fantasma lo sa subito, e sa di quale eroe è.
- Con un numero dispari, uno affronta il **fantasma**: campo, eroe e livello taverna dell'ultimo eliminato (il meglio piazzato, se sono più d'uno), com'erano nel suo ultimo scontro. Il fantasma fa danni ma non ne subisce.

## 8. Il caso

Tutte le scelte "a caso" usano un unico generatore con seme, gestito da chi ospita la partita: così lo scontro è uguale su tutti i telefoni e si può rivedere.

## 9. Chiarimenti decisi scrivendo il motore

Dove le regole non dicevano, vale la soluzione più semplice.

| Caso | Cosa succede |
|---|---|
| Quando si scelgono le coppie | All'inizio del reclutamento, come nel video di riferimento (corretto nel compito 4C) |
| Partita che non finisce | Dopo il turno 50 si chiude: classifica per salute più armatura, a parità si sorteggia |
| Catena senza fine in uno scontro | Dopo 2000 effetti risolti lo scontro si ferma ed è pareggio. Con le carte di oggi non succede |
| Ordine delle mosse | Le mosse si applicano una alla volta, nell'ordine in cui arrivano: la riserva è comune |
| Pane di Ieri e Brindisi senza bersagli | Si possono lanciare: contano come magia lanciata. Con una sola creatura, Pane di Ieri dà il bonus a quella |
| Coperchio di Rame su chi ha già lo Scudo | Si può lanciare: non aggiunge nulla |
| Campanella di Servizio con la fazione finita in riserva | I posti che non si possono riempire restano vuoti |
| Oroscopo e Campanella | Contano come ricambio anche per la Volpe Contabile |
| Sottosopra | Lo scambio è permanente |
| "Evoca una Briciola 4/4" (dorate) | È un gettone dorato. Le Briciole della Credenza hanno i numeri scritti sulla carta |
| Lanterna dei Desideri e ricompensa | Le 3 offerte sono esattamente del livello indicato ed escono dalla riserva finché non si sceglie |
| Magia o ricompensa con la mano piena | È persa; una creatura torna nella riserva |
| Danno contemporaneo di un attacco | Si applica prima all'attaccante: il suo "quando perde lo Scudo" entra in coda per primo |
| Fantasma | Usa anche il potere "Inizio scontro" del suo eroe. Le monete che guadagnerebbe non contano |
| Resa | Si può in ogni momento finché si è in gioco. Si prende il posto più basso libero; le carte tornano nella riserva e la squadra combatte come fantasma. Le coppie del turno si rifanno |
| Cosa vede un giocatore | Tutto il proprio. Degli altri: nome, eroe, salute, armatura, livello taverna e piazzamento. Per intero solo il proprio scontro |

## Fonti dei numeri

Controllati il 30/12/2026 su fonti pubbliche sul gioco di riferimento.

- **Livelli 5 e 6: 11 e 11.** Le fonti discordavano perché i valori sono cambiati nel tempo: il livello 5 è passato da 9 a 11, poi a 10 (versione 28.2) e nel 2025 sia il 5 sia il 6 sono saliti di 1 (versione 34.2). Lo confermano la pagina della wiki della comunità, una guida recente e le note della versione 34.2 riportate da due siti.
- Copie nella riserva (15, 15, 13, 11, 9, 7): wiki della comunità.
- Limite dei danni (5, 10, 15; nessuno tra gli ultimi 4): note ufficiali della versione 31.2 e wiki.
- Numero di carte in vendita, tempo e ordini di risoluzione: scelte nostre.

Differenze volute rispetto al riferimento: coda unica degli effetti, segno "ha già attaccato", Veleno e Rinascita scritti come sopra.
