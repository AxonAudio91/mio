// Le partite sul server vero (avviato sul computer): collegamenti aperti, comandi, sveglia.
import { createTestHarness } from 'wrangler';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Accesso, Avviso, Comando, InvitoNuovo, Tavolo } from '../../src/online/protocollo';

const SITO = 'https://axonaudio91.github.io';
const CHIAVE = 'chiave-di-prova-lunga-abbastanza';
const server = createTestHarness({ root: process.cwd(), workers: [{ configPath: 'server/wrangler.jsonc', vars: { CHIAVE_PROPRIETARIO: CHIAVE, VERSIONE: 'v1' } }] });
let base: URL;
const aperti: WebSocket[] = [];

beforeAll(async () => {
  base = (await server.listen()).url;
});
afterAll(() => server.close());
beforeEach(async () => {
  await server.reset();
  base = (await server.listen()).url;
});
afterEach(() => aperti.splice(0).forEach((w) => w.close()));

const posta = async <T>(percorso: string, corpo: object, gettone?: string) =>
  (await (
    await fetch(new URL(percorso, base), {
      method: 'POST',
      headers: { Origin: SITO, 'Content-Type': 'application/json', ...(gettone ? { Authorization: `Bearer ${gettone}` } : {}) },
      body: JSON.stringify(corpo),
    })
  ).json()) as T;

async function giocatori(quanti: number): Promise<Accesso[]> {
  const capo = await posta<Accesso>('/proprietario', { chiave: CHIAVE, soprannome: 'Capo' });
  const tutti = [capo];
  for (let i = 1; i < quanti; i++) {
    const { invito } = await posta<InvitoNuovo>('/inviti', {}, capo.gettone);
    tutti.push(await posta<Accesso>('/entra', { invito, soprannome: `Amico ${i}` }));
  }
  return tutti;
}

function telefono(a: Accesso) {
  const indirizzo = new URL('/presenza', base);
  indirizzo.protocol = 'ws:';
  const ws = new WebSocket(indirizzo, { protocols: ['gioco', a.gettone], headers: { Origin: SITO } } as unknown as string[]);
  aperti.push(ws);
  const avvisi: Avviso[] = [];
  ws.onmessage = (e) => e.data !== 'pong' && avvisi.push(JSON.parse(String(e.data)) as Avviso);
  ws.onerror = () => {};
  const aperto = new Promise((si) => (ws.onopen = si));
  const ultimo = <T extends Avviso['tipo']>(tipo: T) => avvisi.filter((x): x is Extract<Avviso, { tipo: T }> => x.tipo === tipo).at(-1);
  return {
    id: a.io.id,
    ws,
    avvisi,
    ultimo,
    aperto,
    manda: (c: Comando) => ws.send(JSON.stringify(c)),
    tavolo: () => ultimo('tavolo')?.tavolo as Tavolo,
  };
}
type Telefono = ReturnType<typeof telefono>;

async function collegati(quanti: number) {
  const t = (await giocatori(quanti)).map(telefono);
  await Promise.all(t.map((x) => x.aperto));
  return t;
}

async function stanza(t: Telefono[]) {
  const [capo, ...altri] = t;
  capo!.manda({ tipo: 'crea', versione: 'v1', difficolta: 'normale' });
  await expect.poll(() => capo!.ultimo('attesa')).toBeTruthy();
  const id = capo!.ultimo('attesa')!.attesa.id;
  for (const a of altri) {
    capo!.manda({ tipo: 'invita', id: a.id });
    await expect.poll(() => a.ultimo('stanze')?.inviti).toEqual([{ stanza: id, da: 'Capo' }]);
    a.manda({ tipo: 'entra', versione: 'v1', stanza: id });
    await expect.poll(() => a.ultimo('attesa')).toBeTruthy();
  }
  await expect.poll(() => capo!.ultimo('attesa')!.attesa.giocatori.length).toBe(t.length);
  return id;
}

async function comincia(t: Telefono[]) {
  t[0]!.manda({ tipo: 'inizia', versione: 'v1' });
  for (const x of t) {
    await expect.poll(() => x.ultimo('eroi')).toBeTruthy();
    x.manda({ tipo: 'eroe', eroe: x.ultimo('eroi')!.scelta.offerti[0]! });
  }
  for (const x of t) await expect.poll(() => x.tavolo()?.vista.turno).toBe(1);
}

const finito = (x: Telefono, n = 1) => x.manda({ tipo: 'mossa', n, turno: x.tavolo().vista.turno, mossa: { tipo: 'finito' } });

describe('partite online', () => {
  it('stanza, inviti, scelta dell’eroe, mosse e turno successivo', async () => {
    const t = await collegati(3);
    await stanza(t);
    await comincia(t);
    const [a, b, c] = t as [Telefono, Telefono, Telefono];
    const compra = a.tavolo().mosse.find((m) => m.tipo === 'compra')!;
    a.manda({ tipo: 'mossa', n: 7, turno: 1, mossa: compra });
    await expect.poll(() => a.tavolo().n).toBe(7);
    expect(a.tavolo().vista.io.mano.length).toBe(1);
    // Gli altri non ricevono nulla delle carte di chi ha comprato.
    expect(JSON.stringify(b.avvisi)).not.toContain('"tipo":"compra","g":0');
    expect(b.tavolo().vista.io.indice).toBe(1);
    finito(a, 8);
    finito(b);
    await expect.poll(() => a.tavolo().mancano).toBe(1);
    finito(c);
    for (const x of t) await expect.poll(() => x.tavolo().vista.turno).toBe(2);
    expect(a.tavolo().eventi.some((e) => e.tipo === 'scontro')).toBe(true);
    // Il conto parte quando tutti hanno visto lo scontro.
    expect(a.tavolo().restano).toBeNull();
    for (const x of t) x.manda({ tipo: 'visto', turno: 2 });
    for (const x of t) await expect.poll(() => x.tavolo().restano).toBeGreaterThan(40_000);
  });

  it('chi si scollega non blocca il turno (la sveglia lo chiude) e rientrando ritrova la partita', async () => {
    const accessi = await giocatori(2);
    const t = accessi.map(telefono) as [Telefono, Telefono];
    await Promise.all(t.map((x) => x.aperto));
    await stanza(t);
    await comincia(t);
    t[1].ws.close();
    await expect.poll(() => t[0].tavolo().assenti).toEqual([1]);
    finito(t[0]);
    // Dopo la pazienza di 10 secondi, senza che nessuno faccia nulla.
    await expect.poll(() => t[0].tavolo().vista.turno, { timeout: 20_000, interval: 500 }).toBe(2);
    const tornato = telefono(accessi[1]!);
    await tornato.aperto;
    await expect.poll(() => tornato.ultimo('stanze')?.mia?.fase).toBe('gioco');
    tornato.manda({ tipo: 'dentro', versione: 'v1' });
    await expect.poll(() => tornato.tavolo()?.intero).toBe(true);
    expect(tornato.tavolo().vista.turno).toBe(2);
    expect(tornato.tavolo().mosse.length).toBeGreaterThan(0);
    await expect.poll(() => t[0].tavolo().assenti).toEqual([]);
  });

  it('una versione diversa viene avvisata e non entra', async () => {
    const t = await collegati(2);
    t[0]!.manda({ tipo: 'crea', versione: 'vecchia', difficolta: 'normale' });
    await expect.poll(() => t[0]!.ultimo('no')?.motivo).toBe('versione');
    expect(t[0]!.ultimo('attesa')).toBeUndefined();
  });

  it('senza invito non si entra; comandi strani non rompono nulla', async () => {
    const t = await collegati(2);
    t[0]!.manda({ tipo: 'crea', versione: 'v1', difficolta: 'normale' });
    await expect.poll(() => t[0]!.ultimo('attesa')).toBeTruthy();
    const id = t[0]!.ultimo('attesa')!.attesa.id;
    t[1]!.manda({ tipo: 'entra', versione: 'v1', stanza: id });
    await expect.poll(() => t[1]!.ultimo('no')?.messaggio).toContain('invito');
    t[1]!.manda({ tipo: 'inizia', versione: 'v1' });
    t[1]!.ws.send('{"tipo":"mossa","n":1,"turno":1,"mossa":{"tipo":"finito"}}');
    t[1]!.ws.send('{"tipo":"boh"}');
    t[1]!.ws.send('{"tipo":"crea","versione":"v1","difficolta":"impossibile"}');
    await expect.poll(() => t[1]!.ultimo('no')?.messaggio).toContain('Difficoltà');
    expect(t[1]!.ws.readyState).toBe(WebSocket.OPEN);
  });
});
