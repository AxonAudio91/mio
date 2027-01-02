// Il server vero, avviato sul computer con gli strumenti di Cloudflare: accesso, amici, abusi.
import { createTestHarness } from 'wrangler';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Accesso, Amico, Elenco, InvitoNuovo } from '../../src/online/protocollo';

const SITO = 'https://axonaudio91.github.io';
const CHIAVE = 'chiave-di-prova-lunga-abbastanza';
const server = createTestHarness({ root: process.cwd(), workers: [{ configPath: 'server/wrangler.jsonc', vars: { CHIAVE_PROPRIETARIO: CHIAVE } }] });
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

interface Opzioni {
  corpo?: unknown;
  gettone?: string;
  origine?: string | null;
  testo?: string;
  tipo?: string;
}
async function chiama<T = Record<string, unknown>>(metodo: string, percorso: string, o: Opzioni = {}) {
  const h: Record<string, string> = {};
  const origine = o.origine === undefined ? SITO : o.origine;
  if (origine) h.Origin = origine;
  if (o.gettone) h.Authorization = `Bearer ${o.gettone}`;
  if (metodo === 'POST') h['Content-Type'] = o.tipo ?? 'application/json';
  const r = await fetch(new URL(percorso, base), { method: metodo, headers: h, body: metodo === 'POST' ? (o.testo ?? JSON.stringify(o.corpo ?? {})) : undefined });
  return { stato: r.status, corpo: (await r.json().catch(() => null)) as T & { errore?: string }, intestazioni: r.headers };
}

const capo = async () => (await chiama<Accesso>('POST', '/proprietario', { corpo: { chiave: CHIAVE, soprannome: 'Capo' } })).corpo;
const invito = async (g: string) => (await chiama<InvitoNuovo>('POST', '/inviti', { gettone: g })).corpo;
const entra = (codice: string, nome: string) => chiama<Accesso>('POST', '/entra', { corpo: { invito: codice, soprannome: nome } });
const amico = async (capoG: string, nome: string) => (await entra((await invito(capoG)).invito, nome)).corpo;
const elenco = async (g: string) => (await chiama<Elenco>('GET', '/amici', { gettone: g })).corpo;

function collega(gettone: string, origine = SITO) {
  const indirizzo = new URL('/presenza', base);
  indirizzo.protocol = 'ws:';
  // Node permette di dichiarare l'origine, come fa il browser.
  const ws = new WebSocket(indirizzo, { protocols: ['gioco', gettone], headers: { Origin: origine } } as unknown as string[]);
  aperti.push(ws);
  const messaggi: string[] = [];
  let chiusura: number | null = null;
  ws.onmessage = (e) => messaggi.push(String(e.data));
  ws.onclose = (e) => (chiusura = e.code);
  ws.onerror = () => {};
  return { ws, messaggi, chiusura: () => chiusura, amici: () => (JSON.parse(messaggi.filter((m) => m.startsWith('{"tipo":"amici"')).at(-1) ?? '{"amici":[]}') as { amici: Amico[] }).amici };
}
const collegati = (a: Amico[]) => a.filter((x) => x.collegato).map((x) => x.soprannome).sort();

describe('proprietario e inviti', () => {
  it('solo chi ha la chiave diventa proprietario, e ne esiste uno solo', async () => {
    expect((await chiama('POST', '/proprietario', { corpo: { chiave: 'sbagliata-ma-lunga-abbastanza', soprannome: 'Ladro' } })).stato).toBe(403);
    const primo = await capo();
    expect(primo.io.proprietario).toBe(true);
    // Con la chiave da un altro telefono si rientra nello stesso profilo; il primo telefono si scollega.
    const secondo = await capo();
    expect(secondo.io.id).toBe(primo.io.id);
    expect((await chiama('GET', '/amici', { gettone: primo.gettone })).stato).toBe(401);
    expect((await elenco(secondo.gettone)).amici).toHaveLength(1);
  });

  it('solo il proprietario crea, vede e annulla inviti o rimuove giocatori', async () => {
    const c = await capo();
    const a = await amico(c.gettone, 'Anna');
    for (const [metodo, via] of [['POST', '/inviti'], ['GET', '/inviti'], ['POST', '/inviti/annulla'], ['POST', '/rimuovi']] as const) {
      expect((await chiama(metodo, via, { gettone: a.gettone, corpo: { id: c.io.id } })).stato, via).toBe(403);
      expect((await chiama(metodo, via, { corpo: { id: c.io.id } })).stato, via).toBe(401);
    }
  });

  it('un invito vale una volta sola, anche se usato due volte insieme', async () => {
    const c = await capo();
    const { invito: codice } = await invito(c.gettone);
    const esiti = await Promise.all([entra(codice, 'Anna'), entra(codice, 'Bruno')]);
    expect(esiti.map((e) => e.stato).sort()).toEqual([200, 403]);
    expect((await entra(codice, 'Carla')).stato).toBe(403);
  });

  it('accetta il codice in minuscolo e senza trattini; un nome preso non consuma l’invito', async () => {
    const c = await capo();
    const { invito: codice } = await invito(c.gettone);
    expect((await entra(codice, 'CAPO')).corpo.errore).toBe('nome-preso');
    expect((await entra(codice, 'x')).corpo.errore).toBe('nome');
    expect((await entra(codice, '<b>ciao</b>')).corpo.errore).toBe('nome');
    expect((await entra(codice.toLowerCase().replace(/-/g, ' '), 'Anna')).stato).toBe(200);
  });

  it('un invito annullato non vale più', async () => {
    const c = await capo();
    const i = await invito(c.gettone);
    await chiama('POST', '/inviti/annulla', { gettone: c.gettone, corpo: { id: i.id } });
    expect((await entra(i.invito, 'Anna')).stato).toBe(403);
    expect((await chiama<{ inviti: unknown[] }>('GET', '/inviti', { gettone: c.gettone })).corpo.inviti).toEqual([]);
  });
});

describe('codice di recupero', () => {
  it('sposta il profilo su un altro telefono; il vecchio gettone e il vecchio codice non valgono più', async () => {
    const c = await capo();
    const a = await amico(c.gettone, 'Anna');
    const nuovo = await chiama<Accesso>('POST', '/recupera', { corpo: { codice: a.codice } });
    expect(nuovo.stato).toBe(200);
    expect(nuovo.corpo.io.id).toBe(a.io.id);
    expect(nuovo.corpo.codice).not.toBe(a.codice);
    expect((await chiama('GET', '/amici', { gettone: a.gettone })).stato).toBe(401);
    expect((await chiama('POST', '/recupera', { corpo: { codice: a.codice } })).stato).toBe(403);
  });

  it('se ne può chiedere uno nuovo dal telefono collegato', async () => {
    const c = await capo();
    const r = await chiama<{ codice: string }>('POST', '/codice-nuovo', { gettone: c.gettone });
    expect((await chiama('POST', '/recupera', { corpo: { codice: c.codice } })).stato).toBe(403);
    expect((await chiama('POST', '/recupera', { corpo: { codice: r.corpo.codice } })).stato).toBe(200);
  });
});

describe('amici e collegamenti', () => {
  it('si vede chi è collegato e chi no, in tempo reale', async () => {
    const c = await capo();
    const a = await amico(c.gettone, 'Anna');
    expect(collegati((await elenco(c.gettone)).amici)).toEqual([]);
    const mio = collega(c.gettone);
    await expect.poll(() => collegati(mio.amici())).toEqual(['Capo']);
    const suo = collega(a.gettone);
    await expect.poll(() => collegati(mio.amici())).toEqual(['Anna', 'Capo']);
    mio.ws.send('ping');
    await expect.poll(() => mio.messaggi).toContain('pong');
    suo.ws.close();
    await expect.poll(() => collegati(mio.amici())).toEqual(['Capo']);
  });

  it('rimuovere un giocatore lo scollega subito e non lo fa rientrare', async () => {
    const c = await capo();
    const a = await amico(c.gettone, 'Anna');
    const suo = collega(a.gettone);
    await expect.poll(() => suo.messaggi.length).toBeGreaterThan(0);
    expect((await chiama('POST', '/rimuovi', { gettone: c.gettone, corpo: { id: a.io.id } })).stato).toBe(200);
    await expect.poll(() => suo.messaggi).toContain('{"tipo":"chiuso","motivo":"non-valido"}');
    await expect.poll(() => suo.ws.readyState).not.toBe(WebSocket.OPEN);
    expect((await chiama('GET', '/amici', { gettone: a.gettone })).stato).toBe(401);
    expect((await chiama('POST', '/recupera', { corpo: { codice: a.codice } })).stato).toBe(403);
    expect((await elenco(c.gettone)).amici.map((x) => x.soprannome)).toEqual(['Capo']);
  });

  it('il proprietario non si può rimuovere', async () => {
    const c = await capo();
    expect((await chiama('POST', '/rimuovi', { gettone: c.gettone, corpo: { id: c.io.id } })).stato).toBe(409);
  });

  it('dal server non escono mai gettoni, codici o impronte di altri', async () => {
    const c = await capo();
    await amico(c.gettone, 'Anna');
    for (const x of (await elenco(c.gettone)).amici) expect(Object.keys(x).sort()).toEqual(['collegato', 'id', 'proprietario', 'soprannome']);
  });
});

describe('accessi non autorizzati e abusi', () => {
  it('rifiuta altri siti, gettoni falsi e richieste mal fatte', async () => {
    const c = await capo();
    expect((await chiama('GET', '/amici', { gettone: c.gettone, origine: 'https://altro.example' })).stato).toBe(403);
    expect((await chiama('GET', '/amici')).stato).toBe(401);
    expect((await chiama('GET', '/amici', { gettone: 'x'.repeat(43) })).stato).toBe(401);
    expect((await chiama('POST', '/entra', { testo: 'non è json' })).stato).toBe(400);
    expect((await chiama('POST', '/entra', { testo: '[1]' })).stato).toBe(400);
    expect((await chiama('POST', '/entra', { testo: JSON.stringify({ a: 'x'.repeat(5000) }) })).stato).toBe(413);
    expect((await chiama('POST', '/entra', { tipo: 'text/plain' })).stato).toBe(415);
    expect((await chiama('GET', '/segreti', { gettone: c.gettone })).stato).toBe(404);
    expect((await chiama('GET', '/amici', { gettone: c.gettone })).intestazioni.get('access-control-allow-origin')).toBe(SITO);
  });

  it('il collegamento aperto richiede il gettone giusto e il sito giusto', async () => {
    const c = await capo();
    for (const w of [collega('x'.repeat(43)), collega(c.gettone, 'https://altro.example')]) {
      await expect.poll(w.chiusura).not.toBeNull();
      expect(w.messaggi).toEqual([]);
    }
  });

  it('chi manda messaggi non previsti viene scollegato', async () => {
    const c = await capo();
    const w = collega(c.gettone);
    await expect.poll(() => w.messaggi.length).toBeGreaterThan(0);
    w.ws.send('dammi tutto');
    await expect.poll(w.chiusura).toBe(1008);
  });

  it('dopo troppi tentativi di indovinare si ferma, anche per chi poi indovina', async () => {
    const esiti: number[] = [];
    for (let i = 0; i < 12; i++) esiti.push((await chiama('POST', '/recupera', { corpo: { codice: `AAAA-BBBB-CCCC-DD${i}` } })).stato);
    expect(esiti.slice(0, 10).every((s) => s === 403)).toBe(true);
    expect(esiti.slice(10)).toEqual([429, 429]);
    expect((await chiama('POST', '/proprietario', { corpo: { chiave: CHIAVE, soprannome: 'Capo' } })).stato).toBe(429);
  });
});
