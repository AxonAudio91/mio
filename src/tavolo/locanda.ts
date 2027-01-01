// La locanda in cima al tavolo: i tre stendardi-tasto (immagini IA, strumenti/locanda.py).
import { immagine, simbolo } from '../immagini';

/** Il contenuto di uno stendardo-tasto: il drappo col suo disegno e, in cima, il costo. */
export const stendardoLocanda = (tipo: 'potenzia' | 'ricambia' | 'congela', costo?: number): string =>
  `<img src="${immagine(`locanda/${tipo}`)}" alt="">${costo === undefined ? '' : simbolo('moneta', costo)}`;
