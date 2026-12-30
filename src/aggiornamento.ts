// Aggiornamento automatico: quando c'è una versione nuova la pagina si ricarica da sola.
// Durante una partita la ricarica aspetta: avviene al ritorno alla pagina iniziale.
import { registerSW } from 'virtual:pwa-register';

const OGNI = 15 * 60 * 1000;

let inPartita = false;
let daRicaricare = false;

export function partitaInCorso(si: boolean): void {
  inPartita = si;
  if (!si && daRicaricare) location.reload();
}

export function tieniAggiornato(): void {
  registerSW({
    immediate: true,
    onNeedReload() {
      if (inPartita) daRicaricare = true;
      else location.reload();
    },
    onRegisteredSW(_indirizzo, registrazione) {
      if (!registrazione) return;
      const controlla = () => {
        if (navigator.onLine) registrazione.update().catch(() => {});
      };
      setInterval(controlla, OGNI);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') controlla();
      });
    },
  });
}
