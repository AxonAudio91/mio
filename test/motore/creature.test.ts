// Ogni creatura e ogni gettone, normale e dorata.
import { describe, expect, it } from 'vitest';
import { GETTONI, nuovaCreatura } from '../../src/motore/carte';
import { CARTE } from '../../src/dati/carte';
import { fineTurno } from '../../src/motore/reclutamento';
import type { Creatura } from '../../src/motore/tipi';
import { c, di, inMano, lato, lotta, magia, mossa, muta, oro, primaDelPrimoAttacco, tavolo } from './aiuti';

type N = [number, number];
const provate = new Set<string>();
/** Una prova che vale per la carta normale (d = false) e per la dorata (d = true). */
function carta(nome: string, cosa: string, prova: (fa: (cambi?: Partial<Creatura>) => Creatura, d: boolean) => void) {
  provate.add(nome);
  describe(nome, () => {
    for (const d of [false, true])
      it(`${d ? 'dorata: ' : ''}${cosa}`, () => prova((cambi) => (d ? oro(nome, cambi) : c(nome, cambi)), d));
  });
}
const numeri = (x: Creatura): N => [x.attacco, x.salute];

/** Gioca la carta dalla mano in mezzo al campo dato. */
function arrivo(io: Creatura, campo: Creatura[], posto = campo.length, ricambiato = false) {
  const { p, g } = tavolo();
  g.campo = campo;
  g.ricambiato = ricambiato;
  inMano(g, io);
  const monete = g.monete;
  mossa(p, { tipo: 'gioca', mano: 0, posto });
  return { p, g, monete: g.monete - monete };
}

function alFineTurno(campo: Creatura[], monete = 0) {
  const { p, g } = tavolo();
  g.campo = campo;
  g.monete = monete;
  fineTurno(p, g, []);
  return g.campo;
}

/** La carta muore subito (ha Provocazione e 1 salute) contro un muro. */
const muore = (io: Creatura, compagne: Creatura[] = [], muro = muta(1, 999)) => {
  Object.assign(io, { salute: 1, provocazione: true });
  return lotta([io, ...compagne], [muro]);
};

describe('creature di livello 1', () => {
  carta('Pagnotta Scappata', 'Commiato: evoca una Briciola', (fa, d) => {
    const e = di(muore(fa()).eventi, 'evoca');
    expect(e.map((x) => [x.creatura.carta, ...numeri(x.creatura)])).toEqual([['Briciola', d ? 4 : 2, d ? 4 : 2]]);
  });

  carta('Cucchiaino Audace', 'con un’altra creatura della Dispensa ottiene attacco', (fa, d) => {
    const io = fa();
    const con = di(lotta([io, c('Pagnotta Scappata')], [muta(0, 99)]).eventi, 'modifica');
    expect(con[0]).toMatchObject({ id: io.id, attacco: d ? 4 : 2 });
    expect(di(lotta([fa(), muta(0, 9)], [muta(0, 99)]).eventi, 'modifica')).toHaveLength(0);
  });

  carta('Riccio Muschiato', 'Fine turno: attacco', (fa, d) => {
    expect(numeri(alFineTurno([fa()])[0]!)).toEqual(d ? [4, 4] : [2, 2]);
  });

  carta('Lumachina Paziente', 'Arrivo: un’altra creatura del Muschio', (fa, d) => {
    const riccio = c('Riccio Muschiato');
    const oca = muta(3, 6);
    arrivo(fa(), [riccio, oca]);
    expect(numeri(riccio)).toEqual(d ? [3, 4] : [2, 3]);
    expect(numeri(oca)).toEqual([3, 6]);
  });

  carta('Topo Lanternaio', 'ha Provocazione', (fa, d) => {
    expect(fa()).toMatchObject({ provocazione: true, attacco: d ? 4 : 2, salute: d ? 4 : 2 });
  });

  carta('Candelina Coraggiosa', 'ha Rinascita', (fa, d) => {
    expect(fa()).toMatchObject({ rinascita: true, attacco: d ? 4 : 2, salute: d ? 2 : 1 });
    expect(di(muore(fa()).eventi, 'rinascita')).toHaveLength(1);
  });

  carta('Volpe Contabile', 'Arrivo: monete solo se hai ricambiato', (fa, d) => {
    expect(arrivo(fa(), [], 0, true).monete).toBe(d ? 2 : 1);
    expect(arrivo(fa(), [], 0, false).monete).toBe(0);
  });

  carta('Gazza Ladruncola', 'ruba attacco', (fa, d) => {
    const io = fa();
    const vittima = muta(5, 99);
    const e = di(primaDelPrimoAttacco(lotta([io], [vittima]).eventi), 'modifica');
    expect(e.map((x) => [x.id, x.attacco])).toEqual([[vittima.id, d ? -2 : -1], [io.id, d ? 2 : 1]]);
  });

  it('Gazza Ladruncola non ruba più di quanto c’è', () => {
    const e = di(primaDelPrimoAttacco(lotta([oro('Gazza Ladruncola')], [muta(1, 9)]).eventi), 'modifica');
    expect(e.map((x) => x.attacco)).toEqual([-1, 1]);
  });
});

describe('creature di livello 2', () => {
  carta('Teiera Borbottona', 'Commiato: danni a una nemica', (fa, d) => {
    const muro = muta(1, 999);
    expect(di(muore(fa({ attacco: 0 }), [muta(0, 1)], muro).eventi, 'danno').filter((x) => x.id === muro.id)[0]!.quanto).toBe(d ? 6 : 3);
  });

  carta('Cesto di Panini', 'Commiato: due Briciole', (fa, d) => {
    const e = di(muore(fa()).eventi, 'evoca');
    expect(e.map((x) => numeri(x.creatura))).toEqual(d ? [[4, 4], [4, 4]] : [[2, 2], [2, 2]]);
  });

  carta('Fungo Brontolone', 'Fine turno: salute a destra', (fa, d) => {
    const fila = alFineTurno([muta(1, 1), fa(), muta(1, 1)]);
    expect([fila[0]!.salute, fila[2]!.salute]).toEqual([1, d ? 3 : 2]);
  });

  carta('Talpa Giardiniera', 'Arrivo: bonus alle vicine', (fa, d) => {
    const fila = [muta(1, 1), muta(1, 1), muta(1, 1)];
    arrivo(fa(), fila, 2);
    const n: N = d ? [3, 3] : [2, 2];
    expect([fila[0]!, fila[1]!, fila[3]!].map(numeri)).toEqual([[1, 1], n, n]);
  });

  carta('Guardiana di Ghisa', 'Commiato: bonus a destra', (fa, d) => {
    const destra = muta(1, 9);
    muore(fa(), [destra]);
    const e = di(muore(fa(), [destra]).eventi, 'modifica');
    expect(e[0]).toMatchObject({ id: destra.id, attacco: d ? 4 : 2, salute: d ? 4 : 2 });
  });

  carta('Falena di Vetro', 'perso lo Scudo ottiene attacco', (fa, d) => {
    const io = fa();
    const e = di(lotta([io], [muta(1, 999)]).eventi, 'modifica');
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ id: io.id, attacco: d ? 4 : 2 });
  });

  carta('Furetto Borsaiolo', 'Commiato: moneta al prossimo turno', (fa, d) => {
    expect(muore(fa()).monete).toEqual([d ? 2 : 1, 0]);
  });

  carta('Apprendista Stregato', 'cresce dopo una magia', (fa, d) => {
    const { p, g } = tavolo();
    g.campo = [fa()];
    magia(g, 'Pane di Ieri');
    mossa(p, { tipo: 'lancia', mano: 0 });
    // Pane di Ieri (+1/+1) e poi il suo bonus.
    expect(numeri(g.campo[0]!)).toEqual(d ? [7, 9] : [4, 5]);
  });
});

describe('creature di livello 3', () => {
  carta('Formaggio Stagionato', 'ha Veleno', (fa, d) => {
    expect(fa()).toMatchObject({ veleno: true, salute: d ? 8 : 4 });
    expect(di(lotta([fa()], [muta(0, 999)]).eventi, 'veleno')).toHaveLength(1);
  });

  carta('Paiolo Vagante', 'cresce quando muore una tua Briciola', (fa, d) => {
    const io = fa();
    const briciola = c('Briciola', { provocazione: true });
    const e = di(lotta([briciola, io], [muta(1, 999)]).eventi, 'modifica');
    expect(e[0]).toMatchObject({ id: io.id, attacco: d ? 6 : 3, salute: d ? 6 : 3 });
    // La Briciola nemica non conta.
    expect(di(lotta([fa(), muta(1, 9)], [c('Briciola')]).eventi, 'modifica')).toHaveLength(0);
  });

  carta('Cervo Fiorito', 'Fine turno: un’altra creatura', (fa, d) => {
    const fila = alFineTurno([fa(), muta(1, 1)]);
    expect(numeri(fila[1]!)).toEqual(d ? [3, 3] : [2, 2]);
    expect(numeri(alFineTurno([fa()])[0]!)).toEqual(d ? [6, 8] : [3, 4]);
  });

  carta('Armatura Vuota', 'Scudo alle vicine', (fa, d) => {
    const [s, dx] = [muta(1, 9), muta(1, 9)];
    const e = di(primaDelPrimoAttacco(lotta([s, fa(), dx], [muta(0, 99)]).eventi), 'scudo');
    expect(e.map((x) => x.id)).toEqual(d ? [s.id, dx.id] : [s.id]);
  });

  carta('Campanaro di Ottone', 'Commiato: due Moccoli con Provocazione', (fa, d) => {
    const e = di(muore(fa()).eventi, 'evoca');
    expect(e).toHaveLength(2);
    expect(e[0]!.creatura).toMatchObject({ carta: 'Moccolo', provocazione: true, attacco: d ? 2 : 1, salute: d ? 2 : 1 });
  });

  carta('Corvo Scrivano', 'Arrivo: magie di livello 1 o 2', (fa, d) => {
    for (let k = 0; k < 10; k++) {
      const { g } = arrivo(fa(), []);
      const magie = g.mano.flatMap((x) => (x.tipo === 'magia' ? [x.nome] : []));
      expect(magie).toHaveLength(d ? 2 : 1);
      for (const m of magie) expect(['Zuppa Bollente', 'Pane di Ieri', 'Campanella di Servizio']).toContain(m);
    }
  });

  carta('Gatta Strozzina', 'cresce se resta una moneta', (fa, d) => {
    expect(numeri(alFineTurno([fa()], 1)[0]!)).toEqual(d ? [12, 10] : [6, 5]);
    expect(numeri(alFineTurno([fa()], 0)[0]!)).toEqual(d ? [8, 6] : [4, 3]);
  });

  carta('Oca da Guardia', 'ha Provocazione', (fa, d) => {
    expect(fa()).toMatchObject({ provocazione: true, attacco: d ? 6 : 3, salute: d ? 12 : 6 });
  });
});

describe('creature di livello 4', () => {
  carta('Torta a Sorpresa', 'Commiato: quattro Briciole', (fa, d) => {
    const e = di(muore(fa()).eventi, 'evoca');
    expect(e.map((x) => x.creatura.attacco)).toEqual(Array(4).fill(d ? 4 : 2));
  });

  carta('Tasso Erborista', 'cresce per ogni altra del Muschio', (fa, d) => {
    const fila = alFineTurno([fa(), c('Lumachina Paziente'), c('Lumachina Paziente')]);
    expect(numeri(fila[0]!)).toEqual(d ? [10, 10] : [5, 5]);
  });

  carta('Orso Sonnacchioso', 'Fine turno: salute', (fa, d) => {
    expect(numeri(alFineTurno([fa()])[0]!)).toEqual(d ? [8, 18] : [4, 9]);
  });

  carta('Sentinella del Faro', 'bonus alle altre con Provocazione', (fa, d) => {
    const topo = c('Topo Lanternaio');
    const e = di(primaDelPrimoAttacco(lotta([fa({ provocazione: true }), topo, muta(1, 1)], [muta(0, 99)]).eventi), 'modifica');
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ id: topo.id, attacco: d ? 6 : 3, salute: d ? 8 : 4 });
  });

  carta('Procione Alchimista', 'bonus extra alle magie', (fa, d) => {
    const { p, g } = tavolo();
    g.campo = [fa(), muta(1, 1)];
    g.monete = 10;
    magia(g, 'Zuppa Bollente');
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 1 });
    expect(numeri(g.campo[1]!)).toEqual(d ? [6, 4] : [5, 3]);
  });

  it('due Procioni si sommano', () => {
    const { p, g } = tavolo();
    g.campo = [c('Procione Alchimista'), oro('Procione Alchimista'), muta(1, 1)];
    magia(g, 'Zuppa Bollente');
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 2 });
    expect(numeri(g.campo[2]!)).toEqual([7, 5]);
  });

  carta('Gazza Spadaccina', 'attacco per ogni magia del turno, Doppio attacco', (fa, d) => {
    const io = fa();
    expect(io.doppio).toBe(true);
    const e = di(lotta(lato([io], { magieLanciate: 3 }), lato([muta(0, 999)], { giocatore: 1 })).eventi, 'modifica');
    expect(e[0]).toMatchObject({ id: io.id, attacco: d ? 6 : 3 });
  });

  carta('Menestrello Stonato', 'una creatura di ogni fazione', (fa, d) => {
    const fila = alFineTurno([fa(), c('Pagnotta Scappata'), c('Riccio Muschiato', { attacco: 1 }), muta(1, 1)]);
    expect(fila[1]!.salute).toBe(d ? 3 : 2);
    expect(fila[2]!.salute).toBe(d ? 4 : 3);
    expect(numeri(fila[3]!)).toEqual([1, 1]);
  });
});

describe('creature di livello 5 e 6', () => {
  carta('Gran Calderone', 'bonus a chi evochi', (fa, d) => {
    const e = di(muore(c('Pagnotta Scappata'), [fa()]).eventi, 'modifica');
    expect(e[0]).toMatchObject({ attacco: d ? 4 : 2, salute: d ? 4 : 2 });
  });

  it('due Gran Calderoni si sommano, e non valgono per la Rinascita', () => {
    const e = muore(c('Pagnotta Scappata', { rinascita: true }), [c('Gran Calderone'), c('Gran Calderone')]).eventi;
    // Due Briciole (una per morte), ognuna con due bonus; la Pagnotta rinata non ne prende.
    expect(di(e, 'evoca')).toHaveLength(2);
    expect(di(e, 'modifica')).toHaveLength(4);
    expect(di(e, 'modifica').map((x) => x.id)).not.toContain(di(e, 'rinascita')[0]!.creatura.id);
    expect(di(e, 'rinascita')[0]!.creatura.salute).toBe(1);
  });

  carta('Vecchia Quercia Ciarliera', 'Arrivo: le altre del Muschio', (fa, d) => {
    const riccio = c('Riccio Muschiato');
    const oca = muta(1, 1);
    const io = fa();
    arrivo(io, [riccio, oca]);
    expect(numeri(riccio)).toEqual(d ? [5, 8] : [3, 5]);
    expect([numeri(oca), numeri(io)]).toEqual([[1, 1], d ? [10, 14] : [5, 7]]);
  });

  carta('Lampionaio Gigante', 'Scudo alle più a sinistra', (fa, d) => {
    const fila = [muta(1, 9), muta(1, 9), muta(1, 9), muta(1, 9), muta(1, 9)];
    const e = di(primaDelPrimoAttacco(lotta([...fila, fa()], [muta(0, 99)]).eventi), 'scudo');
    expect(e.map((x) => x.id)).toEqual(fila.slice(0, d ? 4 : 2).map((x) => x.id));
  });

  carta('Baronessa Cornacchia', 'dopo una magia le Gazze crescono', (fa, d) => {
    const { p, g } = tavolo();
    g.campo = [fa(), c('Volpe Contabile'), muta(1, 1)];
    magia(g, 'Coperchio di Rame');
    mossa(p, { tipo: 'lancia', mano: 0, bersaglio: 2 });
    expect(numeri(g.campo[0]!)).toEqual(d ? [14, 12] : [7, 6]);
    expect(numeri(g.campo[1]!)).toEqual(d ? [6, 4] : [4, 3]);
    expect(numeri(g.campo[2]!)).toEqual([1, 1]);
  });

  carta('Drago da Salotto', 'danni alla nemica con più salute', (fa, d) => {
    const grossa = muta(0, 20);
    const e = di(primaDelPrimoAttacco(lotta([fa()], [muta(0, 5), grossa]).eventi), 'danno');
    expect(e).toEqual([{ tipo: 'danno', id: grossa.id, quanto: d ? 6 : 3, salute: d ? 14 : 17 }]);
  });

  it('uno Scudo ferma i danni degli effetti e il Veleno non c’entra', () => {
    const scudata = muta(0, 20, { scudo: true });
    const e = primaDelPrimoAttacco(lotta([c('Drago da Salotto', { veleno: true })], [scudata]).eventi);
    expect(di(e, 'scudoPerso')).toHaveLength(1);
    expect(di(e, 'veleno')).toHaveLength(0);
  });

  carta('Sua Maestà la Credenza', 'Commiato: riempie i posti di Briciole', (fa, d) => {
    const e = di(muore(fa(), [muta(0, 99), muta(0, 99)]).eventi, 'evoca');
    // 7 posti meno le due compagne: la morta non conta.
    expect(e).toHaveLength(5);
    expect(numeri(e[0]!.creatura)).toEqual(d ? [8, 8] : [4, 4]);
  });

  carta('Grande Rospo Lunare', 'Fine turno: le altre del Muschio', (fa, d) => {
    const fila = alFineTurno([fa(), c('Lumachina Paziente'), muta(1, 1)]);
    expect(numeri(fila[0]!)).toEqual(d ? [14, 18] : [7, 9]);
    expect(numeri(fila[1]!)).toEqual(d ? [6, 6] : [4, 4]);
    expect(numeri(fila[2]!)).toEqual([1, 1]);
  });

  carta('Faro Errante', 'Commiato: Scudo alle altre (e bonus se dorata)', (fa, d) => {
    const amica = muta(1, 9);
    const e = muore(fa(), [amica]).eventi;
    expect(di(e, 'scudo').map((x) => x.id)).toEqual([amica.id]);
    expect(di(e, 'modifica').map((x) => [x.attacco, x.salute])).toEqual(d ? [[4, 4]] : []);
  });

  carta('Re dei Borsaioli', 'ruba alla nemica con più attacco', (fa, d) => {
    const forte = muta(12, 999);
    const io = fa();
    const e = di(primaDelPrimoAttacco(lotta([io], [muta(3, 9), forte]).eventi), 'modifica');
    expect(e.map((x) => [x.id, x.attacco])).toEqual([[forte.id, d ? -10 : -5], [io.id, d ? 10 : 5]]);
    expect(io.doppio).toBe(true);
  });
});

describe('gettoni', () => {
  it('Briciola 2/2 e Moccolo 1/1, doppi se dorati, fuori dalla riserva', () => {
    for (const [nome, n] of [['Briciola', 2], ['Moccolo', 1]] as const) {
      expect(numeri(nuovaCreatura(nome, 1))).toEqual([n, n]);
      expect(numeri(nuovaCreatura(nome, 1, true))).toEqual([n * 2, n * 2]);
      expect(nuovaCreatura(nome, 1).copie).toBe(0);
    }
    expect(nuovaCreatura('Moccolo', 1).provocazione).toBe(true);
    expect(GETTONI.size).toBe(8);
  });
});

it('tutte le 40 creature di partenza hanno la loro prova', () => {
  const prime = CARTE.fazioni.slice(0, 4).map((f) => f.id);
  const diPartenza = CARTE.creature.filter((x) => x.fazione === 'avventori' || prime.includes(x.fazione));
  expect(diPartenza.map((x) => x.nome).filter((n) => !provate.has(n))).toEqual([]);
  expect(provate.size).toBe(40);
});
