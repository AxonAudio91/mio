import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { partitaControIlComputer } from '../src/tavolo/arbitro';

describe('tavolo contro il computer', () => {
  it('ogni «fine turno» porta al turno dopo, fino alla fine della partita', () => {
    const posto = partitaControIlComputer('ottavia', 7);
    expect(posto.vista().io.eroe).toBe('ottavia');
    expect(new Set(posto.vista().giocatori.map((g) => g.eroe)).size).toBe(8);
    let turni = 0;
    while (!posto.vista().finita && posto.vista().io.vivo && turni < 60) {
      const prima = posto.vista().turno;
      const eventi = posto.muovi({ tipo: 'finito' });
      const dopo = posto.vista();
      if (!dopo.finita) expect(dopo.turno).toBe(prima + 1);
      expect(eventi.some((e) => e.tipo === 'scontro' && e.scontro.giocatori.includes(0))).toBe(true);
      turni++;
    }
    expect(posto.vista().io.piazzamento).not.toBeNull();
  });

  it('il tavolo conosce la partita solo tramite l’arbitro', () => {
    const codice = readFileSync('src/tavolo/tavolo.ts', 'utf8');
    const dalMotore = [...codice.matchAll(/^import (type )?.*from '\.\.\/motore\/(\w+)';/gm)];
    // Solo tipi e i numeri fissi delle regole.
    expect(dalMotore.filter(([, tipo, file]) => !tipo && file !== 'regole')).toEqual([]);
  });
});
