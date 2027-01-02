// Una stanza di Battaglia: dall'invito alla fine della partita. Qui non c'è nulla di Cloudflare:
// solo uno stato scrivibile come JSON, l'ora (passata da fuori) e chi sta guardando.
// Decide tutto il server: caso, mosse, tempo e che cosa vede ciascuno.
import { CARTE } from '../../src/dati/carte';
import { eroiPossibili, fazioniDellaPartita } from '../../src/motore/carte';
import { creaCaso, intero, mescola } from '../../src/motore/caso';
import {
  arrendi,
  eventiPer,
  mosseValide,
  muovi,
  nuovaPartita,
  prossimaDelBot,
  REGOLE,
  scadiTempo,
  vista,
  type Carattere,
  type Difficolta,
  type Evento,
  type Mossa,
  type Partita,
} from '../../src/motore/indice';
import { EROI_A_TESTA, type Attesa, type MiaStanza, type SceltaEroi, type Tavolo } from '../../src/online/protocollo';

export const FORMATO_STANZA = 1;
export const POSTI = 8;
export const TEMPO_EROI = 30_000;
/** Quanto si aspetta al massimo che tutti abbiano visto lo scontro prima di far partire il turno. */
export const TEMPO_SCONTRO = 45_000;
/** Un collegamento caduto per pochi secondi non chiude il turno agli altri. */
export const PAZIENZA = 10_000;
/** Quando nessuna persona è più in gara, i turni degli avversari scorrono così. */
export const TURNO_VELOCE = 6_000;
export const DURATA_ATTESA = 30 * 60_000;
export const DURATA_FINITA = 10 * 60_000;
export const DURATA_MASSIMA = 2 * 60 * 60_000;
/** Al primo turno: il tempo di aprire il tavolo. */
const APERTURA = 3_000;

export interface Persona {
  id: string;
  nome: string;
}

export interface Gara {
  partita: Partita;
  caratteri: Carattere[];
  /** Il turno in cui il giocatore (per posto) è sparito; `null` se c'è. */
  assenteDal: (number | null)[];
  sparitoAlle: (number | null)[];
  uscite: ({ turno: number; arreso: boolean } | null)[];
  /** Posti che hanno finito di guardare lo scontro di questo turno. */
  visti: number[];
}

export interface Stanza {
  formato: number;
  id: string;
  fase: 'attesa' | 'eroi' | 'gioco' | 'finita';
  capo: string;
  difficolta: Difficolta;
  /** Le persone; a partita iniziata il posto nella partita è la posizione in questo elenco. */
  persone: Persona[];
  invitati: string[];
  offerte: string[][];
  scelte: (string | null)[];
  /** Eroi degli avversari del computer, decisi insieme alle offerte. */
  riserva: string[];
  seme: number;
  gara: Gara | null;
  /** Il conto del turno è partito (altrimenti si aspetta che guardino lo scontro). */
  conto: boolean;
  /** Turno veloce: si sta solo guardando. */
  rapido?: boolean;
  scadenza: number;
  /** Quando è stata premuta «Inizia»: nessuna partita resta aperta per sempre. */
  iniziata?: number;
}

export function nuovaStanza(id: string, capo: Persona, difficolta: Difficolta, ora: number): Stanza {
  return {
    formato: FORMATO_STANZA,
    id,
    fase: 'attesa',
    capo: capo.id,
    difficolta,
    persone: [capo],
    invitati: [],
    offerte: [],
    scelte: [],
    riserva: [],
    seme: 0,
    gara: null,
    conto: false,
    scadenza: ora + DURATA_ATTESA,
  };
}

export const postoDi = (s: Stanza, id: string): number => s.persone.findIndex((p) => p.id === id);

export const miaStanza = (s: Stanza): MiaStanza => ({ id: s.id, fase: s.fase, turno: s.gara?.partita.turno ?? 0 });

// ——— Prima della partita ———

export function invita(s: Stanza, da: string, chi: string, ora: number): string | null {
  if (s.fase !== 'attesa') return 'La partita è già cominciata.';
  if (da !== s.capo) return 'Invita chi ha creato la stanza.';
  if (postoDi(s, chi) >= 0) return null;
  if (s.persone.length >= POSTI) return 'La stanza è piena.';
  if (!s.invitati.includes(chi)) s.invitati.push(chi);
  s.scadenza = ora + DURATA_ATTESA;
  return null;
}

export function entra(s: Stanza, chi: Persona, ora: number): string | null {
  if (postoDi(s, chi.id) >= 0) return null;
  if (s.fase !== 'attesa') return 'La partita è già cominciata.';
  if (!s.invitati.includes(chi.id)) return 'Questo invito non vale più.';
  if (s.persone.length >= POSTI) return 'La stanza è piena.';
  s.invitati = s.invitati.filter((i) => i !== chi.id);
  s.persone.push(chi);
  s.scadenza = ora + DURATA_ATTESA;
  return null;
}

/** Lascia la stanza prima dell'inizio. Se esce chi l'ha creata, passa al primo rimasto. */
export function lasciaAttesa(s: Stanza, id: string): void {
  s.invitati = s.invitati.filter((i) => i !== id);
  if (s.fase !== 'attesa') return;
  s.persone = s.persone.filter((p) => p.id !== id);
  if (s.capo === id && s.persone[0]) s.capo = s.persone[0].id;
}

/** Gli eroi non si ripetono: con le 5 fazioni in gioco ce ne sono sempre abbastanza per scegliere. */
export const quantiEroi = (persone: number, eroi: number): number => Math.min(EROI_A_TESTA, Math.floor(eroi / persone));

export function inizia(s: Stanza, da: string, seme: number, ora: number): string | null {
  if (s.fase !== 'attesa') return 'La partita è già cominciata.';
  if (da !== s.capo) return 'Comincia chi ha creato la stanza.';
  const caso = creaCaso(seme ^ 0x0e01);
  const eroi = mescola(caso, eroiPossibili(fazioniDellaPartita(seme)));
  const n = quantiEroi(s.persone.length, eroi.length);
  s.offerte = s.persone.map((_, i) => eroi.slice(i * n, i * n + n));
  s.riserva = eroi.slice(s.persone.length * n);
  s.scelte = s.offerte.map((o) => (o.length === 1 ? o[0]! : null));
  s.seme = seme;
  s.invitati = [];
  s.fase = 'eroi';
  s.iniziata = ora;
  s.scadenza = ora + TEMPO_EROI;
  return null;
}

export function scegliEroe(s: Stanza, id: string, eroe: string): string | null {
  const i = postoDi(s, id);
  if (s.fase !== 'eroi' || i < 0) return 'Non è il momento di scegliere.';
  if (!s.offerte[i]!.includes(eroe)) return 'Questo eroe non è tra i tuoi.';
  s.scelte[i] ??= eroe;
  return null;
}

// ——— La partita ———

const inGara = (s: Stanza) => s.persone.map((_, i) => i).filter((i) => s.gara!.partita.giocatori[i]!.vivo);

/** Le mosse di un posto lasciato al computer, per tutto il turno. */
function giocaIlComputer(s: Stanza, i: number): Evento[] {
  const { partita, caratteri } = s.gara!;
  const fatti: Evento[] = [];
  const turno = partita.turno;
  for (let passi = 0; !partita.finita && partita.turno === turno; passi++) {
    const mossa = prossimaDelBot(partita, i, caratteri[i]!, passi);
    if (!mossa) break;
    fatti.push(...muovi(partita, i, mossa));
  }
  return fatti;
}

function giocanoIComputer(s: Stanza): Evento[] {
  const fatti: Evento[] = [];
  const turno = s.gara!.partita.turno;
  for (let i = s.persone.length; i < POSTI; i++) {
    if (s.gara!.partita.finita || s.gara!.partita.turno !== turno) break;
    fatti.push(...giocaIlComputer(s, i));
  }
  return fatti;
}

function comincia(s: Stanza, ora: number): void {
  const caso = creaCaso(s.seme ^ 0x5eed);
  const scelti = s.persone.map((_, i) => s.scelte[i] ?? s.offerte[i]![intero(caso, s.offerte[i]!.length)]!);
  const liberi = mescola(
    caso,
    eroiPossibili(fazioniDellaPartita(s.seme)).filter((id) => !scelti.includes(id)),
  );
  const eroi = [...scelti, ...liberi.slice(0, POSTI - scelti.length)];
  const nomi = eroi.map((id, i) => s.persone[i]?.nome ?? CARTE.eroi.find((e) => e.id === id)!.nome);
  const { partita } = nuovaPartita({ seme: s.seme, eroi, nomi });
  const caratteri = partita.giocatori.map(() => ({
    fazione: partita.fazioni[intero(caso, partita.fazioni.length)]!,
    sale: intero(caso, 2 ** 31),
    difficolta: s.difficolta,
  }));
  const vuoti = () => s.persone.map(() => null);
  s.gara = { partita, caratteri, assenteDal: vuoti(), sparitoAlle: vuoti(), uscite: vuoti(), visti: [] };
  s.scelte = scelti;
  s.fase = 'gioco';
  s.conto = true;
  s.scadenza = ora + REGOLE.secondiDelTurno(1) * 1000 + APERTURA;
  giocanoIComputer(s);
}

/** Da chiamare quando cambia chi sta guardando. */
export function presenza(s: Stanza, presenti: ReadonlySet<string>, ora: number): void {
  const g = s.gara;
  if (!g) return;
  s.persone.forEach((p, i) => {
    if (presenti.has(p.id)) {
      g.assenteDal[i] = null;
      g.sparitoAlle[i] = null;
    } else {
      g.assenteDal[i] ??= g.partita.turno;
      g.sparitoAlle[i] ??= ora;
    }
  });
}

const inGaraPresente = (s: Stanza, presenti: ReadonlySet<string>) => inGara(s).some((i) => presenti.has(s.persone[i]!.id));

/** Dopo ogni scontro: comincia il turno nuovo, o la partita è finita. */
function dopoLoScontro(s: Stanza, presenti: ReadonlySet<string>, ora: number, eventi: Evento[]): void {
  const g = s.gara!;
  const { partita } = g;
  for (const i of s.persone.keys()) if (!partita.giocatori[i]!.vivo) g.uscite[i] ??= { turno: partita.turno - (partita.finita ? 0 : 1), arreso: false };
  g.visti = [];
  if (!partita.finita) {
    eventi.push(...giocanoIComputer(s));
    // Se nessuna delle persone in gara c'è, ma qualcuno guarda, i turni scorrono veloci.
    s.rapido = !inGaraPresente(s, presenti) && s.persone.some((p) => presenti.has(p.id));
    if (s.rapido) {
      s.conto = true;
      s.scadenza = ora + TURNO_VELOCE;
    } else if (inGara(s).length) {
      s.conto = false;
      s.scadenza = ora + TEMPO_SCONTRO;
    } else {
      // Nessuno in gara e nessuno che guarda: si va fino in fondo.
      while (!partita.finita) {
        eventi.push(...scadiTempo(partita));
        if (!partita.finita) eventi.push(...giocanoIComputer(s));
      }
    }
  }
  if (partita.finita) {
    s.fase = 'finita';
    s.scadenza = ora + DURATA_FINITA;
  }
}

/** Il turno si chiude: chi non c'è da un turno lo gioca il computer, gli altri restano come sono. */
function chiudiTurno(s: Stanza, presenti: ReadonlySet<string>, ora: number): Evento[] {
  const g = s.gara!;
  const { partita } = g;
  const turno = partita.turno;
  const eventi: Evento[] = [];
  presenza(s, presenti, ora);
  for (const i of inGara(s)) {
    if (partita.turno !== turno || partita.finita) break;
    const dal = g.assenteDal[i];
    if (dal !== null && dal !== undefined && turno > dal && !partita.giocatori[i]!.finito) eventi.push(...giocaIlComputer(s, i));
  }
  if (partita.turno === turno && !partita.finita) eventi.push(...scadiTempo(partita));
  dopoLoScontro(s, presenti, ora, eventi);
  return eventi;
}

/** Tutti quelli che ci sono hanno finito (e gli assenti mancano da un po'). */
function tuttiPronti(s: Stanza, presenti: ReadonlySet<string>, ora: number): boolean {
  const g = s.gara!;
  const vivi = inGara(s);
  return (
    vivi.some((i) => g.partita.giocatori[i]!.finito) &&
    vivi.every((i) => g.partita.giocatori[i]!.finito || (!presenti.has(s.persone[i]!.id) && ora - (g.sparitoAlle[i] ?? ora) >= PAZIENZA))
  );
}

/** Nessuno di quelli che ci sono sta ancora guardando lo scontro. */
const hannoVisto = (s: Stanza, presenti: ReadonlySet<string>) =>
  inGara(s).every((i) => s.gara!.visti.includes(i) || !presenti.has(s.persone[i]!.id));

/**
 * Fa tutto ciò che è maturato (scelta degli eroi, conto del turno, scontro) e restituisce gli
 * eventi. Si chiama dopo ogni cambiamento e quando suona la sveglia.
 */
export function avanza(s: Stanza, presenti: ReadonlySet<string>, ora: number): Evento[] {
  if (s.fase === 'eroi') {
    if (s.scelte.every(Boolean) || ora >= s.scadenza) {
      comincia(s, ora);
      presenza(s, presenti, ora);
    }
    return [];
  }
  if (s.fase !== 'gioco') return [];
  presenza(s, presenti, ora);
  const nessuno = !inGara(s).length;
  // Chi rientra durante un turno veloce riceve il tempo di un turno normale.
  if (s.rapido && inGaraPresente(s, presenti)) {
    s.rapido = false;
    s.scadenza = ora + REGOLE.secondiDelTurno(s.gara!.partita.turno) * 1000;
  }
  if (!s.conto && !nessuno) {
    // Con nessuno presente il conto parte solo allo scadere dell'attesa.
    const guardato = s.persone.some((p) => presenti.has(p.id)) && hannoVisto(s, presenti);
    if (guardato || ora >= s.scadenza) {
      s.conto = true;
      s.scadenza = ora + REGOLE.secondiDelTurno(s.gara!.partita.turno) * 1000;
    }
  }
  if (tuttiPronti(s, presenti, ora) || (s.conto && ora >= s.scadenza)) return chiudiTurno(s, presenti, ora);
  return [];
}

/** Quando va richiamata `avanza`, anche se nessuno fa nulla. */
export function prossimaSveglia(s: Stanza, ora: number): number {
  let quando = s.scadenza;
  if (s.fase === 'gioco')
    for (const alle of s.gara!.sparitoAlle) if (alle !== null && alle + PAZIENZA > ora) quando = Math.min(quando, alle + PAZIENZA);
  return quando;
}

/** La mossa di una persona: solo se il motore la considera valida. */
export function mossa(s: Stanza, id: string, turno: number, m: unknown, presenti: ReadonlySet<string>, ora: number): { errore: string } | { eventi: Evento[] } {
  const i = postoDi(s, id);
  if (s.fase !== 'gioco' || i < 0) return { errore: 'La partita non è in corso.' };
  const { partita } = s.gara!;
  if (turno !== partita.turno) return { errore: 'Il turno è già finito.' };
  const valida = typeof m === 'object' && m !== null ? mosseValide(partita, i).find((v) => uguali(v, m as Record<string, unknown>)) : undefined;
  if (!valida) return { errore: 'Mossa non possibile.' };
  const eventi = muovi(partita, i, valida);
  if (partita.turno !== turno || partita.finita) dopoLoScontro(s, presenti, ora, eventi);
  else {
    // Chi muove ha finito di guardare.
    if (!s.gara!.visti.includes(i)) s.gara!.visti.push(i);
    eventi.push(...avanza(s, presenti, ora));
  }
  return { eventi };
}

const uguali = (a: Mossa, b: Record<string, unknown>) => {
  const x = a as unknown as Record<string, unknown>;
  return Object.keys(x).length === Object.keys(b).length && Object.keys(x).every((k) => x[k] === b[k]);
};

export function visto(s: Stanza, id: string, turno: number, presenti: ReadonlySet<string>, ora: number): Evento[] {
  const i = postoDi(s, id);
  if (s.fase !== 'gioco' || i < 0 || turno !== s.gara!.partita.turno) return [];
  if (!s.gara!.visti.includes(i)) s.gara!.visti.push(i);
  return avanza(s, presenti, ora);
}

export function resa(s: Stanza, id: string, presenti: ReadonlySet<string>, ora: number): Evento[] {
  const i = postoDi(s, id);
  if (s.fase !== 'gioco' || i < 0) return [];
  const g = s.gara!;
  const turno = g.partita.turno;
  const eventi = arrendi(g.partita, i);
  if (!eventi.length) return [];
  g.uscite[i] = { turno, arreso: true };
  if (g.partita.finita) dopoLoScontro(s, presenti, ora, eventi);
  else if (!inGara(s).length) eventi.push(...chiudiTurno(s, presenti, ora));
  else eventi.push(...avanza(s, presenti, ora));
  return eventi;
}

// ——— Che cosa vede ciascuno ———

export function perAttesa(s: Stanza, presenti: ReadonlySet<string>): Attesa {
  return {
    id: s.id,
    capo: s.capo,
    difficolta: s.difficolta,
    giocatori: s.persone.map((p) => ({ id: p.id, soprannome: p.nome, presente: presenti.has(p.id) })),
    invitati: [...s.invitati],
  };
}

export function perEroi(s: Stanza, id: string, ora: number): SceltaEroi {
  const i = postoDi(s, id);
  return { offerti: [...s.offerte[i]!], scelto: s.scelte[i] ?? null, restano: Math.max(0, s.scadenza - ora), difficolta: s.difficolta };
}

export function perTavolo(s: Stanza, id: string, presenti: ReadonlySet<string>, ora: number, eventi: Evento[] = []): Tavolo {
  const i = postoDi(s, id);
  const g = s.gara!;
  const p = g.partita;
  const uscita = g.uscite[i];
  return {
    stanza: s.id,
    vista: vista(p, i),
    mosse: s.fase === 'gioco' ? mosseValide(p, i) : [],
    eventi: eventiPer(eventi, i),
    restano: s.conto && s.fase === 'gioco' ? Math.max(0, s.scadenza - ora) : null,
    difficolta: s.difficolta,
    mancano: s.fase === 'gioco' ? inGara(s).filter((k) => !p.giocatori[k]!.finito).length : 0,
    assenti: s.persone.flatMap((x, k) => (presenti.has(x.id) ? [] : [k])),
    ...(uscita ? { uscita } : {}),
  };
}
