// La porta d'ingresso del motore: la grafica e il server usano solo questo.
export * from './tipi';
export { nuovaPartita, muovi, scadiTempo, arrendi, avversarioDi, FANTASMA, type Impostazioni } from './partita';
export { mosseValide, eValida, vuoleBersaglio, costoPotere } from './reclutamento';
export { vista, eventiPer, type Vista, type Pubblico } from './vista';
export { combatti, dannoDi, type Opzioni, type EsitoScontro } from './scontro';
export { giocaPartita, mossaDelBot, prossimaDelBot, caratteriACaso, DIFFICOLTA, type Carattere, type Difficolta } from './bot/indice';
export { nuovaCreatura, fazioniDellaPartita, eroiPossibili, CREATURE, GETTONI, MAGIE, EROI } from './carte';
export * as REGOLE from './regole';
