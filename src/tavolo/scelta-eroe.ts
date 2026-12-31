// La scelta dell'eroe: ritratti affiancati, potere spiegato al tocco, Conferma.
import { CARTE } from '../dati/carte';
import { immagine, stileTasto } from '../immagini';
import { DIFFICOLTA, type Difficolta } from '../motore/indice';
import { difficoltaScelta, NOMI_DIFFICOLTA, scegliDifficolta } from './opzioni';
import { eroe, spiegazioni } from './pezzi';
import { adatta } from './scala';
import { creaCaso, mescola } from '../motore/caso';

export const EROI_OFFERTI = 4;

/** Gli eroi offerti a inizio partita: a caso, ma sempre gli stessi con lo stesso numero di partita. */
export function eroiOfferti(seme: number): (typeof CARTE.eroi)[number][] {
  return mescola(creaCaso(seme ^ 0x0e01), [...CARTE.eroi]).slice(0, EROI_OFFERTI);
}

export function sceltaEroe(radice: HTMLElement, seme: number, conferma: (id: string, difficolta: Difficolta) => void, indietro: () => void): () => void {
  let scelto = '';
  let difficolta = difficoltaScelta();
  radice.innerHTML = `
    <img class="quadro scuro" src="${immagine('fondi/tavolo')}" alt="">
    <div class="palco scelta-eroe">
      <h1>Scegli il tuo eroe</h1>
      <div class="eroi">${eroiOfferti(seme)
        .map((e) => `<button class="eroe" data-eroe="${e.id}" aria-label="${e.nome}, armatura ${e.armatura}">${eroe(e.id, undefined, e.armatura)}</button>`)
        .join('')}</div>
      <div class="potere-scelto"><p>Tocca un eroe per leggere il suo potere.</p></div>
      <div class="fila">
        <button class="tasto" data-azione="indietro" style="${stileTasto('menu')}">Indietro</button>
        <div class="difficolta" role="group" aria-label="Difficoltà degli avversari">${DIFFICOLTA.map(
          (d) => `<button data-difficolta="${d}" aria-pressed="${d === difficolta}">${NOMI_DIFFICOLTA[d]}</button>`,
        ).join('')}</div>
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
        <p><b>${e.potere}</b> · ${e.costo === null ? 'sempre attivo' : `costo ${e.costo}`} · armatura ${e.armatura}</p>
        <p>${e.testo}</p>${spiegazioni(e.testo)}`;
      palco.querySelector<HTMLButtonElement>('[data-azione=conferma]')!.disabled = false;
      return;
    }
    const azione = t.closest<HTMLButtonElement>('[data-azione]')?.dataset.azione;
    const livello = t.closest<HTMLElement>('[data-difficolta]')?.dataset.difficolta as Difficolta | undefined;
    if (livello) {
      difficolta = livello;
      scegliDifficolta(livello);
      palco.querySelectorAll<HTMLElement>('[data-difficolta]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.difficolta === livello)));
      return;
    }
    if (azione === 'conferma' && scelto) conferma(scelto, difficolta);
    else if (azione === 'indietro') indietro();
  });
  return smetti;
}
