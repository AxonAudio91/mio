import { ISTRUZIONI, sistema, type Sistema } from './dispositivo';
import { icona, type ICONE } from './icone';
import { immagine, stileTasto } from './immagini';
import { NOME } from './nome';

const VOCI: [keyof typeof ICONE, string][] = [
  ['collezione', 'Collezione'],
  ['missioni', 'Missioni'],
  ['amici', 'Amici'],
  ['classifica', 'Classifica'],
];

type InvitoInstalla = Event & { prompt(): Promise<void> };

export function paginaIniziale(scena: HTMLElement, versione: string): void {
  const bottone = ([id, testo]: (typeof VOCI)[number]) =>
    `<button class="tasto b" style="${stileTasto('menu')}" data-voce="${id}">${icona(id)}<span>${testo}</span></button>`;

  scena.innerHTML = `
    <img class="quadro" src="${immagine('fondi/menu')}" alt="">
    <h1>${NOME}</h1>
    <nav class="lato sinistra">${VOCI.slice(0, 2).map(bottone).join('')}<button class="tasto b" style="${stileTasto('menu')}" data-apri="installa"><span>Installa</span></button></nav>
    <button id="gioca" class="tondo" style="${stileTasto('gioca')}">Gioca</button>
    <nav class="lato destra">${VOCI.slice(2).map(bottone).join('')}<button class="tasto b" style="${stileTasto('menu')}" data-apri="crediti">${icona('opzioni')}<span>Crediti</span></button></nav>
    <p class="versione">Versione di prova · ${versione}</p>
    <p class="prove"><a class="motore" href="${import.meta.env.BASE_URL}galleria.html">Galleria</a><a class="motore" href="${import.meta.env.BASE_URL}prova-motore.html">Prova motore</a></p>
    <p id="avviso" role="status"></p>
    <dialog id="riquadro"></dialog>`;

  const avviso = scena.querySelector<HTMLElement>('#avviso')!;
  const riquadro = scena.querySelector<HTMLDialogElement>('#riquadro')!;
  let timer = 0;
  const avvisa = (testo: string) => {
    avviso.textContent = testo;
    avviso.classList.add('su');
    clearTimeout(timer);
    timer = window.setTimeout(() => avviso.classList.remove('su'), 2200);
  };

  let invito: InvitoInstalla | null = null;
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    invito = ev as InvitoInstalla;
  });

  const apri = (html: string) => {
    riquadro.innerHTML = `${html}<form method="dialog"><button class="tasto b" style="${stileTasto('menu')}">Chiudi</button></form>`;
    riquadro.showModal();
    riquadro.scrollTop = 0;
  };

  const installa = () => {
    const mio = sistema(navigator.userAgent, navigator.maxTouchPoints);
    const ordine = [mio, ...(Object.keys(ISTRUZIONI) as Sistema[]).filter((s) => s !== mio)];
    apri(`<h2>Installa il gioco</h2>
      ${invito ? `<button class="tasto b" style="${stileTasto('menu')}" id="installa-ora">Installa adesso</button>` : ''}
      ${ordine
        .map((s) => `<h3>${ISTRUZIONI[s].titolo}${s === mio ? ' (questo dispositivo)' : ''}</h3><ol>${ISTRUZIONI[s].passi.map((p) => `<li>${p}</li>`).join('')}</ol>`)
        .join('')}`);
    riquadro.querySelector('#installa-ora')?.addEventListener('click', () => {
      void invito?.prompt();
      invito = null;
      riquadro.close();
    });
  };

  const base = import.meta.env.BASE_URL;
  const crediti = () =>
    apri(`<h2>Crediti</h2>
      <p>Personaggi, creature, sfondi e interfaccia: immagini fatte con l'intelligenza artificiale (Gemini di Google). Icona provvisoria originale.</p>
      <p>Icone di <b>Lorc</b> e <b>Delapouite</b> da game-icons.net, licenza
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, ricolorate.</p>
      <p>Caratteri MedievalSharp (wmk69) e Philosopher (The Philosopher Project Authors), licenza SIL OFL 1.1:
        <a href="${base}licenze/medievalsharp-OFL.txt" target="_blank">testo 1</a>,
        <a href="${base}licenze/philosopher-OFL.txt" target="_blank">testo 2</a>.</p>
      <p>Codice con licenza <a href="${base}licenze/codice-MIT.txt" target="_blank">MIT</a>.</p>`);

  scena.addEventListener('click', (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>('button');
    if (!b || riquadro.contains(b)) return;
    if (b.id === 'gioca') avvisa('La Battaglia non è ancora pronta: arriverà presto.');
    else if (b.dataset.apri === 'installa') installa();
    else if (b.dataset.apri === 'crediti') crediti();
    else avvisa('Arriverà più avanti.');
  });
}
