// L'avversario normale: compra le creature più forti, sale di livello al momento giusto e
// tiene in ordine la squadra in modo semplice.
import { CREATURE, MAGIE, fazione, livelloDi } from '../carte';
import * as R from '../regole';
import type { Creatura, Mossa } from '../tipi';
import type { Vista } from '../vista';
import { barattoloDaVendere, capienza, dado, riordina, vuoleIlGelo, type Carattere } from './comune';

/** Turno dal quale il bot vuole essere almeno a quel livello taverna. */
const SALITA: [number, number][] = [[11, 6], [9, 5], [7, 4], [5, 3], [2, 2]];

const forza = (c: Creatura, car: Carattere, miei: Creatura[]): number => {
  const simili = miei.filter((x) => x.id !== c.id && fazione(x.carta) === fazione(c.carta)).length;
  return (
    c.attacco +
    c.salute +
    livelloDi(c.carta) * 2 +
    (c.scudo ? 3 : 0) +
    (c.veleno ? 6 : 0) +
    (c.rinascita ? 2 : 0) +
    (c.doppio ? c.attacco : 0) +
    (c.dorata ? 12 : 0) +
    (fazione(c.carta) === car.fazione ? 3 : 0) +
    Math.min(simili, 4) +
    (c.carta === car.carta ? 100 : 0)
  );
};

function valoreInVendita(nome: string, car: Carattere, miei: Creatura[]): number {
  const def = CREATURE.get(nome)!;
  const uguali = miei.filter((c) => c.carta === nome && !c.dorata).length;
  const finta = { ...def, carta: nome, id: -1, dorata: false, scudo: def.abilita.includes('Scudo'), veleno: def.abilita.includes('Veleno'), rinascita: def.abilita.includes('Rinascita'), doppio: def.abilita.includes('Doppio attacco') };
  return forza(finta as unknown as Creatura, car, miei) + (uguali === 2 ? 20 : uguali === 1 ? 4 : 0);
}

export function mossaNormale(v: Vista, mosse: Mossa[], car: Carattere): Mossa {
  const g = v.io;
  const inMano = g.mano.flatMap((c) => (c.tipo === 'creatura' ? [c.creatura] : []));
  const miei = [...g.campo, ...inMano];
  const di = <T extends Mossa['tipo']>(tipo: T) => mosse.filter((m): m is Extract<Mossa, { tipo: T }> => m.tipo === tipo);
  const migliore = <T>(lista: T[], voto: (x: T) => number): T | undefined =>
    lista.reduce<T | undefined>((a, x) => (a === undefined || voto(x) > voto(a) ? x : a), undefined);
  const peggiore = migliore(g.campo.map((c, posto) => ({ c, posto })), (x) => -forza(x.c, car, miei));

  if (g.scelta) return migliore(di('scegli'), (m) => valoreInVendita(g.scelta!.opzioni[m.opzione]!, car, miei))!;

  // Gioca le creature in mano.
  const gioca = migliore(di('gioca'), (m) => {
    const c = g.mano[m.mano]!;
    return c.tipo === 'creatura' ? forza(c.creatura, car, miei) * 10 + (m.posto === g.campo.length ? 1 : 0) : 0;
  });
  if (gioca) return gioca;
  const barattolo = barattoloDaVendere(v);
  if (barattolo >= 0) return { tipo: 'vendi', posto: barattolo };
  const posti = capienza(v);
  if (peggiore && g.campo.length >= R.MAX_CAMPO && inMano.some((c) => forza(c, car, miei) > forza(peggiore.c, car, miei) + 2))
    return { tipo: 'vendi', posto: peggiore.posto };

  // Lancia le magie.
  const lancio = migliore(di('lancia'), (m) => {
    const c = m.bersaglio === undefined ? undefined : g.campo[m.bersaglio];
    const carta = g.mano[m.mano]!;
    if (!c || carta.tipo !== 'magia') return 0;
    if (carta.nome === 'Coperchio di Rame') return c.scudo ? -1 : c.attacco;
    if (carta.nome === 'Lievito di Luna') return c.salute;
    if (carta.nome === 'Ricetta Segreta') return miei.filter((x) => x.carta === c.carta).length * 100 + forza(c, car, miei);
    return forza(c, car, miei);
  });
  if (lancio && (g.campo.length > 0 || lancio.bersaglio === undefined)) return lancio;

  // Sale di livello quando è il momento.
  const obiettivo = SALITA.find(([turno]) => v.turno >= turno)?.[1] ?? 1;
  const sali = di('potenzia')[0];
  if (sali && g.livello < obiettivo && (v.turno === 2 || g.campo.length >= 3 || g.monete - g.costoPotenzia >= R.COSTO_CREATURA))
    return sali;

  // Compra la creatura migliore.
  const compra = migliore(di('compra'), (m) => valoreInVendita(g.taverna[m.posto]!, car, miei));
  if (compra) {
    const nome = g.taverna[compra.posto]!;
    const voto = valoreInVendita(nome, car, miei);
    const soglia = 6 + v.turno + Math.floor(dado(v, car, 'soglia' + g.monete) * 3);
    if (miei.length < posti && (miei.length < 5 || voto >= soglia)) return compra;
    if (peggiore && g.campo.length >= posti && voto > forza(peggiore.c, car, miei) + 4)
      return { tipo: 'vendi', posto: peggiore.posto };
    if (g.campo.length < posti && voto >= soglia) return compra;
  }

  const sulCampo = g.campo.length;
  const magia = di('compraMagia')[0];
  const costoMagia = g.magia ? MAGIE.get(g.magia)!.costo : 0;
  if (magia && sulCampo >= 2 && g.mano.length < 4 && (g.monete - costoMagia >= R.COSTO_CREATURA || g.monete < R.COSTO_CREATURA + 1))
    return magia;
  if (sali && g.monete - g.costoPotenzia >= 0 && g.monete < R.COSTO_CREATURA + g.costoPotenzia && sulCampo >= 4) return sali;

  // Il potere dell'eroe.
  const potere = di('potere');
  if (potere.length) {
    if (g.eroe === 'rosalinda') {
      // Rende più aggressive le creature con molta salute e poco attacco.
      const m = migliore(potere, (x) => g.campo[x.bersaglio!]!.salute - g.campo[x.bersaglio!]!.attacco)!;
      const c = g.campo[m.bersaglio!]!;
      if (c.salute - c.attacco >= 3 && !c.veleno && !c.provocazione) return m;
    } else if (g.eroe === 'baldovino') {
      if (g.monete >= 1 + R.COSTO_CREATURA) return potere[0]!;
    } else if (g.eroe === 'orsolo') {
      return migliore(potere, (x) => forza(g.campo[x.bersaglio!]!, car, miei))!;
    } else if (g.eroe === 'baratto') {
      if (g.monete % R.COSTO_CREATURA === R.COSTO_CREATURA - 1) return potere[0]!;
    } else return potere[0]!;
  }

  if (g.monete >= R.COSTO_RICAMBIO + R.COSTO_CREATURA && di('ricambia')[0]) return { tipo: 'ricambia' };
  // Congela se in vendita c'è la terza copia di una creatura che non può ancora comprare.
  const terza = g.taverna.some((n) => n && miei.filter((c) => c.carta === n && !c.dorata).length === 2);
  if ((terza || vuoleIlGelo(v)) !== g.congelata) return { tipo: 'congela' };

  // Mette in ordine: attacco forte a sinistra, chi dà aiuto al vicino subito dopo.
  const ordine = [...g.campo].sort((a, b) => b.attacco - a.attacco || a.id - b.id);
  const armatura = ordine.findIndex((c) => c.carta === 'Armatura Vuota');
  if (armatura === 0 && ordine.length > 1) ordine.splice(1, 0, ...ordine.splice(0, 1));
  return riordina(g.campo, ordine) ?? { tipo: 'finito' };
}
