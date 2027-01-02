// Le regole della stanza, con un orologio finto: inviti, turni, chi si scollega e rientra, resa.
import { describe, expect, it } from 'vitest';
import * as S from '../../server/src/stanza';
import { mosseValide } from '../../src/motore/indice';

const NOMI = ['Ada', 'Bea', 'Ciro', 'Dino', 'Elsa', 'Fede', 'Gino', 'Ivo'];
const chi = (i: number) => ({ id: `p${i}`, nome: NOMI[i]! });

/** Una partita già cominciata con `n` persone, tutte presenti. */
function iniziata(n: number, seme = 5) {
  const s = S.nuovaStanza('x', chi(0), 'normale', 0);
  for (let i = 1; i < n; i++) {
    expect(S.invita(s, 'p0', `p${i}`, 0)).toBeNull();
    expect(S.entra(s, chi(i), 0)).toBeNull();
  }
  expect(S.inizia(s, 'p0', seme, 0)).toBeNull();
  const presenti = new Set(s.persone.map((p) => p.id));
  s.persone.forEach((p, i) => expect(S.scegliEroe(s, p.id, s.offerte[i]![0]!)).toBeNull());
  S.avanza(s, presenti, 1000);
  expect(s.fase).toBe('gioco');
  return { s, presenti };
}
const turno = (s: S.Stanza) => s.gara!.partita.turno;
const io = (s: S.Stanza, i: number) => s.gara!.partita.giocatori[i]!;
const finito = (s: S.Stanza, id: string, presenti: Set<string>, ora: number) => S.mossa(s, id, turno(s), { tipo: 'finito' }, presenti, ora);
/** Compra la prima creatura in vendita. */
const compra = (s: S.Stanza, id: string, presenti: Set<string>, ora: number) =>
  S.mossa(s, id, turno(s), mosseValide(s.gara!.partita, S.postoDi(s, id)).find((m) => m.tipo === 'compra'), presenti, ora);
/** Tutti i presenti guardano lo scontro, così il conto parte. */
const guardato = (s: S.Stanza, presenti: Set<string>, ora: number) => presenti.forEach((id) => S.visto(s, id, turno(s), presenti, ora));

describe('stanza', () => {
  it('entra solo chi è invitato, al massimo 8, e decide solo chi l’ha creata', () => {
    const s = S.nuovaStanza('x', chi(0), 'difficile', 0);
    expect(S.entra(s, chi(1), 0)).toMatch('invito');
    expect(S.invita(s, 'p1', 'p2', 0)).toBeTruthy();
    for (let i = 1; i < 8; i++) {
      S.invita(s, 'p0', `p${i}`, 0);
      expect(S.entra(s, chi(i), 0)).toBeNull();
    }
    expect(S.invita(s, 'p0', 'p9', 0)).toMatch('piena');
    expect(S.inizia(s, 'p1', 1, 0)).toBeTruthy();
    expect(S.inizia(s, 'p0', 1, 0)).toBeNull();
    // In 8 ognuno ha un eroe solo, tutti diversi: si parte subito.
    expect(new Set(s.offerte.flat()).size).toBe(8);
    S.avanza(s, new Set(), 1);
    expect(s.fase).toBe('gioco');
  });

  it('gli eroi offerti calano con le persone e non si ripetono', () => {
    expect([1, 2, 3, 4, 5, 8].map((p) => S.quantiEroi(p, 13))).toEqual([4, 4, 4, 3, 2, 1]);
  });

  it('se esce chi ha creato la stanza prima dell’inizio, passa a un altro', () => {
    const s = S.nuovaStanza('x', chi(0), 'normale', 0);
    S.invita(s, 'p0', 'p1', 0);
    S.entra(s, chi(1), 0);
    S.lasciaAttesa(s, 'p0');
    expect(s.capo).toBe('p1');
  });

  it('chi non sceglie l’eroe ne riceve uno allo scadere', () => {
    const s = S.nuovaStanza('x', chi(0), 'normale', 0);
    S.inizia(s, 'p0', 3, 0);
    S.avanza(s, new Set(['p0']), S.TEMPO_EROI - 1);
    expect(s.fase).toBe('eroi');
    S.avanza(s, new Set(['p0']), S.TEMPO_EROI);
    expect(s.fase).toBe('gioco');
    expect(s.offerte[0]).toContain(io(s, 0).eroe);
  });

  it('il turno si chiude quando tutti hanno finito, o allo scadere del tempo', () => {
    const { s, presenti } = iniziata(2);
    finito(s, 'p0', presenti, 2000);
    expect(turno(s)).toBe(1);
    finito(s, 'p1', presenti, 3000);
    expect(turno(s)).toBe(2);
    // Prima che abbiano guardato lo scontro il conto non parte.
    expect(s.conto).toBe(false);
    guardato(s, presenti, 10_000);
    expect(s.conto).toBe(true);
    expect(s.scadenza).toBe(10_000 + 45_000);
    S.avanza(s, presenti, s.scadenza - 1);
    expect(turno(s)).toBe(2);
    S.avanza(s, presenti, s.scadenza);
    expect(turno(s)).toBe(3);
  });

  it('se qualcuno non guarda lo scontro, il conto parte comunque', () => {
    const { s, presenti } = iniziata(2);
    finito(s, 'p0', presenti, 2000);
    finito(s, 'p1', presenti, 2000);
    S.avanza(s, presenti, 2000 + S.TEMPO_SCONTRO);
    expect(s.conto).toBe(true);
  });

  it('chi si scollega: per quel turno la squadra resta, poi gioca il computer; se torna riprende', () => {
    const { s, presenti } = iniziata(2);
    finito(s, 'p0', presenti, 2000);
    finito(s, 'p1', presenti, 2000);
    guardato(s, presenti, 3000);
    const solo = new Set(['p0']);
    const prima = JSON.stringify([io(s, 1).campo, io(s, 1).mano, io(s, 1).livello]);
    finito(s, 'p0', solo, 4000);
    S.presenza(s, solo, 4000);
    // Appena caduto non si chiude subito.
    expect(turno(s)).toBe(2);
    S.avanza(s, solo, 4000 + S.PAZIENZA);
    expect(turno(s)).toBe(3);
    expect(JSON.stringify([io(s, 1).campo, io(s, 1).mano, io(s, 1).livello])).toBe(prima);
    // Turno 3: al suo posto gioca il computer, alla chiusura.
    guardato(s, solo, 20_000);
    finito(s, 'p0', solo, 21_000);
    expect(turno(s)).toBe(4);
    expect(io(s, 1).campo.length + io(s, 1).mano.length + io(s, 1).livello).toBeGreaterThan(1);
    // Torna e decide lui.
    expect(s.gara!.assenteDal[1]).toBe(2);
    S.presenza(s, presenti, 22_000);
    expect(s.gara!.assenteDal[1]).toBeNull();
    expect(io(s, 1).finito).toBe(false);
    expect('eventi' in finito(s, 'p1', presenti, 23_000)).toBe(true);
    expect(turno(s)).toBe(4);
  });

  it('chi rientra nello stesso turno trova tutto com’era', () => {
    const { s, presenti } = iniziata(2);
    compra(s, 'p1', presenti, 2000);
    const mano = JSON.stringify(io(s, 1).mano);
    S.presenza(s, new Set(['p0']), 2500);
    S.presenza(s, presenti, 4000);
    expect(JSON.stringify(io(s, 1).mano)).toBe(mano);
    expect(s.gara!.assenteDal[1]).toBeNull();
  });

  it('una mossa non valida, di un altro turno o inventata non cambia nulla', () => {
    const { s, presenti } = iniziata(2);
    const prima = JSON.stringify(s);
    for (const m of [{ tipo: 'potenzia' }, { tipo: 'compra', posto: 99 }, { tipo: 'finito', extra: 1 }, null, 'finito'])
      expect(S.mossa(s, 'p0', 1, m, presenti, 2000)).toHaveProperty('errore');
    expect(S.mossa(s, 'p0', 2, { tipo: 'finito' }, presenti, 2000)).toHaveProperty('errore');
    expect(S.mossa(s, 'estraneo', 1, { tipo: 'finito' }, presenti, 2000)).toHaveProperty('errore');
    expect(JSON.stringify(s)).toBe(prima);
  });

  it('ognuno vede solo le proprie carte', () => {
    const { s, presenti } = iniziata(3);
    compra(s, 'p1', presenti, 2000);
    const t = S.perTavolo(s, 'p0', presenti, 2000);
    const testo = JSON.stringify(t);
    expect(t.vista.io.indice).toBe(0);
    for (const g of t.vista.giocatori) expect(Object.keys(g)).not.toContain('mano');
    expect(testo).not.toContain('"riserva"');
    expect(testo).not.toContain('"seme"');
    expect(testo).not.toContain('"caso"');
    expect(t.vista.giocatori.slice(0, 3).map((g) => g.nome)).toEqual(['Ada', 'Bea', 'Ciro']);
  });

  it('chi si arrende guarda; la partita continua per gli altri', () => {
    const { s, presenti } = iniziata(2);
    const eventi = S.resa(s, 'p0', presenti, 2000);
    expect(eventi.some((e) => e.tipo === 'eliminato')).toBe(true);
    expect(io(s, 0).piazzamento).toBe(8);
    expect(s.gara!.uscite[0]).toEqual({ turno: 1, arreso: true });
    expect(s.fase).toBe('gioco');
    expect(S.perTavolo(s, 'p0', presenti, 2000).mosse).toEqual([]);
    finito(s, 'p1', presenti, 3000);
    expect(turno(s)).toBe(2);
  });

  it('partite intere fino alla fine, con chi va e viene', () => {
    for (const [n, seme] of [
      [1, 11],
      [2, 12],
      [5, 13],
      [8, 14],
    ] as const) {
      const { s, presenti } = iniziata(n, seme);
      let ora = 2000;
      for (let giro = 0; s.fase === 'gioco' && giro < 2000; giro++) {
        // Ogni tanto qualcuno sparisce e poi torna.
        const qui = new Set([...presenti].filter((_, i) => (giro + i * 3) % 7 !== 0));
        for (const id of qui) {
          const i = S.postoDi(s, id);
          if (s.fase !== 'gioco' || !io(s, i).vivo || io(s, i).finito) continue;
          if (mosseValide(s.gara!.partita, i).some((m) => m.tipo === 'compra')) compra(s, id, qui, ora);
          if (s.fase === 'gioco' && !io(s, i).finito && io(s, i).vivo && !io(s, i).scelta && giro % 2) finito(s, id, qui, ora);
        }
        ora = S.prossimaSveglia(s, ora);
        S.avanza(s, qui, ora);
        // Tutto lo stato si può scrivere e rileggere.
        Object.assign(s, JSON.parse(JSON.stringify(s)));
      }
      expect(s.fase, `${n} persone`).toBe('finita');
      const posti = s.gara!.partita.giocatori.map((g) => g.piazzamento).sort((a, b) => a! - b!);
      expect(posti).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    }
  });

  it('se nessuno è più in gara e nessuno guarda, la partita si chiude subito', () => {
    const { s, presenti } = iniziata(1);
    S.presenza(s, new Set(), 1500);
    S.resa(s, 'p0', new Set(), 2000);
    expect(presenti.size).toBe(1);
    expect(s.fase).toBe('finita');
  });
});

describe('stanza senza più persone in gara', () => {
  it('chi resta a guardare vede la partita arrivare al vincitore', () => {
    for (const n of [1, 2, 3]) {
      const { s, presenti } = iniziata(n);
      let ora = 2000;
      for (let i = 0; i < n; i++) S.resa(s, `p${i}`, presenti, ora++);
      for (let passi = 0; passi < 200 && s.fase === 'gioco'; passi++) {
        ora = S.prossimaSveglia(s, ora);
        S.avanza(s, presenti, ora);
      }
      expect(s.fase).toBe('finita');
    }
  });
});

describe('stanza: chi è ancora in gara se n’è andato', () => {
  it('chi guarda vede turni veloci; chi rientra riavrà il tempo intero', () => {
    const { s } = iniziata(3);
    const guarda = new Set(['p1', 'p2']);
    S.resa(s, 'p1', guarda, 2000);
    S.resa(s, 'p2', guarda, 2001);
    let ora = 2002;
    while (turno(s) < 3) S.avanza(s, guarda, (ora = S.prossimaSveglia(s, ora)));
    expect(s.scadenza - ora).toBe(S.TURNO_VELOCE);
    S.avanza(s, new Set(['p0', 'p1']), ora + 1000);
    expect(s.scadenza - ora - 1000).toBeGreaterThan(30_000);
  });
});
