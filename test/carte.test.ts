import { describe, expect, it } from 'vitest';
import { CARTE } from '../src/dati/carte';

describe('dati delle carte', () => {
  it('hanno le quantità decise nel compito 2', () => {
    expect(CARTE.fazioni).toHaveLength(10);
    expect(CARTE.eroi).toHaveLength(16);
    // 9 per fazione, più 4 Avventori.
    expect(CARTE.creature).toHaveLength(94);
    expect(CARTE.gettoni).toHaveLength(8);
    expect(CARTE.magie).toHaveLength(8);
  });

  it('hanno creature con numeri e livelli validi', () => {
    for (const c of CARTE.creature) {
      expect(c.attacco, c.nome).toBeGreaterThanOrEqual(0);
      expect(c.salute, c.nome).toBeGreaterThan(0);
      expect([1, 2, 3, 4, 5, 6], c.nome).toContain(c.livello);
    }
  });

  it('non ripetono i nomi', () => {
    const nomi = [...CARTE.eroi, ...CARTE.creature, ...CARTE.gettoni, ...CARTE.magie].map((c) => c.nome);
    expect(new Set(nomi).size).toBe(nomi.length);
  });
});
