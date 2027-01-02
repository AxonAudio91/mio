// Ciò che serve a tutti gli avversari automatici. Ricevono solo la vista di un giocatore
// e le mosse valide: ciò che è nascosto non arriva fin qui.
import { creaCaso, prossimo } from '../caso';
import { CREATURE, fazione } from '../carte';
import type { Creatura, Mossa } from '../tipi';
import type { Vista } from '../vista';

export type Difficolta = 'facile' | 'normale' | 'difficile';
export const DIFFICOLTA: readonly Difficolta[] = ['facile', 'normale', 'difficile'];

export interface Carattere {
  /** La fazione che preferisce. */
  fazione: string;
  /** Quanto è bravo; se manca, normale. */
  difficolta?: Difficolta;
  /** Segue sempre la sua fazione, anche se le carte dicono altro. */
  fissa?: boolean;
  /** Una carta che compra ogni volta che può (serve a misurare le carte). */
  carta?: string;
  /** Numero fisso dell'avversario: le sue scelte "a caso" dipendono da questo e dal turno. */
  sale?: number;
}

/**
 * Un numero tra 0 e 1 che resta lo stesso per tutto il turno: l'avversario decide una volta
 * sola, e una partita ripresa dal salvataggio va avanti allo stesso modo.
 */
export function dado(v: Vista, car: Carattere, etichetta: string): number {
  let h = (car.sale ?? 0) ^ Math.imul(v.turno + 1, 0x9e3779b1) ^ Math.imul(v.io.indice + 1, 0x85ebca6b);
  for (let i = 0; i < etichetta.length; i++) h = Math.imul(h ^ etichetta.charCodeAt(i), 0x01000193);
  return prossimo(creaCaso(h));
}

export type Di<T extends Mossa['tipo']> = Extract<Mossa, { tipo: T }>;

export const scelte = (mosse: Mossa[]) => <T extends Mossa['tipo']>(tipo: T): Di<T>[] => mosse.filter((m): m is Di<T> => m.tipo === tipo);

export function migliore<T>(lista: readonly T[], voto: (x: T) => number): T | undefined {
  let a: T | undefined;
  let va = -Infinity;
  for (const x of lista) {
    const v = voto(x);
    if (v > va) [a, va] = [x, v];
  }
  return a;
}

/** La creatura com'è stampata (per quelle in vendita o offerte). */
export function stampata(nome: string): Creatura {
  const d = CREATURE.get(nome)!;
  const ha = (x: string) => d.abilita.includes(x);
  return {
    id: -1,
    carta: nome,
    dorata: false,
    attacco: d.attacco,
    salute: d.salute,
    provocazione: ha('Provocazione'),
    scudo: ha('Scudo'),
    veleno: ha('Veleno'),
    rinascita: ha('Rinascita'),
    doppio: ha('Doppio attacco'),
    copie: 1,
  };
}

export const inMano = (v: Vista): Creatura[] => v.io.mano.flatMap((c) => (c.tipo === 'creatura' ? [c.creatura] : []));
export const mie = (v: Vista): Creatura[] => [...v.io.campo, ...inMano(v)];
export const quanteDi = (lista: Creatura[], f: string) => lista.filter((c) => fazione(c.carta) === f).length;
export const copieNonDorate = (lista: Creatura[], nome: string) => lista.filter((c) => c.carta === nome && !c.dorata).length;

/** La mossa per portare il campo nell'ordine voluto, o niente se è già così. */
export function riordina(campo: Creatura[], ordine: Creatura[]): Mossa | undefined {
  for (let a = 0; a < ordine.length; a++)
    if (campo[a]!.id !== ordine[a]!.id) return { tipo: 'sposta', da: campo.findIndex((c) => c.id === ordine[a]!.id), a };
  return undefined;
}

// ——— Le fazioni nuove ———
const AL_GELO = ['Lucciola di Brina', 'Pescatrice del Ghiaccio', 'Tricheco Mercante', 'Matriarca dei Ghiacci'];
const QUANDO_VENDI = ['Megera Apprendista', 'Comare del Fango', 'Vecchia del Calderotto', 'Tessitrice di Malocchi', 'Gran Madre della Palude'];
const POSTI_VUOTI = ['Lupa Mannara', 'La Bestia di Mezzanotte', 'Capobranco Zannagrigia'];
const ha = (lista: Creatura[], nomi: string[]) => lista.some((c) => nomi.includes(c.carta));

/** Quante creature conviene tenere in campo: chi gioca sui posti vuoti ne tiene meno. */
export function capienza(v: Vista): number {
  if (v.io.eroe === 'ferrante' && v.turno >= 7) return 4;
  return v.turno >= 8 && ha(v.io.campo, POSTI_VUOTI) ? 5 : 7;
}

/** Vale la pena congelare per far scattare «Al gelo» a fine turno. */
export const vuoleIlGelo = (v: Vista): boolean =>
  (v.io.eroe === 'sibilla' || ha(v.io.campo, AL_GELO)) && v.io.taverna.filter(Boolean).length >= 2;

/** Un gettone delle Megere si vende volentieri: rende una moneta e fa scattare «Quando vendi». */
export function barattoloDaVendere(v: Vista): number {
  const posto = v.io.campo.findIndex((c) => c.carta === 'Barattolo Saltellante');
  return posto >= 0 && (v.io.campo.length >= 7 || ha(v.io.campo, QUANDO_VENDI)) ? posto : -1;
}
