// Il menu principale e il menu Battaglia.
import { musica } from './audio/audio';
import { ISTRUZIONI, sistema, type Sistema } from './dispositivo';
import type { ICONE } from './icone';
import { immagine, stileTasto } from './immagini';
import { NOME } from './nome';
import { apriAmici } from './online/amici';
import { SERVER } from './online/conto';
import { pulito } from './online/posto';
import { ascoltaPartite, manda } from './online/presenza';
import { applicaRidotti, ascoltaPannello, pannelloAudio } from './pannello-audio';
import { difficoltaScelta, NOMI_DIFFICOLTA, scegliDifficolta } from './tavolo/opzioni';
import { adatta } from './tavolo/scala';
import { DIFFICOLTA, type Difficolta } from './motore/indice';

type Voce = [keyof typeof ICONE | null, string];
const MODI: string[] = ['Partita classica', 'Avventura', 'Tornei'];
const IN_BASSO: Voce[] = [['collezione', 'Collezione'], ['missioni', 'Missioni'], ['amici', 'Amici']];

export interface Gioco {
  /** Comincia una partita (se ce n'è una in corso, lo chiede). */
  gioca(): void;
  riprendi(): void;
  /** Partite online: apre la stanza; con `invito`, entra in quella stanza. */
  amici(invito?: string): void;
  /** Cosa dire della partita salvata, o null se non c'è. */
  salvata(): { testo: string; finita: boolean } | null;
}

type InvitoInstalla = Event & { prompt(): Promise<void> };

export function paginaIniziale(scena: HTMLElement, versione: string, crea: (tornato: () => void) => Gioco): void {
  const tasto = (attributi: string, testo: string, classe = '') =>
    `<button class="tasto ${classe}" style="${stileTasto('menu')}" ${attributi}>${testo}</button>`;
  const inArrivo = (testo: string, classe = '') =>
    `<button class="voce ${classe}" data-arrivo="${testo}" aria-label="${testo}, in arrivo"><span>${testo}</span><small>in arrivo</small></button>`;
  const base = import.meta.env.BASE_URL;
  const disegnata = (nome: string) => `<img class="icona-menu" src="${immagine(`menu/${nome}`)}" alt="">`;

  scena.innerHTML = `
    <img class="quadro" src="${immagine('fondi/menu')}" alt="">
    <div class="palco menu-palco">
      <section class="principale" aria-label="Menu principale">
        <h1>${NOME}</h1>
        <nav class="modi">
          ${tasto('data-vai="battaglia"', 'Battaglia', 'grande')}
          ${MODI.map((m) => inArrivo(m)).join('')}
        </nav>
        <nav class="barra">
          ${IN_BASSO.map(([i, t]) =>
            // «Amici» si accende quando la pubblicazione ha un server da indicare.
            i === 'amici' && SERVER
              ? `<button class="voce piccola" data-apri="amici">${disegnata(i)}<span>${t}</span></button>`
              : `<button class="voce piccola" data-arrivo="${t}" aria-label="${t}, in arrivo">${disegnata(i!)}<span>${t}</span><small>in arrivo</small></button>`,
          ).join('')}
          <button class="voce piccola" data-apri="opzioni">${disegnata('opzioni')}<span>Opzioni</span></button>
          <button class="voce piccola" data-apri="installa"><span>Installa</span></button>
          <button class="voce piccola" data-apri="crediti"><span>Crediti</span></button>
        </nav>
        <p class="versione">Versione di prova · ${versione}</p>
      </section>
      <section class="battaglia-menu" aria-label="Menu Battaglia" hidden>
        <div class="vetrina">
          <h2>Battaglia</h2>
          <div class="illustrazione" role="img" aria-label="L'oste della taverna tra due combattenti">
            <img class="ala sx" src="${immagine('arte/gazza-spadaccina')}" alt="">
            <img class="centrale" src="${immagine('arte/il-lanternone')}" alt="">
            <img class="ala dx" src="${immagine('arte/sergente-grufolo')}" alt="">
          </div>
          <p class="motto">Otto combattenti entrano in taverna. Ne resta uno.</p>
          <nav class="sotto-vetrina">
            ${tasto('data-vai="principale"', 'Indietro', 'indietro')}
            ${SERVER ? tasto('data-amici', 'Con gli amici', 'con-amici') : ''}
            ${inArrivo('Collezione')}${inArrivo('Pacchetti')}
          </nav>
        </div>
        <aside class="lato-gioca">
          <div class="riquadri">${inArrivo('Classifica')}${inArrivo('Ricompense')}</div>
          <p class="etichetta">Difficoltà degli avversari</p>
          <div class="difficolta" role="group" aria-label="Difficoltà degli avversari">${DIFFICOLTA.map(
            (d) => `<button data-difficolta="${d}" aria-pressed="${d === difficoltaScelta()}">${NOMI_DIFFICOLTA[d]}</button>`,
          ).join('')}</div>
          <button id="gioca" class="tondo" style="${stileTasto('gioca')}">Gioca</button>
          <button class="tasto riprendi" style="${stileTasto('menu')}" hidden></button>
        </aside>
      </section>
    </div>
    <div class="richiamo" role="status" hidden></div>
    <p id="avviso" role="status"></p>
    <dialog id="riquadro"></dialog>`;

  const q = <T extends HTMLElement = HTMLElement>(s: string) => scena.querySelector<T>(s)!;
  const palco = q('.palco');
  adatta(scena, palco);
  const avviso = q('#avviso');
  const riquadro = q<HTMLDialogElement>('#riquadro');

  const mostra = (vista: 'principale' | 'battaglia') => {
    q('.principale').hidden = vista !== 'principale';
    q('.battaglia-menu').hidden = vista !== 'battaglia';
    const salvata = gioco.salvata();
    const riprendi = q('.riprendi');
    riprendi.hidden = !salvata;
    if (salvata) riprendi.innerHTML = salvata.finita ? 'Vedi il risultato' : `Riprendi · ${salvata.testo}`;
    musica('menu');
  };
  const gioco = crea(() => mostra('battaglia'));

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

  const crediti = () =>
    apri(`<h2>Crediti</h2>
      <p>Personaggi, creature, sfondi e interfaccia: icone e immagini fatte con l'intelligenza artificiale (Gemini di Google).</p>
      <p>Effetti sonori: pacchetti di <b>Kenney</b> (kenney.nl), licenza
        <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a>, ritoccati e uniti a suoni originali.
        Musiche «Notturna alla Taverna», «Merry ale and mirth» e «Sword Song of the Round Table»: fatte con l'IA di
        <a href="https://suno.com" target="_blank" rel="noopener">Suno</a> (piano gratuito). Non si possono copiare né riusare.</p>
      <p>Icone di <b>Lorc</b> e <b>Delapouite</b> da game-icons.net, licenza
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, ricolorate.</p>
      <p>Caratteri MedievalSharp (wmk69) e Philosopher (The Philosopher Project Authors), licenza SIL OFL 1.1:
        <a href="${base}licenze/medievalsharp-OFL.txt" target="_blank">testo 1</a>,
        <a href="${base}licenze/philosopher-OFL.txt" target="_blank">testo 2</a>.</p>
      <p>Codice con licenza <a href="${base}licenze/codice-MIT.txt" target="_blank">MIT</a>.</p>
      <p class="prove"><a class="motore" href="${base}galleria.html">Galleria</a><a class="motore" href="${base}prova-motore.html">Prova motore</a></p>`);

  const amici = () => {
    apri('<div class="amici"></div>');
    const chiudi = apriAmici(riquadro.querySelector<HTMLElement>('.amici')!);
    riquadro.addEventListener('close', chiudi, { once: true });
  };

  // Un invito o una partita online in corso si vedono subito, ovunque nei menu.
  const richiamo = q('.richiamo');
  ascoltaPartite((a) => {
    if (a.tipo !== 'stanze') return;
    const invito = a.inviti[0];
    const inCorso = a.mia && a.mia.fase !== 'finita';
    richiamo.hidden = !inCorso && !invito;
    richiamo.innerHTML = inCorso
      ? `<span>Hai una partita con gli amici in corso.</span>${tasto('data-amici', 'Rientra')}`
      : invito
        ? `<span><b>${pulito(invito.da)}</b> ti invita in Battaglia.</span>${tasto(`data-invito="${pulito(invito.stanza)}"`, 'Entra')}${tasto(`data-rifiuta="${pulito(invito.stanza)}"`, 'No')}`
        : '';
  });

  ascoltaPannello(scena);
  applicaRidotti();
  scena.addEventListener('click', (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>('button');
    if (!b || riquadro.contains(b)) return;
    const livello = b.dataset.difficolta as Difficolta | undefined;
    if (livello) {
      scegliDifficolta(livello);
      scena.querySelectorAll<HTMLElement>('[data-difficolta]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    } else if (b.id === 'gioca') gioco.gioca();
    else if (b.hasAttribute('data-amici')) gioco.amici();
    else if (b.dataset.invito) gioco.amici(b.dataset.invito);
    else if (b.dataset.rifiuta) manda({ tipo: 'rifiuta', stanza: b.dataset.rifiuta });
    else if (b.classList.contains('riprendi')) gioco.riprendi();
    else if (b.dataset.vai) mostra(b.dataset.vai as 'principale' | 'battaglia');
    else if (b.dataset.apri === 'installa') installa();
    else if (b.dataset.apri === 'amici') amici();
    else if (b.dataset.apri === 'crediti') crediti();
    else if (b.dataset.apri === 'opzioni') apri(`<h2>Opzioni</h2>${pannelloAudio()}`);
    else if (b.dataset.arrivo) avvisa(`${b.dataset.arrivo}: arriverà più avanti.`);
  });
  mostra('principale');
}
