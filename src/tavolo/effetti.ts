// Gli effetti del reclutamento e dei risultati. Sono solo disegno: stanno in uno strato che non si
// può toccare, si muovono con posizione, grandezza e trasparenza, e spariscono da soli.
import { immagine } from '../immagini';

export interface Punto {
  x: number;
  y: number;
}

export type Tinta = 'oro' | 'ghiaccio' | 'magia' | 'verde' | 'terra' | 'rosso';

const moneta = () => `<img src="${immagine('simboli/moneta')}" alt="">`;

export function effetti(strato: HTMLElement, ridotti: () => boolean) {
  function nodo(classe: string, p: Punto, html = '<i></i>'): HTMLElement {
    const n = document.createElement('div');
    n.className = `fx ${classe}`;
    n.style.translate = `${p.x}px ${p.y}px`;
    n.innerHTML = html;
    strato.append(n);
    return n;
  }
  function via(n: HTMLElement, fotogrammi: Keyframe[], ms: number, opzioni: KeyframeAnimationOptions = {}) {
    const a = n.animate(fotogrammi, { duration: ms, easing: 'ease-out', fill: 'both', ...opzioni });
    a.onfinish = () => n.remove();
  }

  /** Un anello di luce. Con gli effetti ridotti si accende e si spegne, senza muoversi. */
  const onda = (p: Punto, tinta: Tinta, ms = 500) =>
    via(
      nodo(`onda ${tinta}`, p),
      ridotti()
        ? [{ opacity: 0 }, { opacity: 0.7 }, { opacity: 0 }]
        : [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.6)' }],
      ms,
    );

  function scintille(p: Punto, tinta: Tinta, quante = 10, raggio = 46) {
    if (ridotti()) return;
    for (let k = 0; k < quante; k++) {
      const a = (k / quante) * Math.PI * 2 + Math.random();
      const r = raggio * (0.6 + Math.random() * 0.6);
      via(
        nodo(`granello ${tinta}`, p),
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(.3)` }],
        380 + Math.random() * 300,
      );
    }
  }

  /** Qualcosa che vola da un punto a un altro, con un piccolo arco. */
  function volo(html: string, da: Punto, a: Punto, ms = 420, ritardo = 0, classe = 'volo') {
    if (ridotti()) return;
    const [dx, dy] = [a.x - da.x, a.y - da.y];
    via(
      nodo(classe, da, html),
      [
        { opacity: 0, transform: 'scale(.6)' },
        { opacity: 1, transform: `translate(${dx * 0.15}px, ${dy * 0.15 - 16}px) scale(1.1)`, offset: 0.18 },
        { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(.8)` },
      ],
      ms,
      { delay: ritardo, easing: 'cubic-bezier(.45,0,.55,1)' },
    );
  }

  const monete = (da: Punto, a: Punto, quante = 3) => {
    for (let k = 0; k < quante; k++) volo(moneta(), { x: da.x + (k - 1) * 9, y: da.y }, a, 430, k * 70, 'volo moneta');
  };

  /** Fiocchi o gocce che scendono lungo una fascia. */
  function pioggia(x: number, y: number, largo: number, alto: number, tinta: Tinta, quanti: number) {
    if (ridotti()) return;
    for (let k = 0; k < quanti; k++) {
      const p = { x: x + Math.random() * largo, y: y + Math.random() * 16 };
      via(
        nodo(`fiocco ${tinta}`, p),
        [
          { opacity: 0, transform: 'translateY(-10px) rotate(0deg)' },
          { opacity: 1, offset: 0.2 },
          { opacity: 0, transform: `translate(${(Math.random() - 0.5) * 30}px, ${alto * (0.6 + Math.random() * 0.5)}px) rotate(${180 + Math.random() * 180}deg)` },
        ],
        700 + Math.random() * 600,
        { delay: Math.random() * 180 },
      );
    }
  }

  const velo = (x: number, y: number, l: number, a: number, tinta: Tinta) => {
    const n = nodo(`lastra ${tinta}`, { x, y });
    Object.assign(n.firstElementChild as HTMLElement, {});
    (n.firstElementChild as HTMLElement).style.cssText = `width:${l}px;height:${a}px`;
    via(n, [{ opacity: 0 }, { opacity: ridotti() ? 0.4 : 0.85, offset: 0.25 }, { opacity: 0 }], 600);
  };

  /** Il nome di ciò che è appena successo, in grande. */
  const striscione = (p: Punto, testo: string, tinta: Tinta = 'oro', ms = 1300) =>
    via(
      nodo(`striscione ${tinta}`, p, `<span>${testo}</span>`),
      ridotti()
        ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
        : [
            { opacity: 0, transform: 'scale(.4)' },
            { opacity: 1, transform: 'scale(1.12)', offset: 0.14 },
            { transform: 'scale(1)', offset: 0.22 },
            { opacity: 1, offset: 0.8 },
            { opacity: 0, transform: 'translateY(-14px)' },
          ],
      ms,
    );

  /** Raggi che girano dietro a un risultato o a una dorata. */
  const raggi = (p: Punto, ms = 1400) =>
    via(
      nodo('raggi', p),
      ridotti()
        ? [{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }]
        : [{ opacity: 0, transform: 'scale(.3) rotate(0deg)' }, { opacity: 0.8, transform: 'scale(1) rotate(25deg)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.3) rotate(80deg)' }],
      ms,
    );

  return { onda, scintille, volo, monete, pioggia, velo, striscione, raggi };
}
