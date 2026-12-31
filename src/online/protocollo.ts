// Ciò che gioco e server si scambiano. Lo usano tutti e due: un cambiamento qui si vede da entrambe le parti.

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

/** Messaggi che il server manda sul collegamento aperto. */
export type Avviso =
  | { tipo: 'amici'; amici: Amico[] }
  /** Arriva subito prima che il server chiuda: il gioco non deve riprovare. */
  | { tipo: 'chiuso'; motivo: 'non-valido' | 'troppi' };

/** Nome del collegamento aperto: il gettone viaggia insieme a questo, non nell'indirizzo. */
export const SOTTOPROTOCOLLO = 'gioco';
/** Ogni quanto il gioco si fa sentire, e dopo quanto silenzio il server lo considera scollegato. */
export const BATTITO = 30_000;
export const SILENZIO = 75_000;
