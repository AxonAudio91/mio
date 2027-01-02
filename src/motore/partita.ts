// Il giro completo: nuova partita, turni, scontri a coppie, danni, eliminazioni.
import { creaCaso, intero, mescola, prossimo } from './caso';
import { EROI, eroiPossibili, fazioniDellaPartita, numeri } from './carte';
import { esegui, fineTurno, riempi, svuotaTaverna } from './reclutamento';
import * as R from './regole';
import { nuovaRiserva, rimetti } from './riserva';
import { combatti, dannoDi } from './scontro';
import type { Creatura, Evento, Giocatore, Mossa, Partita, Schieramento, Scontro } from './tipi';

/** Indice usato come avversario quando si affronta il fantasma. */
export const FANTASMA = -1;

export interface Impostazioni {
  seme: number;
  /** Id degli eroi nell'ordine dei posti; se manca, sono assegnati a caso. */
  eroi?: string[];
  nomi?: string[];
  /** Solo per le prove e le misure: le fazioni in gioco. Di norma le decide il numero della partita. */
  fazioni?: string[];
}

export function nuovaPartita({ seme, eroi, nomi, fazioni = fazioniDellaPartita(seme) }: Impostazioni): { partita: Partita; eventi: Evento[] } {
  const caso = creaCaso(seme);
  const scelti = eroi ?? mescola(caso, eroiPossibili(fazioni)).slice(0, R.GIOCATORI);
  if (scelti.length !== R.GIOCATORI || new Set(scelti).size !== R.GIOCATORI || !scelti.every((e) => EROI.has(e)))
    throw new Error('Servono 8 eroi diversi');
  const giocatori: Giocatore[] = scelti.map((id, indice) => ({
    indice,
    nome: nomi?.[indice] ?? EROI.get(id)!.nome,
    eroe: id,
    salute: R.SALUTE_EROE,
    armatura: EROI.get(id)!.armatura,
    vivo: true,
    piazzamento: null,
    livello: 1,
    costoPotenzia: R.COSTO_LIVELLO[2]!,
    monete: 0,
    monetePromesse: 0,
    campo: [],
    mano: [],
    taverna: [],
    magia: null,
    congelata: false,
    potereUsato: false,
    ricambiato: false,
    venduto: false,
    magieLanciate: 0,
    scelta: null,
    finito: false,
    ultimoAvversario: null,
  }));
  const partita: Partita = {
    seme,
    caso,
    prossimoId: 1,
    turno: 0,
    fazioni,
    finita: false,
    vincitore: null,
    giocatori,
    riserva: nuovaRiserva(fazioni),
    fantasma: null,
    coppie: [],
  };
  const eventi: Evento[] = [];
  nuovoTurno(partita, eventi);
  return { partita, eventi };
}

const vivi = (p: Partita): Giocatore[] => p.giocatori.filter((g) => g.vivo);

function nuovoTurno(p: Partita, eventi: Evento[]) {
  p.turno++;
  eventi.push({ tipo: 'turno', turno: p.turno });
  for (const g of vivi(p)) if (!g.congelata) svuotaTaverna(p, g);
  for (const g of vivi(p)) {
    g.monete = R.moneteDelTurno(p.turno) + g.monetePromesse;
    g.monetePromesse = 0;
    if (p.turno >= 2) g.costoPotenzia = Math.max(0, g.costoPotenzia - 1);
    g.potereUsato = false;
    g.ricambiato = false;
    g.venduto = false;
    g.magieLanciate = 0;
    g.finito = false;
    g.congelata = false;
    riempi(p, g);
  }
  p.coppie = abbina(p);
  for (const g of vivi(p)) eventi.push({ tipo: 'avversario', g: g.indice, ...avversarioDi(p, g.indice)! });
}

/** La mossa di un giocatore. Quando tutti hanno finito, parte lo scontro. */
export function muovi(p: Partita, i: number, mossa: Mossa): Evento[] {
  const eventi: Evento[] = [];
  esegui(p, i, mossa, eventi);
  if (vivi(p).every((g) => g.finito)) chiudiTurno(p, eventi);
  return eventi;
}

/** Tempo scaduto: le scelte aperte si risolvono a caso e tutti hanno finito. */
export function scadiTempo(p: Partita): Evento[] {
  const eventi: Evento[] = [];
  if (p.finita) return eventi;
  for (const g of vivi(p)) {
    while (g.scelta) esegui(p, g.indice, { tipo: 'scegli', opzione: intero(p.caso, g.scelta.opzioni.length) }, eventi);
    if (!g.finito) esegui(p, g.indice, { tipo: 'finito' }, eventi);
  }
  chiudiTurno(p, eventi);
  return eventi;
}

const schieramento = (g: Giocatore): Schieramento => ({
  giocatore: g.indice,
  eroe: g.eroe,
  livello: g.livello,
  magieLanciate: g.magieLanciate,
  campo: g.campo.map((c): Creatura => ({ ...c })),
});

/** Chi affronterà il giocatore a fine turno; con il fantasma, l'eliminato di cui usa il campo. */
export function avversarioDi(p: Partita, i: number): { avversario: number; fantasma: boolean } | null {
  const coppia = p.finita ? undefined : p.coppie.find(([a, b]) => a === i || b === i);
  if (!coppia) return null;
  const altro = coppia[0] === i ? coppia[1] : coppia[0];
  return altro === FANTASMA ? { avversario: p.fantasma!.giocatore, fantasma: true } : { avversario: altro, fantasma: false };
}

/** Coppie a caso, evitando quando si può l'avversario del giro prima. */
export function abbina(p: Partita): [number, number][] {
  const indici = vivi(p).map((g) => g.indice);
  const dispari = indici.length % 2 === 1;
  if (dispari) indici.push(FANTASMA);
  let migliore: [number, number][] = [];
  let ripetute = Infinity;
  for (let prova = 0; prova < 200 && ripetute > 0; prova++) {
    const giro = mescola(p.caso, indici);
    const coppie: [number, number][] = [];
    for (let k = 0; k < giro.length; k += 2) {
      const [a, b] = [giro[k]!, giro[k + 1]!];
      coppie.push(a === FANTASMA ? [b, a] : [a, b]);
    }
    const quante = coppie.filter(([a, b]) => p.giocatori[a]!.ultimoAvversario === b).length;
    if (quante < ripetute) [migliore, ripetute] = [coppie, quante];
  }
  return migliore;
}

function chiudiTurno(p: Partita, eventi: Evento[]) {
  for (const g of vivi(p)) fineTurno(p, g, eventi);

  const limite = R.limiteDanni(p.turno, vivi(p).length);
  const schierati = new Map<number, Schieramento>();
  for (const [a, b] of p.coppie) {
    const ga = p.giocatori[a]!;
    const sa = schieramento(ga);
    const sb = b === FANTASMA ? p.fantasma! : schieramento(p.giocatori[b]!);
    schierati.set(a, sa);
    ga.ultimoAvversario = b;
    if (b !== FANTASMA) {
      schierati.set(b, sb);
      p.giocatori[b]!.ultimoAvversario = a;
    }
    const esito = combatti(sa, sb, p.caso, { nuovoId: () => p.prossimoId++ });
    const scontro: Scontro = {
      giocatori: [a, sb.giocatore],
      fantasma: b === FANTASMA,
      eventi: esito.eventi,
      vincitore: esito.vincitore,
      danno: 0,
    };
    eventi.push({ tipo: 'scontro', scontro });
    ga.monetePromesse += esito.monete[0];
    if (b !== FANTASMA) p.giocatori[b]!.monetePromesse += esito.monete[1];
    const v = esito.vincitore;
    if (v === null) continue;
    const perde = v === 0 ? b : a;
    if (perde === FANTASMA) continue;
    const g = p.giocatori[perde]!;
    const vince = v === 0 ? sa : sb;
    scontro.danno = Math.min(limite, dannoDi(vince.livello, esito.campi[v]));
    const assorbito = Math.min(g.armatura, scontro.danno);
    g.armatura -= assorbito;
    g.salute -= scontro.danno - assorbito;
    eventi.push({ tipo: 'dannoEroe', g: g.indice, quanto: scontro.danno, salute: g.salute, armatura: g.armatura });
    if (g.eroe === 'nebbia') g.monetePromesse += numeri(EROI.get('nebbia')!.testo)[0]!;
  }

  elimina(p, schierati, eventi);
  if (!p.finita && p.turno >= R.MAX_TURNI) chiudiPerTurni(p, eventi);
  if (!p.finita) nuovoTurno(p, eventi);
}

function elimina(p: Partita, schierati: Map<number, Schieramento>, eventi: Evento[]) {
  const prima = vivi(p);
  const caduti = mescola(p.caso, prima.filter((g) => g.salute <= 0)).sort((a, b) => a.salute - b.salute);
  if (!caduti.length) return;
  // Si piazza peggio chi è sceso più in basso.
  caduti.forEach((g, k) => {
    g.vivo = false;
    g.piazzamento = prima.length - k;
    lasciaLeCarte(p, g);
    eventi.push({ tipo: 'eliminato', g: g.indice, piazzamento: g.piazzamento });
  });
  p.fantasma = schierati.get(caduti[caduti.length - 1]!.indice)!;
  const rimasti = vivi(p);
  if (rimasti.length <= 1) finisci(p, rimasti[0] ?? caduti[caduti.length - 1]!, eventi);
}

function lasciaLeCarte(p: Partita, g: Giocatore) {
  svuotaTaverna(p, g);
  g.squadraFinale = g.campo.map((c) => ({ ...c }));
  for (const c of g.campo) rimetti(p.riserva, c.carta, c.copie);
  for (const c of g.mano) if (c.tipo === 'creatura') rimetti(p.riserva, c.creatura.carta, c.creatura.copie);
  for (const nome of g.scelta?.opzioni ?? []) rimetti(p.riserva, nome);
  g.campo = [];
  g.mano = [];
  g.scelta = null;
}

function finisci(p: Partita, primo: Giocatore, eventi: Evento[]) {
  primo.piazzamento = 1;
  p.finita = true;
  p.vincitore = primo.indice;
  eventi.push({ tipo: 'fine', vincitore: primo.indice });
}

/**
 * Resa: il giocatore esce subito, con il posto più basso tra quelli ancora vivi. Gli altri si
 * riaccoppiano; il turno si chiude con `muovi` o `scadiTempo`.
 */
export function arrendi(p: Partita, i: number): Evento[] {
  const g = p.giocatori[i];
  if (!g || !g.vivo || p.finita) return [];
  const eventi: Evento[] = [];
  g.vivo = false;
  g.piazzamento = vivi(p).length + 1;
  // Il suo campo diventa il fantasma, come per chi è eliminato in uno scontro.
  p.fantasma = schieramento(g);
  lasciaLeCarte(p, g);
  eventi.push({ tipo: 'eliminato', g: i, piazzamento: g.piazzamento });
  const rimasti = vivi(p);
  if (rimasti.length <= 1) finisci(p, rimasti[0] ?? g, eventi);
  else {
    p.coppie = abbina(p);
    for (const altro of rimasti) eventi.push({ tipo: 'avversario', g: altro.indice, ...avversarioDi(p, altro.indice)! });
  }
  return eventi;
}

/** Protezione: dopo troppi turni si fa la classifica per salute più armatura. */
function chiudiPerTurni(p: Partita, eventi: Evento[]) {
  const ordine = vivi(p)
    .map((g) => ({ g, sorte: prossimo(p.caso) }))
    .sort((a, b) => b.g.salute + b.g.armatura - (a.g.salute + a.g.armatura) || a.sorte - b.sorte)
    .map((x) => x.g);
  ordine.forEach((g, k) => (g.piazzamento = k + 1));
  finisci(p, ordine[0]!, eventi);
}
