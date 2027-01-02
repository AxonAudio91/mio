// Il registro: l'unico posto con giocatori, inviti e collegamenti aperti (un solo Durable Object).
// Di un giocatore si conservano soprannome e impronte dei suoi segreti. Nient'altro.
import { DurableObject } from 'cloudflare:workers';
import {
  MAX_COMANDO,
  SILENZIO,
  SOTTOPROTOCOLLO,
  type Amico,
  type Avviso,
  type Io,
} from '../../src/online/protocollo';
import { aGruppi, codice, gettoneBenFatto, gettoneNuovo, idNuovo, impronta, LUNGO_INVITO, LUNGO_RECUPERO, pulisci, soprannome } from './codici';
import { Limite } from './limiti';
import { Tavolate } from './tavolate';

export interface Ambiente {
  REGISTRO: DurableObjectNamespace<Registro>;
  /** L'unico sito che può usare il server dal browser. */
  ORIGINE_GIOCO: string;
  /** Segreto: chi lo conosce è il proprietario. */
  CHIAVE_PROPRIETARIO?: string;
  /** La versione del gioco pubblicata insieme al server: per le partite devono coincidere. */
  VERSIONE?: string;
}

export const MAX_GIOCATORI = 50;
export const MAX_INVITI = 20;
export const DURATA_INVITO = 14 * 24 * 60 * 60 * 1000;
export const MIN_CHIAVE = 20;
const MAX_COLLEGAMENTI = 3;
const DIECI_MINUTI = 10 * 60 * 1000;

export interface Richiesta {
  metodo: string;
  percorso: string;
  corpo: Record<string, unknown>;
  gettone: string | null;
  ip: string;
}
export interface Risposta {
  stato: number;
  corpo: object;
}

type Riga = { id: string; soprannome: string; proprietario: number };

const no = (stato: number, errore: string, messaggio: string): Risposta => ({ stato, corpo: { errore, messaggio } });
const si = (corpo: object): Risposta => ({ stato: 200, corpo });
const TROPPI = () => no(429, 'troppi', 'Troppi tentativi. Riprova tra qualche minuto.');
const NON_COLLEGATO = () => no(401, 'non-collegato', 'Questo dispositivo non è più collegato.');

export class Registro extends DurableObject<Ambiente> {
  private sql: SqlStorage;
  private tentativi = new Limite(10, DIECI_MINUTI);
  private sbagliati = new Limite(20, DIECI_MINUTI);
  private richieste = new Limite(60, 60_000);
  /** I comandi di partita arrivano dal collegamento aperto: in un turno se ne mandano molti. */
  private comandi = new Limite(600, 60_000);
  private tavolate: Tavolate;

  constructor(ctx: DurableObjectState, env: Ambiente) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS giocatori (
      id TEXT PRIMARY KEY, soprannome TEXT NOT NULL, chiave_nome TEXT NOT NULL UNIQUE,
      gettone TEXT NOT NULL UNIQUE, codice TEXT NOT NULL UNIQUE, proprietario INTEGER NOT NULL DEFAULT 0)`);
    this.sql.exec('CREATE TABLE IF NOT EXISTS inviti (id TEXT PRIMARY KEY, impronta TEXT NOT NULL UNIQUE, scade INTEGER NOT NULL)');
    // Il «ci sei?» del gioco riceve risposta senza svegliare il registro: non consuma quasi nulla.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.tavolate = new Tavolate(this.sql, env.VERSIONE || 'dev', {
      ora: () => Date.now(),
      nome: (id) => this.trova('id', id)?.soprannome ?? null,
      collegato: (id) => this.ctx.getWebSockets(id).some((ws) => this.vivo(ws)),
      presenti: (stanza) => {
        const chi = new Set<string>();
        for (const ws of this.ctx.getWebSockets()) if (this.vivo(ws) && this.allegato(ws).dentro === stanza) chi.add(this.ctx.getTags(ws)[0]!);
        return chi;
      },
      manda: (id, avviso, stanza) => {
        for (const ws of this.ctx.getWebSockets(id))
          if (ws.readyState === WebSocket.OPEN && (!stanza || this.allegato(ws).dentro === stanza)) this.scrivi(ws, avviso);
      },
      sveglia: (quando) => {
        // Ogni sveglia scritta conta nel piano gratuito: si tocca solo se cambia.
        void this.ctx.storage.getAlarm().then((ora) => {
          if (quando === null) return ora === null ? undefined : this.ctx.storage.deleteAlarm();
          return ora === quando ? undefined : this.ctx.storage.setAlarm(quando);
        });
      },
      seme: () => crypto.getRandomValues(new Uint32Array(1))[0]!,
    });
  }

  private allegato(ws: WebSocket): { da: number; dentro?: string | undefined } {
    return ws.deserializeAttachment() as { da: number; dentro?: string };
  }
  private scrivi(ws: WebSocket, avviso: Avviso): void {
    try {
      ws.send(JSON.stringify(avviso));
    } catch {
      // Già chiuso.
    }
  }

  override alarm(): void {
    this.tavolate.suonata();
  }

  private riga<T extends Record<string, SqlStorageValue>>(q: string, ...v: SqlStorageValue[]): T | null {
    return (this.sql.exec<T>(q, ...v).toArray()[0] as T | undefined) ?? null;
  }
  private conta = (tabella: 'giocatori' | 'inviti') => this.riga<{ n: number }>(`SELECT COUNT(*) AS n FROM ${tabella}`)!.n;
  private io = (r: Riga): Io => ({ id: r.id, soprannome: r.soprannome, proprietario: !!r.proprietario });
  private trova(colonna: 'gettone' | 'codice' | 'id', valore: string): Riga | null {
    return this.riga<Riga>(`SELECT id, soprannome, proprietario FROM giocatori WHERE ${colonna} = ?`, valore);
  }

  async esegui(r: Richiesta): Promise<Risposta> {
    const via = `${r.metodo} ${r.percorso}`;
    if (via === 'POST /entra' || via === 'POST /recupera' || via === 'POST /proprietario') {
      if (!this.tentativi.passa(r.ip)) return TROPPI();
      if (via === 'POST /entra') return this.entra(r.corpo);
      if (via === 'POST /recupera') return this.recupera(r.corpo);
      return this.proprietario(r.corpo);
    }

    const chi = await this.riconosci(r.gettone, r.ip);
    if (!('io' in chi)) return chi;
    const { io } = chi;
    switch (via) {
      case 'GET /amici':
        return si({ io, amici: this.amici() });
      case 'POST /codice-nuovo': {
        const nuovo = codice(LUNGO_RECUPERO);
        const h = await impronta(nuovo);
        this.sql.exec('UPDATE giocatori SET codice = ? WHERE id = ?', h, io.id);
        return si({ codice: aGruppi(nuovo) });
      }
    }

    // Da qui in poi solo il proprietario.
    if (!['GET /inviti', 'POST /inviti', 'POST /inviti/annulla', 'POST /rimuovi'].includes(via)) return no(404, 'non-esiste', 'Richiesta sconosciuta.');
    if (!io.proprietario) return no(403, 'non-permesso', 'Può farlo solo il proprietario.');
    this.sql.exec('DELETE FROM inviti WHERE scade <= ?', Date.now());
    switch (via) {
      case 'GET /inviti':
        return si({ inviti: this.sql.exec('SELECT id, scade FROM inviti ORDER BY scade').toArray() });
      case 'POST /inviti': {
        const invito = codice(LUNGO_INVITO);
        const h = await impronta(invito);
        if (this.conta('inviti') >= MAX_INVITI) return no(409, 'troppi-inviti', 'Ci sono già troppi inviti in attesa: annullane qualcuno.');
        const id = idNuovo();
        const scade = Date.now() + DURATA_INVITO;
        this.sql.exec('INSERT INTO inviti (id, impronta, scade) VALUES (?, ?, ?)', id, h, scade);
        return si({ id, scade, invito: aGruppi(invito) });
      }
      case 'POST /inviti/annulla':
        this.sql.exec('DELETE FROM inviti WHERE id = ?', String(r.corpo.id ?? ''));
        return si({});
      default: {
        const altro = this.trova('id', String(r.corpo.id ?? ''));
        if (!altro) return no(404, 'non-esiste', 'Questo giocatore non c’è più.');
        if (altro.proprietario) return no(409, 'non-permesso', 'Il proprietario non si può rimuovere.');
        this.sql.exec('DELETE FROM giocatori WHERE id = ?', altro.id);
        this.chiudi(altro.id);
        this.tavolate.rimosso(altro.id);
        this.diffondi();
        return si({});
      }
    }
  }

  private async riconosci(gettone: string | null, ip: string): Promise<{ io: Io } | Risposta> {
    const riga = gettoneBenFatto(gettone) ? this.trova('gettone', await impronta(gettone)) : null;
    if (!riga) return this.sbagliati.passa(ip) ? NON_COLLEGATO() : TROPPI();
    if (!this.richieste.passa(riga.id)) return TROPPI();
    return { io: this.io(riga) };
  }

  // Le impronte si calcolano tutte prima: controllo e scrittura avvengono poi senza interruzioni,
  // così lo stesso invito non può entrare due volte.
  private async segreti() {
    const gettone = gettoneNuovo();
    const recupero = codice(LUNGO_RECUPERO);
    return { gettone, recupero, hGettone: await impronta(gettone), hCodice: await impronta(recupero) };
  }

  private aggiungi(nome: { nome: string; chiave: string }, s: { hGettone: string; hCodice: string }, proprietario: boolean): Io | Risposta {
    if (this.riga('SELECT 1 AS n FROM giocatori WHERE chiave_nome = ?', nome.chiave)) return no(409, 'nome-preso', 'Questo soprannome è già preso.');
    if (this.conta('giocatori') >= MAX_GIOCATORI) return no(409, 'pieno', 'Non c’è più posto.');
    const id = idNuovo();
    this.sql.exec(
      'INSERT INTO giocatori (id, soprannome, chiave_nome, gettone, codice, proprietario) VALUES (?, ?, ?, ?, ?, ?)',
      id, nome.nome, nome.chiave, s.hGettone, s.hCodice, proprietario ? 1 : 0,
    );
    return { id, soprannome: nome.nome, proprietario };
  }

  private nomeSbagliato = () => no(400, 'nome', 'Il soprannome va da 3 a 16 caratteri: lettere, numeri e spazi.');

  private async entra(corpo: Record<string, unknown>): Promise<Risposta> {
    const nome = soprannome(corpo.soprannome);
    if (!nome) return this.nomeSbagliato();
    const hInvito = await impronta(pulisci(corpo.invito));
    const s = await this.segreti();
    const invito = this.riga<{ id: string }>('SELECT id FROM inviti WHERE impronta = ? AND scade > ?', hInvito, Date.now());
    if (!invito) return no(403, 'invito', 'Invito non valido, già usato o scaduto.');
    const io = this.aggiungi(nome, s, false);
    if ('stato' in io) return io;
    this.sql.exec('DELETE FROM inviti WHERE id = ?', invito.id);
    this.diffondi();
    return si({ io, gettone: s.gettone, codice: aGruppi(s.recupero) });
  }

  /** Il dispositivo cambia: gettone e codice nuovi, quelli di prima non valgono più. */
  private sostituisci(riga: Riga, s: { gettone: string; recupero: string; hGettone: string; hCodice: string }): Risposta {
    this.sql.exec('UPDATE giocatori SET gettone = ?, codice = ? WHERE id = ?', s.hGettone, s.hCodice, riga.id);
    this.chiudi(riga.id);
    return si({ io: this.io(riga), gettone: s.gettone, codice: aGruppi(s.recupero) });
  }

  private async recupera(corpo: Record<string, unknown>): Promise<Risposta> {
    const h = await impronta(pulisci(corpo.codice));
    const s = await this.segreti();
    const riga = this.trova('codice', h);
    if (!riga) return no(403, 'codice', 'Codice di recupero non valido.');
    return this.sostituisci(riga, s);
  }

  private async proprietario(corpo: Record<string, unknown>): Promise<Risposta> {
    const vera = this.env.CHIAVE_PROPRIETARIO ?? '';
    if (vera.length < MIN_CHIAVE) return no(503, 'senza-chiave', `La chiave del proprietario non è impostata o è più corta di ${MIN_CHIAVE} caratteri.`);
    const data = typeof corpo.chiave === 'string' ? corpo.chiave.trim() : '';
    const [a, b] = await Promise.all([impronta(data), impronta(vera.trim())]);
    const uguali = crypto.subtle.timingSafeEqual(new TextEncoder().encode(a), new TextEncoder().encode(b));
    if (!uguali) return no(403, 'chiave', 'Chiave sbagliata.');
    const s = await this.segreti();
    const gia = this.riga<Riga>('SELECT id, soprannome, proprietario FROM giocatori WHERE proprietario = 1');
    if (gia) return this.sostituisci(gia, s);
    const nome = soprannome(corpo.soprannome);
    if (!nome) return this.nomeSbagliato();
    const io = this.aggiungi(nome, s, true);
    if ('stato' in io) return io;
    this.diffondi();
    return si({ io, gettone: s.gettone, codice: aGruppi(s.recupero) });
  }

  // ——— Chi è collegato ———

  private vivo(ws: WebSocket, ora = Date.now()): boolean {
    const battito = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime();
    const da = this.allegato(ws).da;
    return ws.readyState === WebSocket.OPEN && ora - Math.max(da, battito ?? 0) < SILENZIO;
  }

  private amici(tranne?: WebSocket): Amico[] {
    const collegati = new Set<string>();
    for (const ws of this.ctx.getWebSockets()) if (ws !== tranne && this.vivo(ws)) collegati.add(this.ctx.getTags(ws)[0]!);
    return this.sql
      .exec<Riga>('SELECT id, soprannome, proprietario FROM giocatori ORDER BY chiave_nome')
      .toArray()
      .map((r) => ({ ...this.io(r), collegato: collegati.has(r.id) }));
  }

  private diffondi(tranne?: WebSocket): void {
    const avviso: Avviso = { tipo: 'amici', amici: this.amici(tranne) };
    const testo = JSON.stringify(avviso);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === tranne || ws.readyState !== WebSocket.OPEN) continue;
      try {
        // Un telefono sparito senza salutare: il suo collegamento si chiude qui.
        if (this.vivo(ws)) ws.send(testo);
        else ws.close(1001, 'silenzio');
      } catch {
        // Già chiuso.
      }
    }
  }

  private chiudi(id: string): void {
    for (const ws of this.ctx.getWebSockets(id)) this.congeda(ws, 'non-valido');
  }

  /** Lo dice prima di chiudere: la chiusura può arrivare tardi, il messaggio no. */
  private congeda(ws: WebSocket, motivo: 'non-valido' | 'troppi'): void {
    const avviso: Avviso = { tipo: 'chiuso', motivo };
    try {
      ws.send(JSON.stringify(avviso));
      ws.close(1008, motivo);
    } catch {
      // Già chiuso.
    }
  }

  /** L'apertura del collegamento (il Worker ha già controllato origine e forma del gettone). */
  override async fetch(richiesta: Request): Promise<Response> {
    const gettone = richiesta.headers.get('Sec-WebSocket-Protocol')?.split(',')[1]?.trim() ?? null;
    const chi = await this.riconosci(gettone, richiesta.headers.get('CF-Connecting-IP') ?? '?');
    if (!('io' in chi)) return Response.json(chi.corpo, { status: chi.stato });
    const { 0: cliente, 1: server } = new WebSocketPair();
    const vecchi = this.ctx.getWebSockets(chi.io.id);
    for (const ws of vecchi.slice(0, Math.max(0, vecchi.length - MAX_COLLEGAMENTI + 1))) this.congeda(ws, 'troppi');
    this.ctx.acceptWebSocket(server, [chi.io.id]);
    server.serializeAttachment({ da: Date.now() });
    this.diffondi();
    this.tavolate.riepilogo(chi.io.id);
    return new Response(null, { status: 101, webSocket: cliente, headers: { 'Sec-WebSocket-Protocol': SOTTOPROTOCOLLO } });
  }

  /** Oltre al «ping», a cui si risponde da sé, il gioco manda i comandi delle partite. */
  override webSocketMessage(ws: WebSocket, messaggio: string | ArrayBuffer): void {
    const id = this.ctx.getTags(ws)[0]!;
    if (typeof messaggio !== 'string' || messaggio.length > MAX_COMANDO) return ws.close(1009, 'messaggio non atteso');
    if (!this.comandi.passa(id)) return this.scrivi(ws, { tipo: 'no', motivo: 'altro', messaggio: 'Troppi comandi di fila. Aspetta un momento.' });
    // Rimosso mentre il collegamento era ancora aperto.
    if (!this.trova('id', id)) return this.congeda(ws, 'non-valido');
    const allegato = this.allegato(ws);
    try {
      const letto = this.tavolate.comando(id, messaggio, {
        dentro: allegato.dentro,
        // Chi manda un comando è vivo anche se il suo «ci sei?» non è ancora arrivato.
        guarda: (stanza) => ws.serializeAttachment({ da: Date.now(), dentro: stanza }),
        rispondi: (avviso) => this.scrivi(ws, avviso),
      });
      if (!letto) ws.close(1008, 'messaggio non atteso');
    } catch (e) {
      console.error(e);
      this.scrivi(ws, { tipo: 'no', motivo: 'altro', messaggio: 'Qualcosa è andato storto.' });
    }
  }

  override webSocketClose(ws: WebSocket): void {
    try {
      ws.close(1000);
    } catch {
      // Già chiuso.
    }
    this.sparito(ws);
  }

  override webSocketError(ws: WebSocket): void {
    this.sparito(ws);
  }

  private sparito(ws: WebSocket): void {
    // Non conta più tra chi guarda, anche se la chiusura non è ancora completa.
    try {
      ws.serializeAttachment({ da: 0 });
    } catch {
      // Già chiuso.
    }
    this.diffondi(ws);
    this.tavolate.mosso(this.ctx.getTags(ws)[0]!);
  }
}
