// Lo stendardo che annuncia «Scontro!» e «Reclutamento». Il disegno è dell'utente, la scritta la mette
// il gioco. Si muovono solo posizione, grandezza e trasparenza, e sotto il tavolo cambia.
import { immagine } from '../immagini';

const DISEGNO = immagine('tavolo/stendardo-fase');

/** Da chiamare entrando al tavolo: il primo annuncio non deve aspettare l'immagine. */
export function preparaStendardo(): void {
  const img = new Image();
  img.src = DISEGNO;
  img.decode().catch(() => {});
}

/** Mostra lo stendardo per `ms` millisecondi; poi si toglie da solo. */
export function annuncia(palco: HTMLElement, testo: string, ms: number, ridotti: boolean): void {
  palco.querySelector('.fase')?.remove();
  const el = document.createElement('div');
  el.className = 'fase';
  el.setAttribute('role', 'status');
  // La scritta segue la curva del cartiglio (le misure sono quelle del disegno, 1200x491).
  el.innerHTML = `<i></i><div><img src="${DISEGNO}" alt="" decoding="sync">
    <svg viewBox="0 0 1200 491"><path id="cartiglio" d="M325 282 Q600 224 875 282" fill="none"/>
    <text><textPath href="#cartiglio" startOffset="50%">${testo}</textPath></text></svg></div>`;
  palco.append(el);
  const [velo, telo] = [el.querySelector('i')!, el.querySelector('div')!];
  velo.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: ms, fill: 'both' });
  const fermo = 'translateY(0) scale(1)';
  telo.animate(
    ridotti
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }]
      : [
          { opacity: 0, transform: 'translateY(-46px) scale(.72)', easing: 'cubic-bezier(.2,.7,.3,1)' },
          { opacity: 1, transform: 'translateY(3px) scale(1.04)', offset: 0.2, easing: 'ease-in-out' },
          { opacity: 1, transform: fermo, offset: 0.3 },
          { opacity: 1, transform: 'translateY(0) scale(1.025)', offset: 0.75, easing: 'cubic-bezier(.5,0,.8,.4)' },
          { opacity: 0, transform: 'translateY(-34px) scale(1.1)' },
        ],
    { duration: ms, fill: 'both' },
  ).onfinish = () => el.remove();
}
