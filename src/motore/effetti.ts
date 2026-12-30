// Che cosa fa ogni carta. Un'unica tabella: una carta con un testo speciale sta qui.
import { scegli, type Caso } from './caso';
import { FAZIONI, fazione, valori } from './carte';
import type { Creatura, Giocatore } from './tipi';

/** Strumenti che il reclutamento offre agli effetti. */
export interface Banco {
  caso: Caso;
  g: Giocatore;
  potenzia(c: Creatura, attacco: number, salute: number, fonte: string): void;
  monete(quante: number): void;
  magiaInMano(livelloMassimo: number): void;
}

/** Strumenti che lo scontro offre agli effetti. Le creature restituite sono sempre vive. */
export interface Arena {
  caso: Caso;
  alleati(c: Creatura): Creatura[];
  nemici(c: Creatura): Creatura[];
  aSinistra(c: Creatura): Creatura | undefined;
  aDestra(c: Creatura): Creatura | undefined;
  livelloTaverna(c: Creatura): number;
  magieLanciate(c: Creatura): number;
  potenzia(c: Creatura, attacco: number, salute: number): void;
  scudo(c: Creatura): void;
  danni(c: Creatura, quanti: number): void;
  ruba(ladro: Creatura, vittima: Creatura, quanto: number): void;
  evoca(da: Creatura, nome: string, opzioni?: { dorata?: boolean; attacco?: number; salute?: number }): boolean;
  postiLiberi(c: Creatura): number;
  moneteProssimoTurno(c: Creatura, quante: number): void;
}

export interface Effetto {
  arrivo?(b: Banco, io: Creatura): void;
  fineTurno?(b: Banco, io: Creatura): void;
  dopoMagia?(b: Banco, io: Creatura): void;
  inizioScontro?(a: Arena, io: Creatura): void;
  commiato?(a: Arena, io: Creatura): void;
  scudoPerso?(a: Arena, io: Creatura): void;
  alleatoMorto?(a: Arena, io: Creatura, morto: Creatura): void;
  /** Bonus extra a ogni creatura che riceve attacco o salute da una magia. */
  bonusMagia?(io: Creatura): [number, number];
  /** Bonus a ogni creatura evocata mentre questa è viva. */
  bonusEvocazione?(io: Creatura): [number, number];
}

const n = (c: Creatura, i = 0): number => {
  const v = valori(c)[i];
  if (v === undefined) throw new Error(`Numero mancante nel testo di ${c.carta}`);
  return v;
};
const altre = (io: Creatura, lista: Creatura[]) => lista.filter((c) => c.id !== io.id);
const delMuschio = (io: Creatura, lista: Creatura[]) => altre(io, lista).filter((c) => fazione(c.carta) === 'muschio');

/** Una creatura a caso per ogni fazione presente (gli Avventori non sono una fazione). */
export function unaPerFazione(caso: Caso, campo: Creatura[]): Creatura[] {
  return FAZIONI.flatMap((f) => scegli(caso, campo.filter((c) => fazione(c.carta) === f)) ?? []);
}

const evocaGettoni = (a: Arena, io: Creatura, nome: string, quanti: number) => {
  for (let i = 0; i < quanti; i++) a.evoca(io, nome, { dorata: io.dorata });
};

export const EFFETTI: Record<string, Effetto> = {
  // Livello 1
  'Pagnotta Scappata': { commiato: (a, io) => evocaGettoni(a, io, 'Briciola', 1) },
  'Cucchiaino Audace': {
    inizioScontro: (a, io) => {
      if (altre(io, a.alleati(io)).some((c) => fazione(c.carta) === 'dispensa')) a.potenzia(io, n(io), 0);
    },
  },
  'Riccio Muschiato': { fineTurno: (b, io) => b.potenzia(io, n(io), 0, io.carta) },
  'Lumachina Paziente': {
    arrivo: (b, io) => {
      const c = scegli(b.caso, delMuschio(io, b.g.campo));
      if (c) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Volpe Contabile': {
    arrivo: (b, io) => {
      if (b.g.ricambiato) b.monete(n(io));
    },
  },
  'Gazza Ladruncola': {
    inizioScontro: (a, io) => {
      const c = scegli(a.caso, a.nemici(io));
      if (c) a.ruba(io, c, n(io));
    },
  },

  // Livello 2
  'Teiera Borbottona': {
    commiato: (a, io) => {
      const c = scegli(a.caso, a.nemici(io));
      if (c) a.danni(c, n(io));
    },
  },
  'Cesto di Panini': { commiato: (a, io) => evocaGettoni(a, io, 'Briciola', n(io)) },
  'Fungo Brontolone': {
    fineTurno: (b, io) => {
      const c = b.g.campo[b.g.campo.indexOf(io) + 1];
      if (c) b.potenzia(c, 0, n(io), io.carta);
    },
  },
  'Talpa Giardiniera': {
    arrivo: (b, io) => {
      const i = b.g.campo.indexOf(io);
      for (const c of [b.g.campo[i - 1], b.g.campo[i + 1]]) if (c) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Guardiana di Ghisa': {
    commiato: (a, io) => {
      const c = a.aDestra(io);
      if (c) a.potenzia(c, n(io, 0), n(io, 1));
    },
  },
  'Falena di Vetro': { scudoPerso: (a, io) => a.potenzia(io, n(io), 0) },
  'Furetto Borsaiolo': { commiato: (a, io) => a.moneteProssimoTurno(io, n(io)) },
  'Apprendista Stregato': { dopoMagia: (b, io) => b.potenzia(io, n(io, 0), n(io, 1), io.carta) },

  // Livello 3
  'Paiolo Vagante': {
    alleatoMorto: (a, io, morto) => {
      if (morto.carta === 'Briciola') a.potenzia(io, n(io, 0), n(io, 1));
    },
  },
  'Cervo Fiorito': {
    fineTurno: (b, io) => {
      const c = scegli(b.caso, altre(io, b.g.campo));
      if (c) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Armatura Vuota': {
    inizioScontro: (a, io) => {
      for (const c of io.dorata ? [a.aSinistra(io), a.aDestra(io)] : [a.aSinistra(io)]) if (c) a.scudo(c);
    },
  },
  'Campanaro di Ottone': { commiato: (a, io) => evocaGettoni(a, io, 'Moccolo', n(io)) },
  'Corvo Scrivano': {
    arrivo: (b, io) => {
      // "una magia di livello 1 o 2" (dorata: "2 magie di livello 1 o 2")
      const v = valori(io);
      const quante = io.dorata ? v[0]! : 1;
      for (let i = 0; i < quante; i++) b.magiaInMano(v[v.length - 1]!);
    },
  },
  'Gatta Strozzina': {
    fineTurno: (b, io) => {
      if (b.g.monete >= n(io, 0)) b.potenzia(io, n(io, 1), n(io, 2), io.carta);
    },
  },

  // Livello 4
  'Torta a Sorpresa': { commiato: (a, io) => evocaGettoni(a, io, 'Briciola', n(io)) },
  'Tasso Erborista': {
    fineTurno: (b, io) => {
      const quante = delMuschio(io, b.g.campo).length;
      if (quante) b.potenzia(io, n(io, 0) * quante, n(io, 1) * quante, io.carta);
    },
  },
  'Orso Sonnacchioso': { fineTurno: (b, io) => b.potenzia(io, 0, n(io), io.carta) },
  'Sentinella del Faro': {
    inizioScontro: (a, io) => {
      for (const c of altre(io, a.alleati(io))) if (c.provocazione) a.potenzia(c, n(io, 0), n(io, 1));
    },
  },
  'Procione Alchimista': { bonusMagia: (io) => [n(io, 0), n(io, 1)] },
  'Gazza Spadaccina': {
    inizioScontro: (a, io) => {
      const quante = a.magieLanciate(io);
      if (quante) a.potenzia(io, n(io) * quante, 0);
    },
  },
  'Menestrello Stonato': {
    fineTurno: (b, io) => {
      for (const c of unaPerFazione(b.caso, b.g.campo)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },

  // Livello 5
  'Gran Calderone': { bonusEvocazione: (io) => [n(io, 0), n(io, 1)] },
  'Vecchia Quercia Ciarliera': {
    arrivo: (b, io) => {
      for (const c of delMuschio(io, b.g.campo)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Lampionaio Gigante': {
    inizioScontro: (a, io) => {
      for (const c of a.alleati(io).slice(0, n(io))) a.scudo(c);
    },
  },
  'Baronessa Cornacchia': {
    dopoMagia: (b, io) => {
      for (const c of b.g.campo) if (fazione(c.carta) === 'gazze') b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Drago da Salotto': {
    inizioScontro: (a, io) => {
      const nemici = a.nemici(io);
      const piu = Math.max(...nemici.map((c) => c.salute));
      const c = scegli(a.caso, nemici.filter((x) => x.salute === piu));
      if (c) a.danni(c, n(io));
    },
  },

  // Livello 6
  'Sua Maestà la Credenza': {
    commiato: (a, io) => {
      for (let i = a.postiLiberi(io); i > 0; i--) a.evoca(io, 'Briciola', { attacco: n(io, 0), salute: n(io, 1) });
    },
  },
  'Grande Rospo Lunare': {
    fineTurno: (b, io) => {
      for (const c of delMuschio(io, b.g.campo)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Faro Errante': {
    commiato: (a, io) => {
      for (const c of altre(io, a.alleati(io))) {
        a.scudo(c);
        if (io.dorata) a.potenzia(c, n(io, 0), n(io, 1));
      }
    },
  },
  'Re dei Borsaioli': {
    inizioScontro: (a, io) => {
      const nemici = a.nemici(io);
      const piu = Math.max(...nemici.map((c) => c.attacco));
      const c = scegli(a.caso, nemici.filter((x) => x.attacco === piu));
      if (c) a.ruba(io, c, n(io));
    },
  },
};
