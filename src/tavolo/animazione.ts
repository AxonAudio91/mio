// Lo scontro animato. Mostra gli eventi del motore nel loro ordine e non decide nulla.
// Si muovono solo posizione, grandezza e trasparenza, che il telefono disegna senza fatica.
import { stileTasto } from '../immagini';
import type { EventoScontro, Scontro } from '../motore/tipi';
import * as P from './pezzi';
import { applica, campiIniziali, colpoFinale, fretta, passi, trova, type Unita } from './regia';

const PASSO = 80; // distanza tra due creature
const FILA = 104; // altezza di una fila
const INTERROTTO = Symbol('interrotto');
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
  fermo(): boolean;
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

  el.innerHTML = `
    <div class="eroe-scontro su" data-lato="${altro}">${P.eroe(a.avversario.id, a.avversario.salute, a.avversario.armatura)}<span class="chi">${a.avversario.nome}</span></div>
    <div class="combattenti"></div>
    <div class="eroe-scontro giu" data-lato="${mio}">${P.eroe(a.io.id, a.io.salute, a.io.armatura)}<span class="chi">Tu</span></div>
    <div class="effetti"></div>`;
  const zona = el.querySelector<HTMLElement>('.combattenti')!;
  const effetti = el.querySelector<HTMLElement>('.effetti')!;
  const eroeDi = (lato: 0 | 1) => el.querySelector<HTMLElement>(`.eroe-scontro[data-lato="${lato}"]`)!;

  // Le immagini di chi comparirà si caricano subito.
  for (const e of scontro.eventi)
    if (e.tipo === 'evoca' || e.tipo === 'rinascita') P.creatura(e.creatura).replace(/src="([^"]+)"/g, (_, src: string) => ((new Image().src = src), ''));

  // ——— Tempo ———
  const passoTempo = () => a.velocita() * fretta(attacchi) * (saltato ? SVELTO : 1);
  const durata = (ms: number) => ms / passoTempo();
  const attendi = (ms: number) => {
    const mioGiro = giro;
    let resta = durata(ms);
    return new Promise<void>((ok, no) => {
      const tic = () => {
        const t = window.setTimeout(() => {
          timer.delete(t);
          if (mioGiro !== giro) return no(INTERROTTO);
          if (!a.fermo()) resta -= 40;
          if (resta <= 0) ok();
          else tic();
        }, Math.min(40, Math.max(1, resta)));
        timer.add(t);
      };
      tic();
    });
  };
  const anima = (nodo: Element, fotogrammi: Keyframe[], ms: number, opzioni: KeyframeAnimationOptions = {}) =>
    nodo.animate(fotogrammi, { duration: durata(ms), easing: 'ease-out', ...opzioni });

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
          n.nodo.innerHTML = `<div class="corpo">${P.creatura(u)}</div>`;
        }
        numeri(n.nodo, u);
      });
    }
    for (const [id, n] of nodi)
      if (!vivi.has(id)) {
        n.nodo.remove();
        nodi.delete(id);
      }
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
      sopra(`cartellino ${classe}`, { x: punto.x, y: punto.y - 34 }, `<span>${testo}</span>`),
      [{ opacity: 0, transform: 'translateY(10px) scale(.7)' }, { opacity: 1, transform: 'none', offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: 'translateY(-10px)' }],
      1100,
    );
  const ferita = (punto: { x: number; y: number }, quanto: number) =>
    sfuma(
      sopra('ferita', punto, `<span>−${quanto}</span>`),
      [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.14 }, { opacity: 1, transform: 'scale(1)', offset: 0.75 }, { opacity: 0, transform: 'scale(.9)' }],
      1000,
    );
  const lampo = (punto: { x: number; y: number }, classe: string, ms = 600) =>
    sfuma(sopra(`bagliore ${classe}`, punto, '<i></i>'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.5)' }], ms);
  function schegge(punto: { x: number; y: number }, classe: string) {
    for (let k = 0; k < 7; k++) {
      const an = (k / 7) * Math.PI * 2 + 0.4;
      sfuma(
        sopra(`scheggia ${classe}`, punto, '<i></i>'),
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${Math.cos(an) * 52}px, ${Math.sin(an) * 52}px) rotate(${200 + k * 40}deg)` }],
        650,
      );
    }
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
        schegge(dove(e.id), 'vetro');
        scritta(dove(e.id), 'Scudo rotto', 'vetro');
        break;
      case 'scudo':
        lampo(dove(e.id), 'vetro');
        scritta(dove(e.id), 'Scudo', 'vetro');
        break;
      case 'veleno':
        lampo(dove(e.id), 'veleno', 800);
        scritta(dove(e.id), 'Veleno', 'veleno');
        break;
      case 'modifica': {
        const segno = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
        const male = e.attacco < 0 || e.salute < 0;
        lampo(dove(e.id), male ? 'male' : 'bene');
        scritta(dove(e.id), `${segno(e.attacco)}/${segno(e.salute)}`, male ? 'male' : 'bene');
        break;
      }
      case 'morte':
        schegge(dove(e.id), 'cenere');
        break;
    }
  }

  async function passo(k: number) {
    const p = elenco[k]!;
    const primo = p.eventi[0]!;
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
          lampo(dove(primo.bersaglio), 'vetro', 500);
          scritta(dove(primo.bersaglio), 'Provocazione');
        }
        const corpo = att.nodo.firstElementChild!;
        const [dx, dy] = [(dif.x - att.x) * 0.85, (dif.y - att.y) * 0.72];
        anima(corpo, [{ transform: 'none' }, { transform: 'scale(1.18)' }], 200, { fill: 'forwards' });
        await attendi(220);
        const volo = anima(corpo, [{ transform: 'scale(1.18)' }, { transform: `translate(${dx}px, ${dy}px) scale(1.12)` }], 200, { easing: 'cubic-bezier(.6,0,1,.6)', fill: 'forwards' });
        await attendi(200);
        lampo({ x: (att.x + dif.x) / 2, y: (att.y + dif.y) / 2 }, 'urto', 350);
        p.eventi.slice(1).forEach(mostra);
        disegna();
        await attendi(130);
        volo.cancel();
        corpo.getAnimations().forEach((x) => x.cancel());
        anima(corpo, [{ transform: `translate(${dx}px, ${dy}px) scale(1.12)` }, { transform: 'none' }], 240);
        await attendi(320);
        att.nodo.classList.remove('attacca');
        break;
      }
      case 'effetto': {
        let fonte: { x: number; y: number } | null = null;
        if (primo.tipo === 'effetto') {
          if (primo.id === null) {
            fonte = doveEroe(primo.lato);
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
            }
          }
          await attendi(300);
        }
        const conseguenze = primo.tipo === 'effetto' ? p.eventi.slice(1) : p.eventi;
        const colpiti = conseguenze.flatMap((e) => ('id' in e && typeof e.id === 'number' && nodi.has(e.id) ? [e.id] : []));
        if (fonte && colpiti.length) {
          for (const id of new Set(colpiti)) dardo(fonte, dove(id), 'magia');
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
          if (e.tipo === 'evoca' || e.tipo === 'rinascita') {
            const id = e.creatura.id;
            const rinata = e.tipo === 'rinascita';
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
      if (e.tipo === 'monete' && e.lato === mio) scritta(doveEroe(mio), `+${e.quante} ${e.quante === 1 ? 'moneta' : 'monete'} al prossimo turno`, 'oro');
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
    eroe.append(bollo);
    let somma = 0;
    for (const x of conto.aggiunte) {
      if (x.id !== null) {
        lampo(dove(x.id), 'magia', 450);
        dardo(dove(x.id), centro, 'oro', 260);
        await attendi(230);
      }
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
    await attendi(250);
    const meta = doveEroe(perdente);
    const volo = anima(eroe, [{ transform: 'none' }, { transform: 'scale(1.25)', offset: 0.4 }, { transform: `translateY(${(meta.y - centro.y) * 0.82}px) scale(1.15)` }], 460, {
      easing: 'ease-in',
      fill: 'forwards',
    });
    await attendi(460);
    bollo.remove();
    colpisciEroe();
    anima(el, [{ translate: '0 0' }, { translate: '7px -4px' }, { translate: '-6px 4px' }, { translate: '3px -2px' }, { translate: '0 0' }], 300);
    volo.cancel();
    anima(eroe, [{ transform: `translateY(${(meta.y - centro.y) * 0.82}px) scale(1.15)` }, { transform: 'none' }], 320);
    await attendi(1200);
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
    ferita(punto, scontro.danno);
    schegge(punto, 'male');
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
    cartello('Reclutamento', 800);
    await attendi(650);
    a.finito();
  }

  const avvia = (fa: () => Promise<void>) => {
    fa().catch((e) => {
      if (e !== INTERROTTO) {
        // Un errore nel disegno non deve bloccare la partita.
        console.error(e);
        a.colpito();
        a.finito();
      }
    });
  };

  disegna();
  cartello('Scontro!', 1000);
  anima(zona, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], 400);
  avvia(async () => {
    await attendi(1000);
    await corri(0);
  });

  const chiudi = () => {
    giro++;
    timer.forEach(clearTimeout);
    timer.clear();
    el.getAnimations({ subtree: true }).forEach((x) => x.cancel());
  };

  return {
    salta() {
      // Il primo tocco va al risultato; il secondo torna subito al reclutamento.
      chiudi();
      if (saltato || colpito) {
        colpisciEroe();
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
      for (const n of nodi.values()) n.nodo.remove();
      nodi.clear();
      disegna();
      avvia(() => corri(fatti));
    },
    chiudi,
  };
}

/** Una creatura giocata con «Arrivo»: un anello di luce e il nome dell'effetto. */
export function mostraArrivo(pezzo: HTMLElement): void {
  pezzo.insertAdjacentHTML('beforeend', '<span class="arrivo"><i></i><b>Arrivo</b></span>');
  window.setTimeout(() => pezzo.querySelector('.arrivo')?.remove(), 1100);
}
