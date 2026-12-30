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
  ${p.livello ? simbolo('livello', p.livello, 'alto') : ''}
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
}

export const carta = (c: Carta): string => `<span class="carta">
  ${ritratto(slug(c.nome), geometria.carte.ovale, 1.12)}
  <img class="cornice" src="${immagine(`carte/${c.dorata ? 'dorata' : 'normale'}`)}" alt="" loading="lazy">
  <span class="nome${c.nome.length > 22 ? ' lungo' : ''}">${c.nome}</span>
  <span class="testo">${c.testo}</span>
  ${c.livello ? simbolo('livello', c.livello, 'alto') : ''}
  ${c.costo === undefined ? '' : simbolo('moneta', c.costo, 'alto-destra')}
  ${c.attacco === undefined ? '' : simbolo('attacco', c.attacco, 'sinistra')}
  ${c.salute === undefined ? '' : simbolo('salute', c.salute, 'destra')}
</span>`;

const FETTE: Record<'menu' | 'potenzia' | 'ricambia' | 'congela', number> = { menu: 62, potenzia: 122, ricambia: 130, congela: 96 };

const stati = (p: Pulsante) =>
  (['normale', 'premuto', 'spento'] as const).map((s) => `--${s}:url(${immagine(`pulsanti/${p}-${s}`)})`).join(';');

/** Stile da mettere su un elemento con classe `tasto` (allargabile) o `tondo`. */
export const stileTasto = (p: Pulsante): string =>
  p === 'gioca' || p === 'potere'
    ? stati(p)
    : `${stati(p)};--fetta:${FETTE[p]};--alta:${geometria.pulsanti[p][1]}`;
