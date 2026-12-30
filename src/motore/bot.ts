// L'avversario automatico: semplice, ma abbastanza sensato da fare partite intere.
// Guarda solo ciò che un giocatore vedrebbe (la vista) e le mosse valide.
import { creaCaso, intero, type Caso } from './caso';
import { CREATURE, MAGIE, fazione, livelloDi } from './carte';
import { muovi, nuovaPartita, type Impostazioni } from './partita';
import { mosseValide } from './reclutamento';
import * as R from './regole';
import type { Creatura, Evento, Mossa, Partita } from './tipi';
import { vista, type Vista } from './vista';

export interface Carattere {
  /** La fazione che preferisce. */
  fazione: string;
  /** Una carta che compra ogni volta che può (serve a misurare le carte). */
  carta?: string;
  /** Solo per le prove: tiene a destra chi aiuta finché è vivo (Paiolo, Calderone). */
  sostegniInFondo?: boolean;
}

/** Turno dal quale il bot vuole essere almeno a quel livello taverna. */
const SALITA: [number, number][] = [[11, 6], [9, 5], [7, 4], [5, 3], [2, 2]];

const SOSTEGNI = new Set(['Paiolo Vagante', 'Gran Calderone']);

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

export function mossaDelBot(v: Vista, mosse: Mossa[], car: Carattere, caso: Caso): Mossa {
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
    const soglia = 6 + v.turno + intero(caso, 3);
    if (miei.length < R.MAX_CAMPO && (miei.length < 5 || voto >= soglia)) return compra;
    if (peggiore && g.campo.length >= R.MAX_CAMPO && voto > forza(peggiore.c, car, miei) + 4)
      return { tipo: 'vendi', posto: peggiore.posto };
    if (g.campo.length < R.MAX_CAMPO && voto >= soglia) return compra;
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
    } else return potere[0]!;
  }

  if (g.monete >= R.COSTO_RICAMBIO + R.COSTO_CREATURA && di('ricambia')[0]) return { tipo: 'ricambia' };
  // Congela se in vendita c'è la terza copia di una creatura che non può ancora comprare.
  const terza = g.taverna.some((n) => n && miei.filter((c) => c.carta === n && !c.dorata).length === 2);
  if (terza !== g.congelata) return { tipo: 'congela' };

  // Mette in ordine: attacco forte a sinistra, chi dà aiuto al vicino subito dopo.
  const ordine = [...g.campo].sort((a, b) => b.attacco - a.attacco || a.id - b.id);
  const armatura = ordine.findIndex((c) => c.carta === 'Armatura Vuota');
  if (armatura === 0 && ordine.length > 1) ordine.splice(1, 0, ...ordine.splice(0, 1));
  if (car.sostegniInFondo)
    ordine.sort((a, b) => Number(SOSTEGNI.has(a.carta)) - Number(SOSTEGNI.has(b.carta)));
  for (let a = 0; a < ordine.length; a++)
    if (g.campo[a]!.id !== ordine[a]!.id) return { tipo: 'sposta', da: g.campo.findIndex((c) => c.id === ordine[a]!.id), a };
  return { tipo: 'finito' };
}

export interface PartitaGiocata {
  partita: Partita;
  eventi: Evento[];
  mosse: [number, Mossa][];
  caratteri: Carattere[];
}

export interface OpzioniSimulazione extends Impostazioni {
  caratteri?: Carattere[];
  /** Chiamata dopo ogni mossa (per i controlli). */
  controlla?: (p: Partita, eventi: Evento[]) => void;
}

/** Una partita intera tra 8 avversari automatici. */
export function giocaPartita(o: OpzioniSimulazione): PartitaGiocata {
  const caso = creaCaso(o.seme ^ 0x5eed);
  const { partita, eventi } = nuovaPartita(o);
  const fazioni = ['dispensa', 'muschio', 'lanterne', 'gazze'];
  const caratteri = o.caratteri ?? partita.giocatori.map(() => ({ fazione: fazioni[intero(caso, fazioni.length)]! }));
  const mosse: [number, Mossa][] = [];
  o.controlla?.(partita, eventi);
  while (!partita.finita) {
    const turno = partita.turno;
    for (const g of partita.giocatori) {
      let passi = 0;
      while (!partita.finita && partita.turno === turno && g.vivo && !g.finito) {
        const valide = mosseValide(partita, g.indice);
        const m = ++passi > 200 ? (valide.find((x) => x.tipo === 'scegli') ?? { tipo: 'finito' as const }) : mossaDelBot(vista(partita, g.indice), valide, caratteri[g.indice]!, caso);
        mosse.push([g.indice, m]);
        const nuovi = muovi(partita, g.indice, m);
        eventi.push(...nuovi);
        o.controlla?.(partita, nuovi);
      }
    }
  }
  return { partita, eventi, mosse, caratteri };
}
