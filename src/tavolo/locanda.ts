// La locanda in cima al tavolo: la nicchia dell'oste e i tre stendardi-tasto (immagini IA, strumenti/locanda.py).
import { immagine, simbolo } from '../immagini';

/** La cornice della nicchia: ha l'interno vuoto, l'oste sta dietro. */
export const nicchia = (): string => `<img class="cornice-nicchia" src="${immagine('locanda/nicchia')}" alt="">`;

/** Il contenuto di uno stendardo-tasto: il drappo col suo disegno e, in cima, il costo. */
export const stendardoLocanda = (tipo: 'potenzia' | 'ricambia' | 'congela', costo?: number): string =>
  `<img src="${immagine(`locanda/${tipo}`)}" alt="">${costo === undefined ? '' : simbolo('moneta', costo)}`;
