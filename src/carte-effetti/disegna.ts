// Il disegno degli effetti delle carte. Si muovono solo posizione, grandezza e trasparenza,
// e ogni pezzo sparisce da solo. `strato` è un livello che non si tocca; `p` il punto dentro di lui.
import './effetti-carte.css';
import { immagine, slug } from '../immagini';
import { FORME, type Forma } from './forme';
import { CREATURE, MAGIE, POTERI, SCENE, STILI, type Gesto, type Stile } from './schede';
import type { Momento } from './suoni';

export interface Modo {
  /** Effetti ridotti: nessun movimento, solo un segno che appare e sparisce. */
  ridotti: boolean;
  /** 1 è il ritmo normale, 2 il doppio. */
  ritmo?: number;
}

export interface Punto {
  x: number;
  y: number;
}

const MISURE: Record<Exclude<Momento, 'scena'>, { quanti: number; raggio: number; grande: number; ms: number }> = {
  ingresso: { quanti: 10, raggio: 60, grande: 21, ms: 750 },
  attacco: { quanti: 6, raggio: 46, grande: 18, ms: 420 },
  abilita: { quanti: 12, raggio: 72, grande: 23, ms: 880 },
  morte: { quanti: 8, raggio: 50, grande: 19, ms: 800 },
};

export const disegnoForma = (f: Forma): string => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FORME[f]}" fill-rule="evenodd"/></svg>`;

/** Che cosa disegnare per questa carta in questo momento. */
export function segnoDi(nome: string, momento: Momento): { stile: Stile; forma: Forma; con?: Forma; gesto: Gesto } | null {
  const c = CREATURE[nome];
  if (c) {
    const gesto = momento === 'scena' ? c.abilita : c[momento];
    return { stile: c.stile, forma: c.forma, ...(c.con ? { con: c.con } : {}), gesto };
  }
  return MAGIE[nome] ?? POTERI[nome] ?? null;
}

function radice(strato: HTMLElement, p: Punto, classe: string, stile: Stile): HTMLElement {
  const n = document.createElement('div');
  n.className = classe;
  n.style.translate = `${p.x}px ${p.y}px`;
  n.style.setProperty('--c', STILI[stile].colore);
  n.style.setProperty('--cc', STILI[stile].chiaro);
  strato.append(n);
  return n;
}

const tr = (x: number, y: number, giro = 0, sx = 1, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(0)}deg) scale(${sx}, ${sy})`;

/** I fotogrammi del disegno numero `k` di `n`, secondo il gesto. */
export function fotogrammi(gesto: Gesto, k: number, n: number, r: number): Keyframe[] {
  const q = k / n;
  const a = q * Math.PI * 2 - Math.PI / 2;
  const [cos, sen] = [Math.cos(a), Math.sin(a)];
  const lato = ((k * 0.618) % 1) * 2 - 1; // sparpagliati, ma sempre uguali
  switch (gesto) {
    case 'scoppio':
      return [{ opacity: 1, transform: tr(0, 0, 0, 0.3) }, { opacity: 1, transform: tr(cos * r * 0.8, sen * r * 0.8, lato * 160, 1.15), offset: 0.55 }, { opacity: 0, transform: tr(cos * r, sen * r + 14, lato * 240, 0.6) }];
    case 'pioggia':
      return [{ opacity: 0, transform: tr(lato * r, -r - 8 * (k % 3), 0) }, { opacity: 1, offset: 0.25, transform: tr(lato * r, -r * 0.5, lato * 60) }, { opacity: 0, transform: tr(lato * r * 1.1, r * 0.75, lato * 200, 0.7) }];
    case 'sale':
      return [{ opacity: 0, transform: tr(lato * r * 0.7, 26, 0, 0.5) }, { opacity: 1, offset: 0.3, transform: tr(lato * r * 0.45, 0, lato * 25) }, { opacity: 0, transform: tr(lato * r * 0.8, -r - 6 * (k % 4), -lato * 35, 0.8) }];
    case 'anello': {
      const punto = (d: number) => [Math.cos(a + d) * r * 0.82, Math.sin(a + d) * r * 0.55] as const;
      return [0, 0.25, 0.5, 0.75, 1].map((t) => ({ offset: t, opacity: t === 0 || t === 1 ? 0 : 1, transform: tr(...punto(t * 3.2), t * 180, t === 0 ? 0.4 : 1) }));
    }
    case 'vortice':
      return [0, 0.3, 0.65, 1].map((t) => {
        const d = r * (1.15 - t);
        return { offset: t, opacity: t === 0 ? 0 : t === 1 ? 0 : 1, transform: tr(Math.cos(a + t * 4) * d, Math.sin(a + t * 4) * d, t * 320, 1.15 - t * 0.6) };
      });
    case 'onde': {
      const giro = (k % 3) * 0.16;
      return [{ opacity: 0, transform: tr(0, 0, 0, 0.3) }, { opacity: 0, offset: giro, transform: tr(0, 0, 0, 0.3) }, { opacity: 1, offset: giro + 0.2, transform: tr(cos * r * 0.5, sen * r * 0.4, 0, 0.9) }, { opacity: 0, transform: tr(cos * r * 1.15, sen * r * 0.9, 0, 0.8) }];
    }
    case 'cupola': {
      const b = Math.PI + q * Math.PI * 1.15 - 0.2;
      const [x, y] = [Math.cos(b) * r * 0.85, Math.sin(b) * r * 0.85 + 8];
      return [{ opacity: 0, transform: tr(x * 1.8, y * 1.8, 0, 0.5) }, { opacity: 1, offset: 0.35, transform: tr(x, y, lato * 15) }, { opacity: 1, offset: 0.75, transform: tr(x, y, lato * 15) }, { opacity: 0, transform: tr(x * 1.1, y * 1.1, lato * 20, 0.8) }];
    }
    case 'salti': {
      const x = lato * r;
      return [{ opacity: 1, transform: tr(0, 18, 0, 0.6) }, { offset: 0.3, opacity: 1, transform: tr(x * 0.45, -r * 0.55, lato * 90) }, { offset: 0.55, opacity: 1, transform: tr(x * 0.75, 34, lato * 180) }, { offset: 0.75, opacity: 1, transform: tr(x * 0.95, 8, lato * 240) }, { opacity: 0, transform: tr(x * 1.1, 36, lato * 300, 0.6) }];
    }
    case 'stampo': {
      const g = k === 0 ? 3.2 : 0.7;
      const [x, y] = k === 0 ? [0, 0] : [cos * r, sen * r * 0.6 + 16];
      return [{ opacity: 0, transform: tr(x * 0.4, y * 0.4, 0, g * 1.8) }, { opacity: k === 0 ? 0.95 : 1, offset: 0.25, transform: tr(x, y, 0, g) }, { opacity: k === 0 ? 0.7 : 1, offset: 0.65, transform: tr(x, y, 0, g * 1.05) }, { opacity: 0, transform: tr(x, y - 8, 0, g * 1.2) }];
    }
    case 'fendenti': {
      const inclina = (k % 2 ? 35 : -35) + lato * 15;
      const rad = (inclina * Math.PI) / 180;
      const d = (t: number) => tr(Math.cos(rad) * r * t + lato * 6, Math.sin(rad) * r * t + ((k % 3) - 1) * 9, inclina + 90, 0.55, 1.9);
      return [{ opacity: 0, transform: d(-1) }, { opacity: 1, offset: 0.4, transform: d(0) }, { opacity: 0, transform: d(1.1) }];
    }
    case 'raggiera': {
      const g = (a * 180) / Math.PI + 90;
      return [{ opacity: 0, transform: tr(cos * 10, sen * 10, g, 0.5) }, { opacity: 1, offset: 0.35, transform: tr(cos * r * 0.75, sen * r * 0.75, g, 0.9, 1.6) }, { opacity: 0, transform: tr(cos * r * 1.15, sen * r * 1.15, g, 0.5, 1.1) }];
    }
  }
}

function pezzo(genitore: HTMLElement, forma: Forma, grande: number, chiaro: boolean): HTMLElement {
  const i = document.createElement('i');
  i.className = chiaro ? 'ce-pezzo chiaro' : 'ce-pezzo';
  i.style.width = i.style.height = `${grande}px`;
  i.style.margin = `${-grande / 2}px`;
  i.innerHTML = disegnoForma(forma);
  genitore.append(i);
  return i;
}

/** Disegna l'effetto di una carta in un punto. */
export function effettoCarta(strato: HTMLElement, p: Punto, nome: string, momento: Exclude<Momento, 'scena'>, modo: Modo): void {
  const segno = segnoDi(nome, momento);
  if (!segno) return;
  const misure = MISURE[momento];
  const ms = misure.ms / (modo.ritmo ?? 1);
  const n = radice(strato, p, `ce ce-${momento}`, segno.stile);
  n.dataset.carta = nome;
  const anima = (nodo: Element, f: Keyframe[], durata: number, ritardo = 0) => nodo.animate(f, { duration: durata, delay: ritardo, easing: 'ease-out', fill: 'both' });
  if (modo.ridotti) {
    anima(pezzo(n, segno.forma, 30, false), [{ opacity: 0 }, { opacity: 0.95, offset: 0.25 }, { opacity: 0.95, offset: 0.7 }, { opacity: 0 }], ms);
  } else {
    // Il marchio della fazione: ha una forma diversa per ciascuna.
    if (momento === 'ingresso' || momento === 'abilita') {
      const marchio = document.createElement('b');
      marchio.className = `ce-marchio ${segno.stile}`;
      n.append(marchio);
      anima(marchio, [{ opacity: 0, transform: 'scale(.3) rotate(0deg)' }, { opacity: 1, transform: 'scale(1) rotate(30deg)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.45) rotate(75deg)' }], ms);
    }
    for (let k = 0; k < misure.quanti; k++) {
      const altro = segno.con && k % 3 === 2;
      const i = pezzo(n, altro ? segno.con! : segno.forma, misure.grande * (k % 2 ? 0.8 : 1), k % 3 === 1);
      if (momento === 'morte') i.classList.add('spento');
      anima(i, fotogrammi(segno.gesto, k, misure.quanti, misure.raggio), ms, segno.gesto === 'fendenti' ? k * (ms / 25) : 0);
    }
  }
  window.setTimeout(() => n.remove(), ms * 1.3 + 60);
}

/** Il disegno della carta che vola da chi agisce a chi riceve. */
export function voloCarta(strato: HTMLElement, da: Punto, a: Punto, nome: string, modo: Modo): void {
  const segno = segnoDi(nome, 'abilita');
  if (!segno || modo.ridotti || (Math.abs(da.x - a.x) < 4 && Math.abs(da.y - a.y) < 4)) return;
  const ms = 360 / (modo.ritmo ?? 1);
  const n = radice(strato, da, 'ce ce-volo', segno.stile);
  const [dx, dy] = [a.x - da.x, a.y - da.y];
  pezzo(n, segno.forma, 24, false).animate(
    [{ opacity: 0, transform: tr(0, 0, 0, 0.5) }, { opacity: 1, offset: 0.25, transform: tr(dx * 0.2, dy * 0.2 - 22, 90, 1.2) }, { opacity: 1, transform: tr(dx, dy, 360, 0.8) }],
    { duration: ms, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'both' },
  );
  window.setTimeout(() => n.remove(), ms + 40);
}

export const DURATA_SCENA = 1500;

export interface ScenaAperta {
  /** Durata alla velocità richiesta. */
  ms: number;
  nodo: HTMLElement;
  aperta(): boolean;
  chiudi(): void;
}

/** La scena di una carta forte: copre il tavolo per poco più di un secondo; un tocco la chiude. */
export function scenaCarta(dentro: HTMLElement, nome: string, modo: Modo): ScenaAperta | null {
  const scena = SCENE[nome];
  const c = CREATURE[nome];
  if (!scena || !c) return null;
  dentro.querySelector(':scope > .ce-scena')?.remove();
  const ms = (modo.ridotti ? 1000 : DURATA_SCENA) / (modo.ritmo ?? 1);
  const n = document.createElement('div');
  n.className = `ce-scena ${scena.quadro}${modo.ridotti ? ' ferma' : ''}`;
  n.dataset.carta = nome;
  n.style.setProperty('--c', STILI[c.stile].colore);
  n.style.setProperty('--cc', STILI[c.stile].chiaro);
  const quadro = modo.ridotti ? '' : `<span class="ce-quadro">${Array.from({ length: 9 }, (_, k) => `<i style="--k:${k}">${disegnoForma(k % 3 === 2 && c.con ? c.con : c.forma)}</i>`).join('')}</span>`;
  n.innerHTML = `<span class="ce-ritratto"><img src="${immagine(`arte/${slug(nome)}`)}" alt=""></span>${quadro}<span class="ce-ombra"></span><strong>${nome}</strong><em>${scena.motto}</em><small>Tocca per saltare</small>`;
  n.style.setProperty('--durata', `${ms}ms`);
  dentro.append(n);
  let aperta = true;
  const chiudi = () => {
    if (!aperta) return;
    aperta = false;
    clearTimeout(timer);
    n.remove();
  };
  let timer = window.setTimeout(chiudi, ms);
  // Il tocco non deve arrivare a ciò che sta sotto.
  n.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  // Si chiude a tocco finito, così non «buca» fino al pulsante che sta sotto.
  n.addEventListener('click', (ev) => {
    ev.stopPropagation();
    chiudi();
  });
  if (!modo.ridotti) {
    // Una pioggia di disegni della carta, sopra la scena.
    for (const k of [0, 1]) effettoCartaLenta(n, { x: 0, y: 0 }, nome, ms * (0.75 + k * 0.2), k);
  }
  return { ms, nodo: n, aperta: () => aperta, chiudi };
}

function effettoCartaLenta(strato: HTMLElement, p: Punto, nome: string, ms: number, giro: number): void {
  const segno = segnoDi(nome, 'scena')!;
  const n = radice(strato, p, 'ce ce-al-centro', segno.stile);
  const quanti = 12;
  for (let k = 0; k < quanti; k++) {
    const i = pezzo(n, giro && segno.con ? segno.con : segno.forma, k % 2 ? 22 : 30, k % 3 === 1);
    i.animate(fotogrammi(giro ? 'scoppio' : segno.gesto === 'stampo' ? 'raggiera' : segno.gesto, k, quanti, 140 + giro * 50), { duration: ms, delay: giro * 160, easing: 'ease-out', fill: 'both' });
  }
}
