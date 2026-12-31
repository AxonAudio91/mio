import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/philosopher/latin-400.css';
import '@fontsource/philosopher/latin-700.css';
import './pagina.css';
import { giocaPartita } from '../motore/bot/indice';
import { racconta, type Racconto } from './racconto';

const testo = (tag: string, contenuto: string, classe = '') => {
  const e = document.createElement(tag);
  e.textContent = contenuto;
  if (classe) e.className = classe;
  return e;
};

const riquadro = (titolo: string, ...figli: Node[]) => {
  const d = document.createElement('details');
  d.append(testo('summary', titolo), ...figli);
  return d;
};

function mostra(dove: HTMLElement, r: Racconto) {
  const classifica = document.createElement('ol');
  classifica.append(...r.classifica.map((x) => testo('li', x)));

  const turni = r.turni.map((t) => {
    const figli: Node[] = [testo('h3', 'Sfide del turno'), ...t.sfide.map((x) => testo('p', x)), testo('h3', 'Reclutamento')];
    for (const x of t.reclutamento) {
      const p = testo('p', ` ${x.testo}`);
      p.prepend(testo('b', `${x.chi}:`));
      figli.push(p);
    }
    figli.push(testo('h3', 'Scontri'));
    for (const s of t.scontri) {
      const passi = document.createElement('ul');
      passi.append(...s.passi.map((x) => testo('li', x)));
      const blocco = document.createElement('div');
      blocco.className = 'scontro';
      blocco.append(testo('p', s.titolo, 'titolo'), testo('p', `${s.esito}.`), riquadro('Colpo per colpo', ...s.campi.map((x) => testo('p', x)), passi));
      figli.push(blocco);
    }
    figli.push(...t.dopo.map((x) => testo('p', x, 'fuori')));
    return riquadro(`Turno ${t.numero}`, ...figli);
  });

  dove.replaceChildren(
    testo('h2', `Partita n. ${r.seme}`),
    testo('p', `Ha vinto ${r.vincitore} in ${r.turni.length} turni.`),
    riquadro('Classifica finale', classifica),
    ...turni,
  );
}

const risultato = document.querySelector<HTMLElement>('#risultato')!;
const numero = document.querySelector<HTMLInputElement>('#numero')!;

function simula(seme: number) {
  numero.value = String(seme);
  history.replaceState(null, '', `?partita=${seme}`);
  try {
    mostra(risultato, racconta(giocaPartita({ seme })));
  } catch (errore) {
    risultato.replaceChildren(testo('p', `Errore nella partita ${seme}: ${String(errore)}. Segnalalo con questo numero.`));
  }
}

document.querySelector('#nuova')!.addEventListener('click', () => simula(1 + Math.floor(Math.random() * 999_999)));
document.querySelector('#rivedi')!.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const seme = Number(numero.value);
  if (Number.isInteger(seme) && seme > 0 && seme <= 999_999_999) simula(seme);
});

const chiesta = Number(new URLSearchParams(location.search).get('partita'));
if (Number.isInteger(chiesta) && chiesta > 0) simula(chiesta);
