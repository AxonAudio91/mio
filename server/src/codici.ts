// Codici, gettoni e soprannomi. Il server conserva solo le impronte dei segreti, mai i segreti.

// Senza I, L, O, U, 0 e 1: un codice si può dettare e ricopiare senza confondersi.
const ALFABETO = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';

export const LUNGO_INVITO = 12;
export const LUNGO_RECUPERO = 16;

export function codice(lunghezza: number): string {
  let s = '';
  const limite = 256 - (256 % ALFABETO.length);
  while (s.length < lunghezza)
    for (const b of crypto.getRandomValues(new Uint8Array(lunghezza))) if (b < limite && s.length < lunghezza) s += ALFABETO[b % ALFABETO.length];
  return s;
}

/** A gruppi di quattro, per leggerlo. */
export const aGruppi = (c: string) => c.match(/.{1,4}/g)!.join('-');

/** Accetta minuscole, spazi e trattini. */
export const pulisci = (c: unknown): string => (typeof c === 'string' ? c.toUpperCase().replace(/[^A-Z0-9]/g, '') : '');

const base64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const gettoneNuovo = () => base64url(crypto.getRandomValues(new Uint8Array(32)));
export const idNuovo = () => base64url(crypto.getRandomValues(new Uint8Array(9)));
export const gettoneBenFatto = (g: unknown): g is string => typeof g === 'string' && /^[A-Za-z0-9_-]{43}$/.test(g);

export async function impronta(segreto: string): Promise<string> {
  return base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segreto))));
}

/** Il soprannome ripulito, o null se non va bene. `chiave` serve a non averne due uguali. */
export function soprannome(testo: unknown): { nome: string; chiave: string } | null {
  if (typeof testo !== 'string') return null;
  const nome = testo.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{N} _.'-]{3,16}$/u.test(nome)) return null;
  return { nome, chiave: nome.normalize('NFKC').toLowerCase().replace(/ /g, '') };
}
