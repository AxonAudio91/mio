// I comandi di audio ed effetti, uguali nel menu e durante la partita.
import { suona, volumi } from './audio/audio';
import { effettiRidotti, rivediTutorial, scegliEffettiRidotti, scegliSilenzio, scegliVolume, silenzio, volumeEffetti, volumeMusica } from './tavolo/opzioni';

/** La pagina sa se gli effetti sono ridotti: ci pensano gli stili e le animazioni. */
export const applicaRidotti = () => document.documentElement.classList.toggle('ridotti', effettiRidotti());

const cursore = (quale: 'musica' | 'effetti', testo: string, valore: number) => `
  <label class="cursore"><span>${testo}</span><input type="range" min="0" max="100" step="5" value="${valore}" data-volume="${quale}" aria-label="Volume ${testo.toLowerCase()}"><output>${valore}%</output></label>`;
const interruttore = (nome: string, testo: string, acceso: boolean) =>
  `<button type="button" class="scelta interruttore" data-interruttore="${nome}" aria-pressed="${acceso}">${testo}: <b>${acceso ? 'sì' : 'no'}</b></button>`;

export const pannelloAudio = (): string => `<div class="audio">
  ${cursore('musica', 'Musica', volumeMusica())}
  ${cursore('effetti', 'Effetti', volumeEffetti())}
  ${interruttore('silenzio', 'Silenzio', silenzio())}
  ${interruttore('ridotti', 'Effetti ridotti', effettiRidotti())}
  <button type="button" class="scelta" data-rivedi>Rivedi il tutorial</button>
</div>`;

/** Ascolta i comandi del pannello, ovunque compaia dentro `radice`. */
export function ascoltaPannello(radice: HTMLElement): void {
  radice.addEventListener('click', (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>('[data-rivedi]');
    if (!b) return;
    rivediTutorial();
    b.textContent = 'Tutorial: lo rivedrai ✓';
  });
  radice.addEventListener('input', (ev) => {
    const c = ev.target as HTMLInputElement;
    const quale = c.dataset.volume as 'musica' | 'effetti' | undefined;
    if (!quale) return;
    scegliVolume(quale, Number(c.value));
    c.nextElementSibling!.textContent = `${c.value}%`;
    volumi();
  });
  radice.addEventListener('change', (ev) => {
    // Lasciato il cursore degli effetti, si sente quanto sono forti.
    if ((ev.target as HTMLElement).dataset.volume === 'effetti') suona('compra');
  });
  radice.addEventListener('click', (ev) => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('[data-interruttore]');
    if (!b) return;
    const acceso = b.getAttribute('aria-pressed') !== 'true';
    if (b.dataset.interruttore === 'silenzio') {
      scegliSilenzio(acceso);
      volumi();
    } else {
      scegliEffettiRidotti(acceso);
      applicaRidotti();
    }
    b.setAttribute('aria-pressed', String(acceso));
    b.querySelector('b')!.textContent = acceso ? 'sì' : 'no';
  });
}
