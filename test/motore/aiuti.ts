import { creaCaso } from '../../src/motore/caso';
import { nuovaCreatura } from '../../src/motore/carte';
import { muovi, nuovaPartita } from '../../src/motore/partita';
import { combatti, type Opzioni } from '../../src/motore/scontro';
import type { Creatura, Evento, EventoScontro, Giocatore, Mossa, Partita, Schieramento } from '../../src/motore/tipi';

let id = 1000;
export const c = (nome: string, cambi: Partial<Creatura> = {}): Creatura => ({ ...nuovaCreatura(nome, id++), ...cambi });
export const oro = (nome: string, cambi: Partial<Creatura> = {}): Creatura => ({ ...nuovaCreatura(nome, id++, true), ...cambi });
/** Una creatura senza effetti, con i numeri che servono. */
export const muta = (attacco: number, salute: number, cambi: Partial<Creatura> = {}): Creatura =>
  // "Sagoma" non è una carta vera: tre uguali non formano una dorata.
  c('Oca da Guardia', { carta: 'Sagoma', attacco, salute, provocazione: false, copie: 0, ...cambi });

export const lato = (campo: Creatura[], altro: Partial<Schieramento> = {}): Schieramento => ({
  giocatore: 0,
  eroe: null,
  livello: 1,
  magieLanciate: 0,
  campo,
  ...altro,
});

export const lotta = (a: Creatura[] | Schieramento, b: Creatura[] | Schieramento, seme = 1, opzioni: Partial<Opzioni> = {}) =>
  combatti(Array.isArray(a) ? lato(a) : a, Array.isArray(b) ? lato(b, { giocatore: 1 }) : b, creaCaso(seme), {
    nuovoId: () => id++,
    ...opzioni,
  });

export const di = <T extends EventoScontro['tipo']>(eventi: EventoScontro[], tipo: T) =>
  eventi.filter((e): e is Extract<EventoScontro, { tipo: T }> => e.tipo === tipo);

/** Gli eventi prima del primo attacco. */
export const primaDelPrimoAttacco = (eventi: EventoScontro[]) => {
  const i = eventi.findIndex((e) => e.tipo === 'attacco');
  return i < 0 ? eventi : eventi.slice(0, i);
};

export const EROI8 = ['ottavia', 'baldovino', 'rosalinda', 'grufolo', 'baffetto', 'tappo', 'gisella', 'nebbia'];

/** Una partita in cui il giocatore 0 ha l'eroe scelto; campo, mano e monete si preparano a mano. */
export const PRIME_QUATTRO = ['dispensa', 'muschio', 'lanterne', 'gazze'];

export function tavolo(eroe = 'ottavia', seme = 7, fazioni: string[] = PRIME_QUATTRO): { p: Partita; g: Giocatore } {
  const eroi = [eroe, ...EROI8.filter((e) => e !== eroe)].slice(0, 8);
  const { partita } = nuovaPartita({ seme, eroi, fazioni });
  return { p: partita, g: partita.giocatori[0]! };
}

export const mossa = (p: Partita, m: Mossa, i = 0): Evento[] => muovi(p, i, m);

export const magia = (g: Giocatore, nome: string) => g.mano.push({ tipo: 'magia', nome });
export const inMano = (g: Giocatore, creatura: Creatura) => g.mano.push({ tipo: 'creatura', creatura });

/** Tutti finiscono: si gioca lo scontro e inizia il turno dopo. */
export function finisciTurno(p: Partita): Evento[] {
  const eventi: Evento[] = [];
  const turno = p.turno;
  for (const g of p.giocatori) if (g.vivo && !g.finito && p.turno === turno && !p.finita) eventi.push(...muovi(p, g.indice, { tipo: 'finito' }));
  return eventi;
}
