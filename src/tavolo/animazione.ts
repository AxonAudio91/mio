// Lo scontro animato. Mostra gli eventi del motore nel loro ordine e non decide nulla.
// Si muovono solo posizione, grandezza e trasparenza, che il telefono disegna senza fatica.
import { musica, suona, type Suono } from '../audio/audio';
import { effettoCarta, scenaCarta, voloCarta, type ScenaAperta } from '../carte-effetti/disegna';
import { SCENE } from '../carte-effetti/schede';
import { preparaCarte, suonaCarta, type Momento } from '../carte-effetti/suoni';
import { immagine, stileTasto } from '../immagini';
import type { Creatura, EventoScontro, Scontro } from '../motore/tipi';
import * as P from './pezzi';
import { applica, campiIniziali, colpoFinale, fretta, passi, trova, type Unita } from './regia';

const PASSO = 80; // distanza tra due creature
const FILA = 104; // altezza di una fila
const INTERROTTO = Symbol('interrotto');
/** I disegni del colpo finale e dei danni. */
const COLPO = { volo: immagine('colpo/volo'), carica: immagine('colpo/carica'), impatto: immagine('colpo/impatto'), segno: immagine('colpo/segno') };
/** Millisecondi a velocità 1. Con «salta» tutto il resto va molto più in fretta. */
const SVELTO = 2.5;

export interface EroeInScena {
  id: string;
  nome: string;
  salute: number;
  armatura: number;
  livello: number;
}

export interface Arena {
  scontro: Scontro;
  /** Il mio lato nello scontro: sta sempre in basso. */
  mio: 0 | 1;
  io: EroeInScena;
  avversario: EroeInScena;
  /** Salute e armatura di chi perde dopo il colpo (null se nessuno subisce danni). */
  dopo: { salute: number; armatura: number; eliminato: boolean } | null;
  velocita(): number;
  /** Effetti ridotti: niente schegge né scosse. */
  ridotti(): boolean;
  fermo(): boolean;
  /** Lo stendardo che annuncia il cambio di fase; resta mentre il tavolo cambia sotto. */
  annuncia(testo: string): void;
  /** Il colpo all'eroe è arrivato: si può aggiornare la classifica. */
  colpito(): void;
  finito(): void;
}

export interface Regia {
  salta(): void;
  chiudi(): void;
}

export function animaScontro(el: HTMLElement, a: Arena): Regia {
  const { scontro, mio } = a;
  const elenco = passi(scontro.eventi);
  let campi = campiIniziali(scontro.eventi);
  const altro = (1 - mio) as 0 | 1;
  let giro = 0; // cambia quando si salta o si chiude
  let saltato = false;
  let attacchi = 0;
  let fatti = 0; // passi già mostrati
  const timer = new Set<number>();
  for (const src of Object.values(COLPO)) new Image().src = src;

  el.innerHTML = `
    <div class="eroe-scontro su" data-lato="${altro}">${P.eroe(a.avversario.id, a.avversario.salute, a.avversario.armatura)}<span class="chi">${a.avversario.nome}</span></div>
    <div class="combattenti"></div>
    <div class="eroe-scontro giu" data-lato="${mio}">${P.eroe(a.io.id, a.io.salute, a.io.armatura)}<span class="chi">Tu</span></div>
    <div class="effetti"></div>`;
  const zona = el.querySelector<HTMLElement>('.combattenti')!;
  const effetti = el.querySelector<HTMLElement>('.effetti')!;
  const eroeDi = (lato: 0 | 1) => el.querySelector<HTMLElement>(`.eroe-scontro[data-lato="${lato}"]`)!;

  // Tutte le immagini dello scontro, anche di chi comparirà o perderà lo Scudo, si preparano subito:
  // così un cambio di cornice non fa sfarfallare la creatura.
  const pronte = new Map<string, HTMLImageElement>();
  const prepara = (c: Creatura) => {
    for (const forma of [c, { ...c, scudo: !c.scudo }])
      for (const [, src] of P.creatura(forma).matchAll(/src="([^"]+)"/g)) {
        if (pronte.has(src!)) continue;
        const img = new Image();
        img.src = src!;
        img.decode().catch(() => {});
        pronte.set(src!, img);
      }
  };
  for (const e of scontro.eventi) {
    if (e.tipo === 'inizio') e.campi.flat().forEach(prepara);
    else if (e.tipo === 'evoca' || e.tipo === 'rinascita') prepara(e.creatura);
  }

  /** Saltando lo scontro i suoni tacciono, per non accavallarsi. */
  const senti = (nome: Suono, volume = 1, ritmo = 1) => !saltato && suona(nome, volume, ritmo);
  const vario = () => 0.92 + Math.random() * 0.16;

  // ——— Tempo ———
  const passoTempo = () => a.velocita() * fretta(attacchi) * (saltato ? SVELTO : 1);
  const durata = (ms: number) => ms / passoTempo();
  const attendi = (ms: number) => {
    const mioGiro = giro;
    let resta = durata(ms);
    let prima = performance.now();
    return new Promise<void>((ok, no) => {
      const tic = () => {
        const t = window.setTimeout(() => {
          timer.delete(t);
          if (mioGiro !== giro) return no(INTERROTTO);
          const ora = performance.now();
          const inPausa = a.fermo();
          if (!inPausa) resta -= ora - prima;
          prima = ora;
          pausa(inPausa);
          if (resta <= 0) ok();
          else tic();
        }, Math.min(40, Math.max(1, resta)));
        timer.add(t);
      };
      tic();
    });
  };
  let ferme: Animation[] = [];
  const pausa = (si: boolean) => {
    if (si && !ferme.length) {
      ferme = el.getAnimations({ subtree: true }).filter((x) => x.playState === 'running');
      ferme.forEach((x) => x.pause());
    } else if (!si && ferme.length) {
      ferme.forEach((x) => x.playState === 'paused' && x.play());
      ferme = [];
    }
  };
  const anima = (nodo: Element, fotogrammi: Keyframe[], ms: number, opzioni: KeyframeAnimationOptions = {}) =>
    nodo.animate(fotogrammi, { duration: durata(ms), easing: 'ease-out', ...opzioni });

  // ——— Le carte: effetto e suono propri ———
  const modo = () => ({ ridotti: a.ridotti(), ritmo: passoTempo() });
  const diCarta = (punto: { x: number; y: number }, nome: string, momento: Exclude<Momento, 'scena'>, volume = 1) => {
    if (saltato) return;
    effettoCarta(effetti, punto, nome, momento, modo());
    // Colpi, cadute ed evocazioni suonano di solo legno: la voce della carta si sente per le abilità.
    if (momento === 'abilita') suonaCarta(nome, momento, volume);
  };
  /** La carta di cui si sta risolvendo l'effetto. */
  let fonteCorrente = '';
  let scena: ScenaAperta | null = null;
  const sceneViste = new Set<number>();
  /** La scena di una carta forte: una volta per creatura in ogni scontro. */
  async function mostraScena(id: number, nome: string) {
    if (saltato || sceneViste.has(id) || !SCENE[nome]?.nelloScontro) return;
    sceneViste.add(id);
    scena = scenaCarta(el.parentElement!, nome, modo());
    if (!scena) return;
    suonaCarta(nome, 'scena');
    while (scena.aperta()) await attendi(50);
  }
  preparaCarte(
    scontro.eventi.flatMap((e) => (e.tipo === 'inizio' ? e.campi.flat().map((c) => c.carta) : e.tipo === 'evoca' ? [e.creatura.carta] : [])),
  );

  // ——— Creature ———
  const nodi = new Map<number, { nodo: HTMLElement; forma: string; x: number; y: number }>();
  const forma = (u: Unita) => [u.scudo, u.veleno, u.rinascita, u.provocazione, u.doppio].join();

  function disegna() {
    const vivi = new Set<number>();
    for (const lato of [0, 1] as const) {
      const fila = campi[lato];
      fila.forEach((u, i) => {
        vivi.add(u.id);
        const x = (i - (fila.length - 1) / 2) * PASSO;
        const y = lato === mio ? FILA / 2 : -FILA / 2;
        let n = nodi.get(u.id);
        if (!n) {
          const nodo = document.createElement('div');
          nodo.className = 'lottatore';
          nodo.dataset.id = String(u.id);
          zona.append(nodo);
          n = { nodo, forma: '', x, y };
          nodi.set(u.id, n);
        }
        n.x = x;
        n.y = y;
        n.nodo.style.translate = `${x}px ${y}px`;
        n.nodo.classList.toggle('morta', u.morta);
        if (n.forma !== forma(u)) {
          n.forma = forma(u);
          n.nodo.innerHTML = `<div class="corpo">${P.creatura(u).replaceAll('<img ', '<img decoding="sync" ')}</div>`;
        }
        numeri(n.nodo, u);
      });
    }
    for (const [id, n] of nodi)
      if (!vivi.has(id)) {
        nodi.delete(id);
        const uscita = anima(n.nodo, [{ opacity: 0.28, scale: 1 }, { opacity: 0, scale: 0.7 }], 220, { fill: 'forwards' });
        uscita.onfinish = () => n.nodo.remove();
      }
  }

  /** La posizione di un nodo, spostata in verticale di `dy`. */
  function spostato(n: HTMLElement, dy: number) {
    const [x = '0', y = '0'] = (n.style.translate || '0px 0px').split(' ');
    return `${parseFloat(x)}px ${parseFloat(y) + dy}px`;
  }

  function numeri(nodo: HTMLElement, u: Unita) {
    const d = P.DEF_CREATURE.get(u.carta)!;
    const per = u.dorata ? 2 : 1;
    for (const [dove, ora, base] of [['sinistra', u.attacco, d.attacco * per], ['destra', u.salute, d.salute * per]] as const) {
      const s = nodo.querySelector(`.simbolo.${dove}`)!;
      if (s.textContent !== String(ora)) s.textContent = String(ora);
      s.classList.toggle('piu', ora > base);
      s.classList.toggle('meno', ora < base);
    }
  }

  // ——— Effetti ———
  /** Il centro di una creatura o di un eroe, rispetto al centro dell'arena. */
  const dove = (id: number) => {
    const n = nodi.get(id)!;
    return { x: n.x, y: n.y };
  };
  const doveEroe = (lato: 0 | 1) => {
    const n = eroeDi(lato);
    return { x: 0, y: n.offsetTop + n.offsetHeight / 2 - el.offsetHeight / 2 };
  };

  function sopra(classe: string, punto: { x: number; y: number }, html = ''): HTMLElement {
    const n = document.createElement('div');
    n.className = classe;
    n.style.translate = `${punto.x}px ${punto.y}px`;
    n.innerHTML = html;
    effetti.append(n);
    return n;
  }
  function sfuma(n: HTMLElement, fotogrammi: Keyframe[], ms: number) {
    const an = anima(n, fotogrammi, ms, { fill: 'forwards' });
    an.onfinish = () => n.remove();
  }
  const scritta = (punto: { x: number; y: number }, testo: string, classe = '') =>
    sfuma(
      // In alto c'è l'eroe avversario: sulle sue creature la scritta resta sulla creatura.
      sopra(`cartellino ${classe}`, { x: punto.x, y: punto.y - (punto.y === -FILA / 2 ? 6 : 34) }, `<span>${testo}</span>`),
      [{ opacity: 0, transform: 'translateY(10px) scale(.7)' }, { opacity: 1, transform: 'none', offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: 'translateY(-10px)' }],
      1100,
    );
  /** Il segno del danno: sbatte, trema e resta il tempo di leggere il numero. */
  const ferita = (punto: { x: number; y: number }, quanto: number, eroe = false) =>
    sfuma(
      sopra(`ferita${eroe ? ' di-eroe' : ''}`, punto, `<img src="${COLPO.segno}" alt=""><span>−${quanto}</span>`),
      [
        { opacity: 0, transform: 'scale(2) rotate(-18deg)' },
        { opacity: 1, transform: 'scale(.86) rotate(5deg)', offset: 0.12 },
        { opacity: 1, transform: 'scale(1.12) rotate(-3deg)', offset: 0.2 },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.28 },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.8 },
        { opacity: 0, transform: 'scale(.85) rotate(0deg)' },
      ],
      eroe ? 1400 : 1000,
    );
  /** La cometa di cristallo, con la punta rivolta verso il bersaglio e due scie che la inseguono. */
  function cometa(da: { x: number; y: number }, verso: { x: number; y: number }, ms: number, classe = '') {
    const [dx, dy] = [verso.x - da.x, verso.y - da.y];
    const giro = `rotate(${Math.atan2(dy, dx)}rad)`;
    const scie = a.ridotti() ? [[0, 1]] : [[0, 1], [0.1, 0.45], [0.2, 0.22]];
    for (const [ritardo, forza] of scie) {
      const n = sopra(`cometa ${classe}`, da, `<img src="${COLPO.volo}" alt="">`);
      n.style.opacity = '0';
      anima(
        n,
        [
          { transform: `translate(0px, 0px) ${giro} scale(.5)`, opacity: forza! * 0.6 },
          { transform: `translate(${dx * 0.18}px, ${dy * 0.18}px) ${giro} scale(1)`, opacity: forza!, offset: 0.3 },
          { transform: `translate(${dx}px, ${dy}px) ${giro} scale(1.15)`, opacity: forza! },
        ],
        ms,
        { delay: durata(ms * ritardo!), easing: 'cubic-bezier(.45,0,.9,.6)' },
      ).onfinish = () => n.remove();
    }
  }
  /** Lo scoppio di cristalli e fiamme dove il colpo arriva. */
  const scoppio = (punto: { x: number; y: number }) =>
    sfuma(
      sopra('scoppio', punto, `<img src="${COLPO.impatto}" alt="">`),
      [
        { opacity: 0, transform: 'scale(.2) rotate(0deg)' },
        { opacity: 1, transform: 'scale(1.05) rotate(8deg)', offset: 0.22 },
        { opacity: 0.9, transform: 'scale(1.18) rotate(12deg)', offset: 0.5 },
        { opacity: 0, transform: 'scale(1.45) rotate(18deg)' },
      ],
      620,
    );
  const lampo = (punto: { x: number; y: number }, classe: string, ms = 600) =>
    sfuma(sopra(`bagliore ${classe}`, punto, '<i></i>'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.5)' }], ms);
  /** Pezzetti che schizzano e ricadono per il loro peso. `verso` e `ventaglio` dicono dove. */
  function getto(classe: string, punto: { x: number; y: number }, quanti: number, verso: number, ventaglio: number, forza: number, peso: number) {
    if (a.ridotti()) return;
    for (let k = 0; k < quanti; k++) {
      const an = verso + (Math.random() * 2 - 1) * ventaglio;
      const f = forza * (0.4 + Math.random() * 0.6);
      const [vx, vy] = [Math.cos(an) * f, Math.sin(an) * f];
      const giro = Math.random() * 1200 - 600;
      const grande = 0.7 + Math.random() * 0.6;
      sfuma(
        sopra(classe, punto, '<i></i>'),
        [0, 0.25, 0.5, 0.75, 1].map((q) => ({
          offset: q,
          opacity: q < 0.7 ? 1 : (1 - q) / 0.3,
          transform: `translate(${vx * q}px, ${vy * q + peso * q * q}px) rotate(${giro * q}deg) scale(${grande})`,
        })),
        420 + Math.random() * 320,
      );
    }
  }
  // ——— Il peso dei colpi ———
  /** La scossa di creature ed effetti, tanto più forte quanto pesa il colpo. Il tavolo e gli eroi restano fermi. */
  const scossa = (forza: number) => {
    if (a.ridotti()) return;
    const f = (x: number, y: number) => ({ translate: `${x * forza}px ${y * forza}px` });
    for (const strato of [zona, effetti])
      anima(strato, [{ translate: '0 0' }, f(1, -0.7), f(-0.85, 0.5), f(0.55, -0.35), f(-0.3, 0.2), { translate: '0 0' }], 230, { easing: 'linear' });
  };

  /** Chi muore si spezza in due: le metà sono copie ritagliate, che cadono mentre resta l'ombra. */
  function spezza(id: number) {
    const n = nodi.get(id)!;
    if (a.ridotti() || saltato) return;
    const meta: [string, number, number, number][] = [
      ['0 0, 62% 0, 46% 28%, 60% 47%, 40% 66%, 52% 100%, 0 100%', -34, 30, -28],
      ['62% 0, 100% 0, 100% 100%, 52% 100%, 40% 66%, 60% 47%, 46% 28%', 34, 40, 32],
    ];
    for (const [forma, x, y, giro] of meta) {
      const copia = n.nodo.cloneNode(true) as HTMLElement;
      copia.className = 'lottatore pezzo-rotto';
      delete copia.dataset.id;
      const corpo = copia.firstElementChild as HTMLElement;
      corpo.style.clipPath = `polygon(${forma})`;
      zona.append(copia);
      anima(
        corpo,
        [
          { transform: 'none', opacity: 1, filter: 'brightness(1.8)' },
          { transform: `translate(${x * 0.35}px, -8px) rotate(${giro * 0.25}deg)`, opacity: 1, filter: 'grayscale(.6) brightness(.9)', offset: 0.22 },
          { transform: `translate(${x * 0.75}px, ${y * 0.5}px) rotate(${giro * 0.7}deg)`, opacity: 0.95, filter: 'grayscale(1) brightness(.55)', offset: 0.6 },
          { transform: `translate(${x}px, ${y * 1.3}px) rotate(${giro}deg)`, opacity: 0, filter: 'grayscale(1) brightness(.35)' },
        ],
        800,
        { fill: 'forwards', easing: 'cubic-bezier(.3,.1,.7,1)' },
      ).onfinish = () => copia.remove();
    }
    anima(n.nodo.firstElementChild!, [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], 700);
    getto('scheggia legno', dove(id), 9, -Math.PI / 2, 2.4, 70, 100);
    getto('polvere', { x: dove(id).x, y: dove(id).y + 22 }, 9, -Math.PI / 2, 2.5, 45, 14);
  }

  /** Una scintilla che vola da un punto all'altro. */
  function dardo(da: { x: number; y: number }, a2: { x: number; y: number }, classe: string, ms = 320) {
    sfuma(
      sopra(`dardo ${classe}`, da, '<i></i>'),
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${a2.x - da.x}px, ${a2.y - da.y}px)`, opacity: 1 }],
      ms,
    );
  }

  /** Le conseguenze visibili di un evento, dopo che lo stato è cambiato. */
  function mostra(e: EventoScontro) {
    applica(campi, e);
    switch (e.tipo) {
      case 'danno':
        ferita(dove(e.id), e.quanto);
        anima(nodi.get(e.id)!.nodo.firstElementChild!, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 260);
        break;
      case 'scudoPerso':
        senti('scudo');
        getto('scheggia vetro', dove(e.id), 9, -Math.PI / 2, Math.PI, 60, 60);
        scritta(dove(e.id), 'Scudo rotto', 'vetro');
        break;
      case 'scudo':
        senti('evoca', 0.6, 1.4);
        lampo(dove(e.id), 'vetro');
        scritta(dove(e.id), 'Scudo', 'vetro');
        break;
      case 'parola': {
        const nomi = { provocazione: 'Provocazione', veleno: 'Veleno', rinascita: 'Rinascita', doppio: 'Doppio attacco' };
        senti('evoca', 0.6, 1.4);
        lampo(dove(e.id), e.parola === 'veleno' ? 'veleno' : 'bene');
        scritta(dove(e.id), nomi[e.parola], e.parola === 'veleno' ? 'veleno' : 'bene');
        break;
      }
      case 'veleno':
        senti('veleno', 0.7);
        diCarta(dove(e.id), trova(campi, e.da)!.u.carta, 'abilita');
        lampo(dove(e.id), 'veleno', 800);
        scritta(dove(e.id), 'Veleno', 'veleno');
        break;
      case 'modifica': {
        const segno = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
        const male = e.attacco < 0 || e.salute < 0;
        senti('potenziata', 0.6, male ? 0.6 : 1);
        reagisce(e.id, e.attacco, e.salute);
        lampo(dove(e.id), male ? 'male' : 'bene');
        // Il bonus compare sulla parte bassa della creatura: sopra c'è il nome di ciò che l'ha dato.
        scritta({ x: dove(e.id).x, y: dove(e.id).y + 58 }, `${segno(e.attacco)}/${segno(e.salute)}`, male ? 'male' : 'bene');
        break;
      }
      case 'morte':
        senti('morte', 0.8);
        diCarta(dove(e.id), trova(campi, e.id)!.u.carta, 'morte');
        spezza(e.id);
        break;
    }
  }

  /** Le abilità che il motore non annuncia: il Paiolo che ribolle, il Calderone che ingrassa chi arriva. */
  function reagisce(id: number, attacco: number, salute: number) {
    const x = trova(campi, id)!;
    if (x.u.carta === 'Paiolo Vagante' && attacco > 0 && salute > 0 && fonteCorrente !== 'Guardiana di Ghisa' && fonteCorrente !== 'Faro Errante')
      diCarta(dove(id), x.u.carta, 'abilita');
  }
  function calderone(id: number) {
    const x = trova(campi, id)!;
    const cuoco = campi[x.lato].find((u) => u.carta === 'Gran Calderone' && !u.morta && u.id !== id);
    if (!cuoco || saltato) return;
    diCarta(dove(cuoco.id), cuoco.carta, 'abilita');
    voloCarta(effetti, dove(cuoco.id), dove(id), cuoco.carta, modo());
  }

  async function passo(k: number) {
    const p = elenco[k]!;
    const primo = p.eventi[0]!;
    fonteCorrente = primo.tipo === 'effetto' && primo.id !== null ? primo.nome : '';
    switch (p.tipo) {
      case 'attacco': {
        if (primo.tipo !== 'attacco') break;
        attacchi++;
        const att = nodi.get(primo.da)!;
        const dif = nodi.get(primo.bersaglio)!;
        const chi = trova(campi, primo.da)!.u;
        const prima = elenco.slice(0, k).reverse().find((x) => x.tipo === 'attacco')?.eventi[0];
        const secondo = prima?.tipo === 'attacco' && prima.da === primo.da && chi.doppio;
        att.nodo.classList.add('attacca');
        if (chi.doppio) scritta(dove(primo.da), secondo ? 'Secondo colpo' : 'Doppio attacco', 'oro');
        if (trova(campi, primo.bersaglio)!.u.provocazione) {
          diCarta(dove(primo.bersaglio), trova(campi, primo.bersaglio)!.u.carta, 'abilita', 0.7);
          lampo(dove(primo.bersaglio), 'vetro', 500);
          scritta(dove(primo.bersaglio), 'Provocazione');
        }
        const corpo = att.nodo.firstElementChild!;
        const angolo = Math.atan2(dif.y - att.y, dif.x - att.x);
        const [ux, uy] = [Math.cos(angolo), Math.sin(angolo)];
        const lontano = Math.hypot(dif.x - att.x, dif.y - att.y);
        // Chi attacca si ferma quando i due scudi si toccano.
        const arrivo = Math.max(0, lontano - 52);
        const posa = (d: number, scala: number, giro = 0) => `translate(${ux * d}px, ${uy * d}px) scale(${scala}) rotate(${giro}deg)`;
        const piega = ux >= 0 ? -6 : 6;
        const impatto = { x: att.x + ux * (arrivo + lontano) / 2, y: att.y + uy * (arrivo + lontano) / 2 };
        // Rincorsa, scatto, un istante piantato sull'urto (è il peso) e ritorno: un movimento solo.
        const [carica, scatto, fermo, ritorno] = [260, 140, 80, 300];
        const urto = carica + scatto;
        const totale = urto + fermo + ritorno;
        anima(
          corpo,
          [
            { transform: posa(0, 1), easing: 'cubic-bezier(.3,0,.4,1)' },
            { transform: posa(-18, 1.16, piega), offset: (carica * 0.8) / totale },
            { transform: posa(-21, 1.16, piega * 1.2), offset: carica / totale, easing: 'cubic-bezier(.6,0,1,.6)' },
            { transform: posa(arrivo, 1.08), offset: urto / totale },
            { transform: posa(arrivo - 3, 1.04), offset: (urto + fermo) / totale, easing: 'cubic-bezier(.2,.8,.3,1)' },
            { transform: posa(-6, 1), offset: (urto + fermo + ritorno * 0.75) / totale },
            { transform: posa(0, 1) },
          ],
          totale,
          { easing: 'linear' },
        );
        // Il sibilo finisce proprio sull'impatto.
        await attendi(urto - 215);
        senti('carica', 0.9);
        await attendi(215);
        const forte = chi.attacco >= 6;
        senti(forte ? 'colpo-forte' : 'colpo', 1, vario());
        diCarta(impatto, chi.carta, 'attacco');
        getto('scheggia legno', impatto, forte ? 14 : 9, angolo, 2.4, forte ? 90 : 70, 80);
        getto('polvere', impatto, forte ? 8 : 5, -Math.PI / 2, 2.2, 30, 12);
        scossa(forte ? 8 : 5);
        // Chi è colpito si schiaccia un istante e poi arretra.
        if (!a.ridotti())
          anima(
            dif.nodo.firstElementChild!,
            [
              { translate: '0 0', scale: 1, filter: 'brightness(2.2)' },
              { translate: `${ux * 5}px ${uy * 5}px`, scale: 0.93, filter: 'brightness(1.4)', offset: 0.2 },
              { translate: `${ux * (forte ? 22 : 16)}px ${uy * (forte ? 22 : 16)}px`, scale: 1, filter: 'brightness(1)', offset: 0.45 },
              { translate: '0 0', scale: 1, filter: 'brightness(1)' },
            ],
            380,
            { easing: 'linear' },
          );
        p.eventi.slice(1).forEach(mostra);
        disegna();
        await attendi(totale - urto + 60);
        att.nodo.classList.remove('attacca');
        break;
      }
      case 'effetto': {
        let fonte: { x: number; y: number } | null = null;
        let carta = '';
        if (primo.tipo === 'effetto') {
          if (primo.id === null) {
            fonte = doveEroe(primo.lato);
            carta = primo.nome;
            diCarta(fonte, carta, 'abilita');
            lampo(fonte, 'magia', 800);
            sfuma(
              sopra('cartellino grande', { x: 0, y: 0 }, `<span>${primo.nome}</span>`),
              [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
              1100,
            );
          } else {
            const x = trova(campi, primo.id);
            if (x) {
              fonte = dove(primo.id);
              const nome = x.u.morta ? 'Commiato' : attacchi === 0 ? 'Inizio scontro' : 'Reazione';
              lampo(fonte, x.u.morta ? 'commiato' : 'magia', 700);
              scritta(fonte, nome, x.u.morta ? 'commiato' : 'oro');
              anima(nodi.get(primo.id)!.nodo.firstElementChild!, [{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], 380);
              carta = x.u.carta;
              await mostraScena(primo.id, carta);
              diCarta(fonte, carta, 'abilita');
            }
          }
          await attendi(300);
        }
        const conseguenze = primo.tipo === 'effetto' ? p.eventi.slice(1) : p.eventi;
        const colpiti = conseguenze.flatMap((e) => ('id' in e && typeof e.id === 'number' && nodi.has(e.id) ? [e.id] : []));
        if (fonte && colpiti.length) {
          for (const id of new Set(colpiti)) {
            dardo(fonte, dove(id), 'magia');
            if (!saltato) voloCarta(effetti, fonte, dove(id), carta, modo());
          }
          await attendi(260);
        }
        conseguenze.forEach(mostra);
        disegna();
        monete(conseguenze);
        await attendi(360);
        break;
      }
      case 'morti':
        p.eventi.forEach(mostra);
        disegna();
        await attendi(320);
        break;
      case 'uscite':
        p.eventi.forEach(mostra);
        disegna();
        await attendi(180);
        break;
      case 'comparse':
        for (const e of p.eventi) {
          mostra(e);
          disegna();
          if (e.tipo === 'modifica') calderone(e.id);
          if (e.tipo === 'evoca' || e.tipo === 'rinascita') {
            const id = e.creatura.id;
            const rinata = e.tipo === 'rinascita';
            senti(rinata ? 'rinascita' : 'evoca', 0.6);
            diCarta(dove(id), e.creatura.carta, rinata ? 'abilita' : 'ingresso', 0.7);
            lampo(dove(id), rinata ? 'rinascita' : 'bene', 700);
            if (rinata) scritta(dove(id), 'Rinascita', 'vetro');
            anima(nodi.get(id)!.nodo.firstElementChild!, [{ opacity: 0, transform: 'translateY(-26px) scale(.4)' }, { opacity: 1, transform: 'none' }], 320, { easing: 'cubic-bezier(.3,1.5,.6,1)' });
          }
        }
        await attendi(340);
        break;
      case 'modifiche':
        p.eventi.forEach(mostra);
        disegna();
        monete(p.eventi);
        await attendi(340);
        break;
    }
  }

  function monete(eventi: EventoScontro[]) {
    for (const e of eventi)
      if (e.tipo === 'monete' && e.lato === mio && senti('monete') !== null) scritta(doveEroe(mio), `+${e.quante} ${e.quante === 1 ? 'moneta' : 'monete'} al prossimo turno`, 'oro');
  }

  function cartello(testo: string, ms: number) {
    const n = sopra('cartello', { x: 0, y: 0 }, `<span class="tasto" style="${stileTasto('menu')}">${testo}</span>`);
    sfuma(n, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: 'scale(1.2)' }], ms);
  }

  // ——— Il colpo all'eroe ———
  async function finale() {
    const v = scontro.vincitore;
    const fine = scontro.eventi.at(-1)!;
    await attendi(250);
    if (v === null) {
      const perche = fine.tipo === 'fine' && fine.motivo === 'troppiAttacchi' ? 'Scontro troppo lungo' : 'Nessun danno';
      cartello(`Pareggio · ${perche}`, 1400);
      await attendi(1400);
      return;
    }
    const vincitore = v === mio ? a.io : a.avversario;
    const perdente = (1 - v) as 0 | 1;
    if (!a.dopo) {
      cartello(v === mio ? 'Hai vinto · il fantasma non subisce danni' : 'Hai perso', 1500);
      await attendi(1500);
      return;
    }
    const conto = colpoFinale(campi[v].filter((u) => !u.morta), vincitore.livello, scontro.danno, (carta) => P.DEF_CREATURE.get(carta)!.livello);
    const eroe = eroeDi(v);
    const centro = doveEroe(v);
    const bollo = document.createElement('b');
    bollo.className = 'bollo';
    bollo.style.backgroundImage = `url(${COLPO.carica})`;
    eroe.append(bollo);
    let somma = 0;
    for (const x of conto.aggiunte) {
      if (x.id !== null) {
        lampo(dove(x.id), 'magia', 450);
        cometa(dove(x.id), centro, 300, 'piccola');
        senti('carica', 0.35, 1.5);
        await attendi(300);
      }
      senti('tic', 0.9, 0.8 + somma * 0.03);
      somma += x.quanto;
      bollo.textContent = String(somma);
      anima(bollo, [{ transform: 'scale(1.6)' }, { transform: 'none' }], 200);
      await attendi(x.id === null ? 300 : 90);
    }
    if (conto.limitato) {
      bollo.textContent = String(conto.totale);
      scritta({ x: centro.x + 90, y: centro.y + 34 }, `Massimo ${conto.totale} in questo turno`, 'oro');
      await attendi(500);
    }
    await attendi(300);
    const meta = doveEroe(perdente);
    // Chi ha vinto si carica, poi scaglia il colpo con uno slancio: resta al suo posto, dentro lo schermo.
    const avanti = meta.y > centro.y ? 1 : -1;
    const totale = 900;
    const lancio = 420;
    const volo = 380;
    anima(
      eroe,
      [
        { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(.3,0,.3,1)' },
        { transform: 'translateY(0) scale(1.25)', offset: 300 / totale },
        { transform: 'translateY(0) scale(1.28)', offset: lancio / totale, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: `translateY(${avanti * 7}px) scale(1.05)`, offset: 520 / totale },
        { transform: 'translateY(0) scale(1)' },
      ],
      totale,
      { easing: 'linear' },
    );
    lampo(centro, 'magia', 500);
    await attendi(lancio);
    anima(bollo, [{ transform: 'scale(1.5)', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], 160, { fill: 'forwards' });
    cometa(centro, meta, volo, 'grande');
    // Il sibilo finisce proprio sull'impatto, come negli attacchi tra creature.
    await attendi(volo - 215);
    senti('carica', 1, 0.85);
    await attendi(215);
    bollo.remove();
    senti('colpo-forte', 1);
    scoppio(meta);
    colpisciEroe();
    getto('scheggia vetro', meta, 14, -Math.PI / 2, Math.PI, 120, 90);
    getto('scheggia legno', meta, 10, -Math.PI / 2, Math.PI, 100, 90);
    scossa(12);
    await attendi(1700);
  }

  let colpito = false;
  function colpisciEroe() {
    const v = scontro.vincitore;
    if (colpito || v === null || !a.dopo) return;
    colpito = true;
    const perdente = (1 - v) as 0 | 1;
    const chi = perdente === mio ? a.io : a.avversario;
    const nodo = eroeDi(perdente);
    const nome = nodo.querySelector('.chi')!.outerHTML;
    nodo.innerHTML = P.eroe(chi.id, Math.max(0, a.dopo.salute), a.dopo.armatura) + nome;
    const punto = doveEroe(perdente);
    // Il colpo all'eroe e l'esito del turno si sentono anche saltando.
    suona('colpo-eroe');
    suona(perdente === mio ? 'turno-perso' : 'turno-vinto', 0.8);
    ferita(punto, scontro.danno, true);
    if (a.dopo.eliminato) {
      nodo.classList.add('caduto');
      scritta({ x: 110, y: punto.y + 34 }, 'Eliminato!', 'male');
    }
    a.colpito();
  }

  async function corri(da: number) {
    for (let k = da; k < elenco.length; k++) {
      await passo(k);
      fatti = k + 1;
    }
    await finale();
    musica('tavolo');
    a.annuncia('Reclutamento');
    // Mentre lo stendardo scende l'avversario si ritira; poi, sotto, torna il tavolo.
    // L'eroe è sul bordo dello schermo: sfuma senza muoversi.
    anima(eroeDi(altro), [{ opacity: 1 }, { opacity: 0 }], 300, { fill: 'forwards', easing: 'ease-in' });
    for (const n of campi[altro].flatMap((u) => nodi.get(u.id)?.nodo ?? []))
      anima(n, [{ opacity: getComputedStyle(n).opacity, translate: n.style.translate || '0 0' }, { opacity: 0, translate: spostato(n, -36) }], 300, { fill: 'forwards', easing: 'ease-in' });
    await attendi(420);
    a.finito();
  }

  const avvia = (fa: () => Promise<void>) => {
    fa().catch((e) => {
      if (e !== INTERROTTO) {
        // Un errore nel disegno non deve bloccare la partita.
        console.error(e);
        a.colpito();
        musica('tavolo');
        a.finito();
      }
    });
  };

  disegna();
  musica('scontro');
  senti('battaglia');
  // La mia squadra è già al suo posto, come sul tavolo; l'avversario appare, le creature scendendo dall'alto.
  anima(eroeDi(altro), [{ opacity: 0 }, { opacity: 1 }], 380, { delay: durata(200), fill: 'backwards' });
  campi[altro].flatMap((u) => nodi.get(u.id)?.nodo ?? []).forEach((n, i) =>
    anima(n, [{ opacity: 0, translate: spostato(n, -44) }, { opacity: 1, translate: n.style.translate || '0 0' }], 380, {
      delay: durata(220 + i * 45),
      fill: 'backwards',
      easing: 'cubic-bezier(.2,.7,.3,1)',
    }),
  );
  avvia(async () => {
    await attendi(1150);
    await corri(0);
  });

  const chiudi = () => {
    giro++;
    timer.forEach(clearTimeout);
    timer.clear();
    el.getAnimations({ subtree: true }).forEach((x) => x.cancel());
    scena?.chiudi();
  };

  return {
    salta() {
      // Il primo tocco va al risultato; il secondo torna subito al reclutamento.
      chiudi();
      if (saltato || colpito) {
        colpisciEroe();
        musica('tavolo');
        a.finito();
        return;
      }
      saltato = true;
      effetti.innerHTML = '';
      el.querySelector('.bollo')?.remove();
      // Lo stato finale si ricostruisce da capo: è quello del motore.
      campi = campiIniziali(scontro.eventi);
      scontro.eventi.forEach((e) => applica(campi, e));
      fatti = elenco.length;
      zona.innerHTML = '';
      nodi.clear();
      ferme = [];
      disegna();
      avvia(() => corri(fatti));
    },
    chiudi() {
      chiudi();
      musica('tavolo');
    },
  };
}

/** Una creatura giocata con «Arrivo»: un anello di luce e il nome dell'effetto. */
export function mostraArrivo(pezzo: HTMLElement): void {
  pezzo.insertAdjacentHTML('beforeend', '<span class="arrivo"><i></i><b>Arrivo</b></span>');
  window.setTimeout(() => pezzo.querySelector('.arrivo')?.remove(), 1100);
}
