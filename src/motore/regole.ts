// I numeri delle regole (docs/REGOLE_BATTAGLIA.md).
export const GIOCATORI = 8;
export const SALUTE_EROE = 30;
export const MAX_CAMPO = 7;
export const MAX_MANO = 10;
export const MAX_LIVELLO = 6;
export const COSTO_CREATURA = 3;
export const VENDITA = 1;
/** «Al gelo» vuole almeno tante creature ancora in vendita. */
export const CREATURE_PER_IL_GELO = 2;
export const COSTO_RICAMBIO = 1;
/** Costo di partenza per arrivare al livello (indice = livello). */
export const COSTO_LIVELLO: Record<number, number> = { 2: 5, 3: 7, 4: 8, 5: 11, 6: 11 };
export const POSTI_TAVERNA: Record<number, number> = { 1: 3, 2: 4, 3: 4, 4: 5, 5: 5, 6: 6 };
export const COPIE: Record<number, number> = { 1: 15, 2: 15, 3: 13, 4: 11, 5: 9, 6: 7 };
/** Protezione: una partita non va oltre questo turno. */
export const MAX_TURNI = 50;
export const moneteDelTurno = (turno: number): number => Math.min(10, 2 + turno);
export const secondiDelTurno = (turno: number): number => Math.min(90, 40 + 5 * (turno - 1));
export const limiteDanni = (turno: number, vivi: number): number =>
  vivi > 4 ? (turno <= 3 ? 5 : turno <= 7 ? 10 : 15) : Infinity;
