// Simula tante partite e misura eroi, fazioni e carte. Non cambia nulla: scrive solo numeri.
// Uso: npm run bilancia [-- partite]
import { CARTE } from '../src/dati/carte';
import { creaCaso, intero, mescola } from '../src/motore/caso';
import { giocaPartita, type Carattere } from '../src/motore/bot';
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
}

const nuova = (): Somma => ({ volte: 0, posti: 0, vinte: 0, giocate: 0 });

function aggiungi(dove: Record<string, Somma>, chiave: string, posto: number, giocata = false) {
  const s = (dove[chiave] ??= nuova());
  s.volte++;
  s.posti += posto;
  if (posto === 1) s.vinte++;
  if (giocata) s.giocate++;
}

/**
 * Due esperimenti separati. "normale": ogni bot preferisce una fazione a caso (misura eroi e fazioni).
 * "carte": in più ogni bot ha una carta preferita a caso, che compra ogni volta che può: così
 * il confronto tra carte non dipende da chi le avrebbe scelte.
 */
/** `varianti`: modifiche di prova (strumenti/varianti.ts); "bot" cambia l'ordine del bot, non le carte. */
export function simula(prova: 'normale' | 'carte', da: number, quante: number, varianti: string[] = []): Conti {
  applica(varianti.filter((v) => v !== 'bot'));
  const sostegniInFondo = varianti.includes('bot');
  const conti: Conti = { partite: 0, errori: [], turni: 0, alLimite: 0, scontri: 0, pareggi: 0, catene: 0, eroi: {}, fazioni: {}, carte: {} };
  const nomi = CARTE.creature.map((c) => c.nome);
  for (let seme = da; seme < da + quante; seme++) {
    const caso = creaCaso(seme ^ 0xb11a);
    const giro = mescola(caso, nomi);
    const fazioni = CARTE.fazioni.map((f) => f.id);
    const caratteri: Carattere[] = Array.from({ length: 8 }, (_, i) => ({
      fazione: fazioni[intero(caso, fazioni.length)]!,
      sostegniInFondo,
      ...(prova === 'carte' ? { carta: giro[i] } : {}),
    }));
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
        aggiungi(conti.fazioni, car.fazione, posto);
        if (car.carta) aggiungi(conti.carte, car.carta, posto, giocate.has(`${g.indice} ${car.carta}`));
      }
    } catch (errore) {
      conti.errori.push(`seme ${seme}: ${String(errore)}`);
    }
  }
  return conti;
}
