// Galleria: tutti i pezzi montati, con testi e numeri presi da carte.json.
import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/philosopher/latin-400.css';
import '@fontsource/philosopher/latin-700.css';
import '../immagini.css';
import './pagina.css';
import { avviaAudio } from '../audio/audio';
import { apriProva } from './prova-effetto';
import { CARTE } from '../dati/carte';
import { carta, cornicePer, immagine, pedina, simbolo, stileTasto, type Cornice, type Pulsante, type Simbolo } from '../immagini';

const dove = document.querySelector<HTMLElement>('#galleria')!;
const riquadro = document.querySelector<HTMLDialogElement>('#riquadro')!;
let dorate = false;
let grandi: string[] = [];
/** Per ogni voce, la carta di cui si può provare l'effetto. */
let prove: (string | null)[] = [];

/** Una voce toccabile: il pezzo piccolo e, al tocco, quello grande. */
const voce = (piccolo: string, nome: string, grande: string, effetto: string | null = nome): string => {
  grandi.push(grande);
  prove.push(effetto);
  return `<button class="voce" data-grande="${grandi.length - 1}">${piccolo}<span>${nome}</span></button>`;
};

const sezione = (titolo: string, voci: string[], classe = 'griglia') =>
  `<section><h2>${titolo}</h2><div class="${classe}">${voci.join('')}</div></section>`;

/** Le fazioni nell'ordine dei dati; per ultimi gli Avventori, che non ne hanno una. */
const FAZIONI = [...CARTE.fazioni, { id: 'avventori', nome: 'Avventori' }];

/** Una sezione per fazione, dal livello più basso al più alto. */
const fazioni = () => FAZIONI.map((f) =>
  `<section class="fazione" id="fazione-${f.id}"><h2>${f.nome}<button class="su" data-vai="scelta-fazione">Su ↑</button></h2><div class="griglia">${CARTE.creature
    .filter((c) => c.fazione === f.id)
    .sort((a, b) => a.livello - b.livello)
    .map(creatura)
    .join('')}</div></section>`);

function creatura(c: (typeof CARTE.creature)[number] | (typeof CARTE.gettoni)[number]): string {
  const oro = dorate && 'dorata' in c;
  const numeri = { nome: c.nome, livello: c.livello, attacco: c.attacco * (oro ? 2 : 1), salute: c.salute * (oro ? 2 : 1) };
  const testo = 'testo' in c ? (oro ? (c.dorata as string) : (c.testo as string)) : '';
  return voce(pedina({ ...numeri, cornice: cornicePer(c.abilita, oro) }), c.nome, carta({ ...numeri, testo, dorata: oro, targa: c.fazione }));
}

function interfaccia(): string {
  const stati = (p: Pulsante, testo: string, classe: 'tasto' | 'tondo') =>
    `<div class="fila"><button class="${classe}" style="${stileTasto(p)}">${testo}</button><button class="${classe} premuto" style="${stileTasto(p)}">Premuto</button><button class="${classe}" style="${stileTasto(p)}" disabled>Spento</button></div>`;
  const larghi: [Pulsante, string][] = [['menu', 'Collezione'], ['potenzia', 'Potenzia'], ['ricambia', 'Ricambia'], ['congela', 'Congela']];
  const simboli: [Simbolo, number][] = [['attacco', 12], ['salute', 30], ['armatura', 10], ['livello', 6], ['moneta', 3]];
  const cornici: [Cornice, string][] = [['normale', 'Normale'], ['provocazione', 'Provocazione'], ['scudo', 'Scudo'], ['dorata', 'Dorata'], ['dorata-provocazione', 'Dorata con Provocazione']];
  return [
    `<section><h2>Pulsanti</h2>${larghi.map(([p, t]) => stati(p, t, 'tasto')).join('')}
      <div class="fila"><button class="tasto largo" style="${stileTasto('menu')}">Pulsante allargato senza deformarsi</button></div>
      <div class="fila"><button class="tasto largo" style="${stileTasto('ricambia')}">Ricambia le creature · 1 moneta</button></div>
      ${stati('gioca', 'Gioca', 'tondo')}${stati('potere', 'Potere', 'tondo')}</section>`,
    sezione('Simboli', simboli.map(([s, n]) => `<div class="prova-simbolo">${simbolo(s, n)}</div>`), 'fila'),
    sezione('Cornici', cornici.map(([c, n]) => `<figure><img src="${immagine(`cornici/${c}`)}" alt=""><figcaption>${n}</figcaption></figure>`)),
    sezione('Carte vuote', ['normale', 'dorata'].map((c) => `<figure class="vuota"><img src="${immagine(`carte/${c}`)}" alt=""><figcaption>${c}</figcaption></figure>`), 'fila'),
    sezione('Fondi', [['tavolo', 'Tavolo'], ['menu', 'Menu'], ['sala', 'Attesa']].map(([f, n]) => `<figure class="fondo"><img src="${immagine(`fondi/${f}`)}" alt="" loading="lazy"><figcaption>${n}</figcaption></figure>`), 'fila'),
  ].join('');
}

function disegna() {
  grandi = [];
  prove = [];
  const eroi = CARTE.eroi.map((e) => {
    const p = { nome: e.nome, cornice: (dorate ? 'dorata' : 'normale') as Cornice, armatura: e.armatura };
    return voce(pedina(p), e.nome, carta({ nome: e.nome, testo: `${e.potere}: ${e.testo}`, costo: e.costo ?? undefined, dorata: dorate }), e.potere);
  });
  const oste = CARTE.locandiere;
  eroi.push(voce(pedina({ nome: oste.nome, cornice: 'normale' }), oste.nome, carta({ nome: oste.nome, testo: oste.testo }), null));

  const magie = CARTE.magie.map((m) => {
    const c = carta({ nome: m.nome, testo: m.testo, livello: m.livello, costo: m.costo, targa: 'magia' });
    return voce(c, m.nome, c);
  });

  dove.innerHTML = [
    '<p class="guida">Le creature sono alla grandezza che avranno sul tavolo del telefono. Tocca un pezzo per vedere la carta grande.</p>',
    `<nav id="scelta-fazione" aria-label="Vai a una fazione">${FAZIONI.map((f) => `<button data-vai="fazione-${f.id}">${f.nome}</button>`).join('')}</nav>`,
    sezione('Eroi e oste', eroi),
    ...fazioni(),
    sezione('Gettoni', CARTE.gettoni.map(creatura)),
    sezione('Magie', magie, 'griglia magie'),
    interfaccia(),
  ].join('');
}

dove.addEventListener('click', (ev) => {
  // Si scorre senza cambiare indirizzo: «indietro» deve riportare al gioco.
  const vai = (ev.target as Element).closest<HTMLElement>('[data-vai]');
  if (vai) return document.getElementById(vai.dataset.vai!)!.scrollIntoView();
  const v = (ev.target as Element).closest<HTMLElement>('.voce');
  if (!v) return;
  const i = Number(v.dataset.grande);
  const effetto = prove[i];
  riquadro.innerHTML = `${grandi[i]}<form method="dialog">${effetto ? `<button type="button" class="tasto" data-prova style="${stileTasto('menu')}">Prova effetto</button>` : ''}<button class="tasto" style="${stileTasto('menu')}">Chiudi</button></form>`;
  riquadro.querySelector('[data-prova]')?.addEventListener('click', () => apriProva(riquadro, effetto!, v.querySelector('.pedina, .carta')!.outerHTML));
  riquadro.showModal();
});
riquadro.addEventListener('click', (ev) => {
  if (ev.target === riquadro) riquadro.close();
});
document.querySelector<HTMLInputElement>('#dorate')!.addEventListener('change', (ev) => {
  dorate = (ev.target as HTMLInputElement).checked;
  disegna();
});
document.querySelector<HTMLInputElement>('#grandi')!.addEventListener('change', (ev) => {
  document.body.classList.toggle('grandi', (ev.target as HTMLInputElement).checked);
});
avviaAudio();
disegna();
