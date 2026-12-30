# Bilanciamento: prime simulazioni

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
