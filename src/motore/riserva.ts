// La riserva comune: le copie non in vendita, non in mano e non in campo.
import { intero, type Caso } from './caso';
import { CREATURE, fazione, livelloDi } from './carte';
import { COPIE } from './regole';
import type { Partita } from './tipi';

export type Riserva = Partita['riserva'];

export const nuovaRiserva = (fazioni: readonly string[]): Riserva =>
  Object.fromEntries(
    [...CREATURE.values()]
      .filter((c) => fazione(c.nome) === 'avventori' || fazioni.includes(fazione(c.nome)))
      .map((c) => [c.nome, COPIE[c.livello]!]),
  );

/** Pesca una copia a caso tra tutte quelle che vanno bene. */
export function pesca(riserva: Riserva, caso: Caso, vaBene: (nome: string) => boolean): string | null {
  let totale = 0;
  for (const nome in riserva) if (vaBene(nome)) totale += riserva[nome]!;
  if (!totale) return null;
  let i = intero(caso, totale);
  for (const nome in riserva) {
    if (!vaBene(nome)) continue;
    i -= riserva[nome]!;
    if (i < 0) {
      riserva[nome]!--;
      return nome;
    }
  }
  return null;
}

/** Fino a `quante` creature tutte diverse; escono subito dalla riserva. */
export function pescaDiverse(riserva: Riserva, caso: Caso, quante: number, vaBene: (nome: string) => boolean): string[] {
  const scelte: string[] = [];
  while (scelte.length < quante) {
    const nome = pesca(riserva, caso, (n) => vaBene(n) && !scelte.includes(n));
    if (!nome) break;
    scelte.push(nome);
  }
  return scelte;
}

export function rimetti(riserva: Riserva, nome: string, copie = 1) {
  if (nome in riserva) riserva[nome]! += copie;
}

export const finoAlLivello = (livello: number) => (nome: string) => livelloDi(nome) <= livello;
export const diLivello = (livello: number) => (nome: string) => livelloDi(nome) === livello;
export const diFazione = (f: string, livello: number) => (nome: string) => fazione(nome) === f && livelloDi(nome) <= livello;
