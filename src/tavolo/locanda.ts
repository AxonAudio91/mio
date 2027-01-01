// La locanda in cima al tavolo: la nicchia di legno dell'oste e i tre stendardi-tasto.
// Tutto disegnato qui: nessuna immagine da scaricare.
import { simbolo } from '../immagini';

/** Nicchia di legno scuro con arco d'argento, bancone e un cristallo in cima. L'oste sta nella metà destra,
 * lo stendardo col livello della taverna nella metà sinistra. */
export const nicchia = (): string => `<svg viewBox="0 0 124 66" aria-hidden="true">
  <path d="M2 66V22Q2 6 24 4Q44 0 62 0Q80 0 100 4Q122 6 122 22V66Z" fill="#2c1e30" stroke="#0b0714" stroke-width="3"/>
  <path d="M10 66V22M20 66V9M30 66V6M114 66V22" stroke="#170e1f" stroke-width="2" fill="none"/>
  <path d="M6 66V23Q7 10 26 8Q46 4 62 4Q78 4 98 8Q117 10 118 23V66" fill="none" stroke="#c9d6f5" stroke-width="1.5"/>
  <path d="M42 63V35Q42 4 74 4T106 35V63Z" fill="#120b1c" stroke="#5a4258" stroke-width="3"/>
  <path d="M0 62h124v4H0z" fill="#4a3240" stroke="#0b0714"/>
  <path d="M12 62h24" stroke="#7ff0ff" stroke-width="1.5"/>
  <path d="M74 -3l5 6-5 6-5-6z" fill="#7ff0ff" stroke="#e8eefc" stroke-width="1.5"/>
</svg>`;

const SEGNI = {
  // Una stella con una freccia che sale.
  potenzia: '<path class="segno" d="M22 25l3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1zM42 42V26m-5 5 5-6 5 6"/>',
  // Due frecce in cerchio.
  ricambia: '<path class="segno" d="M19 34a10.500 10.500 0 0 1 18-6.500M39 34a10.500 10.500 0 0 1-18 6.500M38 21v7h-7M20 47v-7h7"/>',
  // Un fiocco di neve.
  congela: '<path class="segno" d="M29 22v24M18.600 28l20.800 12M18.600 40l20.800-12M25 23l4 4 4-4M25 45l4-4 4 4"/>',
};

/** Il contenuto di uno stendardo-tasto: drappo, disegno, parola e, in cima, il costo. */
export const stendardoLocanda = (tipo: keyof typeof SEGNI, parola: string, costo?: number): string =>
  `<svg viewBox="0 0 58 66" aria-hidden="true"><path class="drappo" d="M7 11h44v43L29 64 7 54z"/><path class="piega" d="M7 11h9v47l-9-4z"/><path class="asta" d="M3 11h52"/>${SEGNI[tipo]}</svg><span class="parola">${parola}</span>${costo === undefined ? '' : simbolo('moneta', costo)}`;
