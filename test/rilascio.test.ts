import { describe, expect, it } from 'vitest';
import { rilascio, type Misure } from '../src/tavolo/rilascio';

// Misure simili a quelle del disegno 740x360.
const misure = (n: number): Misure => ({
  vendita: { x: 167, y: 1, l: 236, a: 62 },
  alto: 120,
  basso: 300,
  centri: Array.from({ length: n }, (_, i) => 285 - ((n - 1) * 78) / 2 + i * 78),
});

describe('rilascio di una creatura del campo', () => {
  for (const n of [2, 3, 4, 5, 6, 7])
    it(`con ${n} creature si raggiunge ogni posto da ogni posto, anche con un gesto storto`, () => {
      const m = misure(n);
      for (let da = 0; da < n; da++)
        for (let a = 0; a < n; a++)
          for (const storto of [-80, -50, -25, 0, 25, 60])
            for (const fuori of [-30, 0, 30]) expect(rilascio({ x: m.centri[a]! + fuori, y: 210 + storto }, m), `${da}->${a}`).toEqual({ tipo: 'posto', a });
    });

  it('vende solo dentro la zona sopra l’oste', () => {
    const m = misure(7);
    expect(rilascio({ x: 285, y: 30 }, m)).toEqual({ tipo: 'vendi' });
    for (const p of [{ x: 100, y: 30 }, { x: 440, y: 30 }, { x: 285, y: 80 }, { x: 285, y: 119 }, { x: 285, y: 340 }, { x: 40, y: 10 }])
      expect(rilascio(p, m), JSON.stringify(p)).toEqual({ tipo: 'niente' });
  });

  it('nessun punto alla portata di un gesto orizzontale vende', () => {
    const m = misure(7);
    for (let x = 0; x <= 740; x += 5) for (let y = 90; y <= 360; y += 5) expect(rilascio({ x, y }, m).tipo).not.toBe('vendi');
  });

  it('fuori dalle creature finisce al primo o all’ultimo posto', () => {
    const m = misure(3);
    expect(rilascio({ x: 0, y: 210 }, m)).toEqual({ tipo: 'posto', a: 0 });
    expect(rilascio({ x: 730, y: 210 }, m)).toEqual({ tipo: 'posto', a: 2 });
  });
});
