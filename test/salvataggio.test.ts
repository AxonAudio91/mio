import { describe, expect, it } from 'vitest';
import { arbitro, IO, nuovoStato, type Stato } from '../src/tavolo/arbitro';
import { CHIAVE, custode, leggi, type Memoria } from '../src/tavolo/salvataggio';

const memoria = (): Memoria & { dati: Map<string, string> } => {
  const dati = new Map<string, string>();
  return { dati, getItem: (k) => dati.get(k) ?? null, setItem: (k, v) => void dati.set(k, v), removeItem: (k) => void dati.delete(k) };
};

const inizia = (m: Memoria, seme = 7) => {
  const stato = nuovoStato('ottavia', seme, 'difficile');
  const g = custode(null, m);
  const posto = arbitro(stato, (s) => void g.scrivi(s, null));
  g.scrivi(stato, null);
  return { stato, posto, g };
};

const riprendi = (m: Memoria) => {
  const l = leggi(m);
  if (l.tipo !== 'ok') throw new Error(`Salvataggio ${l.tipo}`);
  const g = custode(l.dati, m);
  return { stato: l.dati.stato, posto: arbitro(l.dati.stato, (s) => void g.scrivi(s, null)), g };
};

describe('partita salvata', () => {
  it('senza nulla da riprendere lo dice', () => {
    expect(leggi(memoria()).tipo).toBe('niente');
  });

  it('riprendendo a ogni turno la partita va avanti identica a una mai chiusa', () => {
    const senzaPause = inizia(memoria());
    const m = memoria();
    let { posto } = inizia(m);
    while (!senzaPause.posto.vista().finita && senzaPause.posto.vista().io.vivo) {
      expect(posto.vista()).toEqual(senzaPause.posto.vista());
      const compra = posto.mosse().find((x) => x.tipo === 'compra');
      if (compra) {
        posto.muovi(compra);
        senzaPause.posto.muovi(compra);
        posto = riprendi(m).posto;
        // Dopo un acquisto, chiudere non riporta indietro né le monete né la taverna.
        expect(posto.vista()).toEqual(senzaPause.posto.vista());
      }
      const eventi = senzaPause.posto.muovi({ tipo: 'finito' });
      // Stesso scontro, deciso una volta sola: è già nel salvataggio quando il tavolo lo riceve.
      expect(posto.muovi({ tipo: 'finito' })).toEqual(eventi);
      posto = riprendi(m).posto;
    }
    expect(posto.vista()).toEqual(senzaPause.posto.vista());
  });

  it('una seconda finestra rimasta indietro se ne accorge', () => {
    const m = memoria();
    inizia(m);
    const prima = riprendi(m);
    const seconda = riprendi(m);
    expect(seconda.g.attuale()).toBe(true);
    prima.posto.muovi({ tipo: 'finito' });
    expect(prima.g.attuale()).toBe(true);
    expect(seconda.g.attuale()).toBe(false);
    seconda.g.cancella();
    expect(leggi(m).tipo).toBe('ok');
  });

  it('dati rovinati, formato diverso o carte sparite: non si recupera, senza errori', () => {
    const m = memoria();
    inizia(m);
    const buono = m.dati.get(CHIAVE)!;
    const prova = (cambia: (d: any) => void) => {
      const d = JSON.parse(buono);
      cambia(d);
      m.dati.set(CHIAVE, JSON.stringify(d));
      return leggi(m).tipo;
    };
    expect(prova(() => {})).toBe('ok');
    expect(prova((d) => (d.formato = 99))).toBe('rotta');
    expect(prova((d) => (d.stato.partita.giocatori[0].taverna[0] = 'Carta Tolta'))).toBe('rotta');
    expect(prova((d) => (d.stato.partita.giocatori[3].campo = [{ carta: 'Carta Tolta', id: 1, attacco: 1, salute: 1 }]))).toBe('rotta');
    expect(prova((d) => (d.stato.partita.giocatori[2].eroe = 'sconosciuto'))).toBe('rotta');
    expect(prova((d) => delete d.stato.partita.coppie)).toBe('rotta');
    expect(prova((d) => delete d.stato)).toBe('rotta');
    m.dati.set(CHIAVE, '{"formato":');
    expect(leggi(m).tipo).toBe('rotta');
  });

  it('dopo un aggiornamento con una carta in più o in meno nella riserva si continua', () => {
    const m = memoria();
    inizia(m);
    const d = JSON.parse(m.dati.get(CHIAVE)!);
    delete d.stato.partita.riserva['Faro Errante'];
    d.stato.partita.riserva['Carta Tolta'] = 4;
    m.dati.set(CHIAVE, JSON.stringify(d));
    const r = riprendi(m);
    expect(r.stato.partita.riserva['Faro Errante']).toBe(7);
    expect(r.stato.partita.riserva['Carta Tolta']).toBeUndefined();
    r.posto.muovi({ tipo: 'finito' });
    expect(r.posto.vista().turno).toBe(2);
  });

  it('se il dispositivo non lascia scrivere, si gioca comunque', () => {
    const m = memoria();
    m.setItem = () => {
      throw new Error('pieno');
    };
    const stato = nuovoStato('ottavia', 7, 'normale');
    const g = custode(null, m);
    expect(g.scrivi(stato, null)).toBe(false);
    expect(g.attuale()).toBe(true);
  });
});

describe('resa', () => {
  const gioca = (turni: number, seme = 7) => {
    const stato: Stato = nuovoStato('ottavia', seme, 'normale');
    const posto = arbitro(stato);
    for (let i = 0; i < turni; i++) posto.muovi({ tipo: 'finito' });
    return { stato, posto };
  };

  it('prende il posto più basso rimasto, tiene la squadra e la partita va fino in fondo', () => {
    const { stato, posto } = gioca(0);
    const compra = posto.mosse().find((m) => m.tipo === 'compra')!;
    posto.muovi(compra);
    posto.muovi(posto.mosse().find((m) => m.tipo === 'gioca')!);
    const squadra = posto.vista().io.campo;
    const vivi = posto.vista().giocatori.filter((g) => g.vivo).length;
    posto.arrendi();
    const v = posto.vista();
    expect(v.io.vivo).toBe(false);
    expect(v.io.piazzamento).toBe(vivi);
    expect(v.io.squadraFinale).toEqual(squadra);
    expect(posto.uscita()).toEqual({ turno: 1, arreso: true });
    expect(posto.mosse()).toEqual([]);
    expect(stato.partita.coppie.flat()).not.toContain(IO);
    for (let i = 0; i < 60 && !posto.vista().finita; i++) posto.prosegui();
    expect(posto.vista().finita).toBe(true);
    expect(stato.partita.giocatori.map((g) => g.piazzamento).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('da ogni momento e da ogni partita la classifica resta completa', () => {
    for (let seme = 0; seme < 30; seme++) {
      const { stato, posto } = gioca(0, seme);
      for (let i = 0; i < seme % 14 && posto.vista().io.vivo && !posto.vista().finita; i++) posto.muovi({ tipo: 'finito' });
      posto.arrendi();
      for (let i = 0; i < 60 && !posto.vista().finita; i++) posto.prosegui();
      expect(stato.partita.giocatori.map((g) => g.piazzamento).sort(), `seme ${seme}`).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    }
  });

  it('rimasti in due, chi si arrende è secondo e l’altro ha vinto', () => {
    const { stato, posto } = gioca(0);
    stato.partita.giocatori.slice(2).forEach((g, k) => Object.assign(g, { vivo: false, piazzamento: 8 - k }));
    posto.arrendi();
    expect(posto.vista()).toMatchObject({ finita: true, vincitore: 1 });
    expect(posto.vista().io.piazzamento).toBe(2);
  });
});
