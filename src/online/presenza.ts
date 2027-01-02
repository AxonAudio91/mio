// Finché il gioco è aperto e in primo piano, tiene un collegamento con il server:
// così gli amici vedono che ci sei e tu vedi loro. Da qui passano anche le partite online.
import { alCambio, conto, elenco, ricorda, SERVER } from './conto';
import { BATTITO, SOTTOPROTOCOLLO, type Amico, type Avviso, type Comando } from './protocollo';

let ws: WebSocket | null = null;
let gettoneInUso: string | null = null;
let battito = 0;
let ritento = 0;
let attesa = 2000;
/** Fermato dal server perché ci sono troppe finestre aperte. */
let fermo = false;
let ultimi: Amico[] | null = null;
const ascoltatori = new Set<(amici: Amico[]) => void>();

export function ascoltaAmici(fa: (amici: Amico[]) => void): () => void {
  ascoltatori.add(fa);
  if (ultimi) fa(ultimi);
  return () => ascoltatori.delete(fa);
}

/** Gli avvisi delle partite: tutto ciò che non è la lista degli amici. */
export type AvvisoPartita = Exclude<Avviso, { tipo: 'amici' } | { tipo: 'chiuso' }>;
const suPartite = new Set<(a: AvvisoPartita) => void>();
const suCollegamento = new Set<(su: boolean) => void>();
/** L'ultimo riepilogo (la mia stanza e gli inviti), per chi si mette ad ascoltare dopo. */
let riepilogo: Extract<Avviso, { tipo: 'stanze' }> | null = null;

export function ascoltaPartite(fa: (a: AvvisoPartita) => void): () => void {
  suPartite.add(fa);
  if (riepilogo) fa(riepilogo);
  return () => suPartite.delete(fa);
}

/** Avvisa quando il collegamento si apre o cade; subito, se è già aperto. */
export function alCollegamento(fa: (su: boolean) => void): () => void {
  suCollegamento.add(fa);
  if (ws?.readyState === WebSocket.OPEN) fa(true);
  return () => suCollegamento.delete(fa);
}

/** Falso se in questo momento non c'è collegamento. */
export function manda(comando: Comando): boolean {
  if (ws?.readyState !== WebSocket.OPEN) return false;
  ws.send(JSON.stringify(comando));
  return true;
}

/** Il collegamento non risponde: si riapre da capo. */
export function ricollega(): void {
  chiudi();
  apri();
}

function chiudi(): void {
  clearInterval(battito);
  clearTimeout(ritento);
  const vecchio = ws;
  ws = null;
  gettoneInUso = null;
  vecchio?.close(1000);
  if (vecchio) suCollegamento.forEach((f) => f(false));
}

function apri(): void {
  const mio = conto();
  if (!mio) {
    ultimi = null;
    riepilogo = null;
  }
  if (!SERVER || !mio || fermo || document.visibilityState !== 'visible' || !navigator.onLine) return chiudi();
  if (ws && gettoneInUso === mio.gettone) return;
  chiudi();
  const nuovo = new WebSocket(SERVER.replace(/^http/, 'ws') + '/presenza', [SOTTOPROTOCOLLO, mio.gettone]);
  ws = nuovo;
  gettoneInUso = mio.gettone;
  nuovo.onopen = () => {
    attesa = 2000;
    battito = window.setInterval(() => nuovo.readyState === WebSocket.OPEN && nuovo.send('ping'), BATTITO);
    suCollegamento.forEach((f) => f(true));
  };
  nuovo.onmessage = (ev) => {
    if (ws !== nuovo || ev.data === 'pong') return;
    const avviso = JSON.parse(String(ev.data)) as Avviso;
    if (avviso.tipo === 'amici') {
      ultimi = avviso.amici;
      ascoltatori.forEach((f) => f(avviso.amici));
    } else if (avviso.tipo !== 'chiuso') {
      if (avviso.tipo === 'stanze') riepilogo = avviso;
      suPartite.forEach((f) => f(avviso));
    } else {
      chiudi();
      if (avviso.motivo === 'non-valido') {
        ultimi = null;
        ricorda(null);
      } else fermo = true;
    }
  };
  nuovo.onclose = () => {
    if (ws !== nuovo) return;
    chiudi();
    // Riprova con calma. La richiesta normale serve a capire se il conto non vale più.
    ritento = window.setTimeout(() => {
      elenco()
        .then(apri)
        .catch(() => apri());
    }, attesa);
    attesa = Math.min(attesa * 2, 60_000);
  };
}

/** Da chiamare una volta sola. Senza conto non fa nessuna richiesta. */
export function avviaPresenza(): void {
  if (!SERVER) return;
  document.addEventListener('visibilitychange', () => {
    fermo = false;
    apri();
  });
  window.addEventListener('online', apri);
  alCambio(apri);
  apri();
}
