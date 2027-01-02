// Le sei fazioni e gli otto eroi del compito 10: ogni carta con un effetto, normale e dorata.
import { describe, expect, it } from 'vitest';
import { CARTE } from '../../src/dati/carte';
import { eroiPossibili, fazioniDellaPartita, FAZIONI, fazione } from '../../src/motore/carte';
import { nuovaPartita } from '../../src/motore/partita';
import { fineTurno, mosseValide } from '../../src/motore/reclutamento';
import type { Creatura } from '../../src/motore/tipi';
import { c, di, inMano, lato, lotta, mossa, muta, oro, primaDelPrimoAttacco, tavolo } from './aiuti';

const NUOVE = ['zannaferro', 'gelo', 'mezzanotte', 'spaccamonti', 'megere', 'vermi'];
const provate = new Set<string>();
type Fa = (cambi?: Partial<Creatura>) => Creatura;
function carta(nome: string, cosa: string, prova: (fa: Fa, k: 1 | 2) => void) {
  provate.add(nome);
  describe(nome, () => {
    for (const d of [false, true]) it(`${d ? 'dorata: ' : ''}${cosa}`, () => prova((cambi) => (d ? oro(nome, cambi) : c(nome, cambi)), d ? 2 : 1));
  });
}
const n = (x: Creatura) => [x.attacco, x.salute];
/** Lo scontro fino al primo attacco, contro muri che non fanno male. */
const inizio = (a: Creatura[], b: Creatura[] = [muta(0, 99)]) => primaDelPrimoAttacco(lotta(a, b).eventi);
const bonus = (a: Creatura[], b?: Creatura[]) => di(inizio(a, b), 'modifica').map((e) => [e.id, e.attacco, e.salute]);
const danni = (a: Creatura[], b: Creatura[]) => di(inizio(a, b), 'danno').map((e) => [e.id, e.quanto]);
const muore = (io: Creatura, compagne: Creatura[] = [], muro = [muta(1, 999)]) => {
  Object.assign(io, { salute: 1, provocazione: true, rinascita: false, scudo: false });
  return lotta([io, ...compagne], muro).eventi;
};
const muri = (quanti: number, salute = 99, attacco = 0) => Array.from({ length: quanti }, () => muta(attacco, salute));

function alFineTurno(campo: Creatura[], { gelo = false, vendita = 3, eroe = 'ottavia' } = {}) {
  const { p, g } = tavolo(eroe, 7, [...FAZIONI]);
  g.campo = campo;
  g.congelata = gelo;
  g.taverna = Array.from({ length: vendita }, () => 'Oca da Guardia');
  const armatura = g.armatura;
  fineTurno(p, g, []);
  return g.armatura - armatura;
}

function gioco(campo: Creatura[], eroe = 'ottavia') {
  const t = tavolo(eroe, 7, [...FAZIONI]);
  t.g.campo = campo;
  t.g.monete = 0;
  return t;
}
function gioca(io: Creatura, campo: Creatura[], posto = campo.length, eroe = 'ottavia') {
  const t = gioco(campo, eroe);
  inMano(t.g, io);
  mossa(t.p, { tipo: 'gioca', mano: 0, posto });
  return t;
}
function vendi(campo: Creatura[], posto: number, eroe = 'ottavia') {
  const t = gioco(campo, eroe);
  mossa(t.p, { tipo: 'vendi', posto });
  return t;
}

describe('Zannaferro', () => {
  carta('Zanna Novizia', 'quando attacca ottiene attacco', (fa, k) => {
    const io = fa();
    const e = lotta([io], [muta(0, 99)]).eventi;
    const primo = e.findIndex((x) => x.tipo === 'attacco');
    expect(e[primo - 1]).toMatchObject({ tipo: 'modifica', id: io.id, attacco: k });
  });
  carta('Tamburino di Guerra', 'le vicine ottengono attacco', (fa, k) => {
    const [a, b, z] = [muta(1, 9), muta(1, 9), muta(1, 9)];
    expect(bonus([a, fa(), b, z])).toEqual([[a.id, k, 0], [b.id, k, 0]]);
  });
  carta('Lanciaccette', 'danneggia una nemica', (fa, k) => {
    const m = muta(0, 99);
    expect(danni([fa()], [m])[0]).toEqual([m.id, 2 * k]);
  });
  carta('Bruto Sfregiato', 'cresce se muore uno Zannaferro', (fa, k) => {
    const io = fa();
    const e = muore(c('Zanna Novizia'), [io]);
    expect(di(e, 'modifica').some((x) => x.id === io.id && x.attacco === 2 * k)).toBe(true);
  });
  carta('Maestra d’Armi'.replace('’', "'"), 'Arrivo: attacco agli altri Zannaferro', (fa, k) => {
    const z = c('Zanna Novizia');
    const altro = muta(1, 1);
    gioca(fa(), [z, altro]);
    expect([z.attacco, altro.attacco]).toEqual([2 + 2 * k, 1]);
  });
  carta('Gemelli delle Mannaie', 'Commiato: Gemello Superstite', (fa, k) => {
    expect(di(muore(fa()), 'evoca').map((x) => [x.creatura.carta, ...n(x.creatura)])).toEqual([['Gemello Superstite', 2 * k, 2 * k]]);
  });
  provate.add('Gemello Superstite');
  carta('Portastendardo di Ferro', 'gli altri Zannaferro +attacco/+salute', (fa, k) => {
    const z = c('Zanna Novizia');
    expect(bonus([fa(), z, muta(1, 1)])[0]).toEqual([z.id, 3 * k, k]);
  });
  carta('Capoclan Spaccaelmi', 'quando attacca, carica il clan', (fa, k) => {
    const z = c('Zanna Novizia', { attacco: 0 });
    const e = lotta([fa(), z], [muta(0, 999)]).eventi;
    expect(di(e, 'modifica')[0]).toMatchObject({ id: z.id, attacco: 2 * k });
  });
  carta('Urzanna, Madre di Guerra', 'quando attacca, colpisce prima da lontano', (fa, k) => {
    const m = muta(0, 999);
    const e = lotta([fa()], [m]).eventi;
    expect(e.findIndex((x) => x.tipo === 'danno' && x.quanto === 4 * k)).toBeLessThan(e.findIndex((x) => x.tipo === 'attacco'));
  });
});

describe('Stirpe del Gelo', () => {
  carta('Lucciola di Brina', 'cresce solo al gelo', (fa, k) => {
    const [si, no, pochi] = [fa(), fa(), fa()];
    alFineTurno([si], { gelo: true });
    alFineTurno([no]);
    alFineTurno([pochi], { gelo: true, vendita: 1 });
    expect([n(si), n(no), n(pochi)]).toEqual([[3 * k, 3 * k], [2 * k, 2 * k], [2 * k, 2 * k]]);
  });
  carta('Volpina delle Nevi', 'toglie attacco alla più forte', (fa, k) => {
    const forte = muta(9, 99);
    expect(bonus([fa()], [muta(2, 99), forte])[0]).toEqual([forte.id, -k, 0]);
  });
  carta('Pupazzo di Guardia', 'Commiato: Testa di Pupazzo', (fa, k) => {
    expect(di(muore(fa()), 'evoca').map((x) => [x.creatura.carta, ...n(x.creatura)])).toEqual([['Testa di Pupazzo', k, 2 * k]]);
  });
  carta('Testa di Pupazzo', 'Commiato: una nemica perde attacco, mai sotto zero', (fa, k) => {
    const m = muta(1, 999);
    expect(di(muore(fa(), [], [m]), 'modifica')[0]).toMatchObject({ id: m.id, nuovoAttacco: 0 });
    const forte = muta(9, 999);
    expect(di(muore(fa(), [], [forte]), 'modifica')[0]).toMatchObject({ attacco: -2 * k });
  });
  carta('Pescatrice del Ghiaccio', 'al gelo aiuta le vicine', (fa, k) => {
    const [a, b] = [muta(1, 1), muta(1, 1)];
    alFineTurno([a, fa(), b], { gelo: true });
    expect([n(a), n(b)]).toEqual([[1 + k, 1 + k], [1 + k, 1 + k]]);
  });
  carta('Lince Bianca', 'due nemiche perdono attacco', (fa, k) => {
    const b = bonus([fa()], muri(3, 99, 9));
    expect(b.map((x) => x[1])).toEqual([-2 * k, -2 * k]);
    expect(new Set(b.map((x) => x[0])).size).toBe(2);
  });
  carta('Tessitrice di Ghiaccio', 'perso lo Scudo, gela la più forte', (fa, k) => {
    const m = muta(9, 999);
    expect(di(lotta([fa()], [m]).eventi, 'modifica')[0]).toMatchObject({ id: m.id, attacco: -3 * k });
  });
  carta('Tricheco Mercante', 'cresce per ogni creatura in vendita', (fa, k) => {
    const io = fa();
    alFineTurno([io], { gelo: true, vendita: 4 });
    expect(n(io)).toEqual([3 * k + 4 * k, 6 * k + 4 * k]);
  });
  carta('Matriarca dei Ghiacci', 'al gelo cresce la stirpe', (fa, k) => {
    const l = c('Volpina delle Nevi');
    const altro = muta(1, 1);
    alFineTurno([fa(), l, altro], { gelo: true });
    expect([n(l), n(altro)]).toEqual([[1 + 2 * k, 3 + 2 * k], [1, 1]]);
  });
  carta('Vecchio Inverno', 'tutte le nemiche perdono attacco', (fa, k) => {
    expect(bonus([fa()], muri(3, 99, 9)).map((x) => x[1])).toEqual([-3 * k, -3 * k, -3 * k]);
  });
});

describe('Figli della Mezzanotte', () => {
  carta('Cucciolo Mannaro', 'forte con 4 creature o meno', (fa, k) => {
    const io = fa();
    expect(bonus([io])).toEqual([[io.id, 2 * k, k]]);
    expect(bonus([fa(), ...muri(4, 9, 1)])).toEqual([]);
  });
  carta('Pipistrella Insonne', 'ha Rinascita', (fa) => expect(fa().rinascita).toBe(true));
  carta('Mastino di Mezzanotte', 'Provocazione e Rinascita', (fa) => expect(fa()).toMatchObject({ provocazione: true, rinascita: true }));
  carta('Sarta delle Pelli', 'dà Rinascita ai Figli della Mezzanotte', (fa, k) => {
    const altri = [c('Cucciolo Mannaro'), c('Cucciolo Mannaro'), c('Cucciolo Mannaro')];
    gioca(fa(), [...altri, muta(1, 1)]);
    expect(altri.filter((x) => x.rinascita)).toHaveLength(k);
  });
  carta('Lupa Mannara', 'cresce per ogni posto vuoto', (fa, k) => {
    const io = fa();
    expect(bonus([io, muta(1, 9)])).toEqual([[io.id, 5 * k, 5 * k]]);
  });
  carta('Ululatore', 'Commiato: gufetto, poi il branco cresce', (fa, k) => {
    const e = muore(fa(), [c('Pipistrella Insonne', { attacco: 0, salute: 99 })]);
    expect(di(e, 'evoca')[0]!.creatura).toMatchObject({ carta: 'Gufetto Spettinato', attacco: k, salute: k });
    expect(di(e, 'modifica').filter((x) => x.attacco === 2 * k && x.salute === k)).toHaveLength(2);
  });
  provate.add('Gufetto Spettinato');
  carta('Cacciatrice della Luna', 'cresce a ogni alleato caduto', (fa, k) => {
    const io = fa();
    const e = muore(muta(1, 1), [io]);
    expect(di(e, 'modifica')[0]).toMatchObject({ id: io.id, attacco: 3 * k, salute: 2 * k });
  });
  carta('Capobranco Zannagrigia', 'branco piccolo, branco feroce', (fa, k) => {
    const a = muta(1, 9);
    expect(bonus([fa(), a])).toEqual([[a.id, 4 * k, 4 * k]]);
    expect(bonus([fa(), ...muri(4, 9, 1)])).toEqual([]);
  });
  carta('La Bestia di Mezzanotte', 'cresce per ogni posto vuoto', (fa, k) => {
    const io = fa();
    expect(bonus([io])).toEqual([[io.id, 18 * k, 18 * k]]);
    expect(io.rinascita).toBe(true);
  });
});

describe('Spaccamonti', () => {
  carta('Sassolino', 'Fine turno: salute', (fa, k) => {
    const io = fa();
    alFineTurno([io]);
    expect(n(io)).toEqual([k, 4 * k + k]);
  });
  carta('Raccattapietre', 'Arrivo: salute a uno Spaccamonti', (fa, k) => {
    const s = c('Sassolino');
    const altro = muta(1, 1);
    gioca(fa(), [s, altro]);
    expect([s.salute, altro.salute]).toEqual([4 + 2 * k, 1]);
  });
  carta('Pugno di Granito', 'Macigno', (fa, k) => {
    const io = fa();
    // Dorata: attacco pari a tutta la salute, non a metà.
    expect(bonus([io])).toEqual([[io.id, k === 2 ? 12 : 3, 0]]);
  });
  carta('Lavandaia di Roccia', 'Provocazione e salute a fine turno', (fa, k) => {
    const io = fa();
    alFineTurno([io]);
    expect([io.salute, io.provocazione]).toEqual([5 * k + k, true]);
  });
  carta('Scalpellino', 'Arrivo: salute alle vicine', (fa, k) => {
    const [a, b] = [muta(1, 1), muta(1, 1)];
    gioca(fa(), [a, b], 1);
    expect([a.salute, b.salute]).toEqual([1 + 4 * k, 1 + 4 * k]);
  });
  carta('Frana Ambulante', 'Commiato: Masso e salute agli Spaccamonti', (fa, k) => {
    const e = muore(fa(), [c('Sassolino', { salute: 99 })]);
    expect(di(e, 'evoca')[0]!.creatura).toMatchObject({ carta: 'Masso', attacco: k, salute: 3 * k, provocazione: true });
    expect(di(e, 'modifica').filter((x) => x.salute === 3 * k)).toHaveLength(2);
  });
  provate.add('Masso');
  carta('Ariete di Basalto', 'Fine turno: salute agli altri Spaccamonti', (fa, k) => {
    const s = muta(1, 1, { carta: 'Scalpellino' });
    alFineTurno([fa(), s]);
    expect(s.salute).toBe(1 + 2 * k);
  });
  carta('Re sotto la Montagna', 'tutti gli Spaccamonti picchiano', (fa, k) => {
    const s = c('Sassolino', { salute: 10 });
    const io = fa();
    expect(bonus([io, s, muta(1, 9)])).toEqual([[io.id, k === 2 ? 24 : 6, 0], [s.id, k === 2 ? 10 : 5, 0]]);
  });
  carta('Il Monte che Cammina', 'Provocazione e Macigno', (fa, k) => {
    const io = fa();
    expect(bonus([io])).toEqual([[io.id, k === 2 ? 32 : 8, 0]]);
    expect(io.provocazione).toBe(true);
  });
});

describe('Megere della Palude', () => {
  carta('Megera Apprendista', 'Arrivo: barattolo; cresce quando vendi', (fa, k) => {
    const io = fa();
    const { p, g } = gioca(io, []);
    expect(g.campo.map((x) => [x.carta, x.attacco])).toEqual([['Megera Apprendista', k], ['Barattolo Saltellante', k]]);
    // Giocando una dorata si sceglie prima il premio.
    if (g.scelta) mossa(p, { tipo: 'scegli', opzione: 0 });
    mossa(p, { tipo: 'vendi', posto: 1 });
    expect(n(io)).toEqual([2 * k, 3 * k]);
  });
  provate.add('Barattolo Saltellante');
  carta('Rana da Pentolone', 'venduta, lascia un premio', (fa, k) => {
    const a = muta(1, 1);
    vendi([fa(), a], 0);
    expect(n(a)).toEqual([1 + k, 1 + 2 * k]);
  });
  carta('Serpe di Stagno', 'ha Veleno', (fa) => expect(fa().veleno).toBe(true));
  carta('Comare del Fango', 'aiuta un’altra Megera', (fa, k) => {
    const m = c('Serpe di Stagno');
    const altro = muta(1, 1);
    vendi([fa(), m, altro, muta(1, 1)], 3);
    expect([n(m), n(altro)]).toEqual([[1 + k, 2 + k], [1, 1]]);
  });
  carta('Vecchia del Calderotto', 'cresce a ogni vendita', (fa, k) => {
    const io = fa();
    vendi([io, muta(1, 1)], 1);
    expect(n(io)).toEqual([5 * k, 5 * k]);
  });
  carta('Megera degli Spilli', 'Commiato: Veleno', (fa, k) => {
    const e = muore(fa(), [muta(1, 9), muta(1, 9), muta(1, 9)]);
    expect(di(e, 'parola').filter((x) => x.parola === 'veleno')).toHaveLength(k);
  });
  carta('Tessitrice di Malocchi', 'le altre Megere crescono', (fa, k) => {
    const m = c('Serpe di Stagno');
    vendi([fa(), m, muta(1, 1)], 2);
    expect(n(m)).toEqual([1 + k, 2 + k]);
  });
  carta('Mamma Melma', 'Veleno alle vicine', (fa, k) => {
    const [a, b] = [muta(1, 9), muta(1, 9)];
    const e = inizio([a, fa(), b]);
    expect(di(e, 'parola').map((x) => x.id)).toEqual([a.id, b.id]);
    expect(di(e, 'modifica').map((x) => x.attacco)).toEqual(k === 2 ? [4, 4] : []);
  });
  carta('Gran Madre della Palude', 'solo la prima vendita del turno', (fa, k) => {
    const a = muta(1, 1);
    const { p } = vendi([fa(), a, muta(1, 1), muta(1, 1)], 2);
    mossa(p, { tipo: 'vendi', posto: 2 });
    expect(n(a)).toEqual([1 + 3 * k, 1 + 3 * k]);
  });
});

describe('Vermi di Brace', () => {
  carta('Larva Ardente', 'Commiato: brucia due nemiche', (fa, k) => {
    const e = muore(fa(), [], muri(3, 999, 1));
    const primi = di(e, 'danno').filter((x) => x.quanto === k);
    expect(primi.length).toBeGreaterThanOrEqual(2);
  });
  carta('Verme Scavatore', 'Inizio scontro: un morso', (fa, k) => {
    const m = muta(0, 99);
    expect(danni([fa()], [m])).toEqual([[m.id, k]]);
  });
  carta('Bruco di Lava', 'Commiato: brucia tutti', (fa, k) => {
    const nemici = muri(3, 999, 1);
    const e = muore(fa(), [], nemici);
    for (const x of nemici) expect(di(e, 'danno').some((d) => d.id === x.id && d.quanto === k)).toBe(true);
  });
  carta('Nido di Cenere', 'Commiato: due Vermetti', (fa, k) => {
    expect(di(muore(fa()), 'evoca').map((x) => [x.creatura.carta, ...n(x.creatura)])).toEqual([['Vermetto', k, k], ['Vermetto', k, k]]);
  });
  carta('Vermetto', 'Commiato: un morso', (fa, k) => {
    const m = muta(1, 999);
    expect(di(muore(fa(), [], [m]), 'danno').some((d) => d.id === m.id && d.quanto === k)).toBe(true);
  });
  carta('Sputabrace', 'colpisce i due estremi', (fa, k) => {
    const nemici = muri(3);
    expect(danni([fa()], nemici)).toEqual([[nemici[0]!.id, 2 * k], [nemici[2]!.id, 2 * k]]);
    const uno = muta(0, 99);
    expect(danni([fa()], [uno])).toEqual([[uno.id, 2 * k]]);
  });
  carta('Verme Ingordo', 'cresce se muore un Verme', (fa, k) => {
    const io = fa();
    const e = muore(c('Verme Scavatore'), [io]);
    expect(di(e, 'modifica').some((x) => x.id === io.id && x.attacco === 2 * k && x.salute === 2 * k)).toBe(true);
  });
  carta('Serpente di Brace', 'brucia tutte le nemiche', (fa, k) => {
    expect(danni([fa()], muri(3)).map((x) => x[1])).toEqual([k, k, k]);
  });
  carta('Madre Covatrice', 'ogni Verme caduto si paga', (fa, k) => {
    const m = muta(1, 999);
    const e = muore(c('Verme Ingordo'), [fa()], [m]);
    expect(di(e, 'danno').some((d) => d.id === m.id && d.quanto === 2 * k)).toBe(true);
  });
  carta('Il Verme sotto il Focolare', 'brucia arrivando e andando', (fa, k) => {
    const nemici = muri(2, 999, 1);
    expect(danni([fa()], nemici).map((x) => x[1])).toEqual([3 * k, 3 * k]);
    expect(di(muore(fa(), [], muri(2, 999, 1)), 'danno').filter((d) => d.quanto === 3 * k).length).toBe(4);
  });
});

it('ogni creatura e gettone delle sei fazioni nuove ha la sua prova', () => {
  const nuove = [...CARTE.creature, ...CARTE.gettoni].filter((x) => NUOVE.includes(x.fazione));
  expect(nuove.map((x) => x.nome).filter((x) => !provate.has(x))).toEqual([]);
});

describe('gli eroi nuovi', () => {
  const come = (eroe: string, campo: Creatura[], nemici: Creatura[] = [muta(0, 99)]) =>
    primaDelPrimoAttacco(lotta(lato(campo, { eroe }), nemici).eventi);

  it('Gruna: la creatura più a destra ottiene Doppio attacco', () => {
    const b = muta(1, 9);
    expect(di(come('gruna', [muta(1, 9), b]), 'parola')).toMatchObject([{ id: b.id, parola: 'doppio' }]);
  });
  it('Sibilla: armatura al gelo', () => {
    expect(alFineTurno([], { gelo: true, eroe: 'sibilla' })).toBe(2);
    expect(alFineTurno([], { eroe: 'sibilla' })).toBe(0);
  });
  it('Ferrante: con 4 creature o meno, tutte +2/+2', () => {
    expect(di(come('ferrante', muri(2, 9, 1)), 'modifica').map((x) => [x.attacco, x.salute])).toEqual([[2, 2], [2, 2]]);
    expect(di(come('ferrante', muri(5, 9, 1)), 'modifica')).toEqual([]);
  });
  it('Orsolo: salute e Provocazione a una creatura scelta', () => {
    const a = muta(1, 1);
    const { p, g } = gioco([a], 'orsolo');
    g.monete = 1;
    mossa(p, { tipo: 'potere', bersaglio: 0 });
    expect([a.salute, a.provocazione, g.monete]).toEqual([3, true, 0]);
  });
  it('Zia Malerba: premio solo alla prima vendita', () => {
    const a = muta(1, 1);
    const { p } = vendi([a, muta(1, 1), muta(1, 1)], 1, 'malerba');
    const dopo = n(a)[0]! + n(a)[1]!;
    mossa(p, { tipo: 'vendi', posto: 1 });
    expect(a.attacco + a.salute).toBe(dopo);
    expect(dopo).toBeGreaterThanOrEqual(2);
  });
  it('Mastro Cenerino: due scintille', () => {
    expect(di(come('cenerino', [muta(1, 9)], muri(3)), 'danno').map((x) => x.quanto)).toEqual([1, 1]);
  });
  it('Fra Baratto: armatura per monete, finché ne ha', () => {
    const { p, g } = gioco([], 'baratto');
    g.armatura = 4;
    mossa(p, { tipo: 'potere' });
    expect([g.armatura, g.monete]).toEqual([1, 1]);
    g.potereUsato = false;
    expect(mosseValide(p, 0).some((m) => m.tipo === 'potere')).toBe(false);
  });
  it('Agata: giocare una dorata fa crescere tutte', () => {
    const a = muta(1, 1);
    gioca(oro('Sassolino'), [a], 1, 'agata');
    expect(n(a)).toEqual([4, 4]);
  });
});

describe('le fazioni di una partita', () => {
  it('sono 5, sempre le stesse per lo stesso numero, e cambiano da partita a partita', () => {
    const viste = new Set<string>();
    for (let seme = 0; seme < 200; seme++) {
      const f = fazioniDellaPartita(seme);
      expect(f).toHaveLength(5);
      expect(fazioniDellaPartita(seme)).toEqual(f);
      f.forEach((x) => viste.add(x));
    }
    expect(viste.size).toBe(10);
  });
  it('in riserva ci sono solo quelle e gli Avventori; gli eroi di fazione seguono la fazione', () => {
    for (let seme = 0; seme < 50; seme++) {
      const { partita } = nuovaPartita({ seme });
      expect(Object.keys(partita.riserva)).toHaveLength(49);
      for (const nome of Object.keys(partita.riserva)) expect([...partita.fazioni, 'avventori']).toContain(fazione(nome));
      const possibili = eroiPossibili(partita.fazioni);
      expect(possibili.length).toBeGreaterThanOrEqual(10);
      for (const g of partita.giocatori) expect(possibili).toContain(g.eroe);
    }
  });
});
