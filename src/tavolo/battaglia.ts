// Il passaggio tra pagina iniziale, scelta dell'eroe e tavolo.
import { partitaInCorso } from '../aggiornamento';
import { partitaControIlComputer } from './arbitro';
import { sceltaEroe } from './scelta-eroe';
import { apriTavolo } from './tavolo';
import './tavolo.css';

export function battaglia(scena: HTMLElement): () => void {
  return () => {
    let radice: HTMLElement;
    let chiudi: () => void = () => {};
    const nuovaRadice = () => {
      chiudi();
      radice?.remove();
      radice = document.createElement('div');
      radice.id = 'battaglia';
      document.body.append(radice);
      return radice;
    };
    const menu = () => {
      chiudi();
      radice.remove();
      scena.hidden = false;
      partitaInCorso(false);
    };
    const scegli = () => {
      // Con «?partita=123» nell'indirizzo torna sempre la stessa partita (utile per le prove).
      const chiesto = Number(new URLSearchParams(location.search).get('partita'));
      const seme = chiesto || crypto.getRandomValues(new Uint32Array(1))[0]!;
      chiudi = sceltaEroe(
        nuovaRadice(),
        seme,
        (eroe) => {
          const posto = partitaControIlComputer(eroe, seme);
          chiudi = apriTavolo(nuovaRadice(), posto, { menu, ancora: scegli });
        },
        menu,
      );
    };
    partitaInCorso(true);
    scena.hidden = true;
    scegli();
  };
}
