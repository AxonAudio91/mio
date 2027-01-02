// Il collegamento con il server: l'indirizzo, chi è collegato su questo dispositivo, le richieste.
// Senza server, senza rete o senza conto il gioco contro il computer funziona lo stesso.
import type { Accesso, Elenco, Errore, Io, Invito, InvitoNuovo } from './protocollo';

/** Lo scrive la pubblicazione. Vuoto: amici non ancora attivi. */
export const SERVER: string = (import.meta.env.VITE_SERVER ?? '').replace(/\/$/, '');

/** Per le partite online gioco e server devono avere la stessa versione. La scrive la pubblicazione. */
export const VERSIONE: string = import.meta.env.VITE_VERSIONE || 'dev';

const CHIAVE = 'conto';

export interface Conto {
  gettone: string;
  io: Io;
}

export function conto(): Conto | null {
  try {
    const c = JSON.parse(localStorage.getItem(CHIAVE) ?? 'null') as Conto | null;
    return c && typeof c.gettone === 'string' && c.io ? c : null;
  } catch {
    return null;
  }
}

const ascoltatori = new Set<() => void>();
/** Avvisa quando il dispositivo si collega o si scollega. */
export function alCambio(fa: () => void): () => void {
  ascoltatori.add(fa);
  return () => ascoltatori.delete(fa);
}

/** Falso se il dispositivo non permette di ricordarlo. */
export function ricorda(c: Conto | null): boolean {
  let bene = true;
  try {
    if (c) localStorage.setItem(CHIAVE, JSON.stringify(c));
    else localStorage.removeItem(CHIAVE);
  } catch {
    bene = false;
  }
  ascoltatori.forEach((f) => f());
  return bene;
}

export class Rifiuto extends Error {
  constructor(
    public errore: string,
    messaggio: string,
  ) {
    super(messaggio);
  }
}

async function chiedi<T>(metodo: 'GET' | 'POST', percorso: string, corpo?: object): Promise<T> {
  const mio = conto();
  const headers: Record<string, string> = {};
  if (corpo) headers['Content-Type'] = 'application/json';
  if (mio) headers.Authorization = `Bearer ${mio.gettone}`;
  let r: Response;
  let dati: unknown;
  try {
    r = await fetch(SERVER + percorso, { method: metodo, headers, body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(10_000), cache: 'no-store' });
    dati = await r.json();
  } catch {
    throw new Rifiuto('rete', 'Il server non risponde. Controlla la rete e riprova.');
  }
  if (!r.ok) {
    const e = dati as Errore;
    // Rimosso, o entrato su un altro telefono: questo dispositivo dimentica il collegamento.
    if (e.errore === 'non-collegato' && mio && conto()?.gettone === mio.gettone) ricorda(null);
    throw new Rifiuto(e.errore ?? 'server', e.messaggio ?? 'Il server non risponde. Riprova più tardi.');
  }
  return dati as T;
}

/** Entra con invito, codice di recupero o chiave; il dispositivo resta collegato. */
async function accedi(percorso: string, corpo: object): Promise<{ accesso: Accesso; ricordato: boolean }> {
  const accesso = await chiedi<Accesso>('POST', percorso, corpo);
  return { accesso, ricordato: ricorda({ gettone: accesso.gettone, io: accesso.io }) };
}

export const entra = (invito: string, soprannome: string) => accedi('/entra', { invito, soprannome });
export const recupera = (codice: string) => accedi('/recupera', { codice });
export const proprietario = (chiave: string, soprannome: string) => accedi('/proprietario', { chiave, soprannome });
export const elenco = () => chiedi<Elenco>('GET', '/amici');
export const codiceNuovo = () => chiedi<{ codice: string }>('POST', '/codice-nuovo', {});
export const inviti = () => chiedi<{ inviti: Invito[] }>('GET', '/inviti');
export const creaInvito = () => chiedi<InvitoNuovo>('POST', '/inviti', {});
export const annullaInvito = (id: string) => chiedi<object>('POST', '/inviti/annulla', { id });
export const rimuovi = (id: string) => chiedi<object>('POST', '/rimuovi', { id });
