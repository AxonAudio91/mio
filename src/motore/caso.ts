// L'unico generatore di numeri casuali del motore (mulberry32). Il suo stato è un numero
// dentro la partita: stesso seme e stesse mosse danno sempre lo stesso risultato.
export interface Caso {
  s: number;
}

export const creaCaso = (seme: number): Caso => ({ s: seme >>> 0 });

/** Un numero tra 0 (compreso) e 1 (escluso). */
export function prossimo(caso: Caso): number {
  caso.s = (caso.s + 0x6d2b79f5) >>> 0;
  let t = caso.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const intero = (caso: Caso, n: number): number => Math.floor(prossimo(caso) * n);

export function scegli<T>(caso: Caso, lista: readonly T[]): T | undefined {
  return lista.length ? lista[intero(caso, lista.length)] : undefined;
}

/** Copia mescolata della lista. */
export function mescola<T>(caso: Caso, lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = intero(caso, i + 1);
    [copia[i], copia[j]] = [copia[j]!, copia[i]!];
  }
  return copia;
}
