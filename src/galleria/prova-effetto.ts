// «Prova effetto»: fa vedere e sentire una carta, un momento alla volta o tutti di fila.
import { DURATA_SCENA, effettoCarta, scenaCarta, voloCarta, type ScenaAperta } from '../carte-effetti/disegna';
import { CREATURE, MAGIE, POTERI, SCENE } from '../carte-effetti/schede';
import { suonaCarta, type Momento } from '../carte-effetti/suoni';
import { effettiRidotti, silenzio, volumeEffetti } from '../tavolo/opzioni';

const NOMI: Record<Momento, string> = { ingresso: 'Ingresso', attacco: 'Attacco', abilita: 'Abilità', morte: 'Morte', scena: 'Scena' };

export function apriProva(riquadro: HTMLDialogElement, nome: string, figura: string): void {
  const creatura = CREATURE[nome];
  const momenti: Momento[] = creatura ? [...(SCENE[nome] ? (['scena'] as const) : []), 'ingresso', 'attacco', 'abilita', 'morte'] : ['abilita'];
  const racconto = (creatura ?? MAGIE[nome] ?? POTERI[nome])!.racconto;
  const muto = silenzio() || volumeEffetti() === 0;
  riquadro.innerHTML = `
    <div class="prova-cornice"><div class="prova-palco">
      <span class="prova-attore">${figura}</span>
      ${creatura ? `<span class="prova-attore bersaglio">${figura}</span>` : ''}
      <div class="prova-strato" aria-hidden="true"></div>
      <p class="prova-titolo"></p><p class="prova-racconto">${racconto}</p>
    </div></div>
    <div class="prova-comandi">
      ${momenti.map((m) => `<button type="button" data-momento="${m}">${NOMI[m]}</button>`).join('')}
      ${momenti.length > 1 ? '<button type="button" data-momento="tutto">Tutto</button>' : ''}
      <button type="button" data-chiudi>Chiudi</button>
    </div>
    ${muto ? '<p class="prova-nota">Il suono è spento nelle Opzioni del gioco.</p>' : ''}`;

  const cornice = riquadro.querySelector<HTMLElement>('.prova-cornice')!;
  const palco = riquadro.querySelector<HTMLElement>('.prova-palco')!;
  const strato = riquadro.querySelector<HTMLElement>('.prova-strato')!;
  const attore = riquadro.querySelector<HTMLElement>('.prova-attore')!;
  const titolo = riquadro.querySelector<HTMLElement>('.prova-titolo')!;
  const misura = () => {
    const s = Math.min(1, (innerWidth - 16) / 420, Math.max(160, innerHeight - (muto ? 130 : 108)) / 340);
    palco.style.transform = `scale(${s})`;
    cornice.style.width = `${420 * s}px`;
    cornice.style.height = `${340 * s}px`;
  };
  misura();
  addEventListener('resize', misura);

  let timer: number[] = [];
  let scena: ScenaAperta | null = null;
  const ferma = () => {
    timer.forEach(clearTimeout);
    timer = [];
    scena?.chiudi();
    strato.innerHTML = '';
    attore.getAnimations().forEach((a) => a.cancel());
  };
  const [io, lui] = [{ x: 130, y: 150 }, { x: 320, y: 150 }];

  function mostra(momento: Momento) {
    const modo = { ridotti: effettiRidotti() };
    titolo.textContent = creatura ? NOMI[momento] : nome;
    if (momento === 'scena') {
      scena = scenaCarta(palco, nome, modo);
      suonaCarta(nome, 'scena');
      return;
    }
    const punto = momento === 'attacco' ? { x: 290, y: 150 } : io;
    if (momento === 'attacco' && !modo.ridotti)
      attore.animate([{ translate: '0 0' }, { translate: '-14px 0', offset: 0.25 }, { translate: '150px 0', offset: 0.55 }, { translate: '0 0' }], { duration: 700, easing: 'ease-in-out' });
    if (momento === 'morte') attore.animate([{ opacity: 1, filter: 'none' }, { opacity: 0.15, filter: 'grayscale(1)', offset: 0.3 }, { opacity: 0.15, filter: 'grayscale(1)', offset: 0.8 }, { opacity: 1, filter: 'none' }], 1300);
    const parti = () => {
      effettoCarta(strato, punto, nome, momento, modo);
      suonaCarta(nome, momento);
      if (momento === 'abilita' && creatura) voloCarta(strato, io, lui, nome, modo);
    };
    if (momento === 'attacco') timer.push(window.setTimeout(parti, 360));
    else parti();
  }

  const tutto = () => {
    let quando = 0;
    for (const m of momenti) {
      timer.push(window.setTimeout(() => mostra(m), quando));
      quando += m === 'scena' ? DURATA_SCENA + 200 : 1300;
    }
  };

  riquadro.querySelector('.prova-comandi')!.addEventListener('click', (ev) => {
    const b = (ev.target as Element).closest('button');
    if (!b) return;
    if (b.hasAttribute('data-chiudi')) return riquadro.close();
    ferma();
    if (b.dataset.momento === 'tutto') tutto();
    else mostra(b.dataset.momento as Momento);
  });
  riquadro.addEventListener(
    'close',
    () => {
      ferma();
      removeEventListener('resize', misura);
      riquadro.innerHTML = '';
    },
    { once: true },
  );
  // Un attimo perché l'audio si accenda con questo tocco.
  timer.push(window.setTimeout(momenti.length > 1 ? tutto : () => mostra('abilita'), 250));
}
