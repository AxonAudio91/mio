# Contenuto del gioco. Scrive docs/dati/carte.json, da cui nascono CARTE.md e la pagina.
import json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]

fazioni = [
 {"id":"dispensa","nome":"La Dispensa Ribelle","motto":"Più ne rompi, più ne arrivano.","gioco":"Sacrificio e rimpiazzi: le creature, morendo, lasciano Briciole, danni e sorprese.","storia":"Pane, pentole e formaggi svegliati dalla zuppa di luna. Non vogliono più essere mangiati: vogliono un posto a tavola."},
 {"id":"muschio","nome":"Il Popolo del Muschio","motto":"Con calma, ma si cresce.","gioco":"Crescita: bonus permanenti a ogni turno. Deboli all'inizio, enormi alla fine.","storia":"Bestie e piante del bosco. Vengono alla taverna per la compagnia e per il calore, e portano terra ovunque."},
 {"id":"lanterne","nome":"La Guardia delle Lanterne","motto":"Di qui non si passa.","gioco":"Difesa: Provocazione e Scudi. La posizione sul campo conta molto.","storia":"Armature vuote, candele e lampioni che sorvegliano la strada di notte. Prendono tutto molto sul serio."},
 {"id":"gazze","nome":"La Banda delle Gazze","motto":"Era tuo? Che peccato.","gioco":"Monete e magie: guadagni di più, lanci più magie e rubi forza al nemico.","storia":"Ladri, contabili e maghetti che tengono il conto dei debiti di tutti, tranne dei propri."},
]

# id, nome, carattere, potere, costo (None = passivo), armatura, testo potere, descrizione visiva, verde
E = [
 ("ottavia","Ottavia Mestolo","Cuoca della taverna: brusca, generosa, assaggia tutto.","Mestolata",1,10,"La tua creatura più a sinistra ottiene +1 salute, poi quella più a destra ottiene +1 attacco.","Cuoca robusta e sorridente, cuffia bianca storta, grembiule blu notte, grande mestolo d'argento alzato.",False),
 ("baldovino","Baldovino il Gufo","Astronomo smemorato: legge il futuro, ma dimentica il presente.","Oroscopo",1,12,"Ricambia la taverna: almeno una creatura offerta è del tuo livello taverna.","Gufo anziano color ardesia, occhialini tondi, mantello con stelle d'argento, cannocchiale di ottone.",False),
 ("rosalinda","Dama Rosalinda","Principessa rimasta rana per scelta. Elegante e permalosa.","Sottosopra",1,14,"Scegli una tua creatura con almeno 1 attacco: scambia il suo attacco con la sua salute, poi ottiene +1 salute.","Rana verde in abito da corte blu, diadema sottile, ventaglio aperto, aria altezzosa.",True),
 ("grufolo","Sergente Grufolo","Cinghiale veterano. Urla anche quando sussurra.","Alla carica!",None,8,"Inizio scontro: la tua creatura più a sinistra ottiene attacco pari al tuo livello taverna.","Cinghiale bruno con zanne, elmo ammaccato, mantellina rossa, corno da battaglia.",False),
 ("baffetto","Conte Baffetto","Gatto nobile e squattrinato, sempre pronto a una puntata.","Testa o croce",1,12,"Lancia una moneta. Testa: ottieni 2 monete. Croce: una tua creatura a caso ottiene +2/+2.","Gatto nero con baffi arricciati, cappello a tesa larga con piuma, lancia una moneta d'oro.",False),
 ("tappo","Nonno Tappo","Birraio minuscolo. La sua cantina non finisce mai.","Dalla cantina",2,10,"Aggiungi alla mano una magia a caso del tuo livello taverna o più basso.","Nano anziano, barba bianca legata con uno spago, botticella sulla schiena, chiave di ferro.",False),
 ("gisella","Ser Gisella Latta","Cavaliera con un'armatura fatta di pentole. Ne va fierissima.","Pentole addosso",None,6,"Ogni volta che potenzi la taverna, ottieni 4 armatura.","Giovane cavaliera con armatura di pentole di rame, coperchio per scudo, colino per elmo.",False),
 ("nebbia","Nebbia la Straniera","Paga sempre. Prima o poi. Nessuno ha visto il suo viso.","Conto in sospeso",None,14,"Dopo uno scontro perso, nel turno successivo hai 1 moneta in più.","Figura incappucciata grigio-azzurra, occhi luminosi nell'ombra, nebbia ai piedi, borsellino tintinnante.",False),
]
eroi=[dict(zip("id nome carattere potere costo armatura testo visivo verde".split(),e)) for e in E]

# nome, fazione, livello, attacco, salute, abilità, testo, testo dorata, descrizione, verde
SOLO="Uguale: raddoppiano solo attacco e salute."
C=[
# 1
("Pagnotta Scappata","dispensa",1,2,1,[],"Commiato: evoca una Briciola 2/2.","Commiato: evoca una Briciola 4/4.","Pagnotta rotonda con gambette e occhi spaventati, lascia una scia di briciole.",False),
("Cucchiaino Audace","dispensa",1,2,2,[],"Inizio scontro: se hai un'altra creatura della Dispensa, ottiene +2 attacco.","Inizio scontro: se hai un'altra creatura della Dispensa, ottiene +4 attacco.","Cucchiaino d'argento con faccia fiera, mantellino rosso ricavato da un tovagliolo.",False),
("Riccio Muschiato","muschio",1,1,2,[],"Fine turno: ottiene +1 attacco.","Fine turno: ottiene +2 attacco.","Riccio con muschio verde e piccoli funghi sulla schiena, nasino all'insù.",True),
("Lumachina Paziente","muschio",1,1,2,[],"Arrivo: un'altra tua creatura del Muschio a caso ottiene +1/+1.","Arrivo: un'altra tua creatura del Muschio a caso ottiene +2/+2.","Lumaca con guscio a spirale coperto di foglioline verdi, sorriso sereno.",True),
("Topo Lanternaio","lanterne",1,2,2,["Provocazione"],"Provocazione.",SOLO,"Topo incappucciato con mestolo e lanterna azzurra (quello della prova 1B).",False),
("Candelina Coraggiosa","lanterne",1,2,1,["Rinascita"],"Rinascita.",SOLO,"Mozzicone di candela con occhi decisi, fiammella azzurra, stuzzicadenti come lancia.",False),
("Volpe Contabile","gazze",1,2,2,[],"Arrivo: se in questo turno hai già ricambiato, ottieni 1 moneta.","Arrivo: se in questo turno hai già ricambiato, ottieni 2 monete.","Volpe con occhialini a mezzaluna, penna d'oca e registro sotto il braccio.",False),
("Gazza Ladruncola","gazze",1,2,1,[],"Inizio scontro: ruba 1 attacco a una creatura nemica a caso.","Inizio scontro: ruba 2 attacco a una creatura nemica a caso.","Gazza bianca e nera con un anello d'oro nel becco e sguardo furbo.",False),
# 2
("Teiera Borbottona","dispensa",2,1,4,[],"Commiato: infligge 3 danni a una creatura nemica a caso.","Commiato: infligge 6 danni a una creatura nemica a caso.","Teiera di porcellana blu con broncio, vapore che esce dal beccuccio.",False),
("Cesto di Panini","dispensa",2,3,2,[],"Commiato: evoca 2 Briciole 2/2.","Commiato: evoca 2 Briciole 4/4.","Cesto di vimini con tre panini dagli occhi vispi che si affacciano.",False),
("Fungo Brontolone","muschio",2,3,3,[],"Fine turno: la creatura alla sua destra ottiene +1 salute.","Fine turno: la creatura alla sua destra ottiene +2 salute.","Fungo grasso con cappello viola a puntini chiari, sopracciglia aggrottate, braccia conserte.",False),
("Talpa Giardiniera","muschio",2,2,3,[],"Arrivo: le creature vicine ottengono +1/+1.","Arrivo: le creature vicine ottengono +2/+2.","Talpa con cappello di paglia, annaffiatoio di latta e germogli verdi.",True),
("Guardiana di Ghisa","lanterne",2,2,4,["Provocazione"],"Provocazione. Commiato: la creatura alla sua destra ottiene +2/+2.","Provocazione. Commiato: la creatura alla sua destra ottiene +4/+4.","Statua di ghisa a forma di stufa con elmo, scudo tondo e brace accesa nella pancia.",False),
("Falena di Vetro","lanterne",2,2,2,["Scudo"],"Scudo. Quando perde lo Scudo, ottiene +2 attacco.","Scudo. Quando perde lo Scudo, ottiene +4 attacco.","Grande falena con ali di vetro azzurro e ambra, antenne d'argento.",False),
("Furetto Borsaiolo","gazze",2,3,2,[],"Commiato: nel prossimo turno hai 1 moneta in più.","Commiato: nel prossimo turno hai 2 monete in più.","Furetto con mascherina nera e un borsellino più grande di lui.",False),
("Apprendista Stregato","avventori",2,2,3,[],"Dopo che lanci una magia, ottiene +1/+1.","Dopo che lanci una magia, ottiene +2/+2.","Ragazzino con cappello da mago troppo grande, bacchetta che scintilla, capelli dritti.",False),
# 3
("Formaggio Stagionato","dispensa",3,1,4,["Veleno"],"Veleno.",SOLO,"Forma di formaggio con muffa azzurra, ghigno e odore visibile a volute gialle.",False),
("Paiolo Vagante","dispensa",3,3,4,[],"Quando muore una tua Briciola, ottiene +3/+3.","Quando muore una tua Briciola, ottiene +6/+6.","Paiolo di ferro su tre zampe, coperchio a cappello, bolle luminose.",False),
("Cervo Fiorito","muschio",3,3,4,[],"Fine turno: un'altra tua creatura a caso ottiene +1/+1.","Fine turno: un'altra tua creatura a caso ottiene +2/+2.","Cervo giovane con corna ramificate piene di fiori bianchi e foglie verdi.",True),
("Armatura Vuota","lanterne",3,3,5,[],"Inizio scontro: la creatura alla sua sinistra ottiene Scudo.","Inizio scontro: le creature vicine ottengono Scudo.","Armatura d'argento senza nessuno dentro, luce azzurra nella visiera.",False),
("Campanaro di Ottone","lanterne",3,3,3,[],"Commiato: evoca 2 Moccoli 1/1 con Provocazione.","Commiato: evoca 2 Moccoli 2/2 con Provocazione.","Omino di ottone con una campana per cappello e due candele in mano.",False),
("Corvo Scrivano","gazze",3,3,3,[],"Arrivo: aggiungi alla mano una magia a caso di livello 1 o 2.","Arrivo: aggiungi alla mano 2 magie a caso di livello 1 o 2.","Corvo con occhiali, piuma intinta nell'inchiostro e pergamena svolazzante.",False),
("Gatta Strozzina","gazze",3,4,3,[],"Fine turno: se ti resta almeno 1 moneta, ottiene +2/+2.","Fine turno: se ti resta almeno 1 moneta, ottiene +4/+4.","Gatta rossa con scialle viola che conta monete con un artiglio.",False),
("Oca da Guardia","avventori",3,3,6,["Provocazione"],"Provocazione.",SOLO,"Oca bianca furiosa, ali aperte, collare con borchie e un piccolo elmo.",False),
# 4
("Torta a Sorpresa","dispensa",4,3,5,[],"Commiato: evoca 4 Briciole 2/2.","Commiato: evoca 4 Briciole 4/4.","Torta a tre piani con candeline, bocca nascosta tra gli strati di crema.",False),
("Tasso Erborista","muschio",4,3,5,[],"Fine turno: ottiene +1/+0 per ogni altra tua creatura del Muschio.","Fine turno: ottiene +2/+0 per ogni altra tua creatura del Muschio.","Tasso con bisaccia di erbe verdi, mortaio di pietra e foglie tra il pelo.",True),
("Orso Sonnacchioso","muschio",4,4,7,["Provocazione"],"Provocazione. Fine turno: ottiene +2 salute.","Provocazione. Fine turno: ottiene +4 salute.","Grande orso bruno con berretto da notte blu e cuscino sotto il braccio.",False),
("Sentinella del Faro","lanterne",4,4,5,[],"Inizio scontro: le tue altre creature con Provocazione ottengono +3/+4.","Inizio scontro: le tue altre creature con Provocazione ottengono +6/+8.","Guardiano alto con testa a lanterna di faro e alabarda d'argento.",False),
("Procione Alchimista","gazze",4,4,4,[],"Quando una tua magia dà attacco o salute a una creatura, dà in più +1/+1.","Quando una tua magia dà attacco o salute a una creatura, dà in più +2/+2.","Procione con grembiule di cuoio, ampolle colorate (ambra e blu) e guanti.",False),
("Gazza Spadaccina","gazze",4,4,4,["Doppio attacco"],"Doppio attacco. Inizio scontro: +1 attacco per ogni magia lanciata in questo turno.","Doppio attacco. Inizio scontro: +2 attacco per ogni magia lanciata in questo turno.","Gazza in farsetto rosso con due stiletti d'argento e piuma sul cappello.",False),
("Menestrello Stonato","avventori",4,3,5,[],"Fine turno: una tua creatura di ogni fazione ottiene +1/+1.","Fine turno: una tua creatura di ogni fazione ottiene +2/+2.","Menestrello allampanato con liuto a cui saltano le corde e note storte in aria.",False),
# 5
("Gran Calderone","dispensa",5,5,6,[],"Ogni creatura che evochi ottiene +2/+2.","Ogni creatura che evochi ottiene +4/+4.","Enorme calderone di rame con faccia bonaria, zuppa azzurra che trabocca.",False),
("Vecchia Quercia Ciarliera","muschio",5,5,7,[],"Arrivo: le tue altre creature del Muschio ottengono +2/+3.","Arrivo: le tue altre creature del Muschio ottengono +4/+6.","Quercia antica con volto nella corteccia, chioma verde, un nido tra i rami.",True),
("Lampionaio Gigante","lanterne",5,5,7,[],"Inizio scontro: le tue 2 creature più a sinistra ottengono Scudo.","Inizio scontro: le tue 4 creature più a sinistra ottengono Scudo.","Gigante gentile con un lampione come bastone e lanterne appese alla cintura.",False),
("Baronessa Cornacchia","gazze",5,5,5,[],"Dopo che lanci una magia, le tue creature delle Gazze ottengono +2/+1.","Dopo che lanci una magia, le tue creature delle Gazze ottengono +4/+2.","Cornacchia nobile con abito nero e argento, monocolo e ventaglio di piume.",False),
("Drago da Salotto","avventori",5,6,6,[],"Inizio scontro: infligge 3 danni alla creatura nemica con più salute.","Inizio scontro: infligge 6 danni alla creatura nemica con più salute.","Draghetto paffuto viola su una poltrona, pantofole e tazza, sbuffo di fuoco.",False),
# 6
("Sua Maestà la Credenza","dispensa",6,6,8,[],"Commiato: evoca Briciole 4/4 finché hai posto.","Commiato: evoca Briciole 8/8 finché hai posto.","Credenza monumentale di legno scuro con corona, ante spalancate come una bocca, piatti volanti.",False),
("Grande Rospo Lunare","muschio",6,7,9,[],"Fine turno: le tue altre creature del Muschio ottengono +2/+2.","Fine turno: le tue altre creature del Muschio ottengono +4/+4.","Rospo colossale verde con falce di luna sulla fronte, seduto su una ninfea.",True),
("Faro Errante","lanterne",6,6,9,["Provocazione"],"Provocazione. Commiato: le tue altre creature ottengono Scudo.","Provocazione. Commiato: le tue altre creature ottengono Scudo e +4/+4.","Torre di faro che cammina su zampe di pietra, fascio di luce azzurra.",False),
("Re dei Borsaioli","gazze",6,7,8,["Doppio attacco"],"Doppio attacco. Inizio scontro: ruba 5 attacco alla creatura nemica con più attacco.","Doppio attacco. Inizio scontro: ruba 10 attacco alla creatura nemica con più attacco.","Ermellino con corona storta e mantello pieno di tasche e refurtiva.",False),
]
creature=[dict(zip("nome fazione livello attacco salute abilita testo dorata visivo verde".split(),c)) for c in C]
gettoni=[
 {"nome":"Briciola","fazione":"dispensa","livello":1,"attacco":2,"salute":2,"abilita":[],"visivo":"Pezzetto di pane con due occhi e piedini.","verde":False},
 {"nome":"Moccolo","fazione":"lanterne","livello":1,"attacco":1,"salute":1,"abilita":["Provocazione"],"visivo":"Candelina minuscola con elmo-ditale e fiammella ambra.","verde":False},
]
M=[
("Zuppa Bollente",1,2,"Scegli una tua creatura: ottiene +3 attacco e +1 salute.","Ciotola di coccio fumante, zuppa rosso-ambra che ribolle a forma di fiamma.",False),
("Pane di Ieri",1,1,"2 tue creature diverse a caso ottengono +1/+1.","Due fette di pane raffermo su un tagliere, scintilla azzurra.",False),
("Campanella di Servizio",2,1,"Ricambia la taverna: offre solo creature della fazione che hai di più in campo.","Campanella d'argento che suona, onde di luce intorno.",False),
("Coperchio di Rame",3,3,"Scegli una tua creatura: ottiene Scudo.","Coperchio di rame lucido tenuto come scudo, riflesso di due lune.",False),
("Brindisi",3,3,"Per ogni fazione che hai in campo, una tua creatura di quella fazione ottiene +2/+2.","Quattro boccali che si toccano, schizzi luminosi di sidro.",False),
("Lanterna dei Desideri",4,4,"Scegli 1 creatura tra 3 del tuo livello taverna e aggiungila alla mano.","Lanterna d'argento con tre fiammelle di colori diversi (ambra, azzurra, viola).",False),
("Lievito di Luna",5,4,"Scegli una tua creatura: raddoppia la sua salute.","Vasetto di vetro con impasto luminoso che gonfia, falce di luna sull'etichetta.",False),
("Ricetta Segreta",6,5,"Scegli una tua creatura non dorata: aggiungi alla mano una sua copia nuova.","Pergamena arrotolata con sigillo di ceralacca, fumo di spezie che disegna una figura.",False),
]
magie=[dict(zip("nome livello costo testo visivo verde".split(),m)) for m in M]
locandiere={"nome":"Il Lanternone","testo":"L'oste: una grande lanterna con braccia di ottone e grembiule. Non si gioca, serve ai tavoli.","visivo":"Golem a forma di lanterna panciuta, fiamma ambra come viso, braccia di ottone, grembiule blu, vassoio.","verde":False}

nomi=[
 ("Mestolune","Mestolo più lune: inventato, corto, facile da cercare."),
 ("Il Paiolo Storto","Il nome della taverna: caldo e buffo."),
 ("Zuppa di Lune","L'origine della magia: fiabesco."),
 ("Baruffe al Chiaro di Luna","Dice subito che si litiga; un po' lungo."),
 ("Lanterne e Mestoli","Magia e cucina insieme."),
]
caratteri=[
 ("Metamorphous","metamorphous","Quello di prima: la «u» sembra una «v»."),
 ("MedievalSharp","medievalsharp","Punte sottili, vicine ai cristalli dello stile. Scelto."),
 ("Berkshire Swash","berkshire-swash","Il più robusto e leggibile in piccolo, meno magico."),
 ("Fondamento","fondamento","Calligrafia leggera, da libro antico."),
]
mondo=[
 "In fondo al Bosco delle Due Lune c'è una taverna, Il Paiolo Storto. La riconosci perché il camino fuma di azzurro e il tetto pende sempre dalla parte sbagliata.",
 "Una notte di doppia luna piena la cuoca Ottavia lasciò la zuppa sul davanzale. Le due lune ci caddero dentro, riflesse. Al mattino il pane scappava, il formaggio aveva opinioni e il gufo sul tetto chiedeva il menù.",
 "Da allora arrivano tutti: chi per la zuppa, chi per il fuoco, chi per i portafogli altrui. Per non distruggere i mobili, l'oste Lanternone ha fissato una regola: le risse si fanno a squadre, nel cerchio di rune, e chi perde paga da bere.",
 "Ogni sera otto avventori si sfidano. Vince chi resta in piedi all'ultimo giro e si prende il Mestolo d'Argento, fino alla sera dopo.",
]
D=dict(mondo=mondo,fazioni=fazioni,eroi=eroi,creature=creature,gettoni=gettoni,magie=magie,locandiere=locandiere,nomi=nomi,caratteri=caratteri)
(R/"docs/dati/carte.json").write_text(json.dumps(D,ensure_ascii=False,indent=1),encoding="utf-8")

# controlli
from collections import Counter
assert len(creature)==40 and len(eroi)==8 and len(magie)==8
liv=Counter(c["livello"] for c in creature); assert [liv[i] for i in range(1,7)]==[8,8,8,7,5,4],liv
assert len({c["nome"] for c in creature})==40
for c in creature:
    for a in c["abilita"]: assert a in c["testo"],c["nome"]
print(liv,Counter(c["fazione"] for c in creature),"verdi:",[x["nome"] for x in creature+eroi if x["verde"]])
