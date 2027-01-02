import type { Caso } from './caso';

export type Parola = 'provocazione' | 'veleno' | 'rinascita' | 'doppio';

export interface Creatura {
  /** Numero unico nella partita: le animazioni seguono questo. */
  id: number;
  carta: string;
  dorata: boolean;
  attacco: number;
  salute: number;
  provocazione: boolean;
  scudo: boolean;
  veleno: boolean;
  rinascita: boolean;
  doppio: boolean;
  /** Quante copie della riserva comune contiene (0 per i gettoni, 3 per le dorate). */
  copie: number;
}

export type CartaInMano = { tipo: 'creatura'; creatura: Creatura } | { tipo: 'magia'; nome: string };

export interface Scelta {
  tipo: 'ricompensa' | 'lanterna';
  /** Creature offerte: sono già uscite dalla riserva. */
  opzioni: string[];
}

export interface Giocatore {
  indice: number;
  nome: string;
  eroe: string;
  salute: number;
  armatura: number;
  vivo: boolean;
  piazzamento: number | null;
  livello: number;
  costoPotenzia: number;
  monete: number;
  monetePromesse: number;
  campo: Creatura[];
  mano: CartaInMano[];
  taverna: (string | null)[];
  magia: string | null;
  congelata: boolean;
  potereUsato: boolean;
  ricambiato: boolean;
  /** Ha già venduto una creatura in questo turno. */
  venduto: boolean;
  magieLanciate: number;
  scelta: Scelta | null;
  finito: boolean;
  ultimoAvversario: number | null;
  /** La squadra con cui è uscito (le carte tornano nella riserva, questa resta da mostrare). */
  squadraFinale?: Creatura[];
}

/** Ciò che serve per combattere: il campo di un giocatore (o del fantasma). */
export interface Schieramento {
  giocatore: number;
  eroe: string | null;
  livello: number;
  magieLanciate: number;
  campo: Creatura[];
}

export interface Partita {
  seme: number;
  caso: Caso;
  prossimoId: number;
  turno: number;
  /** Le 5 fazioni sorteggiate per questa partita (gli Avventori ci sono sempre). */
  fazioni: string[];
  finita: boolean;
  vincitore: number | null;
  giocatori: Giocatore[];
  riserva: Record<string, number>;
  fantasma: Schieramento | null;
  /** Le sfide del turno, decise all'inizio del reclutamento. */
  coppie: [number, number][];
}

export type Mossa =
  | { tipo: 'compra'; posto: number }
  | { tipo: 'compraMagia' }
  | { tipo: 'gioca'; mano: number; posto: number }
  | { tipo: 'lancia'; mano: number; bersaglio?: number }
  | { tipo: 'vendi'; posto: number }
  | { tipo: 'sposta'; da: number; a: number }
  | { tipo: 'ricambia' }
  | { tipo: 'congela' }
  | { tipo: 'potenzia' }
  | { tipo: 'potere'; bersaglio?: number }
  | { tipo: 'scegli'; opzione: number }
  | { tipo: 'finito' };

/** Eventi di uno scontro, in ordine: il compito 6 li anima uno dopo l'altro. */
export type EventoScontro =
  | { tipo: 'inizio'; primo: 0 | 1; campi: [Creatura[], Creatura[]] }
  | { tipo: 'effetto'; lato: 0 | 1; id: number | null; nome: string }
  | { tipo: 'attacco'; lato: 0 | 1; da: number; bersaglio: number }
  | { tipo: 'danno'; id: number; quanto: number; salute: number }
  | { tipo: 'scudo'; id: number }
  /** Una parola chiave ricevuta durante lo scontro. */
  | { tipo: 'parola'; id: number; parola: Parola }
  | { tipo: 'scudoPerso'; id: number }
  | { tipo: 'veleno'; id: number; da: number }
  | { tipo: 'modifica'; id: number; attacco: number; salute: number; nuovoAttacco: number; nuovaSalute: number }
  | { tipo: 'morte'; id: number }
  /** `posto` è l'indice nella fila, contando le creature morte non ancora uscite. */
  | { tipo: 'evoca'; lato: 0 | 1; posto: number; creatura: Creatura; da: number }
  | { tipo: 'rinascita'; lato: 0 | 1; posto: number; creatura: Creatura; da: number }
  | { tipo: 'esce'; id: number }
  | { tipo: 'monete'; lato: 0 | 1; quante: number }
  | { tipo: 'fine'; vincitore: 0 | 1 | null; motivo: MotivoFine };

export type MotivoFine = 'vittoria' | 'nessuno' | 'senzaAttacco' | 'troppiAttacchi' | 'catena';

export interface Scontro {
  /** Il secondo può essere il fantasma. */
  giocatori: [number, number];
  fantasma: boolean;
  eventi: EventoScontro[];
  vincitore: 0 | 1 | null;
  /** Danni all'eroe che perde (0 se pareggio o se perde il fantasma). */
  danno: number;
}

export type Evento =
  | { tipo: 'turno'; turno: number }
  /** Chi si affronterà a fine turno (con il fantasma, `avversario` è l'eliminato). */
  | { tipo: 'avversario'; g: number; avversario: number; fantasma: boolean }
  | { tipo: 'compra'; g: number; carta: string; costo: number }
  | { tipo: 'riceve'; g: number; carta: string }
  | { tipo: 'perde'; g: number; carta: string }
  | { tipo: 'gioca'; g: number; carta: string; id: number; dorata: boolean; posto: number }
  | { tipo: 'lancia'; g: number; magia: string; bersaglio: string | null }
  | { tipo: 'vendi'; g: number; carta: string }
  | { tipo: 'sposta'; g: number }
  | { tipo: 'ricambia'; g: number }
  | { tipo: 'congela'; g: number; congelata: boolean }
  | { tipo: 'potenzia'; g: number; livello: number }
  | { tipo: 'potere'; g: number; potere: string }
  | { tipo: 'monete'; g: number; quante: number }
  | { tipo: 'armatura'; g: number; quanta: number }
  /** Un gettone comparso sul tavolo durante il reclutamento. */
  | { tipo: 'evocato'; g: number; carta: string; id: number; dorata: boolean; posto: number }
  | { tipo: 'potenziata'; g: number; id: number; carta: string; attacco: number; salute: number; fonte: string }
  | { tipo: 'dorata'; g: number; carta: string }
  | { tipo: 'scontro'; scontro: Scontro }
  | { tipo: 'dannoEroe'; g: number; quanto: number; salute: number; armatura: number }
  | { tipo: 'eliminato'; g: number; piazzamento: number }
  | { tipo: 'fine'; vincitore: number };
