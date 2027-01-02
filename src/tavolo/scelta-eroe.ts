// La scelta dell'eroe: ritratti affiancati, potere spiegato al tocco, Conferma.
import { CARTE } from '../dati/carte';
import { immagine, stileTasto } from '../immagini';
import { eroe, iconaPotere, spiegazioni, stileTarga } from './pezzi';
import { adatta } from './scala';
import { creaCaso, mescola } from '../motore/caso';
import { eroiPossibili, fazioniDellaPartita } from '../motore/carte';
import { SALUTE_EROE } from '../motore/regole';

export const EROI_OFFERTI = 4;

/** Gli eroi offerti a inizio partita: a caso, ma sempre gli stessi con lo stesso numero di partita. */
export function eroiOfferti(seme: number): (typeof CARTE.eroi)[number][] {
  const possibili = eroiPossibili(fazioniDellaPartita(seme));
  return mescola(creaCaso(seme ^ 0x0e01), CARTE.eroi.filter((e) => possibili.includes(e.id))).slice(0, EROI_OFFERTI);
}

export function sceltaEroe(
  radice: HTMLElement,
  /** Il numero della partita contro il computer, oppure gli eroi offerti dal server. */
  offerta: number | string[],
  conferma: (id: string) => void,
  indietro: () => void,
): () => void {
  const offerti = typeof offerta === 'number' ? eroiOfferti(offerta) : CARTE.eroi.filter((e) => offerta.includes(e.id));
  let scelto = '';
  radice.innerHTML = `
    <img class="quadro scuro" src="${immagine('fondi/sala')}" alt="">
    <div class="palco scelta-eroe">
      <h1>Scegli il tuo eroe</h1>
      <div class="eroi">${offerti
        .map((e) => `<button class="eroe" data-eroe="${e.id}" aria-label="${e.nome}, armatura ${e.armatura}">${eroe(e.id, SALUTE_EROE, e.armatura)}</button>`)
        .join('')}</div>
      <div class="potere-scelto"><p>Tocca un eroe per leggere il suo potere.</p></div>
      <div class="fila">
        <button class="tasto" data-azione="indietro" style="${stileTasto('menu')}">Indietro</button>
        <button class="tasto" data-azione="conferma" style="${stileTasto('menu')}" disabled>Conferma</button>
      </div>
    </div>`;
  const palco = radice.querySelector<HTMLElement>('.palco')!;
  const smetti = adatta(radice, palco);

  palco.addEventListener('click', (ev) => {
    const t = ev.target as Element;
    const b = t.closest<HTMLElement>('[data-eroe]');
    if (b) {
      scelto = b.dataset.eroe!;
      const e = CARTE.eroi.find((x) => x.id === scelto)!;
      palco.querySelectorAll('.eroe').forEach((x) => x.classList.toggle('scelto', x === b));
      palco.querySelector('.potere-scelto')!.innerHTML = `
        <h2>${e.nome}</h2>
        <p>${iconaPotere(e.id)}<b>${e.potere}</b> · ${e.costo === null ? 'sempre attivo' : `costo ${e.costo}`} · armatura ${e.armatura}</p>
        <p>${e.testo}</p>${spiegazioni(e.testo) && `<div class="spiega" style="${stileTarga}">${spiegazioni(e.testo)}</div>`}`;
      palco.querySelector<HTMLButtonElement>('[data-azione=conferma]')!.disabled = false;
      return;
    }
    const azione = t.closest<HTMLButtonElement>('[data-azione]')?.dataset.azione;
    if (azione === 'conferma' && scelto) conferma(scelto);
    else if (azione === 'indietro') indietro();
  });
  return smetti;
}
