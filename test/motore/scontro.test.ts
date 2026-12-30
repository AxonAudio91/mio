import { describe, expect, it } from 'vitest';
import { EFFETTI } from '../../src/motore/effetti';
import type { Creatura, EventoScontro } from '../../src/motore/tipi';
import { c, di, lato, lotta, muta, oro, primaDelPrimoAttacco } from './aiuti';

describe('chi attacca e chi viene colpito', () => {
  it('attacca per primo chi ha più creature', () => {
    for (let seme = 0; seme < 20; seme++) {
      const e = lotta([muta(1, 1)], [muta(1, 1), muta(1, 1)], seme).eventi;
      expect(di(e, 'inizio')[0]!.primo).toBe(1);
      expect(di(e, 'attacco')[0]!.lato).toBe(1);
    }
  });

  it('a parità di creature si sorteggia', () => {
    const primi = new Set(Array.from({ length: 40 }, (_, s) => di(lotta([muta(1, 1)], [muta(1, 1)], s).eventi, 'inizio')[0]!.primo));
    expect(primi.size).toBe(2);
  });

  it('i lati si alternano e le creature attaccano da sinistra a destra, poi ricominciano', () => {
    const a = [muta(1, 50), muta(1, 50)];
    const b = [muta(1, 50)];
    const attacchi = di(lotta(a, b).eventi, 'attacco').slice(0, 6);
    expect(attacchi.map((x) => x.lato)).toEqual([0, 1, 0, 1, 0, 1]);
    expect(attacchi.filter((x) => x.lato === 0).map((x) => x.da)).toEqual([a[0]!.id, a[1]!.id, a[0]!.id]);
  });

  it('salta chi ha 0 attacco, ma può colpirlo', () => {
    const zero = muta(0, 3);
    const forte = muta(1, 9);
    const e = lotta([zero, forte], [muta(0, 3)]).eventi;
    expect(di(e, 'attacco').every((x) => x.da === forte.id)).toBe(true);
    expect(di(e, 'fine')[0]!.vincitore).toBe(0);
  });

  it('Provocazione: si attacca solo chi ce l’ha', () => {
    for (let seme = 0; seme < 30; seme++) {
      const guardia = muta(0, 2, { provocazione: true });
      const e = lotta([muta(1, 9)], [muta(0, 5), guardia, muta(0, 5)], seme).eventi;
      expect(di(e, 'attacco')[0]!.bersaglio).toBe(guardia.id);
    }
  });

  it('senza Provocazione il bersaglio è a caso', () => {
    const b = [muta(0, 9), muta(0, 9), muta(0, 9)];
    const colpiti = new Set(Array.from({ length: 60 }, (_, s) => di(lotta([muta(1, 9)], b, s).eventi, 'attacco')[0]!.bersaglio));
    expect(colpiti.size).toBe(3);
  });

  it('attaccante e bersaglio si fanno danno insieme', () => {
    const r = lotta([muta(5, 3)], [muta(4, 5)]);
    expect(r.motivo).toBe('nessuno');
    expect(r.vincitore).toBeNull();
  });

  it('lo scontro lavora su copie', () => {
    const a = [muta(5, 3)];
    lotta(a, [muta(4, 9)]);
    expect(a[0]!.salute).toBe(3);
  });
});

describe('parole chiave', () => {
  it('Scudo annulla il primo danno e sparisce; un danno di 0 non lo toglie', () => {
    const s = muta(0, 1, { scudo: true });
    const e = lotta([s], [muta(3, 3)]).eventi;
    expect(di(e, 'scudoPerso')).toHaveLength(1);
    expect(di(e, 'attacco')).toHaveLength(2);
    const zero = lotta([muta(3, 3)], [muta(0, 9, { scudo: true })]).eventi;
    expect(di(zero, 'scudoPerso')).toHaveLength(1); // solo quello di chi viene colpito davvero
  });

  it('Veleno distrugge una sola volta per scontro', () => {
    const veleno = muta(1, 100, { veleno: true });
    const r = lotta([veleno], [muta(1, 50), muta(1, 50)]);
    expect(di(r.eventi, 'veleno')).toHaveLength(1);
    expect(r.vincitore).toBe(0);
  });

  it('Veleno vale anche difendendosi', () => {
    const veleno = muta(1, 100, { veleno: true });
    const r = lotta([muta(1, 50), muta(1, 50)], [veleno]);
    expect(di(r.eventi, 'veleno')[0]!.da).toBe(veleno.id);
  });

  it('Veleno fermato da uno Scudo resta', () => {
    const veleno = muta(1, 100, { veleno: true });
    const e = lotta([veleno], [muta(0, 50, { scudo: true })]).eventi;
    expect(di(e, 'scudoPerso')).toHaveLength(1);
    expect(di(e, 'veleno')).toHaveLength(1);
    expect(di(e, 'attacco')).toHaveLength(2);
  });

  it('Doppio attacco: due colpi di fila', () => {
    const d = muta(1, 50, { doppio: true });
    const e = di(lotta([d, muta(0, 1)], [muta(0, 50)]).eventi, 'attacco');
    expect(e.slice(0, 3).map((x) => x.da)).toEqual([d.id, d.id, d.id]);
  });

  it('Doppio attacco: niente secondo colpo se muore al primo', () => {
    const d = muta(1, 1, { doppio: true });
    expect(di(lotta([d, muta(0, 1)], [muta(5, 50)]).eventi, 'attacco').filter((x) => x.da === d.id)).toHaveLength(1);
  });

  it('Rinascita: torna una volta con 1 salute, attacco base e senza bonus', () => {
    const candela = c('Candelina Coraggiosa', { attacco: 7, salute: 1 });
    const e = lotta([candela], [muta(1, 50)]).eventi;
    const r = di(e, 'rinascita');
    expect(r).toHaveLength(1);
    expect(r[0]!.creatura).toMatchObject({ attacco: 1, salute: 1, rinascita: false });
  });

  it('Rinascita: tornano le parole chiave stampate e l’attacco dorato è doppio', () => {
    const falena = c('Falena di Vetro', { rinascita: true, scudo: false, salute: 1 });
    expect(di(lotta([falena], [muta(1, 50)]).eventi, 'rinascita')[0]!.creatura.scudo).toBe(true);
    const d = oro('Candelina Coraggiosa', { salute: 1 });
    expect(di(lotta([d], [muta(1, 50)]).eventi, 'rinascita')[0]!.creatura.attacco).toBe(2);
  });
});

describe('morti, Commiato e posti', () => {
  it('chi muore insieme muore tutto insieme, prima il lato di turno', () => {
    const a = muta(5, 1);
    const b = muta(5, 1);
    const e = lotta([a, muta(0, 1)], [b]).eventi;
    expect(di(e, 'morte').map((x) => x.id)).toEqual([a.id, b.id]);
  });

  it('il Commiato si risolve prima della Rinascita e chi rinasce va a destra degli evocati', () => {
    const p = c('Pagnotta Scappata', { rinascita: true });
    const dopo = muta(0, 9);
    const e = lotta([p, dopo], [muta(5, 50)]).eventi;
    const ev = di(e, 'evoca')[0]!;
    const rin = di(e, 'rinascita')[0]!;
    expect(e.indexOf(ev)).toBeLessThan(e.indexOf(rin));
    expect([ev.posto, rin.posto]).toEqual([1, 2]);
  });

  it('le evocate compaiono nel posto della morta, da sinistra a destra', () => {
    const cesto = c('Cesto di Panini', { salute: 1, provocazione: true });
    const e = lotta([muta(0, 9), cesto, muta(0, 9)], [muta(5, 50)]).eventi;
    expect(di(e, 'evoca').map((x) => x.posto)).toEqual([2, 3]);
  });

  it('senza posto libero l’evocata non compare e la Rinascita non avviene', () => {
    const torta = c('Torta a Sorpresa', { salute: 1, provocazione: true, rinascita: true });
    const sei = Array.from({ length: 6 }, () => muta(0, 99));
    const e = lotta([torta, ...sei], [muta(1, 999)]).eventi;
    expect(di(e, 'evoca')).toHaveLength(1);
    expect(di(e, 'rinascita')).toHaveLength(0);
  });

  it('chi muore per un Commiato forma una nuova ondata, in fondo alla coda', () => {
    // La Teiera di A muore e il suo Commiato uccide il Furetto di B, il cui Commiato viene dopo.
    const teiera = c('Teiera Borbottona', { attacco: 0, salute: 1, provocazione: true });
    const furetto = c('Furetto Borsaiolo', { attacco: 0, salute: 2 });
    const r = lotta([teiera, muta(0, 9), muta(0, 9)], [furetto, muta(1, 9, { provocazione: false })]);
    const colpito = di(r.eventi, 'danno').filter((x) => x.id === furetto.id);
    expect(colpito).toHaveLength(1);
    expect(di(r.eventi, 'effetto').map((x) => x.id)).toEqual([teiera.id, furetto.id]);
    expect(r.monete).toEqual([0, 1]);
  });

  it('gli effetti in coda di chi muore prima del suo turno si annullano', () => {
    // La Gazza nemica ruba per prima; il Drago uccide il Cucchiaino prima che tocchi a lui.
    const cucchiaino = c('Cucchiaino Audace', { salute: 3 });
    const e = lotta([c('Drago da Salotto'), muta(0, 1), muta(0, 1)], [cucchiaino, c('Pagnotta Scappata')]).eventi;
    expect(di(e, 'effetto').some((x) => x.id === cucchiaino.id)).toBe(false);
  });
});

describe('effetti che scattano insieme', () => {
  const nomi = (eventi: EventoScontro[]) => di(eventi, 'effetto').map((x) => x.id);

  it('inizio scontro: eroe del primo lato, eroe dell’altro, creature del primo, creature dell’altro', () => {
    const a1 = c('Cucchiaino Audace');
    const a2 = c('Cucchiaino Audace');
    const b1 = c('Cucchiaino Audace');
    const e = lotta(
      lato([a1, a2], { eroe: 'grufolo', livello: 2 }),
      lato([b1], { giocatore: 1, eroe: 'grufolo', livello: 3 }),
    ).eventi;
    expect(di(primaDelPrimoAttacco(e), 'effetto').map((x) => [x.lato, x.id])).toEqual([
      [0, null],
      [1, null],
      [0, a1.id],
      [0, a2.id],
      [1, b1.id],
    ]);
  });

  it('dentro un lato, da sinistra a destra', () => {
    const fila = [c('Gazza Ladruncola'), c('Gazza Ladruncola'), c('Gazza Ladruncola')];
    expect(nomi(primaDelPrimoAttacco(lotta(fila, [muta(9, 99)]).eventi))).toEqual(fila.map((x) => x.id));
  });

  it('i Commiati insieme: prima il lato di turno', () => {
    const a = c('Furetto Borsaiolo');
    const b = c('Furetto Borsaiolo');
    const e = lotta([a, muta(0, 1)], [b]).eventi;
    expect(nomi(e)).toEqual([a.id, b.id]);
    expect(lotta([a, muta(0, 1)], [b]).monete).toEqual([1, 1]);
  });
});

describe('quando lo scontro finisce', () => {
  it('pareggio se nessuno ha attacco', () => {
    expect(lotta([muta(0, 1)], [muta(0, 1)])).toMatchObject({ vincitore: null, motivo: 'senzaAttacco' });
  });

  it('campi vuoti: chi ha creature vince, due campi vuoti pareggiano', () => {
    expect(lotta([muta(0, 1)], []).vincitore).toBe(0);
    expect(lotta([], []).motivo).toBe('nessuno');
  });

  it('dopo 200 attacchi è pareggio', () => {
    const r = lotta([muta(1, 9999)], [muta(1, 9999)]);
    expect(r.motivo).toBe('troppiAttacchi');
    expect(di(r.eventi, 'attacco')).toHaveLength(200);
  });

  it('una catena senza fine viene interrotta', () => {
    // Carta finta: muore appena nata e il suo Commiato ne evoca un’altra.
    const effetti = {
      ...EFFETTI,
      Briciola: { commiato: (a: Parameters<NonNullable<(typeof EFFETTI)[string]['commiato']>>[0], io: Creatura) => void a.evoca(io, 'Briciola', { salute: 0 }) },
    };
    const r = lotta([c('Briciola', { salute: 0 })], [muta(1, 1)], 1, { effetti });
    expect(r.motivo).toBe('catena');
    expect(r.vincitore).toBeNull();
    expect(di(r.eventi, 'fine')).toHaveLength(1);
    expect(r.eventi.length).toBeLessThan(20000);
  });
});

describe('elenco degli eventi', () => {
  it('rifacendo gli eventi si ottiene il campo finale', () => {
    const nomi = ['Sua Maestà la Credenza', 'Gran Calderone', 'Campanaro di Ottone', 'Falena di Vetro', 'Candelina Coraggiosa', 'Re dei Borsaioli', 'Faro Errante'];
    const altri = ['Drago da Salotto', 'Lampionaio Gigante', 'Torta a Sorpresa', 'Paiolo Vagante', 'Teiera Borbottona', 'Formaggio Stagionato', 'Guardiana di Ghisa'];
    for (let seme = 0; seme < 60; seme++) {
      const r = lotta(nomi.map((n) => c(n)), altri.map((n) => c(n)), seme);
      const inizio = di(r.eventi, 'inizio')[0]!;
      const campi = structuredClone(inizio.campi);
      const trova = (id: number) => campi.flat().find((x) => x.id === id)!;
      for (const e of r.eventi) {
        if (e.tipo === 'danno') trova(e.id).salute = e.salute;
        if (e.tipo === 'modifica') Object.assign(trova(e.id), { attacco: e.nuovoAttacco, salute: e.nuovaSalute });
        if (e.tipo === 'scudo') trova(e.id).scudo = true;
        if (e.tipo === 'scudoPerso') trova(e.id).scudo = false;
        if (e.tipo === 'veleno') trova(e.da).veleno = false;
        if (e.tipo === 'evoca' || e.tipo === 'rinascita') campi[e.lato].splice(e.posto, 0, structuredClone(e.creatura));
        if (e.tipo === 'esce') for (const f of campi) if (f.some((x) => x.id === e.id)) f.splice(f.findIndex((x) => x.id === e.id), 1);
      }
      expect(campi, `seme ${seme}`).toEqual(r.campi);
    }
  });

  it('stesso seme, stesso scontro', () => {
    const a = [c('Teiera Borbottona'), c('Gazza Ladruncola'), c('Cesto di Panini')];
    const b = [c('Drago da Salotto'), c('Candelina Coraggiosa')];
    const strip = (s: number) => JSON.stringify(lotta(a, b, s).eventi.map((e) => e.tipo));
    expect(strip(5)).toBe(strip(5));
  });
});
