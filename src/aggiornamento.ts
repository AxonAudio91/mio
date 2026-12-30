// Aggiornamento automatico: quando c'è una versione nuova la pagina si ricarica da sola.
// Dal compito 5 in poi la ricarica andrà rimandata se è in corso una partita.
import { registerSW } from 'virtual:pwa-register';

const OGNI = 15 * 60 * 1000;

export function tieniAggiornato(): void {
  registerSW({
    immediate: true,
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
