import { describe, expect, it } from 'vitest';
import { EROI, MAGIE, fazione, livelloDi } from '../../src/motore/carte';
import { mosseValide } from '../../src/motore/reclutamento';
import { COSTO_LIVELLO } from '../../src/motore/regole';
import { c, di, finisciTurno, inMano, lato, lotta, magia, mossa, muta, oro, tavolo } from './aiuti';

const potere = (p: Parameters<typeof mosseValide>[0]) => mosseValide(p, 0).filter((m) => m.tipo === 'potere');
const lanci = (p: Parameters<typeof mosseValide>[0]) => mosseValide(p, 0).filter((m) => m.tipo === 'lancia');

describe('le 8 magie', () => {
  const con = (nome: string, campo = [muta(2, 3)]) => {
    const t = tavolo();
    t.g.campo = campo;
    t.g.monete = 10;
    magia(t.g, nome);
    return t;
  };

  it('sono 8, e ognuna si compra al suo costo e va in mano', () => {
    expect(MAGIE.size).toBe(8);
    for (const m of MAGIE.values()) {
      const { p, g } = tavolo();
      g.monete = 10;
      g.magia = m.nome;
      mossa(p, { tipo: 'compraMagia' });
      expect([g.monete, g.magia, g.mano[0]]).toEqual([10 - m.costo, null, { tipo: 'magia', nome: m.nome }]);
    }
  });

  it('Zuppa Bollente: +3/+1 alla scelta', () => {
    const { p, g } = con('Zuppa Bollente');
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 0 });
    expect([g.campo[0]!.attacco, g.campo[0]!.salute, g.mano.length, g.magieLanciate]).toEqual([5, 4, 0, 1]);
  });

  it('senza bersaglio la magia resta in mano', () => {
    for (const nome of ['Zuppa Bollente', 'Coperchio di Rame', 'Lievito di Luna', 'Ricetta Segreta']) {
      expect(lanci(con(nome, []).p), nome).toEqual([]);
    }
  });

  it('Pane di Ieri: +1/+1 a due creature diverse', () => {
    const { p, g } = con('Pane di Ieri', [muta(1, 1), muta(1, 1), muta(1, 1)]);
    mossa(p, { tipo: 'lancia', mano: 0 });
    expect(g.campo.map((x) => x.attacco).sort()).toEqual([1, 2, 2]);
    const una = con('Pane di Ieri');
    mossa(una.p, { tipo: 'lancia', mano: 0 });
    expect(una.g.campo[0]!.attacco).toBe(3);
  });

  it('Campanella di Servizio: offre solo la fazione che hai di più', () => {
    const { p, g } = con('Campanella di Servizio', [c('Riccio Muschiato'), c('Cervo Fiorito'), c('Pagnotta Scappata')]);
    g.congelata = true;
    mossa(p, { tipo: 'lancia', mano: 0 });
    expect(g.congelata).toBe(false);
    expect(g.ricambiato).toBe(true);
    expect(g.magia).not.toBeNull();
    for (const n of g.taverna) expect(fazione(n!)).toBe('muschio');
  });

  it('Campanella senza fazioni in campo: ricambio normale', () => {
    const { p, g } = con('Campanella di Servizio', []);
    mossa(p, { tipo: 'lancia', mano: 0 });
    expect(g.taverna.filter(Boolean)).toHaveLength(3);
  });

  it('Coperchio di Rame: Scudo permanente', () => {
    const { p, g } = con('Coperchio di Rame');
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 0 });
    expect(g.campo[0]!.scudo).toBe(true);
    finisciTurno(p);
    expect(g.campo[0]!.scudo).toBe(true);
  });

  it('Brindisi: +2/+2 a una creatura per fazione', () => {
    const { p, g } = con('Brindisi', [c('Riccio Muschiato'), c('Riccio Muschiato'), c('Topo Lanternaio'), muta(1, 1)]);
    mossa(p, { tipo: 'lancia', mano: 0 });
    expect(g.campo.map((x) => x.attacco).sort()).toEqual([1, 1, 3, 4]);
  });

  it('Lanterna dei Desideri: scegli 1 tra 3 del tuo livello', () => {
    const { p, g } = con('Lanterna dei Desideri');
    g.livello = 4;
    mossa(p, { tipo: 'lancia', mano: 0 });
    const opzioni = g.scelta!.opzioni;
    expect(new Set(opzioni).size).toBe(3);
    for (const n of opzioni) expect(livelloDi(n)).toBe(4);
    expect(mosseValide(p, 0).every((m) => m.tipo === 'scegli')).toBe(true);
    const prima = { ...p.riserva };
    mossa(p, { tipo: 'scegli', opzione: 1 });
    expect(g.mano).toHaveLength(1);
    expect(p.riserva[opzioni[0]!]).toBe(prima[opzioni[0]!]! + 1);
    expect(p.riserva[opzioni[1]!]).toBe(prima[opzioni[1]!]);
  });

  it('Lievito di Luna: raddoppia la salute', () => {
    const { p, g } = con('Lievito di Luna', [muta(2, 7)]);
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 0 });
    expect([g.campo[0]!.attacco, g.campo[0]!.salute]).toEqual([2, 14]);
  });

  it('Lievito di Luna conta come dare salute per il Procione', () => {
    const { p, g } = con('Lievito di Luna', [muta(2, 7), c('Procione Alchimista')]);
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 0 });
    expect([g.campo[0]!.attacco, g.campo[0]!.salute]).toEqual([3, 15]);
  });

  it('Ricetta Segreta: copia nuova dalla riserva, non sulle dorate né se sono finite', () => {
    const topo = c('Topo Lanternaio', { attacco: 9 });
    const { p, g } = con('Ricetta Segreta', [topo, oro('Riccio Muschiato')]);
    expect(lanci(p)).toEqual([{ tipo: 'lancia', mano: 0, bersaglio: 0 }]);
    const prima = p.riserva['Topo Lanternaio']!;
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 0 });
    expect(p.riserva['Topo Lanternaio']).toBe(prima - 1);
    expect(g.mano[0]).toMatchObject({ tipo: 'creatura', creatura: { carta: 'Topo Lanternaio', attacco: 2 } });
    magia(g, 'Ricetta Segreta');
    p.riserva['Topo Lanternaio'] = 0;
    expect(lanci(p)).toEqual([]);
  });
});

describe('gli 8 eroi', () => {
  it('sono 8, partono con 30 salute e la loro armatura', () => {
    expect(EROI.size).toBe(8);
    const { p } = tavolo();
    for (const g of p.giocatori) expect([g.salute, g.armatura]).toEqual([30, EROI.get(g.eroe)!.armatura]);
  });

  const con = (eroe: string, campo = [muta(2, 3), muta(4, 5)]) => {
    const t = tavolo(eroe);
    t.g.campo = campo;
    t.g.monete = 10;
    return t;
  };

  it('Ottavia, Mestolata: salute a sinistra, attacco a destra', () => {
    const { p, g } = con('ottavia');
    mossa(p, { tipo: 'potere' });
    expect(g.campo.map((x) => [x.attacco, x.salute])).toEqual([[2, 4], [5, 5]]);
    expect([g.monete, potere(p)]).toEqual([9, []]); // una volta a turno
    expect(potere(con('ottavia', []).p)).toEqual([]);
  });

  it('Baldovino, Oroscopo: ricambio con una creatura del tuo livello a sinistra', () => {
    for (let k = 0; k < 10; k++) {
      const { p, g } = con('baldovino');
      g.livello = 3;
      mossa(p, { tipo: 'potere' });
      expect(livelloDi(g.taverna[0]!)).toBe(3);
      expect(g.ricambiato).toBe(true);
    }
  });

  it('Rosalinda, Sottosopra: scambia attacco e salute, non con 0 attacco', () => {
    const { p, g } = con('rosalinda', [muta(0, 3), muta(1, 6)]);
    expect(potere(p)).toEqual([{ tipo: 'potere', bersaglio: 1 }]);
    mossa(p, { tipo: 'potere', bersaglio: 1 });
    expect([g.campo[1]!.attacco, g.campo[1]!.salute]).toEqual([6, 1]);
  });

  it('Grufolo, Alla carica!: attacco alla più a sinistra, solo nello scontro', () => {
    const a = muta(1, 9);
    const e = di(lotta(lato([a, muta(1, 9)], { eroe: 'grufolo', livello: 4 }), lato([muta(0, 99)], { giocatore: 1 })).eventi, 'modifica');
    expect(e).toEqual([expect.objectContaining({ id: a.id, attacco: 4 })]);
    const { p, g } = con('grufolo');
    expect(potere(p)).toEqual([]);
    finisciTurno(p);
    expect(g.campo[0]!.attacco).toBe(2);
  });

  it('Baffetto, Testa o croce: 2 monete oppure +2/+2, anche senza creature', () => {
    const esiti = new Set<string>();
    for (let seme = 0; seme < 30; seme++) {
      const { p, g } = tavolo('baffetto', seme);
      g.campo = [muta(1, 1)];
      g.monete = 1;
      mossa(p, { tipo: 'potere' });
      esiti.add(`${g.monete} ${g.campo[0]!.attacco}`);
    }
    expect([...esiti].sort()).toEqual(['0 3', '2 1']);
    expect(potere(con('baffetto', []).p)).toHaveLength(1);
  });

  it('Nonno Tappo, Dalla cantina: una magia del tuo livello o più basso; non con la mano piena', () => {
    for (let seme = 0; seme < 20; seme++) {
      const { p, g } = tavolo('tappo', seme);
      g.monete = 2;
      mossa(p, { tipo: 'potere' });
      const m = g.mano[0]!;
      expect(m.tipo === 'magia' && MAGIE.get(m.nome)!.livello).toBe(1);
    }
    const { p, g } = con('tappo');
    for (let k = 0; k < 10; k++) inMano(g, muta(1, 1));
    expect(potere(p)).toEqual([]);
  });

  it('Gisella, Pentole addosso: 4 armatura a ogni potenziamento', () => {
    const { p, g } = con('gisella');
    mossa(p, { tipo: 'potenzia' });
    expect([g.armatura, g.livello, g.costoPotenzia]).toEqual([10, 2, COSTO_LIVELLO[3]]);
  });

  it('Nebbia, Conto in sospeso: 1 moneta dopo uno scontro perso', () => {
    const { p } = tavolo('nebbia');
    for (const g of p.giocatori) g.campo = g.eroe === 'nebbia' ? [] : [muta(5, 50)];
    finisciTurno(p);
    expect(p.giocatori[0]!.monete).toBe(4 + 1);
    expect(p.giocatori[1]!.monete).toBe(4);
  });
});

describe('Sottosopra con un «+N salute» nel testo (prova di bilanciamento)', () => {
  it('la salute in più arriva dopo lo scambio', () => {
    const eroe = EROI.get('rosalinda')!;
    const testo = eroe.testo;
    eroe.testo = `${testo.replace(/\.$/, '')}, poi ottiene +1 salute.`;
    try {
      const { p, g } = tavolo('rosalinda');
      g.campo = [muta(2, 5)];
      g.monete = 3;
      mossa(p, { tipo: 'potere', bersaglio: 0 });
      expect([g.campo[0]!.attacco, g.campo[0]!.salute]).toEqual([5, 3]);
    } finally {
      eroe.testo = testo;
    }
  });
});
