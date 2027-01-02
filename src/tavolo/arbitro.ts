// L'arbitro di una partita contro il computer: crea la partita, fa giocare i 7 avversari
// e dà al tavolo solo ciò che un giocatore può vedere e fare. Online (compito 9) questo
// lavoro passerà al server, e il tavolo resterà uguale.
import {
  arrendi,
  eroiPossibili,
  fazioniDellaPartita,
  eventiPer,
  mosseValide,
  muovi,
  nuovaPartita,
  prossimaDelBot,
  scadiTempo,
  vista,
  type Carattere,
  type Difficolta,
  type Evento,
  type Mossa,
  type Partita,
  type Vista,
} from '../motore/indice';
import { creaCaso, intero, mescola } from '../motore/caso';

export interface Posto {
  readonly difficolta: Difficolta;
  uscita(): Stato['uscita'];
  /** Scrive di nuovo lo stato, per non perdere il tempo rimasto. */
  salva(): void;
  vista(): Vista;
  mosse(): Mossa[];
  /** La mossa del giocatore; restituisce solo ciò che lui può sapere. */
  muovi(mossa: Mossa): Evento[];
  /** Il giocatore si arrende e prende il posto più basso rimasto. */
  arrendi(): Evento[];
  /** Per chi è stato eliminato: fa giocare un turno agli altri. */
  prosegui(): Evento[];
  /** Presente nelle partite online: le mosse le fa il server e le risposte arrivano dopo. */
  readonly online?: Online;
}

export type Pacchetto =
  /** La vista è cambiata: `n` se risponde a una mia mossa, `intero` dopo un rientro. */
  { tipo: 'stato'; eventi: Evento[]; n?: number; intero?: boolean } | { tipo: 'no'; messaggio: string; n?: number };

export interface Online {
  /** Manda la mossa e restituisce il suo numero. */
  invia(mossa: Mossa): number;
  /** Il tavolo vuole essere avvisato quando arriva qualcosa. */
  ascolta(fa: () => void): void;
  /** Passa al prossimo aggiornamento in coda: da qui `vista()` mostra la situazione nuova. */
  prossimo(): Pacchetto | null;
  /** Ho visto lo scontro: il conto del turno può partire. */
  visto(): void;
  arrendi(): void;
  /** Il collegamento non risponde. */
  ricollega(): void;
  /** Secondi rimasti, o `null` se il conto non è ancora partito. */
  restano(): number | null;
  /** Persone ancora in gara che non hanno finito il turno. */
  mancano(): number;
  /** Posti delle persone che ora non ci sono. */
  assenti(): number[];
}

/** Tutto ciò che serve per riprendere la partita identica. */
export interface Stato {
  partita: Partita;
  difficolta: Difficolta;
  caratteri: Carattere[];
  /** Quando il giocatore è uscito dalla partita. */
  uscita?: { turno: number; arreso: boolean };
}

/** Il giocatore è sempre il posto 0. */
export const IO = 0;

export function nuovoStato(eroe: string, seme: number, difficolta: Difficolta): Stato {
  const caso = creaCaso(seme ^ 0x5eed);
  const altri = mescola(caso, eroiPossibili(fazioniDellaPartita(seme)).filter((id) => id !== eroe)).slice(0, 7);
  const { partita } = nuovaPartita({ seme, eroi: [eroe, ...altri] });
  const caratteri = partita.giocatori.map(() => ({
    fazione: partita.fazioni[intero(caso, partita.fazioni.length)]!,
    sale: intero(caso, 2 ** 31),
    difficolta,
  }));
  const stato: Stato = { partita, difficolta, caratteri };
  giocanoGliAltri(stato);
  return stato;
}

// Gli avversari fanno le loro mosse appena il turno comincia.
function giocanoGliAltri({ partita, caratteri }: Stato): Evento[] {
  const fatti: Evento[] = [];
  const turno = partita.turno;
  for (let i = 1; i < partita.giocatori.length; i++) {
    for (let passi = 0; !partita.finita && partita.turno === turno; passi++) {
      const mossa = prossimaDelBot(partita, i, caratteri[i]!, passi);
      if (!mossa) break;
      fatti.push(...muovi(partita, i, mossa));
    }
  }
  return fatti;
}

/** `salva` è chiamata dopo ogni cambiamento, prima che il tavolo ne veda qualsiasi effetto. */
export function arbitro(stato: Stato, salva: (stato: Stato) => void = () => {}): Posto {
  const { partita } = stato;
  return {
    difficolta: stato.difficolta,
    uscita: () => stato.uscita,
    salva: () => salva(stato),
    vista: () => vista(partita, IO),
    mosse: () => mosseValide(partita, IO),
    muovi(mossa) {
      const turno = partita.turno;
      const eventi = eventiPer(muovi(partita, IO, mossa), IO);
      // A partita finita il turno non avanza: l'uscita è comunque in questo turno.
      if (!partita.giocatori[IO]!.vivo) stato.uscita ??= { turno, arreso: false };
      if (partita.turno !== turno && !partita.finita && partita.giocatori[IO]!.vivo) giocanoGliAltri(stato);
      salva(stato);
      return eventi;
    },
    arrendi() {
      const eventi = eventiPer(arrendi(partita, IO), IO);
      if (eventi.length) stato.uscita = { turno: partita.turno, arreso: true };
      salva(stato);
      return eventi;
    },
    prosegui() {
      if (partita.finita || partita.giocatori[IO]!.vivo) return [];
      const turno = partita.turno;
      const eventi = giocanoGliAltri(stato);
      // Dopo una resa gli altri possono aver già finito: il turno si chiude qui.
      if (partita.turno === turno && !partita.finita) eventi.push(...scadiTempo(partita));
      salva(stato);
      return eventiPer(eventi, IO);
    },
  };
}

export const partitaControIlComputer = (eroe: string, seme: number, difficolta: Difficolta = 'normale'): Posto =>
  arbitro(nuovoStato(eroe, seme, difficolta));
