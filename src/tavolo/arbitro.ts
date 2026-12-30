// L'arbitro di una partita contro il computer: crea la partita, fa giocare i 7 avversari
// e dà al tavolo solo ciò che un giocatore può vedere e fare. Online (compito 9) questo
// lavoro passerà al server, e il tavolo resterà uguale.
import { CARTE } from '../dati/carte';
import {
  eventiPer,
  mossaDelBot,
  mosseValide,
  muovi,
  nuovaPartita,
  vista,
  type Evento,
  type Mossa,
  type Vista,
} from '../motore/indice';
import { creaCaso, intero, mescola } from '../motore/caso';

export interface Posto {
  vista(): Vista;
  mosse(): Mossa[];
  /** La mossa del giocatore; restituisce solo ciò che lui può sapere. */
  muovi(mossa: Mossa): Evento[];
  /** Per chi è stato eliminato: fa giocare un turno agli altri. */
  prosegui(): Evento[];
}

/** Il giocatore è sempre il posto 0. */
export const IO = 0;

export function partitaControIlComputer(eroe: string, seme: number): Posto {
  const caso = creaCaso(seme ^ 0x5eed);
  const altri = mescola(caso, CARTE.eroi.map((e) => e.id).filter((id) => id !== eroe)).slice(0, 7);
  const { partita } = nuovaPartita({ seme, eroi: [eroe, ...altri] });
  const caratteri = partita.giocatori.map(() => ({ fazione: CARTE.fazioni[intero(caso, CARTE.fazioni.length)]!.id }));

  // Gli avversari fanno le loro mosse appena il turno comincia.
  const giocanoGliAltri = () => {
    const fatti: Evento[] = [];
    const turno = vista(partita, IO).turno;
    for (let i = 1; i < 8; i++) {
      for (let passi = 0; vista(partita, i).turno === turno; passi++) {
        const valide = mosseValide(partita, i);
        if (!valide.length) break;
        const m = passi > 200
          ? (valide.find((x) => x.tipo === 'scegli') ?? { tipo: 'finito' as const })
          : mossaDelBot(vista(partita, i), valide, caratteri[i]!, caso);
        fatti.push(...muovi(partita, i, m));
      }
    }
    return fatti;
  };
  giocanoGliAltri();

  return {
    vista: () => vista(partita, IO),
    mosse: () => mosseValide(partita, IO),
    muovi(mossa) {
      const turno = vista(partita, IO).turno;
      const eventi = eventiPer(muovi(partita, IO, mossa), IO);
      const dopo = vista(partita, IO);
      if (dopo.turno !== turno && !dopo.finita && dopo.io.vivo) giocanoGliAltri();
      return eventi;
    },
    prosegui() {
      const v = vista(partita, IO);
      if (v.finita || v.io.vivo) return [];
      return eventiPer(giocanoGliAltri(), IO);
    },
  };
}
