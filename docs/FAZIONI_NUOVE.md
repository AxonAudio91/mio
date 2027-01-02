# Fazioni ed eroi nuovi (compito 10A: solo progetto)

Creato da `proposte/fazioni/genera.py` partendo da `proposte/fazioni/dati.py`. **Il gioco non usa questi dati.** Approvato dall'utente il 02/01/2027. Numeri di partenza, da provare con le simulazioni.

In ogni partita si sorteggiano 5 fazioni; gli Avventori ci sono sempre.

## Zannaferro

*Prima si picchia, poi si chiede.*

Attacco. Orchi da guerra che colpiscono forte e si gasano mentre combattono. Conta chi sta vicino a chi.

Un clan sceso dalle colline con zanne ferrate e tamburi. Dicono di essere qui solo per bere. Nessuno ci crede.

Novità:

- **Quando attacca** (regola nuova). L'effetto scatta ogni volta che quella creatura parte all'attacco, prima del colpo. Con Doppio attacco scatta due volte.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Zanna Novizia | 2/2 (4/4) | Quando attacca, ottiene +1 attacco. | Quando attacca, ottiene +2 attacco. | Giovane orchessa con una sola zanna di ferro e un coperchio ammaccato come scudo. |
| 1 | Tamburino di Guerra | 1/3 (2/6) | Inizio scontro: le creature vicine ottengono +1 attacco. | Inizio scontro: le creature vicine ottengono +2 attacco. | Orco tozzo con un tamburo di pelle legato alla pancia e due mazze d'osso. |
| 2 | Lanciaccette | 3/2 (6/4) | Inizio scontro: infligge 2 danni a una creatura nemica a caso. | Inizio scontro: infligge 4 danni a una creatura nemica a caso. | Orchessa magra con una cintura piena di accette, una già alzata. |
| 2 | Bruto Sfregiato | 2/4 (4/8) | Quando muore un tuo Zannaferro, ottiene +2 attacco. | Quando muore un tuo Zannaferro, ottiene +4 attacco. | Orco enorme coperto di cicatrici, catena spezzata al polso. |
| 3 | Maestra d'Armi | 3/3 (6/6) | Arrivo: i tuoi altri Zannaferro ottengono +2 attacco. | Arrivo: i tuoi altri Zannaferro ottengono +4 attacco. | Orchessa anziana con un occhio bendato che affila una lama su una mola. |
| 3 | Gemelli delle Mannaie | 3/3 (6/6) | Doppio attacco. | Uguale | Due piccoli orchi, uno sulle spalle dell'altro, con una mannaia ciascuno. |
| 4 | Portastendardo di Ferro | 3/6 (6/12) | Inizio scontro: i tuoi altri Zannaferro ottengono +3/+1. | Inizio scontro: i tuoi altri Zannaferro ottengono +6/+2. | Orco in piastre nere che regge uno stendardo strappato con una zanna dipinta. |
| 5 | Capoclan Spaccaelmi | 6/5 (12/10) | Quando attacca, i tuoi altri Zannaferro ottengono +2 attacco. | Quando attacca, i tuoi altri Zannaferro ottengono +4 attacco. | Capo orco con pelliccia sulle spalle e un grande martello, bocca spalancata nel grido. |
| 6 | Urzanna, Madre di Guerra | 7/8 (14/16) | Quando attacca, infligge 4 danni a una creatura nemica a caso. | Quando attacca, infligge 8 danni a una creatura nemica a caso. | Regina orchessa con corona di ferro, zanne dorate e un'ascia a due lame. |

## Stirpe del Gelo

*Il freddo sa aspettare.*

Pazienza e controllo. Cresce se congeli la taverna e in battaglia toglie attacco ai nemici.

Gente venuta dai ghiacci oltre il Bosco. Non si toglie mai il cappotto e la sua birra non si scalda mai.

Novità:

- **Al gelo** (regola nuova). Scatta a fine turno se la taverna è congelata **e** restano in vendita almeno 2 creature. Usa il tasto Congela che c'è già. Senza il limite delle 2 creature sarebbe gratis.
- **Perde attacco** (piccola novità). Come «ruba attacco», ma chi lo toglie non lo guadagna. L'attacco non scende sotto 0.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Lucciola di Brina | 2/2 (4/4) | Al gelo: ottiene +1/+1. | Al gelo: ottiene +2/+2. | Piccolo spirito di ghiaccio a forma di insetto con una luce fredda nella pancia. |
| 1 | Volpina delle Nevi | 1/3 (2/6) | Inizio scontro: la creatura nemica con più attacco perde 1 attacco. | Inizio scontro: la creatura nemica con più attacco perde 2 attacco. | Volpe bianca dagli occhi azzurri che soffia una nuvola di brina. |
| 2 | Pupazzo di Guardia | 1/5 (2/10) | Provocazione. Commiato: una creatura nemica a caso perde 3 attacco. | Provocazione. Commiato: una creatura nemica a caso perde 6 attacco. | Pupazzo di neve severo con braccia di rami, elmo di latta e scudo di ghiaccio. |
| 2 | Pescatrice del Ghiaccio | 2/3 (4/6) | Al gelo: le creature vicine ottengono +1/+1. | Al gelo: le creature vicine ottengono +2/+2. | Donna incappucciata di pelliccia con una lenza e un pesce congelato. |
| 3 | Lince Bianca | 4/3 (8/6) | Inizio scontro: 2 creature nemiche a caso perdono 2 attacco. | Inizio scontro: 2 creature nemiche a caso perdono 4 attacco. | Lince bianca acquattata con ciuffi di ghiaccio sulle orecchie. |
| 3 | Tessitrice di Ghiaccio | 2/5 (4/10) | Scudo. Quando perde lo Scudo, la creatura nemica con più attacco perde 3 attacco. | Scudo. Quando perde lo Scudo, la creatura nemica con più attacco perde 6 attacco. | Figura sottile che intreccia fili di ghiaccio tra le dita come una ragnatela. |
| 4 | Tricheco Mercante | 3/6 (6/12) | Al gelo: ottiene +1/+1 per ogni creatura in vendita. | Al gelo: ottiene +2/+2 per ogni creatura in vendita. | Tricheco con zanne lunghe, colbacco e un carretto di merci congelate. |
| 5 | Matriarca dei Ghiacci | 5/6 (10/12) | Al gelo: le tue altre creature della Stirpe del Gelo ottengono +2/+2. | Al gelo: le tue altre creature della Stirpe del Gelo ottengono +4/+4. | Vecchia regina con corona di ghiaccioli e un mantello di neve che cade. |
| 6 | Vecchio Inverno | 6/10 (12/20) | Inizio scontro: tutte le creature nemiche perdono 3 attacco. | Inizio scontro: tutte le creature nemiche perdono 6 attacco. | Gigante barbuto di ghiaccio e neve, con un bastone nodoso e occhi azzurri. |

## Figli della Mezzanotte

*Di giorno siamo gente per bene.*

Pochi e feroci. Rendono di più se lasci posti vuoti, e molti tornano dopo la morte grazie a Rinascita.

Lupi mannari e bestie della notte. Arrivano educati, col cappello in mano. Poi suona mezzanotte.

Novità:

- **Posti vuoti** (novità). Alcune carte contano quante creature hai in campo, o quanti posti liberi restano, quando inizia lo scontro.
- **Dare Rinascita** (piccola novità). Oggi Rinascita è solo stampata sulle carte: la Sarta delle Pelli la regala per sempre.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Cucciolo Mannaro | 2/2 (4/4) | Inizio scontro: se hai 4 creature o meno, ottiene +2/+1. | Inizio scontro: se hai 4 creature o meno, ottiene +4/+2. | Bambino con orecchie e coda da lupo che spuntano dal pigiama. |
| 1 | Pipistrella Insonne | 2/1 (4/2) | Rinascita. | Uguale | Pipistrella con occhiaie, avvolta nelle ali come in una coperta. |
| 2 | Mastino di Mezzanotte | 2/3 (4/6) | Provocazione. Rinascita. | Uguale | Grosso cane nero con occhi viola e catena d'argento spezzata. |
| 2 | Sarta delle Pelli | 2/3 (4/6) | Arrivo: un'altra tua creatura dei Figli della Mezzanotte a caso ottiene Rinascita. | Arrivo: 2 altre tue creature dei Figli della Mezzanotte a caso ottengono Rinascita. | Donna pallida di luna che cuce un mantello di pelliccia con un ago d'argento. |
| 3 | Lupa Mannara | 4/4 (8/8) | Inizio scontro: ottiene +1/+1 per ogni posto vuoto nel tuo campo. | Inizio scontro: ottiene +2/+2 per ogni posto vuoto nel tuo campo. | Lupa in piedi con un vestito da sera strappato. |
| 3 | Ululatore | 3/3 (6/6) | Commiato: i tuoi altri Figli della Mezzanotte ottengono +2/+1. | Commiato: i tuoi altri Figli della Mezzanotte ottengono +4/+2. | Lupo magro col muso alzato verso le due lune. |
| 4 | Cacciatrice della Luna | 5/4 (10/8) | Quando muore un'altra tua creatura, ottiene +3/+2. | Quando muore un'altra tua creatura, ottiene +6/+4. | Cacciatrice con cappuccio di lupo e arco d'argento. |
| 5 | Capobranco Zannagrigia | 5/6 (10/12) | Inizio scontro: se hai 4 creature o meno, le tue altre creature ottengono +4/+4. | Inizio scontro: se hai 4 creature o meno, le tue altre creature ottengono +8/+8. | Vecchio lupo grigio con cicatrice sul muso e cappotto da signore. |
| 6 | La Bestia di Mezzanotte | 8/8 (16/16) | Rinascita. Inizio scontro: ottiene +3/+3 per ogni posto vuoto nel tuo campo. | Rinascita. Inizio scontro: ottiene +6/+6 per ogni posto vuoto nel tuo campo. | Enorme lupo nero dagli occhi d'ambra davanti a un orologio da torre che segna le dodici. |

## Spaccamonti

*Prima o poi cadrà. Non oggi.*

Salute enorme che diventa attacco. Lenti, durissimi, e più li ingrossi più picchiano.

Giganti di roccia che si sono svegliati per il rumore delle risse. Non passano dalla porta: la allargano.

Novità:

- **Macigno** (regola nuova). Inizio scontro: la creatura ottiene attacco pari a metà della sua salute, arrotondata per difetto. La dorata lo ottiene pari a tutta la salute.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Sassolino | 1/4 (2/8) | Fine turno: ottiene +1 salute. | Fine turno: ottiene +2 salute. | Piccolo gigante di ciottoli con due occhi grandi. |
| 1 | Raccattapietre | 2/3 (4/6) | Arrivo: un'altra tua creatura degli Spaccamonti a caso ottiene +2 salute. | Arrivo: un'altra tua creatura degli Spaccamonti a caso ottiene +4 salute. | Giovane gigante con una cesta di sassi sulla schiena. |
| 2 | Pugno di Granito | 1/6 (2/12) | Macigno. | Uguale | Gigante con due pugni di granito sproporzionati. |
| 2 | Lavandaia di Roccia | 2/5 (4/10) | Provocazione. Fine turno: ottiene +1 salute. | Provocazione. Fine turno: ottiene +2 salute. | Gigantessa di pietra con muschio secco per capelli e un mastello. |
| 3 | Scalpellino | 3/5 (6/10) | Arrivo: le creature vicine ottengono +4 salute. | Arrivo: le creature vicine ottengono +8 salute. | Gigante con scalpello e mazzuolo, polvere di pietra sulla barba. |
| 3 | Frana Ambulante | 2/7 (4/14) | Commiato: le tue altre creature degli Spaccamonti ottengono +3 salute. | Commiato: le tue altre creature degli Spaccamonti ottengono +6 salute. | Mucchio di massi che cammina, con una faccia storta. |
| 4 | Ariete di Basalto | 3/9 (6/18) | Fine turno: i tuoi altri Spaccamonti ottengono +2 salute. | Fine turno: i tuoi altri Spaccamonti ottengono +4 salute. | Gigante di basalto nero con corna d'ariete. |
| 5 | Re sotto la Montagna | 4/12 (8/24) | Inizio scontro: le tue creature degli Spaccamonti ottengono attacco pari a metà della loro salute. | Inizio scontro: le tue creature degli Spaccamonti ottengono attacco pari alla loro salute. | Re gigante di pietra con corona di cristalli grezzi. |
| 6 | Il Monte che Cammina | 4/16 (8/32) | Provocazione. Macigno. | Uguale | Montagna con volto, alberi secchi sulle spalle e nuvole attorno alla testa. |

## Megere della Palude

*Si butta tutto nel pentolone.*

Vendere serve. Ogni creatura venduta è un ingrediente che rinforza la congrega. E un po' di veleno.

Tre sorelle erano venute a chiedere il sale. Ora sono venti, e il pentolone l'hanno portato loro.

Novità:

- **Quando vendi** (regola nuova). L'effetto scatta quando vendi una creatura dal campo.
- **Dare Veleno** (piccola novità). Oggi Veleno è solo stampato sulle carte: due Megere lo passano alle compagne per quello scontro.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Megera Apprendista | 2/2 (4/4) | Quando vendi una creatura, ottiene +1/+1. | Quando vendi una creatura, ottiene +2/+2. | Ragazzina con cappello floscio e un mestolo più lungo di lei. |
| 1 | Rana da Pentolone | 1/1 (2/2) | Quando la vendi, una tua creatura a caso ottiene +1/+2. | Quando la vendi, una tua creatura a caso ottiene +2/+4. | Rana rassegnata dentro un piccolo paiolo che bolle. |
| 2 | Serpe di Stagno | 1/2 (2/4) | Veleno. | Uguale | Serpe scura con occhi viola tra le canne. |
| 2 | Comare del Fango | 2/4 (4/8) | Quando vendi una creatura, un'altra tua Megera a caso ottiene +1/+1. | Quando vendi una creatura, un'altra tua Megera a caso ottiene +2/+2. | Megera paffuta coperta di fango, con una gerla di erbacce. |
| 3 | Vecchia del Calderotto | 3/3 (6/6) | Quando vendi una creatura, ottiene +2/+2. | Quando vendi una creatura, ottiene +4/+4. | Vecchia curva che annusa il vapore di un paiolo. |
| 3 | Megera degli Spilli | 3/4 (6/8) | Commiato: un'altra tua creatura a caso ottiene Veleno. | Commiato: 2 altre tue creature a caso ottengono Veleno. | Megera alta con spilli tra i capelli e una bambola di pezza. |
| 4 | Tessitrice di Malocchi | 4/5 (8/10) | Quando vendi una creatura, le tue altre Megere ottengono +1/+1. | Quando vendi una creatura, le tue altre Megere ottengono +2/+2. | Megera con un arcolaio e fili viola che le girano attorno. |
| 5 | Mamma Melma | 5/7 (10/14) | Inizio scontro: le creature vicine ottengono Veleno. | Inizio scontro: le creature vicine ottengono Veleno e +4/+4. | Enorme signora di melma e radici, sorriso largo. |
| 6 | Gran Madre della Palude | 6/8 (12/16) | La prima volta che vendi in un turno, le tue altre creature ottengono +3/+3. | La prima volta che vendi in un turno, le tue altre creature ottengono +6/+6. | Megera antica seduta su un trono di radici, con un corvo di palude e lanterne viola. |

## Vermi di Brace

*Dove passiamo, resta la cenere.*

Scoppi e bruciature. Fanno danni a più nemici insieme, spesso anche da morti.

Vivevano sotto il camino della taverna. Qualcuno ha attizzato il fuoco una volta di troppo.

Novità:

- Nessuna regola nuova: usano i danni che ci sono già, su più bersagli.
- **Un gettone nuovo**: il Vermetto (non si compra).

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Larva Ardente | 2/1 (4/2) | Commiato: infligge 1 danno a 2 creature nemiche a caso. | Commiato: infligge 2 danni a 2 creature nemiche a caso. | Piccola larva rossa e lucente su un tizzone. |
| 1 | Verme Scavatore | 1/3 (2/6) | Inizio scontro: infligge 1 danno a una creatura nemica a caso. | Inizio scontro: infligge 2 danni a una creatura nemica a caso. | Verme che sbuca da un mattone del camino, crosta nera e crepe arancioni. |
| 2 | Bruco di Lava | 3/3 (6/6) | Commiato: infligge 1 danno a tutte le creature nemiche. | Commiato: infligge 2 danni a tutte le creature nemiche. | Bruco grasso a segmenti di roccia con lava tra un anello e l'altro. |
| 2 | Nido di Cenere | 0/4 (0/8) | Provocazione. Commiato: evoca 2 Vermetti 1/1. | Provocazione. Commiato: evoca 2 Vermetti 2/2. | Mucchio di cenere con tanti occhietti accesi dentro. |
| 3 | Sputabrace | 2/4 (4/8) | Inizio scontro: infligge 2 danni alle creature nemiche ai due estremi. | Inizio scontro: infligge 4 danni alle creature nemiche ai due estremi. | Verme eretto con la bocca rotonda che sputa braci ai lati. |
| 3 | Verme Ingordo | 3/4 (6/8) | Quando muore un tuo Verme di Brace, ottiene +2/+2. | Quando muore un tuo Verme di Brace, ottiene +4/+4. | Verme gonfio che mastica carbone. |
| 4 | Serpente di Brace | 5/4 (10/8) | Inizio scontro: infligge 1 danno a tutte le creature nemiche. | Inizio scontro: infligge 2 danni a tutte le creature nemiche. | Lungo verme senza zampe, arrotolato, con creste di fiamma. |
| 5 | Madre Covatrice | 4/8 (8/16) | Quando muore un tuo Verme di Brace, infligge 2 danni a una creatura nemica a caso. | Quando muore un tuo Verme di Brace, infligge 4 danni a una creatura nemica a caso. | Verme regina enorme che protegge un grappolo di uova incandescenti. |
| 6 | Il Verme sotto il Focolare | 8/8 (16/16) | Inizio scontro e Commiato: infligge 3 danni a tutte le creature nemiche. | Inizio scontro e Commiato: infligge 6 danni a tutte le creature nemiche. | Testa colossale di verme che spacca il pavimento, fauci di fuoco. |
| 1 | Vermetto | 1/1 (2/2) | Commiato: infligge 1 danno a una creatura nemica a caso. | Commiato: infligge 2 danni a una creatura nemica a caso. | Vermetto di brace con la faccia arrabbiata. |

## Eroi

| Eroe | Fazione | Potere | Costo | Armatura | Effetto | Aspetto |
|---|---|---|---|---|---|---|
| Gruna Retroguardia | Zannaferro | Nessuno alle spalle | passivo | 6 | Inizio scontro: la tua creatura più a destra ottiene Doppio attacco. | Orchessa veterana con due asce incrociate sulla schiena e una treccia grigia. |
| Sibilla di Brina | Stirpe del Gelo | Scorte d'inverno | passivo | 5 | Al gelo: ottieni 2 armatura. | Veggente dei ghiacci con una sfera di neve tra le mani. |
| Ferrante il Lupo | Figli della Mezzanotte | Pochi ma fidati | passivo | 11 | Inizio scontro: se hai 4 creature o meno, ottengono +2/+2. | Gentiluomo con basette folte, occhi d'ambra e un orologio da taschino. |
| Orsolo il Montanaro | Spaccamonti | Muro a secco | 1 | 9 | Scegli una tua creatura: ottiene +2 salute e Provocazione. | Mezzo gigante bonario con una pietra da muro sotto il braccio. |
| Zia Malerba | Megere della Palude | Ingrediente segreto | passivo | 12 | La prima volta che vendi in un turno, una tua creatura a caso ottiene +1/+2. | Megera sorridente con erbe appese al cappello e un mazzo di radici. |
| Mastro Cenerino | Vermi di Brace | Scintille | passivo | 10 | Inizio scontro: infligge 1 danno a 2 creature nemiche a caso. | Spazzacamino nero di fuliggine con un verme di brace sulla spalla. |
| Fra Baratto | Per tutti | Impegnare l'elmo | 0 | 20 | Perdi 3 armatura e ottieni 1 moneta. | Frate rotondo con un elmo in una mano e una moneta nell'altra. |
| Agata la Doratrice | Per tutti | Foglia d'oro | passivo | 14 | Quando giochi una creatura dorata, le tue creature ottengono +3/+3. | Artigiana con grembiule macchiato d'oro e un pennello sottile. |
