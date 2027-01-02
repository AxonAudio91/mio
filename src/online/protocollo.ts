// Ciò che gioco e server si scambiano. Lo usano tutti e due: un cambiamento qui si vede da entrambe le parti.
import type { Difficolta, Evento, Mossa, Vista } from '../motore/indice';

export interface Amico {
  id: string;
  soprannome: string;
  proprietario: boolean;
  collegato: boolean;
}

export interface Io {
  id: string;
  soprannome: string;
  proprietario: boolean;
}

/** Risposta a chi entra: il gettone resta sul dispositivo, il codice di recupero va segnato. */
export interface Accesso {
  io: Io;
  gettone: string;
  codice: string;
}

export interface Elenco {
  io: Io;
  amici: Amico[];
}

export interface Invito {
  id: string;
  /** Millisecondi dal 1970. */
  scade: number;
}

export interface InvitoNuovo extends Invito {
  invito: string;
}

export interface Errore {
  errore: string;
  messaggio: string;
}

// ——— Le partite online ———

export const EROI_A_TESTA = 4;

export interface Invitante {
  stanza: string;
  da: string;
}

/** La mia stanza o partita, vista da fuori: serve per il tasto «Rientra». */
export interface MiaStanza {
  id: string;
  fase: 'attesa' | 'eroi' | 'gioco' | 'finita';
  turno: number;
}

export interface Attesa {
  id: string;
  /** Chi decide difficoltà e inizio. */
  capo: string;
  difficolta: Difficolta;
  giocatori: { id: string; soprannome: string; presente: boolean }[];
  invitati: string[];
}

export interface SceltaEroi {
  offerti: string[];
  scelto: string | null;
  /** Millisecondi. */
  restano: number;
  difficolta: Difficolta;
}

/** Tutto e solo ciò che un giocatore può sapere della partita. */
export interface Tavolo {
  stanza: string;
  vista: Vista;
  mosse: Mossa[];
  eventi: Evento[];
  /** Millisecondi alla fine del turno; `null` mentre il conto non è ancora partito. */
  restano: number | null;
  difficolta: Difficolta;
  /** Quante persone ancora in gioco non hanno finito il turno. */
  mancano: number;
  /** Posti dei giocatori veri che ora non ci sono. */
  assenti: number[];
  uscita?: { turno: number; arreso: boolean };
  /** Risposta alla mossa con questo numero. */
  n?: number;
  /** Situazione completa dopo un rientro: si ridisegna senza animazioni. */
  intero?: boolean;
}

/** Messaggi che il gioco manda al server sul collegamento aperto. */
export type Comando =
  | { tipo: 'crea'; versione: string; difficolta: Difficolta }
  | { tipo: 'invita'; id: string }
  | { tipo: 'entra'; versione: string; stanza: string }
  | { tipo: 'rifiuta'; stanza: string }
  /** Sto guardando la stanza o il tavolo (anche per rientrare). */
  | { tipo: 'dentro'; versione: string }
  /** Torno al menu, ma il posto resta mio. */
  | { tipo: 'fuori' }
  /** Lascio la stanza prima dell'inizio. */
  | { tipo: 'esci' }
  | { tipo: 'inizia'; versione: string }
  | { tipo: 'eroe'; eroe: string }
  | { tipo: 'mossa'; n: number; turno: number; mossa: Mossa }
  /** Ho finito di guardare lo scontro: il conto del turno può partire. */
  | { tipo: 'visto'; turno: number }
  | { tipo: 'resa' };

export const MAX_COMANDO = 512;

/** Messaggi che il server manda sul collegamento aperto. */
export type Avviso =
  | { tipo: 'stanze'; mia: MiaStanza | null; inviti: Invitante[] }
  | { tipo: 'attesa'; attesa: Attesa }
  | { tipo: 'eroi'; scelta: SceltaEroi }
  | { tipo: 'tavolo'; tavolo: Tavolo }
  /** La stanza non c'è più per questo giocatore. */
  | { tipo: 'chiusa' }
  | { tipo: 'no'; motivo: 'versione' | 'altro'; messaggio: string; n?: number }
  | { tipo: 'amici'; amici: Amico[] }
  /** Arriva subito prima che il server chiuda: il gioco non deve riprovare. */
  | { tipo: 'chiuso'; motivo: 'non-valido' | 'troppi' };

/** Nome del collegamento aperto: il gettone viaggia insieme a questo, non nell'indirizzo. */
export const SOTTOPROTOCOLLO = 'gioco';
/** Ogni quanto il gioco si fa sentire, e dopo quanto silenzio il server lo considera scollegato. */
export const BATTITO = 30_000;
export const SILENZIO = 75_000;
