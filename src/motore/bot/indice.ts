// Gli avversari automatici, di tre bravure, e le partite giocate solo da loro.
import { creaCaso, intero } from '../caso';
import { fazioniDellaPartita } from '../carte';
import { muovi, nuovaPartita, type Impostazioni } from '../partita';
import { mosseValide } from '../reclutamento';
import type { Evento, Mossa, Partita } from '../tipi';
import { vista, type Vista } from '../vista';
import type { Carattere } from './comune';
import { mossaDifficile } from './difficile';
import { mossaFacile } from './facile';
import { mossaNormale } from './normale';

export { DIFFICOLTA, type Carattere, type Difficolta } from './comune';

/** Oltre questo numero di mosse in un turno l'avversario si ferma: protezione contro i giri a vuoto. */
export const MAX_PASSI = 200;

const CERVELLI = { facile: mossaFacile, normale: mossaNormale, difficile: mossaDifficile };

export const mossaDelBot = (v: Vista, mosse: Mossa[], car: Carattere): Mossa => CERVELLI[car.difficolta ?? 'normale'](v, mosse, car);

/** La mossa di un avversario automatico nella partita, con la protezione contro i giri a vuoto. */
export function prossimaDelBot(partita: Partita, i: number, car: Carattere, passi: number): Mossa | null {
  const valide = mosseValide(partita, i);
  if (!valide.length) return null;
  if (passi >= MAX_PASSI) return valide.find((x) => x.tipo === 'scegli') ?? { tipo: 'finito' };
  return mossaDelBot(vista(partita, i), valide, car);
}

/** Un carattere per ognuno degli 8 posti, uguale per lo stesso numero di partita. */
export function caratteriACaso(seme: number, difficolta: Carattere['difficolta'], fazioni: readonly string[] = fazioniDellaPartita(seme)): Carattere[] {
  const caso = creaCaso(seme ^ 0x5eed);
  return Array.from({ length: 8 }, () => ({ fazione: fazioni[intero(caso, fazioni.length)]!, sale: intero(caso, 2 ** 31), difficolta }));
}

export interface PartitaGiocata {
  partita: Partita;
  eventi: Evento[];
  mosse: [number, Mossa][];
  caratteri: Carattere[];
}

export interface OpzioniSimulazione extends Impostazioni {
  caratteri?: Carattere[];
  /** Chiamata dopo ogni mossa (per i controlli). */
  controlla?: (p: Partita, eventi: Evento[]) => void;
}

/** Una partita intera tra 8 avversari automatici. */
export function giocaPartita(o: OpzioniSimulazione): PartitaGiocata {
  const { partita, eventi } = nuovaPartita(o);
  const caratteri = o.caratteri ?? caratteriACaso(o.seme, 'normale', partita.fazioni);
  const mosse: [number, Mossa][] = [];
  o.controlla?.(partita, eventi);
  while (!partita.finita) {
    const turno = partita.turno;
    for (const g of partita.giocatori) {
      let passi = 0;
      while (!partita.finita && partita.turno === turno && g.vivo && !g.finito) {
        const m = prossimaDelBot(partita, g.indice, caratteri[g.indice]!, passi++)!;
        mosse.push([g.indice, m]);
        const nuovi = muovi(partita, g.indice, m);
        eventi.push(...nuovi);
        o.controlla?.(partita, nuovi);
      }
    }
  }
  return { partita, eventi, mosse, caratteri };
}
