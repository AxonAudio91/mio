import { describe, expect, it } from 'vitest';
import { creaCaso, intero } from '../src/motore/caso';
import { livelloDi } from '../src/motore/carte';
import { combatti, CREATURE, EROI, nuovaCreatura } from '../src/motore/indice';
import { applica, campiIniziali, colpoFinale, fretta, passi } from '../src/tavolo/regia';
import { eroiOfferti } from '../src/tavolo/scelta-eroe';
import { partitaControIlComputer } from '../src/tavolo/arbitro';

const nomi = [...CREATURE.keys()];
const eroi = [...EROI.keys()];

function scontroACaso(seme: number) {
  const caso = creaCaso(seme);
  let id = 1;
  const lato = (giocatore: number) => ({
    giocatore,
    eroe: eroi[intero(caso, eroi.length)]!,
    livello: 1 + intero(caso, 6),
    magieLanciate: intero(caso, 3),
    campo: Array.from({ length: intero(caso, 8) }, () => nuovaCreatura(nomi[intero(caso, nomi.length)]!, id++, intero(caso, 6) === 0)),
  });
  return combatti(lato(0), lato(1), caso, { nuovoId: () => id++ });
}

describe('regia dello scontro', () => {
  it('rivedendo gli eventi si arriva alle stesse creature decise dal motore', () => {
    for (let seme = 1; seme <= 3000; seme++) {
      const esito = scontroACaso(seme);
      const prima = JSON.stringify(esito.eventi);
      const campi = campiIniziali(esito.eventi);
      for (const e of esito.eventi) applica(campi, e);
      for (const l of [0, 1] as const)
        expect(campi[l].filter((u) => !u.morta).map(({ morta, ...c }) => c), `scontro ${seme}`).toEqual(esito.campi[l]);
      expect(JSON.stringify(esito.eventi)).toBe(prima);
    }
  });

  it('i passi tengono tutti gli eventi, nel loro ordine', () => {
    for (let seme = 1; seme <= 500; seme++) {
      const { eventi } = scontroACaso(seme);
      expect(passi(eventi).flatMap((p) => p.eventi)).toEqual(eventi.filter((e) => e.tipo !== 'inizio' && e.tipo !== 'fine'));
    }
  });

  it('il colpo finale somma taverna e superstiti, fino al limite', () => {
    const { campi } = scontroACaso(12);
    const vivi = campi.flat().map((c) => ({ ...c, morta: false }));
    const c = colpoFinale(vivi, 3, 5, livelloDi);
    expect(c.aggiunte[0]).toEqual({ id: null, quanto: 3 });
    expect(c.aggiunte.length).toBe(vivi.length + 1);
    expect(c.totale).toBe(5);
    expect(c.limitato).toBe(c.aggiunte.reduce((s, a) => s + a.quanto, 0) > 5);
  });

  it('il ritmo sale solo negli scontri lunghi', () => {
    expect(fretta(5)).toBe(1);
    expect(fretta(20)).toBeGreaterThan(1);
    expect(fretta(200)).toBe(2.2);
  });
});

describe('inizio e fine della partita', () => {
  it('offre 4 eroi diversi, a caso', () => {
    const visti = new Set<string>();
    for (let seme = 1; seme <= 60; seme++) {
      const quattro = eroiOfferti(seme).map((e) => e.id);
      expect(new Set(quattro).size).toBe(4);
      quattro.forEach((e) => visti.add(e));
    }
    expect(visti.size).toBe(eroi.length);
  });

  it('chi è eliminato può vedere chi vince', () => {
    const posto = partitaControIlComputer('ottavia', 7);
    expect(posto.prosegui()).toEqual([]);
    while (!posto.vista().finita && posto.vista().io.vivo) posto.muovi({ tipo: 'finito' });
    const mio = posto.vista().io.piazzamento;
    for (let i = 0; i < 60 && !posto.vista().finita; i++) {
      const eventi = posto.prosegui();
      // Degli scontri altrui si conosce solo il risultato.
      for (const e of eventi) if (e.tipo === 'scontro' && !e.scontro.giocatori.includes(0)) expect(e.scontro.eventi).toEqual([]);
    }
    expect(posto.vista().finita).toBe(true);
    expect(posto.vista().io.piazzamento).toBe(mio);
    expect(posto.vista().vincitore).not.toBeNull();
  });
});
