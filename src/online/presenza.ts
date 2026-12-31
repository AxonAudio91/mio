// Finché il gioco è aperto e in primo piano, tiene un collegamento con il server:
// così gli amici vedono che ci sei e tu vedi loro. Nel 9B da qui passeranno le partite.
import { alCambio, conto, elenco, ricorda, SERVER } from './conto';
import { BATTITO, SOTTOPROTOCOLLO, type Amico, type Avviso } from './protocollo';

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

function chiudi(): void {
  clearInterval(battito);
  clearTimeout(ritento);
  const vecchio = ws;
  ws = null;
  gettoneInUso = null;
  vecchio?.close(1000);
}

function apri(): void {
  const mio = conto();
  if (!mio) ultimi = null;
  if (!SERVER || !mio || fermo || document.visibilityState !== 'visible' || !navigator.onLine) return chiudi();
  if (ws && gettoneInUso === mio.gettone) return;
  chiudi();
  const nuovo = new WebSocket(SERVER.replace(/^http/, 'ws') + '/presenza', [SOTTOPROTOCOLLO, mio.gettone]);
  ws = nuovo;
  gettoneInUso = mio.gettone;
  nuovo.onopen = () => {
    attesa = 2000;
    battito = window.setInterval(() => nuovo.readyState === WebSocket.OPEN && nuovo.send('ping'), BATTITO);
  };
  nuovo.onmessage = (ev) => {
    if (ws !== nuovo || ev.data === 'pong') return;
    const avviso = JSON.parse(String(ev.data)) as Avviso;
    if (avviso.tipo === 'amici') {
      ultimi = avviso.amici;
      ascoltatori.forEach((f) => f(avviso.amici));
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
