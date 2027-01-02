// Ciò che un giocatore può vedere. Agli altri si nascondono taverna, mano, campo,
// monete, la riserva e lo stato del caso.
import { avversarioDi } from './partita';
import type { Evento, Giocatore, Partita } from './tipi';

export type Pubblico = Pick<Giocatore, 'indice' | 'nome' | 'eroe' | 'salute' | 'armatura' | 'livello' | 'vivo' | 'piazzamento'>;

export interface Vista {
  turno: number;
  /** Le fazioni in gioco: le sanno tutti. */
  fazioni: string[];
  finita: boolean;
  vincitore: number | null;
  io: Giocatore;
  /** Si conosce dall'inizio del reclutamento; `null` per chi è fuori o a partita finita. */
  avversario: { avversario: number; fantasma: boolean } | null;
  giocatori: Pubblico[];
}

export function vista(p: Partita, i: number): Vista {
  return structuredClone({
    turno: p.turno,
    fazioni: p.fazioni,
    finita: p.finita,
    vincitore: p.vincitore,
    io: p.giocatori[i]!,
    avversario: avversarioDi(p, i),
    giocatori: p.giocatori.map(({ indice, nome, eroe, salute, armatura, livello, vivo, piazzamento }) => ({
      indice,
      nome,
      eroe,
      salute,
      armatura,
      livello,
      vivo,
      piazzamento,
    })),
  });
}

/**
 * Gli eventi che il giocatore può ricevere: le proprie azioni, ciò che è di tutti
 * (turni, danni, eliminazioni, potenziamenti) e per intero solo il proprio scontro.
 */
export function eventiPer(eventi: Evento[], i: number): Evento[] {
  return structuredClone(eventi).flatMap((e): Evento[] => {
    switch (e.tipo) {
      case 'turno':
      case 'dannoEroe':
      case 'eliminato':
      case 'fine':
      case 'potenzia':
        return [e];
      case 'scontro':
        if (!e.scontro.giocatori.includes(i) || (e.scontro.fantasma && e.scontro.giocatori[0] !== i))
          e.scontro.eventi = [];
        return [e];
      default:
        return e.g === i ? [e] : [];
    }
  });
}
