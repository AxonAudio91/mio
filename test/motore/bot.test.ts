import { describe, expect, it } from 'vitest';
import { caratteriACaso, DIFFICOLTA, giocaPartita, mossaDelBot, type Carattere } from '../../src/motore/bot/indice';
import { mosseValide, eValida } from '../../src/motore/reclutamento';
import { nuovaPartita } from '../../src/motore/partita';
import { vista } from '../../src/motore/vista';
import { c } from './aiuti';

const mescolati = (seme: number): Carattere[] => caratteriACaso(seme, 'normale').map((car, i) => ({ ...car, difficolta: DIFFICOLTA[(seme + i) % 3]! }));

describe('avversari automatici', () => {
  it('fanno solo mosse valide e non girano a vuoto, a ogni difficoltà', () => {
    for (let seme = 0; seme < 90; seme++) {
      const difficolta = DIFFICOLTA[seme % 3]!;
      const giocata = giocaPartita({ seme, caratteri: caratteriACaso(seme, difficolta) });
      expect(giocata.partita.finita).toBe(true);
      // Mai vicini al limite che li ferma per forza.
      const perTurno = new Map<string, number>();
      let turno = 1;
      let finiti = 0;
      let vivi = 8;
      for (const [g, m] of giocata.mosse) {
        perTurno.set(`${turno} ${g}`, (perTurno.get(`${turno} ${g}`) ?? 0) + 1);
        if (m.tipo === 'finito' && ++finiti === vivi) {
          turno++;
          finiti = 0;
          vivi = giocata.partita.giocatori.filter((x) => x.piazzamento! <= vivi).length;
        }
      }
      expect(Math.max(...perTurno.values()), `seme ${seme} ${difficolta}`).toBeLessThan(120);
    }
  }, 120_000);

  it('non vedono ciò che è nascosto: cambiarlo non cambia le loro mosse', () => {
    for (const difficolta of DIFFICOLTA) {
      const { partita } = nuovaPartita({ seme: 5 });
      const car: Carattere = { fazione: 'muschio', sale: 3, difficolta };
      const prima = mossaDelBot(vista(partita, 0), mosseValide(partita, 0), car);
      for (const g of partita.giocatori.slice(1)) {
        g.campo = [c('Faro Errante'), c('Re dei Borsaioli')];
        g.mano = [{ tipo: 'magia', nome: 'Ricetta Segreta' }];
        g.taverna = ['Drago da Salotto'];
        g.monete = 99;
      }
      for (const nome in partita.riserva) partita.riserva[nome] = 0;
      partita.caso.s = 12345;
      expect(mossaDelBot(vista(partita, 0), mosseValide(partita, 0), car)).toEqual(prima);
    }
  });

  it('a parità di situazione rispondono sempre allo stesso modo', () => {
    const a = giocaPartita({ seme: 4, caratteri: mescolati(4) });
    expect(giocaPartita({ seme: 4, caratteri: mescolati(4) }).mosse).toEqual(a.mosse);
    for (const [, m] of a.mosse.slice(0, 1)) expect(eValida(nuovaPartita({ seme: 4 }).partita, a.mosse[0]![0], m)).toBe(true);
  });

  it('il difficile batte nettamente il normale, e il normale il facile', () => {
    const medie = { facile: 0, normale: 0, difficile: 0 };
    const quante = { facile: 0, normale: 0, difficile: 0 };
    for (let seme = 0; seme < 120; seme++) {
      const caratteri = mescolati(seme);
      for (const g of giocaPartita({ seme, caratteri }).partita.giocatori) {
        const d = caratteri[g.indice]!.difficolta!;
        medie[d] += g.piazzamento!;
        quante[d]++;
      }
    }
    const [f, n, d] = DIFFICOLTA.map((x) => medie[x] / quante[x]) as [number, number, number];
    expect(f - n).toBeGreaterThan(1.5);
    expect(n - d).toBeGreaterThan(1);
  }, 120_000);
});
