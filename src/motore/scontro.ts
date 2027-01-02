// Lo scontro: si combatte su copie dei due campi e si produce l'elenco ordinato degli eventi.
import { intero, scegli, type Caso } from './caso';
import { EROI, livelloDi, nuovaCreatura } from './carte';
import { EFFETTI, EROI_SCONTRO, type Arena, type Effetto } from './effetti';
import { MAX_CAMPO } from './regole';
import type { Creatura, EventoScontro, MotivoFine, Schieramento } from './tipi';

export const MAX_ATTACCHI = 200;
/** Protezione contro le catene senza fine: effetti risolti in un solo scontro. */
export const MAX_EFFETTI = 2000;

interface Unita extends Creatura {
  lato: 0 | 1;
  morta: boolean;
  distrutta: boolean;
  haAttaccato: boolean;
  /** L'ultima creatura comparsa al posto di questa, da morta. */
  seguito?: Unita;
}

export interface Opzioni {
  /** Prossimo numero libero per le creature che compaiono. */
  nuovoId: () => number;
  /** Solo per le prove: effetti in più o diversi. */
  effetti?: Record<string, Effetto>;
  maxEffetti?: number;
  maxAttacchi?: number;
}

export interface EsitoScontro {
  eventi: EventoScontro[];
  vincitore: 0 | 1 | null;
  motivo: MotivoFine;
  /** Creature vive alla fine, lato per lato. */
  campi: [Creatura[], Creatura[]];
  /** Monete promesse per il prossimo turno. */
  monete: [number, number];
}

const copia = (c: Creatura): Creatura => ({
  id: c.id,
  carta: c.carta,
  dorata: c.dorata,
  attacco: c.attacco,
  salute: c.salute,
  provocazione: c.provocazione,
  scudo: c.scudo,
  veleno: c.veleno,
  rinascita: c.rinascita,
  doppio: c.doppio,
  copie: c.copie,
});

export function combatti(a: Schieramento, b: Schieramento, caso: Caso, opzioni: Opzioni): EsitoScontro {
  const effetti = opzioni.effetti ?? EFFETTI;
  const maxEffetti = opzioni.maxEffetti ?? MAX_EFFETTI;
  const maxAttacchi = opzioni.maxAttacchi ?? MAX_ATTACCHI;
  const lati = [a, b] as const;
  const unita = (c: Creatura, lato: 0 | 1): Unita => ({ ...copia(c), lato, morta: false, distrutta: false, haAttaccato: false });
  const campi: [Unita[], Unita[]] = [a.campo.map((c) => unita(c, 0)), b.campo.map((c) => unita(c, 1))];
  const eventi: EventoScontro[] = [];
  const monete: [number, number] = [0, 0];
  const coda: (() => void)[] = [];
  let risolti = 0;
  let catena = false;

  const altro = (l: 0 | 1): 0 | 1 => (l === 0 ? 1 : 0);
  const vive = (l: 0 | 1): Unita[] => campi[l].filter((u) => !u.morta);
  const primo: 0 | 1 = campi[0].length !== campi[1].length ? (campi[0].length > campi[1].length ? 0 : 1) : (intero(caso, 2) as 0 | 1);
  let diTurno: 0 | 1 = primo;
  eventi.push({ tipo: 'inizio', primo, campi: [campi[0].map(copia), campi[1].map(copia)] });

  const vicina = (u: Unita, passo: 1 | -1): Unita | undefined => {
    const campo = campi[u.lato];
    for (let i = campo.indexOf(u) + passo; i >= 0 && i < campo.length; i += passo) if (!campo[i]!.morta) return campo[i];
    return undefined;
  };

  /** Mette in coda un effetto di una creatura; se muore prima che tocchi a lui, si annulla. */
  const inCoda = (u: Unita, fa: () => void) =>
    coda.push(() => {
      if (!u.morta) fa();
    });

  const arena: Arena = {
    caso,
    alleati: (c) => vive((c as Unita).lato),
    nemici: (c) => vive(altro((c as Unita).lato)),
    aSinistra: (c) => vicina(c as Unita, -1),
    aDestra: (c) => vicina(c as Unita, 1),
    livelloTaverna: (c) => lati[(c as Unita).lato].livello,
    magieLanciate: (c) => lati[(c as Unita).lato].magieLanciate,
    postiLiberi: (c) => MAX_CAMPO - vive((c as Unita).lato).length,
    potenzia(c, attacco, salute) {
      const nuovo = Math.max(0, c.attacco + attacco);
      const vero = nuovo - c.attacco;
      c.attacco = nuovo;
      c.salute += salute;
      if (vero || salute) eventi.push({ tipo: 'modifica', id: c.id, attacco: vero, salute, nuovoAttacco: c.attacco, nuovaSalute: c.salute });
    },
    scudo(c) {
      if (c.scudo) return;
      c.scudo = true;
      eventi.push({ tipo: 'scudo', id: c.id });
    },
    parola(c, parola) {
      if (c[parola]) return;
      c[parola] = true;
      eventi.push({ tipo: 'parola', id: c.id, parola });
    },
    danni(c, quanti) {
      ferisci(c as Unita, quanti);
    },
    ruba(ladro, vittima, quanto) {
      const preso = Math.min(vittima.attacco, quanto);
      if (preso <= 0) return;
      arena.potenzia(vittima, -preso, 0);
      arena.potenzia(ladro, preso, 0);
    },
    evoca(da, nome, o = {}) {
      const morta = da as Unita;
      const lato = morta.lato;
      if (vive(lato).length >= MAX_CAMPO) return false;
      const c = unita(nuovaCreatura(nome, opzioni.nuovoId(), o.dorata), lato);
      if (o.attacco !== undefined) c.attacco = o.attacco;
      if (o.salute !== undefined) c.salute = o.salute;
      const posto = inserisci(morta, c);
      eventi.push({ tipo: 'evoca', lato, posto, creatura: copia(c), da: morta.id });
      for (const u of vive(lato)) {
        const bonus = u !== c && effetti[u.carta]?.bonusEvocazione?.(u);
        if (bonus) arena.potenzia(c, ...bonus);
      }
      return true;
    },
    moneteProssimoTurno(c, quante) {
      const lato = (c as Unita).lato;
      monete[lato] += quante;
      eventi.push({ tipo: 'monete', lato, quante });
    },
  };

  /** Mette la nuova creatura al posto di quella morta, dopo quelle già comparse lì. */
  function inserisci(morta: Unita, nuova: Unita): number {
    const campo = campi[morta.lato];
    let i = morta.seguito ? campo.indexOf(morta.seguito) : -1;
    if (i < 0) i = campo.indexOf(morta);
    const posto = i < 0 ? campo.length : i + 1;
    campo.splice(posto, 0, nuova);
    morta.seguito = nuova;
    return posto;
  }

  /** Infligge danni. Restituisce vero se ha tolto salute. */
  function ferisci(u: Unita, quanti: number): boolean {
    if (quanti <= 0) return false;
    if (u.scudo) {
      u.scudo = false;
      eventi.push({ tipo: 'scudoPerso', id: u.id });
      const e = effetti[u.carta];
      if (e?.scudoPerso) inCoda(u, () => attiva(u, e.scudoPerso!));
      return false;
    }
    u.salute -= quanti;
    eventi.push({ tipo: 'danno', id: u.id, quanto: quanti, salute: u.salute });
    return true;
  }

  function attiva(u: Unita, fa: (a: Arena, io: Creatura) => void) {
    eventi.push({ tipo: 'effetto', lato: u.lato, id: u.id, nome: u.carta });
    fa(arena, u);
  }

  function controllaMorti() {
    const lati2: (0 | 1)[] = [diTurno, altro(diTurno)];
    const morte = lati2.flatMap((l) => vive(l).filter((u) => u.salute <= 0 || u.distrutta));
    if (!morte.length) return;
    for (const u of morte) {
      u.morta = true;
      eventi.push({ tipo: 'morte', id: u.id });
    }
    for (const l of lati2)
      for (const u of vive(l)) {
        const fa = effetti[u.carta]?.alleatoMorto;
        if (!fa) continue;
        for (const m of morte) if (m.lato === l) inCoda(u, () => fa(arena, u, m));
      }
    for (const m of morte) {
      const commiato = effetti[m.carta]?.commiato;
      if (commiato) coda.push(() => attiva(m, commiato));
      if (m.rinascita) coda.push(() => rinasce(m));
      coda.push(() => {
        const i = campi[m.lato].indexOf(m);
        campi[m.lato].splice(i, 1);
        eventi.push({ tipo: 'esce', id: m.id });
      });
    }
  }

  function rinasce(m: Unita) {
    if (vive(m.lato).length >= MAX_CAMPO) return;
    const c = unita(nuovaCreatura(m.carta, opzioni.nuovoId(), m.dorata), m.lato);
    c.salute = 1;
    c.rinascita = false;
    c.copie = m.copie;
    const posto = inserisci(m, c);
    eventi.push({ tipo: 'rinascita', lato: m.lato, posto, creatura: copia(c), da: m.id });
  }

  function svuotaCoda() {
    controllaMorti();
    while (coda.length) {
      if (++risolti > maxEffetti) {
        catena = true;
        coda.length = 0;
        return;
      }
      coda.shift()!();
      controllaMorti();
    }
  }

  // Inizio scontro: eroe del primo lato, eroe dell'altro, poi le creature.
  for (const l of [primo, altro(primo)]) {
    const eroe = lati[l].eroe;
    const potere = eroe ? EROI_SCONTRO[eroe] : undefined;
    if (!potere) continue;
    coda.push(() => {
      const campo = vive(l);
      if (!campo.length) return;
      eventi.push({ tipo: 'effetto', lato: l, id: null, nome: EROI.get(eroe!)!.potere });
      potere(arena, campo, vive(altro(l)), lati[l].livello);
    });
  }
  for (const l of [primo, altro(primo)])
    for (const u of campi[l]) {
      const fa = effetti[u.carta]?.inizioScontro;
      if (fa) inCoda(u, () => attiva(u, fa));
    }
  svuotaCoda();

  let attacchi = 0;
  let motivo: MotivoFine;
  for (;;) {
    if (catena) {
      motivo = 'catena';
      break;
    }
    const [x, y] = [vive(0), vive(1)];
    if (!x.length || !y.length) {
      motivo = !x.length && !y.length ? 'nessuno' : 'vittoria';
      break;
    }
    if (![...x, ...y].some((u) => u.attacco > 0)) {
      motivo = 'senzaAttacco';
      break;
    }
    if (attacchi >= maxAttacchi) {
      motivo = 'troppiAttacchi';
      break;
    }
    const lato = diTurno;
    const armate = vive(lato).filter((u) => u.attacco > 0);
    let attaccante = armate.find((u) => !u.haAttaccato);
    if (!attaccante && armate.length) {
      for (const u of campi[lato]) u.haAttaccato = false;
      attaccante = armate[0];
    }
    if (attaccante) {
      attaccante.haAttaccato = true;
      const colpi = attaccante.doppio ? 2 : 1;
      for (let i = 0; i < colpi && !catena && attacchi < maxAttacchi; i++) {
        if (attaccante.morta || attaccante.attacco <= 0) break;
        // «Quando attacca» si risolve prima del colpo.
        const prima = effetti[attaccante.carta]?.quandoAttacca;
        if (prima) {
          const chi = attaccante;
          inCoda(chi, () => attiva(chi, prima));
          svuotaCoda();
          if (catena || chi.morta || chi.attacco <= 0) break;
        }
        const nemici = vive(altro(lato));
        const scudi = nemici.filter((u) => u.provocazione);
        const bersaglio = scegli(caso, scudi.length ? scudi : nemici);
        if (!bersaglio) break;
        attacchi++;
        colpisce(attaccante, bersaglio);
        svuotaCoda();
      }
    }
    diTurno = altro(lato);
  }

  function colpisce(att: Unita, dif: Unita) {
    eventi.push({ tipo: 'attacco', lato: att.lato, da: att.id, bersaglio: dif.id });
    const [suAtt, suDif] = [dif.attacco, att.attacco];
    // Prima il lato di turno: i suoi "quando perde lo Scudo" entrano in coda per primi.
    const veloAtt = att.veleno;
    const veloDif = dif.veleno;
    if (ferisci(att, suAtt) && veloDif) avvelena(dif, att);
    if (ferisci(dif, suDif) && veloAtt) avvelena(att, dif);
  }

  function avvelena(da: Unita, vittima: Unita) {
    da.veleno = false;
    vittima.distrutta = true;
    eventi.push({ tipo: 'veleno', id: vittima.id, da: da.id });
  }

  const resto: [Creatura[], Creatura[]] = [vive(0).map(copia), vive(1).map(copia)];
  const vincitore = motivo === 'vittoria' ? (resto[0].length ? 0 : 1) : null;
  eventi.push({ tipo: 'fine', vincitore, motivo });
  return { eventi, vincitore, motivo, campi: resto, monete };
}

/** Danno all'eroe sconfitto: livello taverna del vincitore più i livelli dei sopravvissuti. */
export const dannoDi = (livelloTaverna: number, sopravvissuti: Creatura[]): number =>
  sopravvissuti.reduce((s, c) => s + livelloDi(c.carta), livelloTaverna);
