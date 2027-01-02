// La partita salvata sul dispositivo. Si scrive dopo ogni mossa, prima che il giocatore ne veda
// l'effetto: chiudere il gioco non permette di rifare uno scontro, un ricambio o un premio.
import { CREATURE, EROI, GETTONI, MAGIE } from '../motore/carte';
import { nuovaRiserva } from '../motore/riserva';
import { DIFFICOLTA, eventiPer, mosseValide, scadiTempo, vista } from '../motore/indice';
import type { Stato } from './arbitro';

export const CHIAVE = 'partita-in-corso';
/** Da aumentare quando cambia la forma dei dati salvati, aggiungendo qui come convertire i vecchi. */
export const FORMATO = 2;
/** Le fazioni delle partite cominciate prima delle 6 nuove. */
const FAZIONI_DI_PRIMA = ['dispensa', 'muschio', 'lanterne', 'gazze'];

export interface Salvataggio {
  formato: number;
  /** Cresce a ogni scrittura: serve ad accorgersi di una seconda finestra aperta. */
  revisione: number;
  stato: Stato;
  /** Secondi rimasti nel turno indicato. */
  tempo: { turno: number; restano: number } | null;
}

export type Memoria = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type Lettura = { tipo: 'niente' } | { tipo: 'rotta' } | { tipo: 'ok'; dati: Salvataggio };

const memoriaDelBrowser = (): Memoria | null => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};

const creatura = (c: unknown): boolean => {
  const x = c as { carta?: unknown; attacco?: unknown; salute?: unknown; id?: unknown };
  return !!x && typeof x.carta === 'string' && (CREATURE.has(x.carta) || GETTONI.has(x.carta)) && [x.id, x.attacco, x.salute].every(Number.isFinite);
};

/** Controlla che i dati parlino di carte ed eroi che esistono ancora e che il motore sappia andare avanti. */
function recuperabile(dati: Salvataggio): boolean {
  const s = dati.stato;
  const p = s.partita;
  if (!DIFFICOLTA.includes(s.difficolta) || s.caratteri.length !== 8 || p.giocatori.length !== 8) return false;
  if (![p.turno, p.caso.s, p.prossimoId, dati.revisione].every(Number.isFinite)) return false;
  for (const g of p.giocatori) {
    if (!EROI.has(g.eroe)) return false;
    if (!g.campo.every(creatura) || !(g.squadraFinale ?? []).every(creatura)) return false;
    if (!g.mano.every((c) => (c.tipo === 'creatura' ? creatura(c.creatura) : MAGIE.has(c.nome)))) return false;
    if (!g.taverna.every((n) => n === null || CREATURE.has(n))) return false;
    if (g.magia !== null && !MAGIE.has(g.magia)) return false;
    if (g.scelta && !g.scelta.opzioni.every((n) => CREATURE.has(n))) return false;
  }
  if (p.fantasma && !p.fantasma.campo.every(creatura)) return false;
  // Carte uscite dal gioco: via dalla riserva. Carte nuove: entrano con tutte le copie.
  p.riserva = Object.fromEntries(Object.entries(p.riserva).filter(([n]) => CREATURE.has(n)));
  for (const [nome, copie] of Object.entries(nuovaRiserva(p.fazioni))) p.riserva[nome] ??= copie;
  // Prova su una copia: un turno intero deve potersi giocare.
  const prova = structuredClone(p);
  vista(prova, 0);
  mosseValide(prova, 0);
  eventiPer(scadiTempo(prova), 0);
  return true;
}

export function leggi(memoria: Memoria | null = memoriaDelBrowser()): Lettura {
  let testo: string | null = null;
  try {
    testo = memoria?.getItem(CHIAVE) ?? null;
  } catch {
    // Memoria non disponibile: è come non avere partite salvate.
  }
  if (testo === null) return { tipo: 'niente' };
  try {
    const dati = JSON.parse(testo) as Salvataggio;
    // Formato 1: si giocava con le 4 fazioni di partenza e non si contavano le vendite.
    if (dati.formato === 1) {
      dati.stato.partita.fazioni = [...FAZIONI_DI_PRIMA];
      for (const g of dati.stato.partita.giocatori) g.venduto = false;
      dati.formato = FORMATO;
    }
    if (dati.formato !== FORMATO || !recuperabile(dati)) return { tipo: 'rotta' };
    return { tipo: 'ok', dati };
  } catch {
    return { tipo: 'rotta' };
  }
}

export function cancella(memoria: Memoria | null = memoriaDelBrowser()): void {
  try {
    memoria?.removeItem(CHIAVE);
  } catch {
    // Nulla da fare.
  }
}

export interface Custode {
  /** Falso se un'altra finestra ha portato avanti (o chiuso) questa partita. */
  attuale(): boolean;
  /** Scrive lo stato; falso se il dispositivo non lo permette. */
  scrivi(stato: Stato, tempo: Salvataggio['tempo']): boolean;
  cancella(): void;
}

/** Si occupa di una partita: nuova (senza `dati`) o ripresa. */
export function custode(dati: Salvataggio | null, memoria: Memoria | null = memoriaDelBrowser()): Custode {
  let revisione = dati?.revisione ?? 0;
  /** Segno di questa partita: due partite diverse non si confondono. */
  let partita: number | null = dati?.stato.partita.seme ?? null;
  let scritta = dati !== null;
  const inMemoria = (): Salvataggio | null => JSON.parse(memoria!.getItem(CHIAVE) ?? 'null') as Salvataggio | null;
  return {
    attuale() {
      if (!scritta) return true;
      try {
        const ora = inMemoria();
        return !!ora && ora.revisione === revisione && ora.stato.partita.seme === partita;
      } catch {
        return false;
      }
    },
    scrivi(stato, tempo) {
      try {
        const nuovi: Salvataggio = { formato: FORMATO, revisione: revisione + 1, stato, tempo };
        memoria!.setItem(CHIAVE, JSON.stringify(nuovi));
        revisione = nuovi.revisione;
        partita = stato.partita.seme;
        scritta = true;
        return true;
      } catch {
        return false;
      }
    },
    cancella() {
      if (this.attuale()) cancella(memoria);
      scritta = false;
    },
  };
}
