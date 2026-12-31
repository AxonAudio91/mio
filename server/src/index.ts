// La porta del server: controlla chi bussa e passa al registro solo richieste ben fatte.
// Il server non scrive registri delle richieste e non conserva indirizzi.
import { SOTTOPROTOCOLLO } from '../../src/online/protocollo';
import { gettoneBenFatto } from './codici';
import type { Ambiente } from './registro';

export { Registro } from './registro';

const MAX_CORPO = 1024;

const registro = (env: Ambiente) => env.REGISTRO.get(env.REGISTRO.idFromName('unico'), { locationHint: 'weur' });

export default {
  async fetch(richiesta: Request, env: Ambiente): Promise<Response> {
    const url = new URL(richiesta.url);
    const origine = richiesta.headers.get('Origin');
    const intestazioni: Record<string, string> = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
    const rispondi = (stato: number, corpo: object) => Response.json(corpo, { status: stato, headers: intestazioni });
    const no = (stato: number, errore: string, messaggio: string) => rispondi(stato, { errore, messaggio });

    // Dal browser può usarlo solo il gioco. (Chi non è un browser non manda l'origine: lo fermano i segreti.)
    if (origine !== null && origine !== env.ORIGINE_GIOCO) return no(403, 'origine', 'Sito non ammesso.');
    if (origine !== null) intestazioni['Access-Control-Allow-Origin'] = origine;

    if (richiesta.method === 'OPTIONS')
      return new Response(null, {
        status: 204,
        headers: { ...intestazioni, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' },
      });
    if (url.pathname === '/stato') return rispondi(200, { ok: true });

    try {
      if (url.pathname === '/presenza') {
        const [nome, gettone] = (richiesta.headers.get('Sec-WebSocket-Protocol') ?? '').split(',').map((s) => s.trim());
        if (richiesta.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return no(426, 'richiesta', 'Serve un collegamento aperto.');
        if (origine === null || nome !== SOTTOPROTOCOLLO || !gettoneBenFatto(gettone)) return no(401, 'non-collegato', 'Accesso mancante.');
        return await registro(env).fetch(richiesta);
      }

      if (richiesta.method !== 'GET' && richiesta.method !== 'POST') return no(405, 'richiesta', 'Metodo non ammesso.');
      const gettone = richiesta.headers.get('Authorization')?.replace(/^Bearer /, '') ?? null;
      // Senza un gettone ben fatto non si sveglia nemmeno il registro.
      const aperta = richiesta.method === 'POST' && ['/entra', '/recupera', '/proprietario'].includes(url.pathname);
      if (!aperta && !gettoneBenFatto(gettone)) return no(401, 'non-collegato', 'Accesso mancante.');

      let corpo: Record<string, unknown> = {};
      if (richiesta.method === 'POST') {
        if (!richiesta.headers.get('Content-Type')?.startsWith('application/json')) return no(415, 'richiesta', 'Serve JSON.');
        if (Number(richiesta.headers.get('Content-Length') ?? 0) > MAX_CORPO) return no(413, 'richiesta', 'Richiesta troppo grande.');
        const testo = await richiesta.text();
        if (testo.length > MAX_CORPO) return no(413, 'richiesta', 'Richiesta troppo grande.');
        try {
          const letto: unknown = JSON.parse(testo || '{}');
          if (!letto || typeof letto !== 'object' || Array.isArray(letto)) throw new Error();
          corpo = letto as Record<string, unknown>;
        } catch {
          return no(400, 'richiesta', 'Richiesta non leggibile.');
        }
      }

      const esito = await registro(env).esegui({
        metodo: richiesta.method,
        percorso: url.pathname,
        corpo,
        gettone,
        ip: richiesta.headers.get('CF-Connecting-IP') ?? '?',
      });
      return rispondi(esito.stato, esito.corpo);
    } catch {
      // Succede anche se il piano gratuito ha finito le richieste del giorno.
      return no(503, 'server', 'Il server non risponde. Riprova più tardi.');
    }
  },
} satisfies ExportedHandler<Ambiente>;
