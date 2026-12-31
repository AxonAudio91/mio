// Simula tante partite e misura eroi, fazioni e carte. Non cambia nulla: scrive solo numeri.
// Uso: npm run bilancia [-- partite]
import { CARTE } from '../src/dati/carte';
import { creaCaso, intero, mescola } from '../src/motore/caso';
import { giocaPartita, type Carattere, type Difficolta } from '../src/motore/bot/indice';
import { fazione } from '../src/motore/carte';
import { MAX_TURNI } from '../src/motore/regole';
import { applica } from './varianti';

export interface Somma {
  volte: number;
  posti: number;
  vinte: number;
  /** Solo per le carte: partite in cui il bot l'ha poi giocata davvero. */
  giocate: number;
}

export interface Conti {
  partite: number;
  errori: string[];
  turni: number;
  alLimite: number;
  scontri: number;
  pareggi: number;
  catene: number;
  eroi: Record<string, Somma>;
  fazioni: Record<string, Somma>;
  carte: Record<string, Somma>;
  bravure: Record<string, Somma>;
}

const nuova = (): Somma => ({ volte: 0, posti: 0, vinte: 0, giocate: 0 });

function aggiungi(dove: Record<string, Somma>, chiave: string, posto: number, giocata = false) {
  const s = (dove[chiave] ??= nuova());
  s.volte++;
  s.posti += posto;
  if (posto === 1) s.vinte++;
  if (giocata) s.giocate++;
}

export type Prova = 'normale' | 'carte' | 'libera' | 'facile-normale' | 'normale-difficile' | 'facile-difficile' | 'contro-facile' | 'contro-normale' | 'contro-difficile';

/** La fazione più presente nella squadra con cui un giocatore ha finito. */
const dominante = (campo: { carta: string }[]): string => {
  const conta: Record<string, number> = {};
  for (const c of campo) if (fazione(c.carta) !== 'avventori') conta[fazione(c.carta)] = (conta[fazione(c.carta)] ?? 0) + 1;
  const [primo] = Object.entries(conta).sort((a, b) => b[1] - a[1]);
  return primo && primo[1] >= 3 ? primo[0] : 'mista';
};

/**
 * "normale": ogni avversario difficile segue una fazione a caso (misura eroi e fazioni).
 * "carte": in più ha una carta preferita a caso, che compra ogni volta che può.
 * "libera": gli avversari difficili scelgono da soli (conta la fazione con cui finiscono).
 * "a-b": quattro di una bravura contro quattro dell'altra.
 * "contro-x": un giocatore normale da solo contro sette di bravura x.
 */
export function simula(prova: Prova, da: number, quante: number, varianti: string[] = [], bravura: Difficolta = 'difficile'): Conti {
  applica(varianti);
  const conti: Conti = { partite: 0, errori: [], turni: 0, alLimite: 0, scontri: 0, pareggi: 0, catene: 0, eroi: {}, fazioni: {}, carte: {}, bravure: {} };
  const nomi = CARTE.creature.map((c) => c.nome);
  for (let seme = da; seme < da + quante; seme++) {
    const caso = creaCaso(seme ^ 0xb11a);
    const giro = mescola(caso, nomi);
    const fazioni = CARTE.fazioni.map((f) => f.id);
    const posti = mescola(caso, [0, 1, 2, 3, 4, 5, 6, 7]);
    const caratteri: Carattere[] = Array.from({ length: 8 }, (_, i) => {
      const car: Carattere = { fazione: fazioni[intero(caso, fazioni.length)]!, sale: intero(caso, 2 ** 31), difficolta: bravura };
      if (prova === 'normale' || prova === 'carte') car.fissa = true;
      if (prova === 'carte') car.carta = giro[i];
      if (prova.startsWith('contro-')) car.difficolta = posti[i] === 0 ? 'normale' : (prova.slice(7) as Difficolta);
      else if (prova.includes('-')) car.difficolta = prova.split('-')[posti[i]! % 2] as Difficolta;
      return car;
    });
    try {
      const { partita, eventi } = giocaPartita({ seme, caratteri });
      if (!partita.finita) throw new Error('non finita');
      conti.partite++;
      conti.turni += partita.turno;
      if (partita.turno >= MAX_TURNI) conti.alLimite++;
      const giocate = new Set<string>();
      for (const e of eventi) {
        if (e.tipo === 'gioca') giocate.add(`${e.g} ${e.carta}`);
        if (e.tipo !== 'scontro') continue;
        conti.scontri++;
        if (e.scontro.vincitore === null) conti.pareggi++;
        const fine = e.scontro.eventi.at(-1);
        if (fine?.tipo === 'fine' && fine.motivo === 'catena') conti.catene++;
      }
      for (const g of partita.giocatori) {
        const posto = g.piazzamento!;
        const car = caratteri[g.indice]!;
        aggiungi(conti.eroi, g.eroe, posto);
        aggiungi(conti.fazioni, prova === 'libera' ? dominante(g.squadraFinale ?? g.campo) : car.fazione, posto);
        const chi = prova.startsWith('contro-') ? (posti[g.indice] === 0 ? 'il giocatore di prova' : 'gli altri sette') : car.difficolta!;
        aggiungi(conti.bravure, chi, posto);
        if (car.carta) aggiungi(conti.carte, car.carta, posto, giocate.has(`${g.indice} ${car.carta}`));
      }
    } catch (errore) {
      conti.errori.push(`seme ${seme}: ${String(errore)}`);
    }
  }
  return conti;
}
