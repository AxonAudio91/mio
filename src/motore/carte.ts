// Lettura delle carte dai dati. I numeri degli effetti si prendono dal testo delle carte:
// se in docs/dati/carte.json cambia un numero, il motore lo segue.
import { CARTE } from '../dati/carte';
import { creaCaso, mescola } from './caso';
import type { Creatura } from './tipi';

export interface DefCreatura {
  nome: string;
  fazione: string;
  livello: number;
  attacco: number;
  salute: number;
  abilita: string[];
  testo?: string;
  dorata?: string;
}

export const CREATURE: ReadonlyMap<string, DefCreatura> = new Map(CARTE.creature.map((c) => [c.nome, c]));
export const GETTONI: ReadonlyMap<string, DefCreatura> = new Map(CARTE.gettoni.map((c) => [c.nome, c]));
export const MAGIE = new Map(CARTE.magie.map((m) => [m.nome, m]));
export const EROI = new Map(CARTE.eroi.map((e) => [e.id, e]));
export const FAZIONI: readonly string[] = CARTE.fazioni.map((f) => f.id);

/** Quante fazioni entrano in ogni partita. */
export const FAZIONI_PER_PARTITA = 5;

/** Le fazioni di una partita: dipendono solo dal suo numero, così si sanno prima di scegliere l'eroe. */
export function fazioniDellaPartita(seme: number): string[] {
  const scelte = mescola(creaCaso(seme ^ 0x0fa2), [...FAZIONI]).slice(0, FAZIONI_PER_PARTITA);
  return FAZIONI.filter((f) => scelte.includes(f));
}

/** Gli eroi che possono comparire: quello di una fazione solo se la fazione è in partita. */
export const eroiPossibili = (fazioni: readonly string[]): string[] =>
  CARTE.eroi.filter((e) => !('fazione' in e) || fazioni.includes(e.fazione as string)).map((e) => e.id);

export const definizione = (nome: string): DefCreatura | undefined => CREATURE.get(nome) ?? GETTONI.get(nome);
export const fazione = (nome: string): string => definizione(nome)?.fazione ?? 'avventori';
export const livelloDi = (nome: string): number => definizione(nome)?.livello ?? 1;

export const numeri = (testo: string): number[] => (testo.match(/\d+/g) ?? []).map(Number);

/** I numeri scritti nell'effetto di una creatura, normale o dorata. */
export function valori(c: { carta: string; dorata: boolean }): number[] {
  const def = definizione(c.carta);
  return numeri((c.dorata ? def?.dorata : def?.testo) ?? '');
}

export function nuovaCreatura(nome: string, id: number, dorata = false): Creatura {
  const def = definizione(nome);
  if (!def) throw new Error(`Creatura sconosciuta: ${nome}`);
  const per = dorata ? 2 : 1;
  const ha = (a: string) => def.abilita.includes(a);
  return {
    id,
    carta: nome,
    dorata,
    attacco: def.attacco * per,
    salute: def.salute * per,
    provocazione: ha('Provocazione'),
    scudo: ha('Scudo'),
    veleno: ha('Veleno'),
    rinascita: ha('Rinascita'),
    doppio: ha('Doppio attacco'),
    copie: CREATURE.has(nome) ? (dorata ? 3 : 1) : 0,
  };
}
