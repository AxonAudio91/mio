// La scelta dell'eroe: ritratti affiancati, potere spiegato al tocco, Conferma.
import { CARTE } from '../dati/carte';
import { immagine, stileTasto } from '../immagini';
import { eroe, spiegazioni } from './pezzi';

export function sceltaEroe(radice: HTMLElement, conferma: (id: string) => void, indietro: () => void): () => void {
  let scelto = '';
  radice.innerHTML = `
    <img class="quadro scuro" src="${immagine('fondi/tavolo')}" alt="">
    <div class="palco scelta-eroe">
      <h1>Scegli il tuo eroe</h1>
      <div class="eroi">${CARTE.eroi
        .map((e) => `<button class="eroe" data-eroe="${e.id}" aria-label="${e.nome}, armatura ${e.armatura}">${eroe(e.id, undefined, e.armatura)}</button>`)
        .join('')}</div>
      <div class="potere-scelto"><p>Tocca un eroe per leggere il suo potere.</p></div>
      <div class="fila">
        <button class="tasto" data-azione="indietro" style="${stileTasto('menu')}">Indietro</button>
        <button class="tasto" data-azione="conferma" style="${stileTasto('menu')}" disabled>Conferma</button>
      </div>
    </div>`;
  const palco = radice.querySelector<HTMLElement>('.palco')!;
  const misura = () => {
    const stile = getComputedStyle(radice);
    const l = radice.clientWidth - parseFloat(stile.paddingLeft) - parseFloat(stile.paddingRight);
    const a = radice.clientHeight - parseFloat(stile.paddingTop) - parseFloat(stile.paddingBottom);
    if (l <= 0 || a <= 0) return;
    const scala = Math.min(l / 740, a / 360);
    palco.style.width = `${l / scala}px`;
    palco.style.height = `${a / scala}px`;
    palco.style.transform = `scale(${scala})`;
  };
  const osserva = new ResizeObserver(misura);
  osserva.observe(radice);
  misura();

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
    if (azione === 'conferma' && scelto) conferma(scelto);
    else if (azione === 'indietro') indietro();
  });
  return () => osserva.disconnect();
}
