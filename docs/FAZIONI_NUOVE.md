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
| 1 | Zanna Novizia | 2/2 (4/4) | Quando attacca, ottiene +1 attacco. | Quando attacca, ottiene +2 attacco. | Goblin magrolino dalle orecchie enormi, con una zanna di ferro, che spia da dietro un coperchio. |
| 1 | Tamburino di Guerra | 1/3 (2/6) | Inizio scontro: le creature vicine ottengono +1 attacco. | Inizio scontro: le creature vicine ottengono +2 attacco. | Ogre grasso e pelato che ride, con un tamburo enorme e le mazze alzate. |
| 2 | Lanciaccette | 3/2 (6/4) | Inizio scontro: infligge 2 danni a una creatura nemica a caso. | Inizio scontro: infligge 4 danni a una creatura nemica a caso. | Troll alta e secca con la cresta rossa, di profilo mentre lancia un'accetta. |
| 2 | Bruto Sfregiato | 2/4 (4/8) | Quando muore un tuo Zannaferro, ottiene +2 attacco. | Quando muore un tuo Zannaferro, ottiene +4 attacco. | Bestione dalla testa di cinghiale, tutto spalle, che spezza una catena. |
| 3 | Maestra d'Armi | 3/3 (6/6) | Arrivo: i tuoi altri Zannaferro ottengono +2 attacco. | Arrivo: i tuoi altri Zannaferro ottengono +4 attacco. | Nonnina orca piccola e curva, seduta ad affilare una spada più lunga di lei. |
| 3 | Gemelli delle Mannaie | 2/3 (4/6) | Doppio attacco. Commiato: evoca un Gemello Superstite 2/2. | Doppio attacco. Commiato: evoca un Gemello Superstite 4/4. | Due gemelli goblin che attaccano insieme, uno a testa in giù in capriola. |
| 4 | Portastendardo di Ferro | 3/6 (6/12) | Inizio scontro: i tuoi altri Zannaferro ottengono +3/+1. | Inizio scontro: i tuoi altri Zannaferro ottengono +6/+2. | Cinghiale da guerra corazzato che porta lo stendardo sulla schiena, senza cavaliere. |
| 5 | Capoclan Spaccaelmi | 6/5 (12/10) | Quando attacca, i tuoi altri Zannaferro ottengono +2 attacco. | Quando attacca, i tuoi altri Zannaferro ottengono +4 attacco. | Capoclan dalla barba intrecciata, con pelle d'orso bianco, che cala il martello verso di te. |
| 6 | Urzanna, Madre di Guerra | 7/8 (14/16) | Quando attacca, infligge 4 danni a una creatura nemica a caso. | Quando attacca, infligge 8 danni a una creatura nemica a caso. | Regina orchessa seduta calma su un trono di scudi rotti, il mento sul pugno. |
| 1 | Gemello Superstite | 2/2 (4/4) | Nessun effetto. | Nessun effetto. | Uno dei due gemelli goblin rimasto solo, furioso, con due mannaie. |

## Stirpe del Gelo

*Il freddo sa aspettare.*

Pazienza e controllo. Cresce se congeli la taverna e in battaglia toglie attacco ai nemici.

Gente venuta dai ghiacci oltre il Bosco. Non si toglie mai il cappotto e la sua birra non si scalda mai.

Novità:

- **Al gelo** (regola nuova). Scatta a fine turno se la taverna è congelata **e** restano in vendita almeno 2 creature. Usa il tasto Congela che c'è già. Senza il limite delle 2 creature sarebbe gratis.
- **Perde attacco** (piccola novità). Come «ruba attacco», ma chi lo toglie non lo guadagna. L'attacco non scende sotto 0.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Lucciola di Brina | 2/2 (4/4) | Al gelo: ottiene +1/+1. | Al gelo: ottiene +2/+2. | Insetto di ghiaccio con quattro ali di cristallo, visto dall'alto in volo. |
| 1 | Volpina delle Nevi | 1/3 (2/6) | Inizio scontro: la creatura nemica con più attacco perde 1 attacco. | Inizio scontro: la creatura nemica con più attacco perde 2 attacco. | Volpe bianca a mezz'aria che acchiappa i fiocchi di neve. |
| 2 | Pupazzo di Guardia | 1/4 (2/8) | Provocazione. Commiato: evoca una Testa di Pupazzo 1/2. | Provocazione. Commiato: evoca una Testa di Pupazzo 2/4. | Pupazzo di neve basso e larghissimo, che spunta da dietro una porta di ghiaccio. |
| 2 | Pescatrice del Ghiaccio | 2/3 (4/6) | Al gelo: le creature vicine ottengono +1/+1. | Al gelo: le creature vicine ottengono +2/+2. | Vecchia pescatrice allegra, seduta sul buco nel ghiaccio con un pescione. |
| 3 | Lince Bianca | 4/3 (8/6) | Inizio scontro: 2 creature nemiche a caso perdono 2 attacco. | Inizio scontro: 2 creature nemiche a caso perdono 4 attacco. | Lince bianca che avanza verso di te a testa bassa. |
| 3 | Tessitrice di Ghiaccio | 2/5 (4/10) | Scudo. Quando perde lo Scudo, la creatura nemica con più attacco perde 3 attacco. | Scudo. Quando perde lo Scudo, la creatura nemica con più attacco perde 6 attacco. | Creatura metà donna e metà ragno di brina, appesa a testa in giù a un filo. |
| 4 | Tricheco Mercante | 3/6 (6/12) | Al gelo: ottiene +1/+1 per ogni creatura in vendita. | Al gelo: ottiene +2/+2 per ogni creatura in vendita. | Tricheco grasso col monocolo, appoggiato al bancone, che fa l'occhiolino. |
| 5 | Matriarca dei Ghiacci | 5/6 (10/12) | Al gelo: le tue altre creature della Stirpe del Gelo ottengono +2/+2. | Al gelo: le tue altre creature della Stirpe del Gelo ottengono +4/+4. | Anziana mammut con corona di ghiaccio e zanne piene di ghiaccioli. |
| 6 | Vecchio Inverno | 6/10 (12/20) | Inizio scontro: tutte le creature nemiche perdono 3 attacco. | Inizio scontro: tutte le creature nemiche perdono 6 attacco. | Volto colossale di vecchio nella bufera, con la barba che diventa valanga. |
| 1 | Testa di Pupazzo | 1/2 (2/4) | Commiato: una creatura nemica a caso perde 2 attacco. | Commiato: una creatura nemica a caso perde 4 attacco. | La testa del pupazzo di neve che saltella da sola, con l'elmo di latta storto. |

## Figli della Mezzanotte

*Di giorno siamo gente per bene.*

Pochi e feroci. Rendono di più se lasci posti vuoti, e molti tornano dopo la morte grazie a Rinascita.

Lupi mannari e bestie della notte. Arrivano educati, col cappello in mano. Poi suona mezzanotte.

Novità:

- **Posti vuoti** (novità). Alcune carte contano quante creature hai in campo, o quanti posti liberi restano, quando inizia lo scontro.
- **Dare Rinascita** (piccola novità). Oggi Rinascita è solo stampata sulle carte: la Sarta delle Pelli la regala per sempre.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Cucciolo Mannaro | 2/2 (4/4) | Inizio scontro: se hai 4 creature o meno, ottiene +2/+1. | Inizio scontro: se hai 4 creature o meno, ottiene +4/+2. | Cucciolotto di lupo col pigiama a righe che si gratta un orecchio. |
| 1 | Pipistrella Insonne | 2/1 (4/2) | Rinascita. | Uguale | Pipistrella tonda appesa a testa in giù, occhi stanchi e tazzina di tè. |
| 2 | Mastino di Mezzanotte | 2/3 (4/6) | Provocazione. Rinascita. | Uguale | Mastino enorme e rugoso, sdraiato sulla soglia con la catena spezzata. |
| 2 | Sarta delle Pelli | 2/3 (4/6) | Arrivo: un'altra tua creatura dei Figli della Mezzanotte a caso ottiene Rinascita. | Arrivo: 2 altre tue creature dei Figli della Mezzanotte a caso ottengono Rinascita. | Donna gatto sarta con gli occhiali, che taglia il filo coi denti. |
| 3 | Lupa Mannara | 4/4 (8/8) | Inizio scontro: ottiene +1/+1 per ogni posto vuoto nel tuo campo. | Inizio scontro: ottiene +2/+2 per ogni posto vuoto nel tuo campo. | Lupa dal pelo rosso in abito da ballo strappato, che volteggia. |
| 3 | Ululatore | 2/3 (4/6) | Commiato: evoca un Gufetto Spettinato 1/1, poi i tuoi altri Figli della Mezzanotte ottengono +2/+1. | Commiato: evoca un Gufetto Spettinato 2/2, poi i tuoi altri Figli della Mezzanotte ottengono +4/+2. | Uomo gufo con la sciarpa logora che stride con la testa all'indietro. |
| 4 | Cacciatrice della Luna | 5/4 (10/8) | Quando muore un'altra tua creatura, ottiene +3/+2. | Quando muore un'altra tua creatura, ottiene +6/+4. | Cacciatrice dalle trecce d'argento, accovacciata, che tende l'arco. |
| 5 | Capobranco Zannagrigia | 5/6 (10/12) | Inizio scontro: se hai 4 creature o meno, le tue altre creature ottengono +4/+4. | Inizio scontro: se hai 4 creature o meno, le tue altre creature ottengono +8/+8. | Vecchio lupo col cilindro, appoggiato al bastone, con una cicatrice. |
| 6 | La Bestia di Mezzanotte | 8/8 (16/16) | Rinascita. Inizio scontro: ottiene +3/+3 per ogni posto vuoto nel tuo campo. | Rinascita. Inizio scontro: ottiene +6/+6 per ogni posto vuoto nel tuo campo. | Bestia con testa di lupo e palchi di corna che sfonda un grande orologio. |
| 1 | Gufetto Spettinato | 1/1 (2/2) | Nessun effetto. | Nessun effetto. | Piccolo gufo arruffato con gli occhi spalancati. |

## Spaccamonti

*Prima o poi cadrà. Non oggi.*

Salute enorme che diventa attacco. Lenti, durissimi, e più li ingrossi più picchiano.

Giganti di roccia che si sono svegliati per il rumore delle risse. Non passano dalla porta: la allargano.

Novità:

- **Macigno** (regola nuova). Inizio scontro: la creatura ottiene attacco pari a metà della sua salute, arrotondata per difetto. La dorata lo ottiene pari a tutta la salute.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Sassolino | 1/4 (2/8) | Fine turno: ottiene +1 salute. | Fine turno: ottiene +2 salute. | Tre ciottoli impilati con un solo grande occhio e un ciuffo d'erba. |
| 1 | Raccattapietre | 2/3 (4/6) | Arrivo: un'altra tua creatura degli Spaccamonti a caso ottiene +2 salute. | Arrivo: un'altra tua creatura degli Spaccamonti a caso ottiene +4 salute. | Capra di montagna con corna di pietra e bisacce piene di sassi. |
| 2 | Pugno di Granito | 1/6 (2/12) | Macigno. | Uguale | Golem senza faccia, tutto pugni, che ne tira uno dritto verso di te. |
| 2 | Lavandaia di Roccia | 2/5 (4/10) | Provocazione. Fine turno: ottiene +1 salute. | Provocazione. Fine turno: ottiene +2 salute. | Gigantessa di sassi di fiume col fazzoletto, che ride e strizza un lenzuolo. |
| 3 | Scalpellino | 3/5 (6/10) | Arrivo: le creature vicine ottengono +4 salute. | Arrivo: le creature vicine ottengono +8 salute. | Gigante sottile di ardesia con gli occhiali, che si scolpisce un braccio. |
| 3 | Frana Ambulante | 2/5 (4/10) | Commiato: evoca un Masso 1/3, poi i tuoi altri Spaccamonti ottengono +3 salute. | Commiato: evoca un Masso 2/6, poi i tuoi altri Spaccamonti ottengono +6 salute. | Frana a forma di bestia che rotola, con un gran ghigno e polvere. |
| 4 | Ariete di Basalto | 3/9 (6/18) | Fine turno: i tuoi altri Spaccamonti ottengono +2 salute. | Fine turno: i tuoi altri Spaccamonti ottengono +4 salute. | Ariete a quattro zampe di basalto nero che carica a testa bassa. |
| 5 | Re sotto la Montagna | 4/12 (8/24) | Inizio scontro: le tue creature degli Spaccamonti ottengono attacco pari a metà della loro salute. | Inizio scontro: le tue creature degli Spaccamonti ottengono attacco pari alla loro salute. | Vecchio re di pietra basso, barba di quarzo e corona troppo grande. |
| 6 | Il Monte che Cammina | 4/16 (8/32) | Provocazione. Macigno. | Uguale | Tartaruga gigantesca con un monte intero sul guscio, alberi e cascata. |
| 1 | Masso | 1/3 (2/6) | Provocazione. | Provocazione. | Un masso tondo con due occhietti, mezzo piantato a terra. |

## Megere della Palude

*Si butta tutto nel pentolone.*

Vendere serve. Ogni creatura venduta è un ingrediente che rinforza la congrega. E un po' di veleno.

Tre sorelle erano venute a chiedere il sale. Ora sono venti, e il pentolone l'hanno portato loro.

Novità:

- **Quando vendi** (regola nuova). L'effetto scatta quando vendi una creatura dal campo.
- **Evocare mentre si recluta** (regola nuova). Il Barattolo Saltellante compare sul tavolo, a destra della Megera, e resta finché non lo vendi. Senza un posto libero non compare.
- **Dare Veleno** (piccola novità). Oggi Veleno è solo stampato sulle carte: due Megere lo passano alle compagne per quello scontro.

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Megera Apprendista | 1/2 (2/4) | Quando vendi una creatura, ottiene +1/+1. Arrivo: evoca un Barattolo Saltellante 1/1. | Quando vendi una creatura, ottiene +2/+2. Arrivo: evoca un Barattolo Saltellante 2/2. | Streghetta lentigginosa che inciampa e rovescia il mestolo. |
| 1 | Rana da Pentolone | 1/1 (2/2) | Quando la vendi, una tua creatura a caso ottiene +1/+2. | Quando la vendi, una tua creatura a caso ottiene +2/+4. | Rospetto marrone rassegnato nel paiolo, visto dall'alto. |
| 2 | Serpe di Stagno | 1/2 (2/4) | Veleno. | Uguale | Serpe scura che si alza a S dall'acqua nera. |
| 2 | Comare del Fango | 2/4 (4/8) | Quando vendi una creatura, un'altra tua Megera a caso ottiene +1/+1. | Quando vendi una creatura, un'altra tua Megera a caso ottiene +2/+2. | Comare larga di fango con un'anatra in testa, che spettegola. |
| 3 | Vecchia del Calderotto | 3/3 (6/6) | Quando vendi una creatura, ottiene +2/+2. | Quando vendi una creatura, ottiene +4/+4. | Vecchina dal nasone che assaggia dal cucchiaio in mezzo al vapore. |
| 3 | Megera degli Spilli | 3/4 (6/8) | Commiato: un'altra tua creatura a caso ottiene Veleno. | Commiato: 2 altre tue creature a caso ottengono Veleno. | Strega spaventapasseri di stecchi e sacco, piena di spilli. |
| 4 | Tessitrice di Malocchi | 4/5 (8/10) | Quando vendi una creatura, le tue altre Megere ottengono +1/+1. | Quando vendi una creatura, le tue altre Megere ottengono +2/+2. | Megera dalla testa di airone, su una gamba sola, con fili viola. |
| 5 | Mamma Melma | 5/7 (10/14) | Inizio scontro: le creature vicine ottengono Veleno. | Inizio scontro: le creature vicine ottengono Veleno e +4/+4. | Montagnola di melma sorridente con tre occhi e braccia di radici. |
| 6 | Gran Madre della Palude | 6/8 (12/16) | La prima volta che vendi in un turno, le tue altre creature ottengono +3/+3. | La prima volta che vendi in un turno, le tue altre creature ottengono +6/+6. | Strega antica con corna di legno secco che fluttua sull'acqua col corvo. |
| 1 | Barattolo Saltellante | 1/1 (2/2) | Nessun effetto. Si può vendere come le altre creature. | Nessun effetto. Si può vendere come le altre creature. | Un barattolo di vetro con zampette, pieno di intruglio viola. |

## Vermi di Brace

*Dove passiamo, resta la cenere.*

Scoppi e bruciature. Fanno danni a più nemici insieme, spesso anche da morti.

Vivevano sotto il camino della taverna. Qualcuno ha attizzato il fuoco una volta di troppo.

Novità:

- Nessuna regola nuova: usano i danni che ci sono già, su più bersagli.
- **Un gettone nuovo**: il Vermetto (non si compra).

| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |
|---|---|---|---|---|---|
| 1 | Larva Ardente | 2/1 (4/2) | Commiato: infligge 1 danno a 2 creature nemiche a caso. | Commiato: infligge 2 danni a 2 creature nemiche a caso. | Larvetta tonda e traslucida con gli occhioni, su un tizzone. |
| 1 | Verme Scavatore | 1/3 (2/6) | Inizio scontro: infligge 1 danno a una creatura nemica a caso. | Inizio scontro: infligge 2 danni a una creatura nemica a caso. | Verme col muso a trivella che esce dal terreno tra le schegge. |
| 2 | Bruco di Lava | 3/3 (6/6) | Commiato: infligge 1 danno a tutte le creature nemiche. | Commiato: infligge 2 danni a tutte le creature nemiche. | Bruco grasso con ciuffi di fiamma, inarcato e assonnato. |
| 2 | Nido di Cenere | 0/4 (0/8) | Provocazione. Commiato: evoca 2 Vermetti 1/1. | Provocazione. Commiato: evoca 2 Vermetti 2/2. | Bozzolo di cenere appeso a una catena, con testoline che spuntano. |
| 3 | Sputabrace | 2/4 (4/8) | Inizio scontro: infligge 2 danni alle creature nemiche ai due estremi. | Inizio scontro: infligge 4 danni alle creature nemiche ai due estremi. | Verme con cappuccio da cobra che sputa braci a destra e a sinistra. |
| 3 | Verme Ingordo | 3/4 (6/8) | Quando muore un tuo Verme di Brace, ottiene +2/+2. | Quando muore un tuo Verme di Brace, ottiene +4/+4. | Vermone pancione sdraiato sul carbone, che si batte la pancia. |
| 4 | Serpente di Brace | 5/4 (10/8) | Inizio scontro: infligge 1 danno a tutte le creature nemiche. | Inizio scontro: infligge 2 danni a tutte le creature nemiche. | Millepiedi di brace a piastre nere, arrotolato a spirale, visto dall'alto. |
| 5 | Madre Covatrice | 4/8 (8/16) | Quando muore un tuo Verme di Brace, infligge 2 danni a una creatura nemica a caso. | Quando muore un tuo Verme di Brace, infligge 4 danni a una creatura nemica a caso. | Regina con ali di carta che brucia, avvolta attorno alle uova. |
| 6 | Il Verme sotto il Focolare | 8/8 (16/16) | Inizio scontro e Commiato: infligge 3 danni a tutte le creature nemiche. | Inizio scontro e Commiato: infligge 6 danni a tutte le creature nemiche. | Enorme bocca rotonda che sale dal camino spaccato, vista dal basso. |
| 1 | Vermetto | 1/1 (2/2) | Commiato: infligge 1 danno a una creatura nemica a caso. | Commiato: infligge 2 danni a una creatura nemica a caso. | Vermetto arrabbiato dritto come un punto esclamativo. |

## Eroi

| Eroe | Fazione | Potere | Costo | Armatura | Effetto | Aspetto |
|---|---|---|---|---|---|---|
| Gruna Retroguardia | Zannaferro | Nessuno alle spalle | passivo | 6 | Inizio scontro: la tua creatura più a destra ottiene Doppio attacco. | Veterana orca di spalle, che guarda indietro, con due asce incrociate. |
| Sibilla di Brina | Stirpe del Gelo | Scorte d'inverno | passivo | 5 | Al gelo: ottieni 2 armatura. | Giovane veggente bendata, capelli bianchi sospesi e sfera di neve. |
| Ferrante il Lupo | Figli della Mezzanotte | Pochi ma fidati | passivo | 11 | Inizio scontro: se hai 4 creature o meno, ottengono +2/+2. | Gentiluomo di profilo con l'orologio; la sua ombra è un lupo. |
| Orsolo il Montanaro | Spaccamonti | Muro a secco | 1 | 9 | Scegli una tua creatura: ottiene +2 salute e Provocazione. | Mezzo gigante dalla barba rossa con un masso in spalla. |
| Zia Malerba | Megere della Palude | Ingrediente segreto | passivo | 12 | La prima volta che vendi in un turno, una tua creatura a caso ottiene +1/+2. | Strega alta ed elegante col cappello di erbe, che annusa le radici. |
| Mastro Cenerino | Vermi di Brace | Scintille | passivo | 10 | Inizio scontro: infligge 1 danno a 2 creature nemiche a caso. | Spazzacamino minuto seduto nel camino, che nutre un vermetto. |
| Fra Baratto | Per tutti | Impegnare l'elmo | 0 | 20 | Perdi 3 armatura e ottieni 1 moneta. | Frate rotondo al banco dei pegni, che morde una moneta. |
| Agata la Doratrice | Per tutti | Foglia d'oro | passivo | 14 | Quando giochi una creatura dorata, le tue creature ottengono +1/+1. | Artigiana riccia con lenti da lavoro che soffia una nuvola di foglia d'oro. |
