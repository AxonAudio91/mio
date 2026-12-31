// Quale suono fa una carta in un certo momento.
import { preparaSuoni, suonaRicetta } from '../audio/audio';
import type { Ricetta, Strato } from '../audio/sintesi';
import { CREATURE, MAGIE, POTERI, SCENE, STILI } from './schede';

export type Momento = 'ingresso' | 'attacco' | 'abilita' | 'morte' | 'scena';

export interface Voce {
  chiave: string;
  ricetta: Ricetta;
  /** Volume e velocità di riproduzione: la morte è la voce della carta, più bassa e lenta. */
  volume: number;
  velocita: number;
}

const sposta = (r: Ricetta, dopo: number): Strato[] => r.map((s) => [s[0], s[1] + dopo, ...s.slice(2)] as unknown as Strato);

export function voceDi(nome: string, momento: Momento): Voce | null {
  const voce = (parte: string, ricetta: Ricetta, volume = 1, velocita = 1): Voce => ({ chiave: `${nome}:${parte}`, ricetta, volume, velocita });
  if (momento === 'scena') return SCENE[nome] ? voce('scena', SCENE[nome].suono, 1) : null;
  const c = CREATURE[nome];
  if (c) {
    const conFirma: Ricetta = [STILI[c.stile].firma, ...sposta(c.voce, 0.06)];
    if (momento === 'ingresso') return voce('ingresso', conFirma, 0.85);
    if (momento === 'attacco') return voce('attacco', c.colpo, 0.55);
    if (momento === 'abilita') return voce('abilita', c.potere, 0.75);
    return voce('ingresso', conFirma, 0.6, 0.68);
  }
  const s = MAGIE[nome] ?? POTERI[nome];
  return s ? voce('uso', [STILI[s.stile].firma, ...sposta(s.suono, 0.06)], 0.85) : null;
}

export function suonaCarta(nome: string, momento: Momento, volume = 1): void {
  const v = voceDi(nome, momento);
  if (v) suonaRicetta(v.chiave, v.ricetta, v.volume * volume, v.velocita);
}

/** Prepara i suoni delle carte che stanno per comparire. */
export function preparaCarte(nomi: Iterable<string>): void {
  preparaSuoni(
    [...new Set(nomi)].flatMap((n) =>
      (['ingresso', 'attacco', 'abilita', 'scena'] as const).flatMap((m) => {
        const v = voceDi(n, m);
        return v ? [[v.chiave, v.ricetta] as [string, Ricetta]] : [];
      }),
    ),
  );
}
