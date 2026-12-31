// Dove finisce una creatura del campo lasciata col dito. Senza grafica, per poterlo provare.
// Si vende solo sopra l'oste: un movimento in orizzontale, anche storto, non deve mai vendere.

export interface Riquadro {
  x: number;
  y: number;
  l: number;
  a: number;
}

export interface Misure {
  /** La zona di vendita, segnata sopra l'oste mentre si trascina. */
  vendita: Riquadro;
  /** Fra queste due altezze il rilascio riordina il campo. */
  alto: number;
  basso: number;
  /** Il centro di ogni posto occupato del campo, da sinistra a destra. */
  centri: number[];
}

export type Esito = { tipo: 'vendi' } | { tipo: 'posto'; a: number } | { tipo: 'niente' };

export function rilascio(p: { x: number; y: number }, m: Misure): Esito {
  const z = m.vendita;
  if (p.x >= z.x && p.x <= z.x + z.l && p.y >= z.y && p.y <= z.y + z.a) return { tipo: 'vendi' };
  if (p.y < m.alto || p.y > m.basso || !m.centri.length) return { tipo: 'niente' };
  // Il posto più vicino al dito: basta superare la metà della distanza dalla creatura accanto.
  let a = 0;
  for (let i = 1; i < m.centri.length; i++) if (Math.abs(p.x - m.centri[i]!) < Math.abs(p.x - m.centri[a]!)) a = i;
  return { tipo: 'posto', a };
}
