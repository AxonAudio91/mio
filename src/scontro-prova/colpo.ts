// I movimenti di prova del colpo tra creature (compito 8C). Solo disegno: si muovono
// posizione, grandezza e trasparenza. La scossa muove le creature, mai il tavolo.
/** «s» è quello semplice: rincorsa, colpo, schegge di legno. */
export type Versione = 's' | 'a' | 'b' | 'c';

export interface Lottatore {
  nodo: HTMLElement;
  x: number;
  y: number;
}

export interface Scena {
  /** Lo strato delle creature: è l'unico che trema. */
  creature: HTMLElement;
  /** Lo strato di scintille, schegge e numeri. */
  effetti: HTMLElement;
  velocita: number;
  ridotti: boolean;
  suono(tipo: 'sibilo' | 'colpo' | 'morte'): void;
}

interface Punto {
  x: number;
  y: number;
}

const caso = (da: number, a: number) => da + Math.random() * (a - da);

export async function colpo(v: Versione, s: Scena, att: Lottatore, dif: Lottatore, mortale: boolean): Promise<void> {
  const ms = (t: number) => t / s.velocita;
  const attendi = (t: number) => new Promise<void>((ok) => setTimeout(ok, ms(t)));
  const anima = (nodo: Element, fotogrammi: Keyframe[], t: number, opzioni: KeyframeAnimationOptions = {}) =>
    nodo.animate(fotogrammi, { duration: ms(t), easing: 'ease-out', ...opzioni });

  function sopra(classe: string, p: Punto): HTMLElement {
    const n = document.createElement('div');
    n.className = classe;
    n.style.translate = `${p.x}px ${p.y}px`;
    n.innerHTML = '<i></i>';
    s.effetti.append(n);
    return n;
  }
  const via = (classe: string, p: Punto, fotogrammi: Keyframe[], t: number, opzioni: KeyframeAnimationOptions = {}) => {
    const n = sopra(classe, p);
    anima(n.firstElementChild!, fotogrammi, t, { fill: 'both', ...opzioni }).onfinish = () => n.remove();
    return n;
  };

  /** Pezzetti che schizzano e ricadono per il loro peso. `verso` e `ventaglio` dicono dove. */
  function getto(classe: string, p: Punto, quanti: number, verso: number, ventaglio: number, forza: [number, number], peso: number, durata: [number, number], ruota: boolean) {
    if (s.ridotti) return;
    for (let k = 0; k < quanti; k++) {
      const a = verso + caso(-ventaglio, ventaglio);
      const f = caso(forza[0], forza[1]);
      const [vx, vy] = [Math.cos(a) * f, Math.sin(a) * f];
      const grande = caso(0.6, 1.3);
      const gira = ruota ? caso(-600, 600) : 0;
      const passi = [0, 0.25, 0.5, 0.75, 1].map((q) => {
        const x = vx * q;
        const y = vy * q + peso * q * q;
        // Le scintille puntano dove stanno andando.
        const angolo = ruota ? gira * q : (Math.atan2(vy + 2 * peso * q, vx) * 180) / Math.PI;
        return { offset: q, opacity: q < 0.7 ? 1 : (1 - q) / 0.3, transform: `translate(${x}px, ${y}px) rotate(${angolo}deg) scale(${grande})` };
      });
      via(classe, p, passi, caso(durata[0], durata[1]), { easing: 'linear' });
    }
  }

  function scossa(forza: number, t: number) {
    if (s.ridotti) return;
    const f = (x: number, y: number) => ({ translate: `${x * forza}px ${y * forza}px` });
    for (const strato of [s.creature, s.effetti])
      anima(strato, [{ translate: '0 0' }, f(1, -0.7), f(-0.85, 0.5), f(0.55, -0.35), f(-0.3, 0.2), f(0.12, -0.08), { translate: '0 0' }], t, { easing: 'linear' });
  }

  function numero(p: Punto, testo: string) {
    const n = sopra('ferita', p);
    n.innerHTML = `<span>${testo}</span>`;
    anima(n, [{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.35, offset: 0.12 }, { opacity: 1, scale: 1, offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0, scale: 0.9 }], 1000, { fill: 'forwards' }).onfinish = () => n.remove();
  }

  // ——— La geometria del colpo ———
  const corpo = att.nodo.firstElementChild as HTMLElement;
  const colpito = dif.nodo.firstElementChild as HTMLElement;
  const angolo = Math.atan2(dif.y - att.y, dif.x - att.x);
  const [ux, uy] = [Math.cos(angolo), Math.sin(angolo)];
  const lontano = Math.hypot(dif.x - att.x, dif.y - att.y);
  /** Chi attacca si ferma quando i due scudi si toccano. */
  const arrivo = Math.max(0, lontano - (v === 'c' ? 40 : 52));
  const verso = (d: number, scala: number, gira = 0) => `translate(${ux * d}px, ${uy * d}px) scale(${scala}) rotate(${gira}deg)`;
  const punto = { x: att.x + ux * (arrivo + (lontano - arrivo) / 2), y: att.y + uy * (arrivo + (lontano - arrivo) / 2) };
  const lato = ux >= 0 ? 1 : -1;

  const T = {
    s: { carica: 260, scatto: 140, fermo: 80, ritorno: 300, indietro: 18, alto: 1.16, piega: -6 },
    a: { carica: 300, scatto: 160, fermo: 90, ritorno: 340, indietro: 22, alto: 1.2, piega: -7 },
    b: { carica: 240, scatto: 130, fermo: 60, ritorno: 300, indietro: 16, alto: 1.14, piega: -20 },
    c: { carica: 420, scatto: 150, fermo: 140, ritorno: 420, indietro: 30, alto: 1.34, piega: 0 },
  }[v];
  const impatto = T.carica + T.scatto;
  const totale = impatto + T.fermo + T.ritorno;
  const schiaccia = v === 'c' ? 1.0 : 1.08;

  if (v !== 's') att.nodo.classList.add('attacca');
  else att.nodo.style.zIndex = '2';
  anima(
    corpo,
    [
      { transform: verso(0, 1), easing: 'cubic-bezier(.3,0,.4,1)' },
      { transform: verso(-T.indietro, T.alto, T.piega * lato), offset: (T.carica * 0.8) / totale },
      { transform: verso(-T.indietro * 1.15, T.alto, T.piega * lato * 1.2), offset: T.carica / totale, easing: 'cubic-bezier(.6,0,1,.6)' },
      { transform: verso(arrivo, schiaccia, (v === 'b' ? 14 : 0) * lato), offset: impatto / totale },
      { transform: verso(arrivo - 3, schiaccia * 0.96, (v === 'b' ? 16 : 0) * lato), offset: (impatto + T.fermo) / totale, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: verso(-6, 1), offset: (impatto + T.fermo + T.ritorno * 0.75) / totale },
      { transform: verso(0, 1) },
    ],
    totale,
    { easing: 'linear' },
  );
  if (v === 'c' && !s.ridotti) via('ombra-carica', { x: att.x, y: att.y + 36 }, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 0.7, transform: 'scale(1.3)', offset: 0.7 }, { opacity: 0, transform: 'scale(.8)' }], impatto);

  // Il sibilo finisce proprio sull'impatto (i file durano circa 0,26-0,34 secondi).
  await attendi(impatto - (v === 'c' ? 310 : v === 'b' ? 235 : 215) * s.velocita);
  s.suono('sibilo');
  await attendi((v === 'c' ? 310 : v === 'b' ? 235 : 215) * s.velocita - 70);
  if (v === 'b' && !s.ridotti) {
    const g = (angolo * 180) / Math.PI + 90;
    via('lama-acciaio', punto, [{ opacity: 0, transform: `rotate(${g - 50 * lato}deg) scale(.5,.6)` }, { opacity: 1, transform: `rotate(${g}deg) scale(1.15,1)`, offset: 0.45 }, { opacity: 0, transform: `rotate(${g + 40 * lato}deg) scale(1,.15)` }], 240);
  }
  await attendi(70);

  // ——— L'impatto ———
  s.suono('colpo');
  const urto = { x: punto.x, y: punto.y };
  if (v === 's') {
    getto('scheggia-legno', urto, 9, angolo, 2.4, [25, 70], 80, [420, 700], true);
    getto('polvere', urto, 5, -Math.PI / 2, 2.2, [10, 30], 12, [350, 550], false);
    scossa(5, 220);
  } else if (v === 'a') {
    via('lampo-bianco', urto, [{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.5)' }], 180);
    via('anello-ferro', urto, [{ opacity: 0.9, transform: 'scale(.25)' }, { opacity: 0, transform: 'scale(1.8)' }], 300);
    for (const parte of [angolo + Math.PI / 2, angolo - Math.PI / 2]) getto('scintilla-ferro', urto, 11, parte, 0.75, [35, 105], 45, [240, 520], false);
    getto('scheggia-ferro', urto, 7, angolo, 2.2, [30, 70], 75, [500, 800], true);
    scossa(6, 260);
  } else if (v === 'b') {
    via('lampo-bianco', urto, [{ opacity: 1, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(1.1)' }], 130);
    const g = (angolo * 180) / Math.PI;
    via('taglio', urto, [{ opacity: 0, transform: `rotate(${g + 55}deg) scaleX(.1)` }, { opacity: 1, transform: `rotate(${g + 55}deg) scaleX(1)`, offset: 0.25 }, { opacity: 0, transform: `rotate(${g + 55}deg) scale(1.25,.1)` }], 340);
    getto('scintilla-ferro', urto, 28, angolo, 0.9, [50, 150], 60, [260, 620], false);
    getto('scintilla-ferro', urto, 8, angolo + Math.PI, 1.2, [25, 60], 40, [200, 400], false);
    getto('scheggia-ferro', urto, 4, angolo, 1.5, [40, 80], 85, [500, 750], true);
    scossa(4, 200);
  } else {
    via('lampo-bianco', urto, [{ opacity: 0.95, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(1.9)' }], 220);
    via('onda-terra', { x: dif.x, y: dif.y + 24 }, [{ opacity: 0.9, transform: 'scale(.3,.15)' }, { opacity: 0, transform: 'scale(2.2,1.1)' }], 480);
    getto('polvere', { x: dif.x, y: dif.y + 30 }, 12, -Math.PI / 2, 1.7, [20, 60], 20, [500, 850], false);
    getto('scheggia-ferro', urto, 12, angolo, 2.6, [35, 95], 110, [550, 900], true);
    getto('scintilla-ferro', urto, 12, angolo, 1.9, [30, 90], 70, [220, 480], false);
    scossa(10, 380);
  }
  // Durante il «fermo» tutto resta piantato un istante: è quello che dà il peso.
  const contraccolpo = v === 'c' ? 26 : v === 'b' ? 13 : 17;
  if (!s.ridotti) {
    const dura = T.fermo + 300;
    anima(
      colpito,
      [
        { transform: 'translate(0,0) scale(1)', filter: 'brightness(2.4)' },
        { transform: `translate(${ux * 5}px, ${uy * 5}px) scale(${v === 'c' ? 0.86 : 0.93})`, filter: 'brightness(1.5)', offset: T.fermo / dura, easing: 'cubic-bezier(.1,.8,.3,1)' },
        { transform: `translate(${ux * contraccolpo}px, ${uy * contraccolpo}px) scale(1) rotate(${7 * lato}deg)`, filter: 'brightness(1)', offset: (T.fermo + 90) / dura },
        { transform: 'translate(0,0) scale(1)', filter: 'brightness(1)' },
      ],
      dura,
      { easing: 'linear' },
    );
  }
  numero({ x: dif.x, y: dif.y }, mortale ? '−9' : '−3');
  numero({ x: att.x + ux * arrivo, y: att.y + uy * arrivo }, '−2');

  await attendi(T.fermo + 110);
  if (mortale) {
    s.suono('morte');
    muori(v);
  }
  await attendi(T.ritorno - 110);
  att.nodo.classList.remove('attacca');
  att.nodo.style.zIndex = '';

  /** La creatura si spezza: ogni pezzo è una copia ritagliata, che cade per conto suo. */
  function muori(quale: Versione) {
    const originale = dif.nodo.firstElementChild as HTMLElement;
    originale.style.visibility = 'hidden';
    const p = { x: dif.x, y: dif.y };
    if (s.ridotti) {
      const n = dif.nodo.cloneNode(true) as HTMLElement;
      (n.firstElementChild as HTMLElement).style.visibility = '';
      s.creature.append(n);
      anima(n, [{ opacity: 1 }, { opacity: 0 }], 500, { fill: 'forwards' }).onfinish = () => n.remove();
      return;
    }
    const tagli: [string, number, number, number][] =
      quale === 'a' || quale === 's'
        ? [
            ['0 0, 62% 0, 46% 28%, 60% 47%, 40% 66%, 52% 100%, 0 100%', -34, 30, -28],
            ['62% 0, 100% 0, 100% 100%, 52% 100%, 40% 66%, 60% 47%, 46% 28%', 34, 40, 32],
          ]
        : quale === 'b'
          ? [
              ['0 0, 100% 0, 100% 30%, 0 72%', 30 * lato, -18, 20 * lato],
              ['0 72%, 100% 30%, 100% 100%, 0 100%', -22 * lato, 46, -18 * lato],
            ]
          : [
              ['0 0, 55% 0, 45% 38%, 0 48%', -48, 18, -75],
              ['55% 0, 100% 0, 100% 42%, 45% 38%', 50, 8, 80],
              ['0 48%, 45% 38%, 58% 62%, 30% 100%, 0 100%', -30, 56, -40],
              ['45% 38%, 100% 42%, 100% 100%, 68% 100%, 58% 62%', 38, 60, 45],
              ['30% 100%, 58% 62%, 68% 100%', 2, 64, 10],
            ];
    for (const [forma, x, y, gira] of tagli) {
      const n = dif.nodo.cloneNode(true) as HTMLElement;
      n.classList.add('pezzo-rotto');
      const c = n.firstElementChild as HTMLElement;
      c.style.visibility = '';
      c.style.clipPath = `polygon(${forma})`;
      s.creature.append(n);
      anima(
        c,
        [
          { transform: 'none', opacity: 1, filter: 'brightness(1.8)' },
          { transform: `translate(${x * 0.35}px, ${y * 0.1 - 10}px) rotate(${gira * 0.25}deg)`, opacity: 1, filter: 'grayscale(.6) brightness(.9)', offset: 0.22 },
          { transform: `translate(${x * 0.75}px, ${y * 0.5}px) rotate(${gira * 0.7}deg)`, opacity: 0.95, filter: 'grayscale(1) brightness(.55)', offset: 0.6 },
          { transform: `translate(${x}px, ${y * 1.3}px) rotate(${gira}deg)`, opacity: 0, filter: 'grayscale(1) brightness(.35)' },
        ],
        850,
        { fill: 'forwards', easing: 'cubic-bezier(.3,.1,.7,1)' },
      ).onfinish = () => n.remove();
    }
    getto(quale === 's' ? 'scheggia-legno' : 'scheggia-ferro', p, 10, -Math.PI / 2, 2.4, [30, 80], 110, [550, 900], true);
    getto('polvere', { x: p.x, y: p.y + 20 }, 14, -Math.PI / 2, 2.5, [15, 55], 15, [600, 1000], false);
    scossa(quale === 'c' ? 6 : 3, 220);
  }
}
