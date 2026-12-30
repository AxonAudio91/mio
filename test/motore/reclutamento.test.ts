import { describe, expect, it } from 'vitest';
import { fazione, livelloDi } from '../../src/motore/carte';
import { muovi, scadiTempo } from '../../src/motore/partita';
import { mosseValide } from '../../src/motore/reclutamento';
import { COPIE, moneteDelTurno, secondiDelTurno } from '../../src/motore/regole';
import { c, finisciTurno, inMano, magia, mossa, muta, oro, tavolo } from './aiuti';

const tipi = (p: ReturnType<typeof tavolo>['p']) => new Set(mosseValide(p, 0).map((m) => m.tipo));

describe('monete, taverna e livelli', () => {
  it('3 monete al primo turno, poi una in più fino a 10, più quelle promesse', () => {
    expect([1, 2, 3, 8, 9, 20].map(moneteDelTurno)).toEqual([3, 4, 5, 10, 10, 10]);
    const { p, g } = tavolo();
    expect(g.monete).toBe(3);
    g.monetePromesse = 2;
    finisciTurno(p);
    expect([g.monete, g.monetePromesse]).toEqual([6, 0]);
  });

  it('il tempo del turno va da 40 a 90 secondi', () => {
    expect([1, 2, 11, 30].map(secondiDelTurno)).toEqual([40, 45, 90, 90]);
  });

  it('il costo di potenziamento parte da 5, scende di 1 a turno e riparte dal livello dopo', () => {
    const { p, g } = tavolo();
    expect(g.costoPotenzia).toBe(5);
    finisciTurno(p);
    expect(g.costoPotenzia).toBe(4);
    mossa(p, { tipo: 'potenzia' });
    expect([g.livello, g.costoPotenzia, g.monete]).toEqual([2, 7, 0]);
    const costi: number[] = [];
    for (let l = 3; l <= 6; l++) {
      costi.push(g.costoPotenzia);
      g.monete = 20;
      mossa(p, { tipo: 'potenzia' });
    }
    expect(costi).toEqual([7, 8, 11, 11]);
    g.monete = 20;
    expect(tipi(p).has('potenzia')).toBe(false);
  });

  it('creature in vendita 3, 4, 4, 5, 5, 6 e una magia del tuo livello o più basso', () => {
    const { p, g } = tavolo();
    const posti = [];
    for (let l = 1; l <= 6; l++) {
      g.livello = l;
      g.monete = 1;
      mossa(p, { tipo: 'ricambia' });
      posti.push(g.taverna.length);
      for (const n of g.taverna) expect(livelloDi(n!)).toBeLessThanOrEqual(l);
    }
    expect(posti).toEqual([3, 4, 4, 5, 5, 6]);
  });

  it('i posti nuovi si riempiono solo al ricambio o al turno dopo', () => {
    const { p, g } = tavolo();
    g.monete = 9;
    mossa(p, { tipo: 'potenzia' });
    expect(g.taverna).toHaveLength(3);
  });

  it('la riserva parte con le copie giuste e le copie in vendita ne escono', () => {
    const { p } = tavolo();
    const fuori = p.giocatori.flatMap((g) => g.taverna);
    expect(fuori).toHaveLength(24);
    const nome = fuori[0]!;
    expect(p.riserva[nome]).toBe(COPIE[1]! - fuori.filter((n) => n === nome).length);
  });

  it('congelare tiene le carte e riempie solo i posti vuoti, poi il congelamento finisce', () => {
    const { p, g } = tavolo();
    mossa(p, { tipo: 'compra', posto: 0 });
    const resto = g.taverna.slice(1);
    const magiaPrima = g.magia;
    mossa(p, { tipo: 'congela' });
    finisciTurno(p);
    expect(g.taverna.slice(1)).toEqual(resto);
    expect(g.taverna[0]).not.toBeNull();
    expect([g.magia, g.congelata]).toEqual([magiaPrima, false]);
  });
});

describe('azioni', () => {
  it('comprare (3), giocare (0), vendere (+1) e spostare', () => {
    const { p, g } = tavolo();
    const nome = g.taverna[1]!;
    mossa(p, { tipo: 'compra', posto: 1 });
    expect([g.monete, g.taverna[1], g.mano.length]).toEqual([0, null, 1]);
    expect(tipi(p).has('compra')).toBe(false);
    mossa(p, { tipo: 'gioca', mano: 0, posto: 0 });
    g.campo.push(muta(1, 1));
    const primo = g.campo[0]!.id;
    mossa(p, { tipo: 'sposta', da: 0, a: 1 });
    expect(g.campo[1]!.id).toBe(primo);
    const prima = p.riserva[nome]!;
    mossa(p, { tipo: 'vendi', posto: 1 });
    expect([g.monete, p.riserva[nome]]).toEqual([1, prima + 1]);
  });

  it('campo massimo 7, mano massima 10', () => {
    const { p, g } = tavolo();
    g.campo = Array.from({ length: 7 }, () => muta(1, 1));
    inMano(g, muta(1, 1));
    expect(tipi(p).has('gioca')).toBe(false);
    g.mano = [];
    for (let k = 0; k < 10; k++) magia(g, 'Pane di Ieri');
    g.monete = 10;
    expect(tipi(p).has('compra') || tipi(p).has('compraMagia')).toBe(false);
  });

  it('una mossa non valida dà errore e non cambia nulla', () => {
    const { p } = tavolo();
    const prima = JSON.stringify(p);
    expect(() => muovi(p, 0, { tipo: 'vendi', posto: 3 })).toThrow('non valida');
    expect(() => muovi(p, 0, { tipo: 'potenzia' })).toThrow('non valida');
    expect(() => muovi(p, 99, { tipo: 'finito' })).toThrow('non valida');
    expect(JSON.stringify(p)).toBe(prima);
  });

  it('chi ha finito non può più muovere', () => {
    const { p } = tavolo();
    mossa(p, { tipo: 'finito' });
    expect(mosseValide(p, 0)).toEqual([]);
  });

  it('allo scadere del tempo le scelte si risolvono a caso e il turno va avanti', () => {
    const { p, g } = tavolo();
    g.scelta = { tipo: 'lanterna', opzioni: ['Topo Lanternaio', 'Riccio Muschiato'] };
    scadiTempo(p);
    expect([p.turno, g.scelta, g.mano.length]).toEqual([2, null, 1]);
  });

  it('i Fine turno scattano da sinistra a destra, prima dello scontro', () => {
    const { p, g } = tavolo();
    g.campo = [c('Riccio Muschiato'), c('Riccio Muschiato')];
    const eventi = finisciTurno(p);
    const ids = eventi.flatMap((e) => (e.tipo === 'potenziata' && e.g === 0 ? [e.id] : []));
    expect(ids).toEqual(g.campo.map((x) => x.id));
    expect(eventi.findIndex((e) => e.tipo === 'potenziata')).toBeLessThan(eventi.findIndex((e) => e.tipo === 'scontro'));
  });
});

describe('dorate', () => {
  const tre = () => {
    const t = tavolo();
    t.g.campo = [c('Topo Lanternaio', { attacco: 5, salute: 3 })];
    inMano(t.g, c('Topo Lanternaio', { salute: 4, scudo: true }));
    t.g.taverna = ['Topo Lanternaio'];
    mossa(t.p, { tipo: 'compra', posto: 0 });
    return t;
  };

  it('tre copie si uniscono in mano: doppio della base più i bonus, tutte le parole chiave', () => {
    const { g } = tre();
    expect(g.campo).toEqual([]);
    expect(g.mano).toHaveLength(1);
    expect(g.mano[0]).toMatchObject({ creatura: { dorata: true, attacco: 4 + 3, salute: 4 + 1 + 2, scudo: true, provocazione: true, copie: 3 } });
  });

  it('giocata, fa scegliere 1 tra 3 del livello successivo', () => {
    const { p, g } = tre();
    mossa(p, { tipo: 'gioca', mano: 0, posto: 0 });
    expect(g.scelta!.tipo).toBe('ricompensa');
    expect(g.scelta!.opzioni).toHaveLength(3);
    for (const n of g.scelta!.opzioni) expect(livelloDi(n)).toBe(2);
    mossa(p, { tipo: 'scegli', opzione: 0 });
    expect(g.mano).toHaveLength(1);
  });

  it('al livello 6 la ricompensa è di livello 6, e l’Arrivo viene prima', () => {
    const { p, g } = tavolo();
    g.livello = 6;
    g.campo = [muta(1, 1)];
    inMano(g, oro('Talpa Giardiniera'));
    mossa(p, { tipo: 'gioca', mano: 0, posto: 0 });
    expect(g.campo[1]!.attacco).toBe(3);
    for (const n of g.scelta!.opzioni) expect(livelloDi(n)).toBe(6);
  });

  it('vendere una dorata vale 1 moneta e rimette 3 copie', () => {
    const { p, g } = tre();
    mossa(p, { tipo: 'gioca', mano: 0, posto: 0 });
    mossa(p, { tipo: 'scegli', opzione: 0 });
    const prima = p.riserva['Topo Lanternaio']!;
    const monete = g.monete;
    mossa(p, { tipo: 'vendi', posto: 0 });
    expect([p.riserva['Topo Lanternaio'], g.monete]).toEqual([prima + 3, monete + 1]);
  });

  it('i gettoni non formano dorate', () => {
    const { p, g } = tavolo();
    g.campo = [c('Briciola'), c('Briciola'), c('Briciola')];
    mossa(p, { tipo: 'congela' });
    expect(g.campo).toHaveLength(3);
  });

  it('fazioni delle carte', () => {
    expect(fazione('Briciola')).toBe('dispensa');
  });
});
