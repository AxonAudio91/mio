// La miccia degli ultimi secondi, con la corda e la fiamma disegnate dall'utente. Si muove con un'unica animazione lineare lunga quanto la miccia:
// niente inseguimenti a scatti. Il conto del turno resta del tavolo, qui si allinea soltanto.
// (Con una transizione di `left` riavviata ogni 100 ms, l'iPhone faceva ripartire la fiamma
// dall'inizio ogni volta.)

import { immagine } from '../immagini';

const CORDA = immagine('tavolo/miccia-corda');
const FIAMMA = immagine('tavolo/miccia-fiamma');

/** Oltre questa differenza (ms) l'animazione si rimette in pari col conto. */
const TOLLERANZA = 200;

export function miccia(el: HTMLElement, secondi: number) {
  el.innerHTML = `<span class="taglio"><i style="background-image:url(${CORDA})"></i></span><span class="fiamma"><b style="background-image:url(${FIAMMA})"></b></span>`;
  // La miccia compare a dieci secondi dalla fine: le immagini devono essere già pronte.
  for (const src of [CORDA, FIAMMA]) {
    const img = new Image();
    img.src = src;
    img.decode().catch(() => {});
  }
  const [taglio, corda, fiamma] = ['.taglio', 'i', '.fiamma'].map((s) => el.querySelector<HTMLElement>(s)!);
  const durata = secondi * 1000;
  let moti: Animation[] = [];

  const muovi = (nodo: HTMLElement, fino: number) =>
    nodo.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${fino}%)` }], { duration: durata, easing: 'linear', fill: 'both' });

  const ferma = () => moti.forEach((m) => m.playState === 'running' && m.pause());

  return {
    ferma,
    /** `restano` in secondi; null quando la miccia non c'è. */
    segna(restano: number | null) {
      el.hidden = restano === null;
      if (restano === null) {
        moti.forEach((m) => m.cancel());
        moti = [];
        return;
      }
      // La corda si accorcia da destra (il taglio va a sinistra e il disegno resta fermo), la fiamma la segue.
      if (!moti.length) moti = [muovi(taglio!, -100), muovi(corda!, 100), muovi(fiamma!, -100)];
      const ora = Math.min(durata, Math.max(0, durata - restano * 1000));
      if (Math.abs(Number(moti[0]!.currentTime ?? 0) - ora) > TOLLERANZA) for (const m of moti) m.currentTime = ora;
      // `play` su un'animazione finita la farebbe ricominciare.
      if (ora < durata) for (const m of moti) if (m.playState === 'paused') m.play();
    },
  };
}
