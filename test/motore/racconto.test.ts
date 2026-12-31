import { describe, expect, it } from 'vitest';
import { giocaPartita } from '../../src/motore/bot/indice';
import { racconta } from '../../src/prova/racconto';

describe('racconto della partita', () => {
  it('racconta ogni turno in italiano, senza buchi', () => {
    for (let seme = 1; seme <= 25; seme++) {
      const giocata = giocaPartita({ seme });
      const r = racconta(giocata);
      expect(r.turni).toHaveLength(giocata.partita.turno);
      expect(r.classifica).toHaveLength(8);
      expect(r.turni.at(-1)!.dopo.at(-1)).toMatch(/^Vince /);
      for (const t of r.turni) {
        expect(t.reclutamento.length).toBeGreaterThan(0);
        expect(t.scontri.length).toBeGreaterThan(0);
      }
      expect(JSON.stringify(r)).not.toMatch(/undefined|NaN|\[object/);
    }
  }, 60_000);

  it('lo stesso numero dà lo stesso racconto', () => {
    expect(racconta(giocaPartita({ seme: 77 }))).toEqual(racconta(giocaPartita({ seme: 77 })));
  });
});
