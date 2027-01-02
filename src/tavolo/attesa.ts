// Prima della partita: la ricerca degli avversari e i «giocatori pronti». È solo scena: gli avversari
// sono del computer e sono già lì. Un tocco passa oltre.
import { suona } from '../audio/audio';
import { CARTE } from '../dati/carte';
import { immagine, stileTasto } from '../immagini';
import { effettiRidotti, NOMI_DIFFICOLTA } from './opzioni';
import type { Difficolta } from '../motore/indice';
import { eroe } from './pezzi';
import { adatta } from './scala';

export const FRASI = [
  'Sette mestoli in cerca di guai',
  'Un oste che conta i cucchiai',
  'Rospi in abito da sera',
  'La banda del pane raffermo',
  'Teiere di pessimo umore',
  'Gazze con le tasche piene',
  'Candele che non si spengono',
  'Formaggi fin troppo stagionati',
  'Funghi offesi a morte',
  'Chi ha finito la zuppa?',
  'Lumache in ritardo, ma convinte',
  'Degni della vostra pentola',
  'Cuochi con conti da regolare',
  'Oche da guardia senza guardia',
];

export const CONSIGLI = [
  'Tre copie uguali diventano una creatura dorata.',
  'Congela la taverna per ritrovare le stesse carte al turno dopo.',
  'Le creature attaccano in ordine, da sinistra a destra.',
  'Tocca una carta per leggerla in grande.',
  'Quando giochi una dorata scegli un premio del livello successivo.',
  'Vendere una creatura rende una moneta.',
];

const fermo = () => document.hidden || matchMedia('(orientation: portrait) and (pointer: coarse)').matches;
const scena = (radice: HTMLElement, classe: string, html: string) => {
  radice.innerHTML = `<img class="quadro scuro" src="${immagine('fondi/sala')}" alt=""><div class="palco ${classe}">${html}</div>`;
  const palco = radice.querySelector<HTMLElement>('.palco')!;
  return { palco, smetti: adatta(radice, palco) };
};

/** Un orologio che si ferma quando il gioco non si vede. */
function ogni(ms: number, fai: (passato: number) => void): () => void {
  let passato = 0;
  const t = window.setInterval(() => {
    if (fermo()) return;
    passato += ms;
    fai(passato);
  }, ms);
  return () => clearInterval(t);
}

export function ricerca(radice: HTMLElement, difficolta: Difficolta, fatto: () => void, annulla: () => void): () => void {
  const ridotti = effettiRidotti();
  const durata = ridotti ? 1600 : 3600;
  let k = Math.floor(Math.random() * FRASI.length);
  const frase = (n: number) => FRASI[(n + FRASI.length) % FRASI.length]!;
  const consiglio = CONSIGLI[Math.floor(Math.random() * CONSIGLI.length)]!;
  const { palco, smetti } = scena(
    radice,
    'attesa',
    `<div class="finestra" role="dialog" aria-label="Ricerca avversari">
      <h2>Ricerca avversari</h2>
      <div class="centro">
        <button class="rullo" data-azione="salta-attesa" aria-label="Salta l'attesa"><i></i><span></span><b></b><span></span><i></i></button>
        <dl class="tempi"><dt>Attesa stimata</dt><dd>pochi secondi</dd><dt>Tempo trascorso</dt><dd class="trascorso">0 s</dd><dt>Avversari</dt><dd>computer · ${NOMI_DIFFICOLTA[difficolta]}</dd></dl>
      </div>
      <p class="consiglio">${consiglio}</p>
      <button class="tasto" data-azione="annulla" style="${stileTasto('menu')}">Annulla</button>
    </div>`,
  );
  const [sopra, sotto] = [...palco.querySelectorAll<HTMLElement>('.rullo span')];
  const mezzo = palco.querySelector<HTMLElement>('.rullo b')!;
  const scrivi = (centro?: string) => {
    sopra!.textContent = frase(k - 1);
    mezzo.textContent = centro ?? frase(k);
    sotto!.textContent = frase(k + 1);
  };
  scrivi();
  let finito = false;
  let prossimo = 0;
  let attesaFine = 0;
  const chiudi = () => {
    finito = true;
    ferma();
    clearTimeout(attesaFine);
    smetti();
  };
  const ferma = ogni(50, (t) => {
    palco.querySelector('.trascorso')!.textContent = `${Math.floor(t / 1000)} s`;
    if (t >= durata) {
      ferma();
      scrivi('Avversari trovati!');
      palco.querySelector('.rullo')!.classList.add('trovati');
      suona('turno-vinto');
      attesaFine = window.setTimeout(() => !finito && (chiudi(), fatto()), 700);
      return;
    }
    if (t < prossimo) return;
    // Il rullo rallenta alla fine; con gli effetti ridotti le frasi cambiano con calma.
    prossimo = t + (ridotti ? 700 : 110 + Math.max(0, t - durata + 1300) * 0.22);
    k++;
    scrivi();
    if (!ridotti) mezzo.animate([{ transform: 'translateY(-14px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], 100);
    suona('rullo');
  });
  palco.addEventListener('click', (ev) => {
    const azione = (ev.target as Element).closest<HTMLElement>('[data-azione]')?.dataset.azione;
    if (finito || !azione) return;
    chiudi();
    if (azione === 'annulla') annulla();
    else fatto();
  });
  return chiudi;
}

export function pronti(radice: HTMLElement, io: string, avversario: { eroe: string; nome: string }, fazioni: string[], fatto: () => void): () => void {
  const passo = effettiRidotti() ? 90 : 230;
  const { palco, smetti } = scena(
    radice,
    'attesa pronti',
    `<button class="salta-tutto" data-azione="salta-attesa" aria-label="Vai al tavolo">
      <span class="conta" role="status"><b>1/8</b> giocatori pronti</span>
      <span class="fazioni">In questa partita: ${fazioni.map((id) => CARTE.fazioni.find((f) => f.id === id)!.nome).join(' · ')}</span>
      <span class="sfida">
        <span class="lui">${eroe(avversario.eroe)}<em>${avversario.nome}</em></span>
        <strong>contro</strong>
        <span class="io">${eroe(io)}<em>Tu</em></span>
      </span>
      <span class="vai">Tocca per andare al tavolo</span>
    </button>`,
  );
  let n = 1;
  let finito = false;
  const chiudi = () => {
    finito = true;
    ferma();
    smetti();
  };
  const vai = () => {
    if (finito) return;
    chiudi();
    fatto();
  };
  const ferma = ogni(passo, (t) => {
    if (n < 8) {
      n++;
      palco.querySelector('.conta b')!.textContent = `${n}/8`;
      suona('tic', 0.6, 0.8 + n * 0.06);
      if (n === 8) {
        palco.classList.add('contro');
        suona('battaglia');
      }
    } else if (t >= passo * 8 + (effettiRidotti() ? 600 : 1300)) vai();
  });
  palco.addEventListener('click', vai);
  return chiudi;
}
