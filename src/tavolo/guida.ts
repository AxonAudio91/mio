// Il tutorial di Battaglia: pochi passi, ciascuno quando serve. Qui la scelta del passo e il suo riquadro.
import { COSTO_CREATURA, COSTO_RICAMBIO } from '../motore/regole';

export type Passo = 'compra' | 'gioca' | 'tempo' | 'vita' | 'potenzia' | 'ricambia' | 'congela' | 'vendi' | 'potere';

export interface Situazione {
  turno: number;
  inMano: number;
  inCampo: number;
  /** Il potere dell'eroe è sempre attivo: non c'è nulla da toccare. */
  passivo: boolean;
  puo: (mossa: 'compra' | 'gioca' | 'potenzia' | 'ricambia' | 'congela' | 'potere') => boolean;
}

/** In ordine di precedenza: si mostra il primo passo non ancora visto che adesso ha senso. */
const QUANDO: Record<Passo, (s: Situazione) => boolean> = {
  compra: (s) => s.inMano + s.inCampo === 0 && s.puo('compra'),
  gioca: (s) => s.puo('gioca'),
  tempo: (s) => s.inCampo > 0 || s.turno > 1,
  vita: (s) => s.turno > 1,
  potenzia: (s) => s.turno > 1 && s.puo('potenzia'),
  ricambia: (s) => s.turno > 1 && s.puo('ricambia'),
  congela: (s) => s.turno > 1 && s.puo('congela'),
  vendi: (s) => s.turno > 1 && s.inCampo > 0,
  potere: (s) => (s.passivo ? s.turno > 1 : s.puo('potere')),
};
export const PASSI = Object.keys(QUANDO) as Passo[];

export const prossimoPasso = (s: Situazione, visti: readonly string[]): Passo | null =>
  PASSI.find((p) => !visti.includes(p) && QUANDO[p](s)) ?? null;

/** Cosa si illumina sul tavolo. */
export const BERSAGLI: Record<Passo, string> = {
  compra: '.vendita .pezzo',
  gioca: '.mano .pezzo',
  tempo: '.tempo, .fine',
  vita: '.mio-eroe',
  potenzia: '[data-azione=potenzia]',
  ricambia: '[data-azione=ricambia]',
  congela: '[data-azione=congela]',
  vendi: '.nicchia, .campo .pezzo',
  potere: '.potere',
};

export function testoPasso(passo: Passo, potere: { nome: string; testo: string; passivo: boolean }): [string, string] {
  const testi: Record<Passo, [string, string]> = {
    compra: ['Compra una creatura', `Trascinala in basso, verso la tua mano. Costa ${COSTO_CREATURA} monete.`],
    gioca: ['Mettila in campo', 'Trascina la carta dalla mano al centro del tavolo: combatterà per te.'],
    tempo: ['Il tempo del turno', 'A zero il turno finisce da solo. Se hai già fatto, tocca «Fine turno».'],
    vita: ['Vita e scudo', 'La goccia è la tua vita: a zero sei fuori. Lo scudo è l’armatura e si consuma per prima.'],
    potenzia: ['Potenzia', 'La taverna sale di livello: arrivano creature più forti. Il costo è sulla moneta.'],
    ricambia: ['Ricambia', `Cambia le carte in vendita con altre. Costa ${COSTO_RICAMBIO} moneta.`],
    congela: ['Congela', 'Tiene le carte in vendita per il turno dopo. È gratis.'],
    vendi: ['Vendi e riordina', 'Trascina una tua creatura sull’oste per venderla: +1 moneta. Spostala nella fila per cambiarle posto.'],
    potere: [`Potere: ${potere.nome}`, `${potere.testo} ${potere.passivo ? 'È sempre attivo.' : 'Tocca il tasto per usarlo, una volta a turno.'}`],
  };
  return testi[passo];
}

export interface Zona {
  x: number;
  y: number;
  l: number;
  a: number;
}

const LARGO = 250;

/** Il riquadro con la spiegazione e le luci intorno ai pezzi, in coordinate del tavolo (almeno 740x360, secondo lo schermo). */
export function disegnaGuida(W: number, H: number, zone: Zona[], titolo: string, testo: string, bottone: (azione: string, testo: string) => string): string {
  const x1 = Math.min(...zone.map((z) => z.x));
  const x2 = Math.max(...zone.map((z) => z.x + z.l));
  const y1 = Math.min(...zone.map((z) => z.y));
  const y2 = Math.max(...zone.map((z) => z.y + z.a));
  const luci = zone
    .map((z) => `<rect x="${z.x - 3}" y="${z.y - 3}" width="${z.l + 6}" height="${z.a + 6}" rx="12"/>`)
    .join('');
  // Il riquadro sta di fianco, sotto o sopra ciò che spiega, dove non lo copre.
  let sinistra = Math.max(8, Math.min(W - 8 - LARGO, (x1 + x2) / 2 - LARGO / 2));
  let verticale: string;
  if (y2 < H / 2) verticale = `top:${y2 + 12}px`;
  else if (y1 > H / 2) verticale = `bottom:${H - y1 + 12}px`;
  else {
    sinistra = x1 > LARGO + 20 ? x1 - LARGO - 14 : Math.min(W - 8 - LARGO, x2 + 14);
    verticale = `top:${H / 4}px`;
  }
  return `<svg class="luci" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <mask id="buchi"><rect x="-900" y="-900" width="2540" height="2160" fill="#fff"/><g fill="#000">${luci}</g></mask>
      <rect class="ombra-guida" x="-900" y="-900" width="2540" height="2160" mask="url(#buchi)"/><g class="bordi">${luci}</g></svg>
    <div class="fumetto" role="dialog" aria-label="${titolo}" style="left:${sinistra}px;${verticale}">
      <h2>${titolo}</h2><p>${testo}</p>
      <div class="fila">${bottone('guida-salta', 'Salta')}${bottone('guida-avanti', 'Ho capito')}</div>
    </div>`;
}
