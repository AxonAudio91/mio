// Le immagini montate da strumenti/immagini.py e i pezzi che ci si costruiscono sopra.
// Le immagini non contengono mai scritte: nomi, testi e numeri li aggiunge il gioco qui.
import geometria from './dati/immagini.json';

const base = import.meta.env.BASE_URL;
export const immagine = (percorso: string): string => `${base}immagini/${percorso}.webp`;

export const slug = (nome: string): string =>
  nome.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export type Cornice = 'normale' | 'provocazione' | 'scudo' | 'dorata' | 'dorata-provocazione';
export type Simbolo = 'attacco' | 'salute' | 'armatura' | 'livello' | 'moneta';
export type Pulsante = 'menu' | 'potenzia' | 'ricambia' | 'congela' | 'gioca' | 'potere';

export const cornicePer = (abilita: readonly string[], dorata: boolean): Cornice => {
  const provoca = abilita.includes('Provocazione');
  if (dorata) return provoca ? 'dorata-provocazione' : 'dorata';
  if (provoca) return 'provocazione';
  return abilita.includes('Scudo') ? 'scudo' : 'normale';
};

const pc = (n: number) => `${(n * 100).toFixed(2)}%`;

/** La creatura sta sotto la cornice, ritagliata sull'ovale allargato di poco. `allunga` serve alle carte,
 * dove il nastro copre la parte bassa dell'ovale. */
const ritratto = (arte: string, [x, y, w, h]: number[], allunga = 1) =>
  `<span class="ovale${allunga > 1 ? ' lungo' : ''}" style="left:${pc(x! - w! * 0.025)};top:${pc(y! - h! * 0.02)};width:${pc(w! * 1.05)};height:${pc(h! * 1.04 * allunga)}"><img src="${immagine(`arte/${arte}`)}" alt="" loading="lazy"></span>`;

export const simbolo = (tipo: Simbolo, numero: number | string, posto = ''): string =>
  `<span class="simbolo ${posto}" style="background-image:url(${immagine(`simboli/${tipo}`)})" aria-label="${tipo} ${numero}">${numero}</span>`;

// Il livello taverna è uno stendardo con tante stelline quanto il livello. Le posizioni (x, y) sono nel riquadro 24x35.
const STELLE: [number, number][][] = [
  [[12, 15]],
  [[8, 15], [16, 15]],
  [[12, 10.5], [8, 18.5], [16, 18.5]],
  [[8, 11], [16, 11], [8, 19.5], [16, 19.5]],
  [[7.7, 9.5], [16.3, 9.5], [12, 15.5], [7.7, 21.5], [16.3, 21.5]],
  [[8, 9], [16, 9], [8, 16], [16, 16], [8, 23], [16, 23]],
];

export const stendardo = (livello: number): string => {
  const n = Math.min(STELLE.length, Math.max(1, livello));
  const lato = n === 1 ? 14 : n < 5 ? 9.2 : 8.4;
  const stelle = STELLE[n - 1]!
    .map(([x, y]) => `<image href="${immagine('locanda/stella')}" x="${x - lato / 2}" y="${y - lato / 2}" width="${lato}" height="${lato}"/>`)
    .join('');
  return `<span class="stendardo" aria-label="livello ${livello}"><svg viewBox="0 0 24 35" aria-hidden="true">
    <image href="${immagine('locanda/livello')}" width="24" height="35" preserveAspectRatio="none"/>${stelle}</svg></span>`;
};

export interface Pedina {
  nome: string;
  cornice: Cornice;
  attacco?: number;
  salute?: number;
  livello?: number;
  armatura?: number;
}

/** Creatura o eroe nella cornice ovale, come starà sul tavolo. */
export const pedina = (p: Pedina): string => `<span class="pedina">
  ${ritratto(slug(p.nome), geometria.cornici.ovale)}
  <img class="cornice" src="${immagine(`cornici/${p.cornice}`)}" alt="${p.nome}" loading="lazy">
  ${p.livello ? stendardo(p.livello) : ''}
  ${p.attacco === undefined ? '' : simbolo('attacco', p.attacco, 'sinistra')}
  ${p.salute === undefined ? '' : simbolo('salute', p.salute, 'destra')}
  ${p.armatura === undefined ? '' : simbolo('armatura', p.armatura, 'destra')}
</span>`;

export interface Carta {
  nome: string;
  testo: string;
  dorata?: boolean;
  attacco?: number;
  salute?: number;
  livello?: number;
  costo?: number;
  /** La targhetta in basso: la fazione della creatura, oppure «magia». Gli eroi non ne hanno. */
  targa?: string;
}

// Ogni targhetta ha parola, simbolo e forma propri (la forma è in immagini.css): non basta il colore.
const TARGHE: Record<string, [string, string]> = {
  dispensa: ['Dispensa', 'M2 16c0-6 4-10 10-10s10 4 10 10v3H2zM7 9l2 4M12 8l1 5M17 9l0 4'],
  muschio: ['Muschio', 'M3 21C3 9 10 3 21 3c0 12-6 18-15 16l-1 3zM6 18 15 9'],
  lanterne: ['Lanterne', 'M9 4V2h6v2zM7 5h10l-2 3H9zM8 9h8v9H8zM7 19h10v3H7z'],
  gazze: ['Gazze', 'M21 3C11 3 5 10 5 18l-2 3 3-1c9 0 15-6 15-17zM6 19 16 8'],
  avventori: ['Avventore', 'M5 6h11v15H5zM16 9h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3'],
  zannaferro: ['Zannaferro', 'M5 3c8 2 14 8 15 18-5-7-9-10-15-11z'],
  gelo: ['Gelo', 'M12 2v20M3 7l18 10M21 7 3 17M9 4l3 3 3-3M9 20l3-3 3 3'],
  mezzanotte: ['Mezzanotte', 'M15 3a9 9 0 1 0 6 13 8 8 0 0 1-6-13z'],
  spaccamonti: ['Spaccamonti', 'M2 20 9 6l4 7 3-4 6 11z'],
  megere: ['Megere', 'M6 9h12l1 6a7 6 0 0 1-14 0zM4 9h16M10 4v2M14 3v3'],
  vermi: ['Vermi', 'M4 20c0-7 8-3 8-9s4-8 8-6'],
  magia: ['Magia', 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'],
};

const targa = (tipo: string): string => {
  const [parola, disegno] = TARGHE[tipo]!;
  return `<span class="targa ${tipo}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${disegno}"/></svg>${parola}</span>`;
};

export const carta = (c: Carta): string => `<span class="carta">
  ${ritratto(slug(c.nome), geometria.carte.ovale, 1.12)}
  <img class="cornice" src="${immagine(`carte/${c.dorata ? 'dorata' : 'normale'}`)}" alt="" loading="lazy">
  <span class="nome${c.nome.length > 22 ? ' lungo' : ''}">${c.nome}</span>
  <span class="testo">${c.testo}</span>
  ${c.livello ? stendardo(c.livello) : ''}
  ${c.costo === undefined ? '' : simbolo('moneta', c.costo, 'alto-destra')}
  ${c.attacco === undefined ? '' : simbolo('attacco', c.attacco, 'sinistra')}
  ${c.salute === undefined ? '' : simbolo('salute', c.salute, 'destra')}
  ${c.targa ? targa(c.targa) : ''}
</span>`;

const FETTE: Record<'menu' | 'potenzia' | 'ricambia' | 'congela', number> = { menu: 62, potenzia: 122, ricambia: 130, congela: 96 };

const stati = (p: Pulsante) =>
  (['normale', 'premuto', 'spento'] as const).map((s) => `--${s}:url(${immagine(`pulsanti/${p}-${s}`)})`).join(';');

/** Stile da mettere su un elemento con classe `tasto` (allargabile) o `tondo`. */
export const stileTasto = (p: Pulsante): string =>
  p === 'gioca' || p === 'potere'
    ? stati(p)
    : `${stati(p)};--fetta:${FETTE[p]};--alta:${geometria.pulsanti[p][1]}`;
