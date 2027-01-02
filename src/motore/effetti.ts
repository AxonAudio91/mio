// Che cosa fa ogni carta. Un'unica tabella: una carta con un testo speciale sta qui.
import { scegli, type Caso } from './caso';
import { EROI, FAZIONI, fazione, numeri, valori } from './carte';

const numeriEroe = (id: string) => numeri(EROI.get(id)!.testo);
import type { Creatura, Giocatore, Parola } from './tipi';

/** Strumenti che il reclutamento offre agli effetti. */
export interface Banco {
  caso: Caso;
  g: Giocatore;
  potenzia(c: Creatura, attacco: number, salute: number, fonte: string): void;
  monete(quante: number): void;
  magiaInMano(livelloMassimo: number): void;
  armatura(quanta: number): void;
  inVendita(): number;
  /** Un gettone sul tavolo, a destra di `da`, se c'è posto. */
  evoca(da: Creatura, nome: string, dorata: boolean): void;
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
  parola(c: Creatura, parola: Parola): void;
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
  /** Ogni volta che parte all'attacco, prima del colpo. */
  quandoAttacca?(a: Arena, io: Creatura): void;
  /** Fine turno con la taverna congelata. */
  alGelo?(b: Banco, io: Creatura): void;
  /** Quando è lei a essere venduta. */
  venduta?(b: Banco, io: Creatura): void;
  /** Quando si vende un'altra creatura; `prima` è la prima vendita del turno. */
  quandoVendi?(b: Banco, io: Creatura, prima: boolean): void;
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
const della = (f: string, io: Creatura, lista: Creatura[]) => altre(io, lista).filter((c) => fazione(c.carta) === f);
const delMuschio = (io: Creatura, lista: Creatura[]) => della('muschio', io, lista);

/** Fino a `quante` creature diverse, a caso. */
function alcune(caso: Caso, lista: Creatura[], quante: number): Creatura[] {
  const resto = [...lista];
  const scelte: Creatura[] = [];
  while (scelte.length < quante && resto.length) scelte.push(...resto.splice(resto.indexOf(scegli(caso, resto)!), 1));
  return scelte;
}
const ferisci = (a: Arena, bersagli: Creatura[], quanto: number) => {
  for (const c of bersagli) a.danni(c, quanto);
};
/** La creatura nemica con più attacco (alla pari, una a caso). */
function piuForte(a: Arena, io: Creatura): Creatura | undefined {
  const nemici = a.nemici(io);
  const piu = Math.max(...nemici.map((c) => c.attacco));
  return scegli(a.caso, nemici.filter((x) => x.attacco === piu));
}
const togliAttacco = (a: Arena, bersagli: Creatura[], quanto: number) => {
  for (const c of bersagli) a.potenzia(c, -quanto, 0);
};
const vicine = <T>(campo: T[], io: T): T[] => {
  const i = campo.indexOf(io);
  return [campo[i - 1], campo[i + 1]].filter((c): c is T => c !== undefined);
};
const viciniNelloScontro = (a: Arena, io: Creatura) => [a.aSinistra(io), a.aDestra(io)].filter((c): c is Creatura => !!c);
/** «Macigno»: attacco pari a metà della salute (dorata: tutta). */
const macigno = (a: Arena, c: Creatura, tutta: boolean) => a.potenzia(c, tutta ? c.salute : Math.floor(c.salute / 2), 0);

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

  // ——— Zannaferro ———
  'Zanna Novizia': { quandoAttacca: (a, io) => a.potenzia(io, n(io), 0) },
  'Tamburino di Guerra': {
    inizioScontro: (a, io) => {
      for (const c of viciniNelloScontro(a, io)) a.potenzia(c, n(io), 0);
    },
  },
  Lanciaccette: {
    inizioScontro: (a, io) => ferisci(a, alcune(a.caso, a.nemici(io), 1), n(io)),
  },
  'Bruto Sfregiato': {
    alleatoMorto: (a, io, morto) => {
      if (fazione(morto.carta) === 'zannaferro') a.potenzia(io, n(io), 0);
    },
  },
  "Maestra d'Armi": {
    arrivo: (b, io) => {
      for (const c of della('zannaferro', io, b.g.campo)) b.potenzia(c, n(io), 0, io.carta);
    },
  },
  'Gemelli delle Mannaie': { commiato: (a, io) => evocaGettoni(a, io, 'Gemello Superstite', 1) },
  'Portastendardo di Ferro': {
    inizioScontro: (a, io) => {
      for (const c of della('zannaferro', io, a.alleati(io))) a.potenzia(c, n(io, 0), n(io, 1));
    },
  },
  'Capoclan Spaccaelmi': {
    quandoAttacca: (a, io) => {
      for (const c of della('zannaferro', io, a.alleati(io))) a.potenzia(c, n(io), 0);
    },
  },
  'Urzanna, Madre di Guerra': { quandoAttacca: (a, io) => ferisci(a, alcune(a.caso, a.nemici(io), 1), n(io)) },

  // ——— Stirpe del Gelo ———
  'Lucciola di Brina': { alGelo: (b, io) => b.potenzia(io, n(io, 0), n(io, 1), io.carta) },
  'Volpina delle Nevi': {
    inizioScontro: (a, io) => {
      const c = piuForte(a, io);
      if (c) togliAttacco(a, [c], n(io));
    },
  },
  'Pupazzo di Guardia': { commiato: (a, io) => evocaGettoni(a, io, 'Testa di Pupazzo', 1) },
  'Testa di Pupazzo': { commiato: (a, io) => togliAttacco(a, alcune(a.caso, a.nemici(io), 1), n(io)) },
  'Pescatrice del Ghiaccio': {
    alGelo: (b, io) => {
      for (const c of vicine(b.g.campo, io)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Lince Bianca': { inizioScontro: (a, io) => togliAttacco(a, alcune(a.caso, a.nemici(io), n(io, 0)), n(io, 1)) },
  'Tessitrice di Ghiaccio': {
    scudoPerso: (a, io) => {
      const c = piuForte(a, io);
      if (c) togliAttacco(a, [c], n(io));
    },
  },
  'Tricheco Mercante': {
    alGelo: (b, io) => b.potenzia(io, n(io, 0) * b.inVendita(), n(io, 1) * b.inVendita(), io.carta),
  },
  'Matriarca dei Ghiacci': {
    alGelo: (b, io) => {
      for (const c of della('gelo', io, b.g.campo)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Vecchio Inverno': { inizioScontro: (a, io) => togliAttacco(a, a.nemici(io), n(io)) },

  // ——— Figli della Mezzanotte ———
  'Cucciolo Mannaro': {
    inizioScontro: (a, io) => {
      if (a.alleati(io).length <= n(io, 0)) a.potenzia(io, n(io, 1), n(io, 2));
    },
  },
  'Sarta delle Pelli': {
    arrivo: (b, io) => {
      const altri = della('mezzanotte', io, b.g.campo).filter((c) => !c.rinascita);
      for (const c of alcune(b.caso, altri, io.dorata ? n(io) : 1)) c.rinascita = true;
    },
  },
  'Lupa Mannara': {
    inizioScontro: (a, io) => {
      const vuoti = a.postiLiberi(io);
      if (vuoti) a.potenzia(io, n(io, 0) * vuoti, n(io, 1) * vuoti);
    },
  },
  Ululatore: {
    commiato: (a, io) => {
      evocaGettoni(a, io, 'Gufetto Spettinato', 1);
      for (const c of della('mezzanotte', io, a.alleati(io))) a.potenzia(c, n(io, 2), n(io, 3));
    },
  },
  'Cacciatrice della Luna': { alleatoMorto: (a, io) => a.potenzia(io, n(io, 0), n(io, 1)) },
  'Capobranco Zannagrigia': {
    inizioScontro: (a, io) => {
      if (a.alleati(io).length > n(io, 0)) return;
      for (const c of altre(io, a.alleati(io))) a.potenzia(c, n(io, 1), n(io, 2));
    },
  },
  'La Bestia di Mezzanotte': {
    inizioScontro: (a, io) => {
      const vuoti = a.postiLiberi(io);
      if (vuoti) a.potenzia(io, n(io, 0) * vuoti, n(io, 1) * vuoti);
    },
  },

  // ——— Spaccamonti ———
  Sassolino: { fineTurno: (b, io) => b.potenzia(io, 0, n(io), io.carta) },
  Raccattapietre: {
    arrivo: (b, io) => {
      const c = scegli(b.caso, della('spaccamonti', io, b.g.campo));
      if (c) b.potenzia(c, 0, n(io), io.carta);
    },
  },
  'Pugno di Granito': { inizioScontro: (a, io) => macigno(a, io, io.dorata) },
  'Lavandaia di Roccia': { fineTurno: (b, io) => b.potenzia(io, 0, n(io), io.carta) },
  Scalpellino: {
    arrivo: (b, io) => {
      for (const c of vicine(b.g.campo, io)) b.potenzia(c, 0, n(io), io.carta);
    },
  },
  'Frana Ambulante': {
    commiato: (a, io) => {
      evocaGettoni(a, io, 'Masso', 1);
      for (const c of della('spaccamonti', io, a.alleati(io))) a.potenzia(c, 0, n(io, 2));
    },
  },
  'Ariete di Basalto': {
    fineTurno: (b, io) => {
      for (const c of della('spaccamonti', io, b.g.campo)) b.potenzia(c, 0, n(io), io.carta);
    },
  },
  'Re sotto la Montagna': {
    inizioScontro: (a, io) => {
      for (const c of a.alleati(io)) if (fazione(c.carta) === 'spaccamonti') macigno(a, c, io.dorata);
    },
  },
  'Il Monte che Cammina': { inizioScontro: (a, io) => macigno(a, io, io.dorata) },

  // ——— Megere della Palude ———
  'Megera Apprendista': {
    arrivo: (b, io) => b.evoca(io, 'Barattolo Saltellante', io.dorata),
    quandoVendi: (b, io) => b.potenzia(io, n(io, 0), n(io, 1), io.carta),
  },
  'Rana da Pentolone': {
    venduta: (b, io) => {
      const c = scegli(b.caso, b.g.campo);
      if (c) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Comare del Fango': {
    quandoVendi: (b, io) => {
      const c = scegli(b.caso, della('megere', io, b.g.campo));
      if (c) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Vecchia del Calderotto': { quandoVendi: (b, io) => b.potenzia(io, n(io, 0), n(io, 1), io.carta) },
  'Megera degli Spilli': {
    commiato: (a, io) => {
      const altri = altre(io, a.alleati(io)).filter((c) => !c.veleno);
      for (const c of alcune(a.caso, altri, io.dorata ? n(io) : 1)) a.parola(c, 'veleno');
    },
  },
  'Tessitrice di Malocchi': {
    quandoVendi: (b, io) => {
      for (const c of della('megere', io, b.g.campo)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },
  'Mamma Melma': {
    inizioScontro: (a, io) => {
      for (const c of viciniNelloScontro(a, io)) {
        a.parola(c, 'veleno');
        if (io.dorata) a.potenzia(c, n(io, 0), n(io, 1));
      }
    },
  },
  'Gran Madre della Palude': {
    quandoVendi: (b, io, prima) => {
      if (prima) for (const c of altre(io, b.g.campo)) b.potenzia(c, n(io, 0), n(io, 1), io.carta);
    },
  },

  // ——— Vermi di Brace ———
  'Larva Ardente': { commiato: (a, io) => ferisci(a, alcune(a.caso, a.nemici(io), n(io, 1)), n(io, 0)) },
  'Verme Scavatore': { inizioScontro: (a, io) => ferisci(a, alcune(a.caso, a.nemici(io), 1), n(io)) },
  'Bruco di Lava': { commiato: (a, io) => ferisci(a, a.nemici(io), n(io)) },
  'Nido di Cenere': { commiato: (a, io) => evocaGettoni(a, io, 'Vermetto', n(io)) },
  Vermetto: { commiato: (a, io) => ferisci(a, alcune(a.caso, a.nemici(io), 1), n(io)) },
  Sputabrace: {
    inizioScontro: (a, io) => {
      const nemici = a.nemici(io);
      ferisci(a, [...new Set([nemici[0], nemici[nemici.length - 1]])].filter((c): c is Creatura => !!c), n(io));
    },
  },
  'Verme Ingordo': {
    alleatoMorto: (a, io, morto) => {
      if (fazione(morto.carta) === 'vermi') a.potenzia(io, n(io, 0), n(io, 1));
    },
  },
  'Serpente di Brace': { inizioScontro: (a, io) => ferisci(a, a.nemici(io), n(io)) },
  'Madre Covatrice': {
    alleatoMorto: (a, io, morto) => {
      if (fazione(morto.carta) === 'vermi') ferisci(a, alcune(a.caso, a.nemici(io), 1), n(io));
    },
  },
  'Il Verme sotto il Focolare': {
    inizioScontro: (a, io) => ferisci(a, a.nemici(io), n(io)),
    commiato: (a, io) => ferisci(a, a.nemici(io), n(io)),
  },
};

/** I poteri degli eroi che agiscono a inizio scontro. */
export const EROI_SCONTRO: Record<string, (a: Arena, campo: Creatura[], nemici: Creatura[], livello: number) => void> = {
  // "attacco pari al tuo livello taverna"
  grufolo: (a, campo, _n, livello) => a.potenzia(campo[0]!, livello, 0),
  gruna: (a, campo) => a.parola(campo[campo.length - 1]!, 'doppio'),
  ferrante: (a, campo) => {
    const v = numeriEroe('ferrante');
    if (campo.length <= v[0]!) for (const c of campo) a.potenzia(c, v[1]!, v[2]!);
  },
  cenerino: (a, _c, nemici) => {
    const v = numeriEroe('cenerino');
    ferisci(a, alcune(a.caso, nemici, v[1]!), v[0]!);
  },
};
