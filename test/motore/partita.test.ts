import { describe, expect, it } from 'vitest';
import { CREATURE, fazione } from '../../src/motore/carte';
import { giocaPartita } from '../../src/motore/bot/indice';
import { abbina, FANTASMA, muovi, nuovaPartita } from '../../src/motore/partita';
import { COPIE, limiteDanni, MAX_TURNI } from '../../src/motore/regole';
import { dannoDi } from '../../src/motore/scontro';
import type { Partita } from '../../src/motore/tipi';
import { eventiPer, vista } from '../../src/motore/vista';
import { c, finisciTurno, muta, oro, tavolo } from './aiuti';

/** Le copie di ogni creatura non si creano e non spariscono. */
function riservaTorna(p: Partita) {
  const conta = { ...p.riserva };
  const piu = (n: string, k = 1) => (n in conta ? (conta[n]! += k) : 0);
  for (const g of p.giocatori) {
    for (const n of g.taverna) if (n) piu(n);
    for (const n of g.scelta?.opzioni ?? []) piu(n);
    for (const x of g.campo) piu(x.carta, x.copie);
    for (const x of g.mano) if (x.tipo === 'creatura') piu(x.creatura.carta, x.creatura.copie);
  }
  for (const [nome, def] of CREATURE) if (nome in p.riserva) expect(conta[nome], nome).toBe(COPIE[def.livello]);
}

describe('danni all’eroe', () => {
  it('livello taverna più livelli dei sopravvissuti: gettoni 1, dorate il livello della carta', () => {
    expect(dannoDi(3, [c('Briciola'), oro('Gran Calderone'), c('Cesto di Panini')])).toBe(3 + 1 + 5 + 2);
  });

  it('limiti con più di 4 giocatori: 5, 10, 15; nessuno con 4 o meno', () => {
    expect([1, 3, 4, 7, 8].map((t) => limiteDanni(t, 8))).toEqual([5, 5, 10, 10, 15]);
    expect(limiteDanni(1, 4)).toBe(Infinity);
  });

  it('prima l’armatura poi la salute, con il limite applicato', () => {
    const { p, g } = tavolo('gisella');
    for (const x of p.giocatori) x.campo = x === g ? [] : [c('Gran Calderone'), c('Gran Calderone')];
    g.armatura = 2;
    finisciTurno(p);
    expect([g.armatura, g.salute]).toEqual([0, 27]);
  });
});

describe('avversari, fantasma ed eliminazioni', () => {
  it('coppie a caso senza ripetere l’avversario del giro prima', () => {
    const { p } = tavolo();
    for (let k = 0; k < 50; k++) {
      const coppie = abbina(p);
      expect(new Set(coppie.flat()).size).toBe(8);
      for (const [a, b] of coppie) {
        expect(p.giocatori[a]!.ultimoAvversario).not.toBe(b);
        p.giocatori[a]!.ultimoAvversario = b;
        p.giocatori[b]!.ultimoAvversario = a;
      }
    }
  });

  it('con un numero dispari uno affronta il fantasma, che non subisce danni', () => {
    const { p } = tavolo();
    for (const g of p.giocatori) g.campo = [muta(1, 1)];
    Object.assign(p.giocatori[7]!, { salute: 1, armatura: 0, campo: [] });
    finisciTurno(p);
    expect(p.giocatori[7]).toMatchObject({ vivo: false, piazzamento: 8 });
    expect(p.fantasma!.giocatore).toBe(7);
    p.fantasma!.campo = [muta(50, 500)];
    const eventi = finisciTurno(p);
    const scontri = eventi.flatMap((e) => (e.tipo === 'scontro' ? [e.scontro] : []));
    const f = scontri.filter((s) => s.fantasma);
    expect([scontri.length, f.length]).toEqual([4, 1]);
    expect(f[0]!.danno).toBeGreaterThan(0);
    expect(abbina(p).some(([, b]) => b === FANTASMA)).toBe(true);
  });

  it('eliminati insieme: peggio chi è sceso più in basso; se cadono tutti vince chi è sceso meno', () => {
    const { p } = tavolo();
    p.giocatori.forEach((g, k) => Object.assign(g, { salute: -k, armatura: 0 }));
    finisciTurno(p);
    expect(p.finita).toBe(true);
    expect(p.vincitore).toBe(0);
    expect(p.giocatori.map((g) => g.piazzamento)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('a partita finita non si muove più', () => {
    const { partita } = giocaPartita({ seme: 3 });
    expect(() => muovi(partita, partita.vincitore!, { tipo: 'finito' })).toThrow();
  });

  it('dopo il turno limite la partita si chiude per salute più armatura', () => {
    const { p } = tavolo();
    p.turno = MAX_TURNI;
    p.giocatori[4]!.armatura = 99;
    finisciTurno(p);
    expect([p.finita, p.vincitore]).toEqual([true, 4]);
    expect(p.giocatori.map((g) => g.piazzamento).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('servono 8 eroi diversi', () => {
    expect(() => nuovaPartita({ seme: 1, eroi: Array(8).fill('ottavia') })).toThrow();
  });
});

describe('stesso seme e stesse mosse, stesso risultato', () => {
  it('due simulazioni uguali coincidono, semi diversi no', () => {
    const a = giocaPartita({ seme: 11 });
    expect(JSON.stringify(giocaPartita({ seme: 11 }))).toBe(JSON.stringify(a));
    expect(JSON.stringify(giocaPartita({ seme: 12 }).partita)).not.toBe(JSON.stringify(a.partita));
  });

  it('rigiocando le mosse registrate si ottiene la stessa partita, anche passando da JSON', () => {
    const a = giocaPartita({ seme: 21 });
    let { partita } = nuovaPartita({ seme: 21 });
    for (const [g, m] of a.mosse) {
      muovi(partita, g, m);
      partita = JSON.parse(JSON.stringify(partita)) as Partita;
    }
    expect(partita).toEqual(a.partita);
  });
});

describe('informazioni nascoste', () => {
  it('la vista mostra le proprie carte e degli altri solo ciò che è pubblico', () => {
    const { p } = tavolo();
    p.giocatori[1]!.campo = [c('Faro Errante')];
    const v = vista(p, 0);
    expect(v.io.taverna).toEqual(p.giocatori[0]!.taverna);
    expect(Object.keys(v.giocatori[1]!).sort()).toEqual(['armatura', 'eroe', 'indice', 'livello', 'nome', 'piazzamento', 'salute', 'vivo']);
    for (const segreto of ['riserva', 'caso', 'seme']) expect(v).not.toHaveProperty(segreto);
    v.io.campo.push(muta(1, 1));
    expect(p.giocatori[0]!.campo).toHaveLength(0);
  });

  it('degli altri non arrivano né le azioni né gli scontri', () => {
    const { p } = tavolo();
    const eventi = [...muovi(p, 1, { tipo: 'compra', posto: 0 }), ...finisciTurno(p)];
    const miei = eventiPer(eventi, 0);
    expect(miei.some((e) => 'g' in e && e.g !== 0 && e.tipo !== 'dannoEroe' && e.tipo !== 'potenzia' && e.tipo !== 'eliminato')).toBe(false);
    const visti = miei.flatMap((e) => (e.tipo === 'scontro' ? [e.scontro] : []));
    expect(visti.filter((s) => s.eventi.length > 0)).toHaveLength(1);
    expect(visti.find((s) => s.eventi.length)!.giocatori).toContain(0);
  });
});

describe('partite intere', () => {
  it('150 partite finiscono senza errori, nei limiti e senza perdere copie', () => {
    for (let seme = 0; seme < 150; seme++) {
      let mosse = 0;
      const { partita } = giocaPartita({
        seme: seme + 5000,
        controlla: (p) => {
          for (const g of p.giocatori) {
            expect(g.campo.length).toBeLessThanOrEqual(7);
            expect(g.mano.length).toBeLessThanOrEqual(10);
            expect(g.monete).toBeGreaterThanOrEqual(0);
            for (const x of g.campo) expect(x.salute).toBeGreaterThan(0);
          }
          if (seme < 5 && ++mosse % 7 === 0) riservaTorna(p);
        },
      });
      riservaTorna(partita);
      expect(partita.finita).toBe(true);
      expect(partita.giocatori.map((g) => g.piazzamento).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    }
    expect(fazione('Faro Errante')).toBe('lanterne');
  }, 120_000);
});

describe('avversario noto dall’inizio del reclutamento', () => {
  it('ognuno lo vede subito, e lo scontro di fine turno è proprio quello', () => {
    for (let seme = 0; seme < 20; seme++) {
      const { partita: p } = nuovaPartita({ seme });
      for (let turno = 0; turno < 4; turno++) {
        const annunci = p.giocatori.map((g) => vista(p, g.indice).avversario!);
        annunci.forEach((a, i) => expect(annunci[a.avversario]!.avversario).toBe(i));
        const scontri = finisciTurno(p).flatMap((e) => (e.tipo === 'scontro' ? [e.scontro] : []));
        for (const s of scontri) expect(annunci[s.giocatori[0]]!.avversario).toBe(s.giocatori[1]);
      }
    }
  });

  it('non cambia durante il reclutamento, e gli altri non ricevono il mio', () => {
    const { p } = tavolo();
    const prima = vista(p, 0).avversario;
    muovi(p, 0, { tipo: 'compra', posto: 0 });
    muovi(p, 1, { tipo: 'finito' });
    expect(vista(p, 0).avversario).toEqual(prima);
    const annunci = eventiPer(finisciTurno(p), 0).filter((e) => e.tipo === 'avversario');
    expect(annunci).toHaveLength(1);
    expect(annunci[0]).toMatchObject({ g: 0, ...vista(p, 0).avversario });
  });

  it('con il fantasma si sa di chi è, e a partita finita non c’è avversario', () => {
    let fantasmi = 0;
    for (let seme = 0; seme < 20; seme++) {
      const { partita } = giocaPartita({
        seme,
        controlla: (p) => {
          for (const g of p.giocatori) {
            const a = vista(p, g.indice).avversario;
            expect(a === null).toBe(p.finita || !g.vivo);
            if (!a) continue;
            expect(p.giocatori[a.avversario]!.vivo).toBe(!a.fantasma);
            if (a.fantasma) fantasmi++;
          }
        },
      });
      expect(vista(partita, 0).avversario).toBeNull();
    }
    expect(fantasmi).toBeGreaterThan(0);
  });
});
