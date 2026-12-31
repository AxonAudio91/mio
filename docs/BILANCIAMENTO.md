# Bilanciamento

## Compito 7: avversari nuovi (31/12/2026)

**Le cinque correzioni consigliate sono state approvate dall'utente il 31/12/2026 e sono nelle carte.** Nelle tabelle «oggi» vuol dire prima delle correzioni. Giocano gli avversari Difficile, che seguono triple e combinazioni.

### Con le carte di oggi (20.000 partite, 0 errori)

Le quattro fazioni sono equilibrate, tutte nell'obiettivo 4,2–4,8.

| Fazione | Posto medio | Partite vinte |
|---|---|---|
| Muschio | 4,46 | 13,2% |
| Gazze | 4,50 | 13,0% |
| Lanterne | 4,50 | 12,3% |
| Dispensa | 4,55 | 11,5% |

Dispensa e Lanterne, che con gli avversari vecchi vincevano di rado, ora vincono quanto le altre.

| Eroe | Posto medio | Partite vinte |
|---|---|---|
| Nebbia | 3,93 | 16,7% |
| Ser Gisella Latta | 4,01 | 14,6% |
| Conte Baffetto | 4,15 | 13,2% |
| Nonno Tappo | 4,17 | 20,6% |
| Sergente Grufolo | 4,82 | 10,0% |
| Baldovino | 4,87 | 10,9% |
| Dama Rosalinda | 4,98 | 6,8% |
| Ottavia | 5,07 | 7,3% |

### Correzioni proposte

Provate tutte insieme, 8.000 partite con gli stessi numeri di partenza. La colonna «Posto» è di chi punta su quella carta o usa quell'eroe (più basso è più forte).

| Correzione | Posto oggi | Posto dopo | Consiglio |
|---|---|---|---|
| Furetto Borsaiolo: da 3/2 a 2/2 | 4,01 (troppo forte) | 4,27 | sì |
| Cucchiaino Audace: da 2/2 a 2/3 | 5,41 (debole) | 5,16 | sì |
| Lumachina Paziente: da 1/2 a 2/2 | 5,40 (debole) | 5,09 | sì |
| Ottavia: armatura da 10 a 13 | 5,06 | 4,93 | sì, aiuto piccolo |
| Dama Rosalinda: armatura da 14 a 17 | 4,96 | 4,85 | sì, aiuto piccolo |
| Baronessa Cornacchia: da +2/+1 a +1/+1 | 3,69 (molto forte) | 3,77 | no: cambia poco |
| Faro Errante: salute da 9 a 7 | 3,49 (molto forte) | 3,45 | no: non serve |

Con le cinque correzioni applicate (8.000 partite) le fazioni stanno tra 4,44 e 4,59: Muschio 4,44, Lanterne 4,48, Gazze 4,49, Dispensa 4,59.

Restano da studiare Faro Errante, Baronessa Cornacchia (forti) e Teiera Borbottona (debole). Gli effetti vanno ricontrollati dopo le partite tra persone.

Per rifare i conti: `npm run bilancia -- 20000`.

**La proposta del compito 4C è stata approvata dall'utente il 30/12/2026 ed è applicata alle carte.** Nelle tabelle, «oggi» vuol dire prima delle modifiche. Più in fondo ci sono le prime simulazioni, fatte con le carte vecchie.

## Compito 4C: proposta approvata (30/12/2026)

Obiettivo: posto medio delle fazioni tra circa 4,2 e 4,8 (più basso è meglio, 4,5 è l'equilibrio).

### Le modifiche di prova, una alla volta e tutte insieme

20.000 partite per riga, stessi numeri di partenza. La regola dell'avversario noto non cambia i numeri: gli avversari automatici non la sfruttano.

| Prova | Muschio | Gazze | Lanterne | Dispensa | Rosalinda |
|---|---|---|---|---|---|
| Oggi | 3,64 | 4,14 | 4,92 | 5,30 | 4,91 |
| Riccio Muschiato 1/2 | 3,68 | 4,12 | 4,91 | 5,30 | 4,92 |
| Teiera Borbottona 3 danni | 3,67 | 4,14 | 4,93 | 5,26 | 4,91 |
| Cesto di Panini 3/2 | 3,64 | 4,15 | 4,96 | 5,24 | 4,91 |
| Candelina Coraggiosa 2/1 | 3,64 | 4,20 | 4,83 | 5,33 | 4,91 |
| Rosalinda +1 salute | 3,63 | 4,14 | 4,92 | 5,31 | 4,87 |
| Tutte e cinque | 3,72 | 4,19 | 4,88 | 5,20 | 4,86 |

Le cinque modifiche vanno nella direzione giusta ma **non bastano**.

Da sole, sopra le cinque (5.000 partite): Paiolo Vagante +3/+3 porta la Dispensa da 5,21 a 5,17, e lo stesso fa Gran Calderone +3/+3. La leva più forte per la Dispensa è la Briciola più grande. Per il Muschio contano Grande Rospo Lunare, Tasso Erborista, Cervo Fiorito, Vecchia Quercia e Orso, pochi centesimi ciascuno che si sommano.

### La proposta

| Carta | Oggi (dorata) | Proposta (dorata) |
|---|---|---|
| Riccio Muschiato | 1/3 (2/6) | 1/2 (2/4) |
| Cervo Fiorito | +1/+2 (+2/+4) | +1/+1 (+2/+2) |
| Tasso Erborista | +1/+1 per altra del Muschio (+2/+2) | +1/+0 (+2/+0) |
| Grande Rospo Lunare | +3/+3 (+6/+6) | +2/+2 (+4/+4) |
| Briciola (gettone) | 1/1 | 2/2; cambiano i testi di Pagnotta, Cesto e Torta (dorate: 4/4) |
| Cucchiaino Audace | +1 attacco (+2) | +2 attacco (+4) |
| Teiera Borbottona | 2 danni (4) | 3 danni (6) |
| Cesto di Panini | 2/2 (4/4) | 3/2 (6/4) |
| Paiolo Vagante | +2/+2 (+4/+4) | +3/+3 (+6/+6) |
| Torta a Sorpresa | 3 Briciole | 4 Briciole (anche dorata) |
| Candelina Coraggiosa | 1/1 (2/2) | 2/1 (4/2) |
| Guardiana di Ghisa | +1/+1 (+2/+2) | +2/+2 (+4/+4) |
| Sentinella del Faro | +2/+3 (+4/+6) | +3/+4 (+6/+8) |
| Dama Rosalinda | scambia attacco e salute | poi +1 salute |

Gran Calderone resta com'è: cambiarlo spostava poco.

### Prima e dopo: fazioni ed eroi (20.000 partite)

| Fazione o eroe | Posto oggi | Posto proposta | Vinte oggi | Vinte proposta |
|---|---|---|---|---|
| Muschio | 3,64 | 4,35 | 24,0% | 15,6% |
| Gazze | 4,14 | 4,18 | 18,2% | 22,6% |
| Lanterne | 4,92 | 4,72 | 4,9% | 7,4% |
| Dispensa | 5,30 | 4,75 | 2,9% | 4,5% |
| Conte Baffetto | 4,05 | 4,01 | 13,9% | 14,6% |
| Ser Gisella Latta | 4,12 | 4,08 | 13,0% | 13,0% |
| Nebbia | 4,21 | 4,17 | 13,5% | 14,1% |
| Nonno Tappo | 4,32 | 4,25 | 18,8% | 20,4% |
| Ottavia | 4,79 | 4,80 | 8,5% | 8,4% |
| Baldovino | 4,80 | 4,82 | 12,5% | 11,4% |
| Dama Rosalinda | 4,91 | 4,91 | 8,9% | 8,4% |
| Sergente Grufolo | 4,80 | 4,96 | 10,9% | 9,7% |

### Prima e dopo: carte (12.000 partite)

Posto medio di chi punta sulla carta; tra parentesi la distanza dalla media del suo livello (negativa: carta forte).

| Carta | Oggi | Proposta |
|---|---|---|
| Riccio Muschiato | 4,32 (-0,67) | 4,81 (-0,26) |
| Cervo Fiorito | 4,17 (-0,28) | 4,43 (-0,07) |
| Tasso Erborista | 4,27 (-0,07) | 4,43 (+0,14) |
| Grande Rospo Lunare | 4,10 (+0,03) | 4,17 (+0,20) |
| Cucchiaino Audace | 5,26 (+0,27) | 5,22 (+0,15) |
| Pagnotta Scappata | 5,06 (+0,07) | 4,86 (-0,21) |
| Teiera Borbottona | 4,89 (+0,32) | 4,78 (+0,26) |
| Cesto di Panini | 4,82 (+0,25) | 4,34 (-0,18) |
| Paiolo Vagante | 4,66 (+0,22) | 4,74 (+0,24) |
| Torta a Sorpresa | 4,45 (+0,11) | 4,21 (-0,09) |
| Candelina Coraggiosa | 5,30 (+0,31) | 4,96 (-0,11) |
| Guardiana di Ghisa | 4,65 (+0,08) | 4,42 (-0,10) |
| Sentinella del Faro | 4,37 (+0,03) | 4,38 (+0,09) |

### Cosa resta aperto

- Dispensa e Lanterne rientrano nel posto medio ma **vincono ancora poche partite** (4,5% e 7,4% contro 12,5% di equilibrio): arrivano più spesso a metà classifica, di rado primi.
- Faro Errante diventa più forte (-0,35 dal suo livello) e Baronessa Cornacchia resta forte (-0,26). Per loro non ho provato correzioni.
- Rosalinda non si muove in modo utile, nemmeno con +2 salute o potere gratis (provato su 5.000 partite). Forse è l'avversario automatico che la usa male: non dimostrato.
- Paiolo Vagante resta un po' debole anche a +3/+3. Mettendo Paiolo e Calderone a destra nell'ordine del bot la Dispensa migliora solo di 0,07.
- Il Cesto ha due aiuti insieme (3/2 e Briciola 2/2).
- Gli avversari automatici sono semplici: ricontrollare dopo le partite tra persone.

Per rifare i conti sulle carte di ora: `npm run bilancia -- 20000`. Per provare modifiche senza toccare le carte: `strumenti/varianti.ts`.

## Prime simulazioni (compito 4)

Fatte il 30/12/2026 con il motore del compito 4. **Nessuna carta è stata cambiata.**

## Come leggere

- In una partita ci sono 8 giocatori: il **posto medio** equilibrato è 4,5 (più basso è meglio) e ogni giocatore dovrebbe vincere il 12,5% delle volte.
- Giocano solo gli avversari automatici, che sono semplici: non preparano combinazioni e ordinano le creature in modo elementare. I numeri dicono dove guardare, non sono un verdetto. Vanno ricontrollati dopo le prime partite tra persone.
- Due serie da 20.000 partite ciascuna, tutte finite senza errori. Durata media 17 turni, uno scontro su 5 finisce in pareggio, nessuna partita arrivata al limite dei 50 turni, nessuna catena interrotta.

## In breve

- **Fazioni:** il Muschio è troppo forte e le Gazze vanno bene. Lanterne e soprattutto Dispensa sono troppo deboli: chi le segue vince di rado.
- **Eroi:** Baffetto, Gisella, Nebbia e Tappo vanno meglio; Rosalinda, Baldovino, Ottavia e Grufolo peggio. Tappo vince molto più spesso degli altri.
- **Carte forti** per il loro livello: Riccio Muschiato (la più fuori misura), Baronessa Cornacchia, Cervo Fiorito.
- **Carte deboli** per il loro livello: Candelina Coraggiosa, Cesto di Panini, Teiera Borbottona, Paiolo Vagante, Gran Calderone.
- Al livello 6, Faro Errante e Grande Rospo Lunare fanno vincere circa una partita su quattro a chi punta su di loro.

## Perché, probabilmente

Sono spiegazioni ragionevoli, non provate una per una.

- Il Muschio cresce per sempre a ogni turno; Dispensa e Lanterne danno vantaggi che durano solo lo scontro.
- Il potere di Rosalinda sposta numeri senza aggiungerne, e l'avversario automatico lo usa in modo grossolano.

## Idee di correzione (da approvare)

Non applicate e non ancora simulate. Con il sì si provano una alla volta.

1. Riccio Muschiato da 1/3 a 1/2.
2. Dispensa: Teiera Borbottona da 2 a 3 danni e Cesto di Panini da 2/2 a 3/2.
3. Lanterne: Candelina Coraggiosa da 1/1 a 2/1.
4. Rosalinda: dopo lo scambio la creatura ottiene anche +1 salute.

## Eroi

Gli 8 eroi sono in ogni partita, ai posti estratti a caso.

| Eroe | Posto medio | Partite vinte |
|---|---|---|
| Conte Baffetto | 4,06 | 14,2% |
| Ser Gisella Latta | 4,09 | 13,0% |
| Nebbia la Straniera | 4,20 | 13,3% |
| Nonno Tappo | 4,31 | 19,5% |
| Sergente Grufolo | 4,78 | 10,7% |
| Ottavia Mestolo | 4,79 | 8,7% |
| Baldovino il Gufo | 4,85 | 11,8% |
| Dama Rosalinda | 4,92 | 8,9% |

## Fazioni

Ogni avversario automatico riceve a caso una fazione preferita.

| Fazione | Posto medio | Partite vinte |
|---|---|---|
| Il Popolo del Muschio | 3,65 | 23,5% |
| La Banda delle Gazze | 4,13 | 18,3% |
| La Guardia delle Lanterne | 4,92 | 5,2% |
| La Dispensa Ribelle | 5,30 | 3,1% |

## Carte

Nella seconda serie ogni giocatore riceve a caso anche una carta preferita, che compra appena può e non vende: così il confronto non dipende dai gusti dell'avversario automatico. Circa 4.000 partite per carta; si confrontano carte dello stesso livello, e differenze sotto 0,1 posti non contano. Questo metodo favorisce un po' le carte che crescono col tempo.

### Livello 1 (media 5,01)

| Carta | Posto medio | Partite vinte |
|---|---|---|
| Riccio Muschiato | 4,26 | 14,9% |
| Lumachina Paziente | 4,83 | 10,7% |
| Gazza Ladruncola | 5,04 | 6,9% |
| Topo Lanternaio | 5,14 | 6,2% |
| Volpe Contabile | 5,15 | 6,6% |
| Pagnotta Scappata | 5,17 | 6,0% |
| Cucchiaino Audace | 5,18 | 6,1% |
| Candelina Coraggiosa | 5,31 | 5,3% |

### Livello 2 (media 4,54)

| Carta | Posto medio | Partite vinte |
|---|---|---|
| Fungo Brontolone | 4,34 | 13,4% |
| Apprendista Stregato | 4,35 | 13,3% |
| Furetto Borsaiolo | 4,40 | 12,2% |
| Falena di Vetro | 4,48 | 9,6% |
| Talpa Giardiniera | 4,53 | 11,4% |
| Guardiana di Ghisa | 4,56 | 8,7% |
| Cesto di Panini | 4,82 | 7,4% |
| Teiera Borbottona | 4,87 | 7,1% |

### Livello 3 (media 4,44)

| Carta | Posto medio | Partite vinte |
|---|---|---|
| Cervo Fiorito | 4,18 | 15,2% |
| Armatura Vuota | 4,32 | 12,4% |
| Formaggio Stagionato | 4,32 | 14,6% |
| Gatta Strozzina | 4,33 | 13,3% |
| Corvo Scrivano | 4,50 | 11,5% |
| Oca da Guardia | 4,58 | 10,1% |
| Campanaro di Ottone | 4,59 | 9,9% |
| Paiolo Vagante | 4,72 | 8,7% |

### Livello 4 (media 4,34)

| Carta | Posto medio | Partite vinte |
|---|---|---|
| Orso Sonnacchioso | 4,18 | 16,8% |
| Menestrello Stonato | 4,20 | 13,7% |
| Tasso Erborista | 4,24 | 18,4% |
| Procione Alchimista | 4,40 | 12,1% |
| Sentinella del Faro | 4,43 | 11,2% |
| Torta a Sorpresa | 4,46 | 11,1% |
| Gazza Spadaccina | 4,48 | 11,4% |

### Livello 5 (media 4,29)

| Carta | Posto medio | Partite vinte |
|---|---|---|
| Baronessa Cornacchia | 3,96 | 25,6% |
| Vecchia Quercia Ciarliera | 4,22 | 17,6% |
| Lampionaio Gigante | 4,24 | 14,3% |
| Drago da Salotto | 4,44 | 11,5% |
| Gran Calderone | 4,56 | 10,8% |

### Livello 6 (media 4,06)

| Carta | Posto medio | Partite vinte |
|---|---|---|
| Faro Errante | 3,87 | 25,6% |
| Grande Rospo Lunare | 4,00 | 26,4% |
| Sua Maestà la Credenza | 4,15 | 15,3% |
| Re dei Borsaioli | 4,23 | 15,4% |

Per rifare i conti: `npm run bilancia -- 20000`.
