// La fase di reclutamento: quali mosse sono valide e che cosa fanno.
import { intero, scegli } from './caso';
import { CREATURE, EROI, FAZIONI, MAGIE, fazione, numeri, nuovaCreatura } from './carte';
import { EFFETTI, unaPerFazione, type Banco, type Effetto } from './effetti';
import * as R from './regole';
import { diFazione, diLivello, finoAlLivello, pesca, pescaDiverse, rimetti } from './riserva';
import type { Creatura, Evento, Giocatore, Mossa, Partita } from './tipi';

const bersagliMagia: Record<string, (p: Partita, c: Creatura) => boolean> = {
  'Zuppa Bollente': () => true,
  'Coperchio di Rame': () => true,
  'Lievito di Luna': () => true,
  'Ricetta Segreta': (p, c) => !c.dorata && (p.riserva[c.carta] ?? 0) > 0,
};

export const vuoleBersaglio = (magia: string): boolean => magia in bersagliMagia;

const numeriEroe = (id: string) => numeri(EROI.get(id)!.testo);
export const costoPotere = (eroe: string): number | null => EROI.get(eroe)!.costo;

function potereUsabile(g: Giocatore): number[] | boolean {
  const costo = costoPotere(g.eroe);
  if (costo === null || g.potereUsato || g.monete < costo) return false;
  switch (g.eroe) {
    case 'ottavia':
      return g.campo.length > 0;
    case 'rosalinda':
      return g.campo.flatMap((c, i) => (c.attacco >= 1 ? [i] : []));
    case 'tappo':
      return g.mano.length < R.MAX_MANO;
    case 'orsolo':
      return g.campo.map((_, i) => i);
    case 'baratto':
      return g.armatura >= numeriEroe(g.eroe)[0]!;
    default:
      return true;
  }
}

/** Tutte le mosse che il giocatore può fare adesso. */
export function mosseValide(p: Partita, i: number): Mossa[] {
  const g = p.giocatori[i];
  if (!g || !g.vivo || g.finito || p.finita) return [];
  if (g.scelta) return g.scelta.opzioni.map((_, opzione) => ({ tipo: 'scegli', opzione }));
  const mosse: Mossa[] = [];
  const posto = g.mano.length < R.MAX_MANO;
  if (posto && g.monete >= R.COSTO_CREATURA)
    g.taverna.forEach((nome, k) => nome && mosse.push({ tipo: 'compra', posto: k }));
  if (posto && g.magia && g.monete >= MAGIE.get(g.magia)!.costo) mosse.push({ tipo: 'compraMagia' });
  g.mano.forEach((c, mano) => {
    if (c.tipo === 'creatura') {
      if (g.campo.length < R.MAX_CAMPO) for (let k = 0; k <= g.campo.length; k++) mosse.push({ tipo: 'gioca', mano, posto: k });
    } else if (vuoleBersaglio(c.nome)) {
      g.campo.forEach((cr, bersaglio) => bersagliMagia[c.nome]!(p, cr) && mosse.push({ tipo: 'lancia', mano, bersaglio }));
    } else mosse.push({ tipo: 'lancia', mano });
  });
  g.campo.forEach((_, k) => mosse.push({ tipo: 'vendi', posto: k }));
  g.campo.forEach((_, da) => g.campo.forEach((_c, a) => da !== a && mosse.push({ tipo: 'sposta', da, a })));
  if (g.monete >= R.COSTO_RICAMBIO) mosse.push({ tipo: 'ricambia' });
  mosse.push({ tipo: 'congela' });
  if (g.livello < R.MAX_LIVELLO && g.monete >= g.costoPotenzia) mosse.push({ tipo: 'potenzia' });
  const potere = potereUsabile(g);
  if (Array.isArray(potere)) for (const bersaglio of potere) mosse.push({ tipo: 'potere', bersaglio });
  else if (potere) mosse.push({ tipo: 'potere' });
  mosse.push({ tipo: 'finito' });
  return mosse;
}

const uguali = (a: Mossa, b: Mossa): boolean => {
  const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
  return Object.keys(x).length === Object.keys(y).length && Object.keys(x).every((k) => x[k] === y[k]);
};

export const eValida = (p: Partita, i: number, m: Mossa): boolean => mosseValide(p, i).some((v) => uguali(v, m));

/** Riempie i posti della taverna. Con `primo` il posto a sinistra pesca solo tra quelle condizioni. */
export function riempi(p: Partita, g: Giocatore, vaBene = finoAlLivello(g.livello), primo?: (nome: string) => boolean) {
  const posti = R.POSTI_TAVERNA[g.livello]!;
  while (g.taverna.length < posti) g.taverna.push(null);
  for (let k = 0; k < g.taverna.length; k++) {
    if (g.taverna[k]) continue;
    if (k === 0 && primo) g.taverna[k] = pesca(p.riserva, p.caso, primo);
    g.taverna[k] ??= pesca(p.riserva, p.caso, vaBene);
  }
  g.magia ??= magiaACaso(p, g.livello);
}

export const magiaACaso = (p: Partita, livelloMassimo: number): string =>
  scegli(p.caso, [...MAGIE.values()].filter((m) => m.livello <= livelloMassimo))!.nome;

export function svuotaTaverna(p: Partita, g: Giocatore) {
  for (const nome of g.taverna) if (nome) rimetti(p.riserva, nome);
  g.taverna = [];
  g.magia = null;
  g.congelata = false;
}

function ricambia(p: Partita, g: Giocatore, vaBene?: (n: string) => boolean, primo?: (n: string) => boolean) {
  svuotaTaverna(p, g);
  riempi(p, g, vaBene, primo);
  g.ricambiato = true;
}

/** Gli strumenti degli effetti, legati a un giocatore e al suo elenco di eventi. */
function banco(p: Partita, g: Giocatore, eventi: Evento[]): Banco {
  return {
    caso: p.caso,
    g,
    potenzia(c, attacco, salute, fonte) {
      const nuovo = Math.max(0, c.attacco + attacco);
      const vero = nuovo - c.attacco;
      c.attacco = nuovo;
      c.salute += salute;
      if (vero || salute) eventi.push({ tipo: 'potenziata', g: g.indice, id: c.id, carta: c.carta, attacco: vero, salute, fonte });
    },
    monete(quante) {
      g.monete += quante;
      eventi.push({ tipo: 'monete', g: g.indice, quante });
    },
    magiaInMano(livelloMassimo) {
      metti(g, magiaACaso(p, livelloMassimo), eventi);
    },
    armatura(quanta) {
      g.armatura += quanta;
      eventi.push({ tipo: 'armatura', g: g.indice, quanta });
    },
    inVendita: () => g.taverna.filter(Boolean).length,
    evoca(da, nome, dorata) {
      if (g.campo.length >= R.MAX_CAMPO) return;
      const c = nuovaCreatura(nome, p.prossimoId++, dorata);
      const posto = g.campo.indexOf(da) + 1;
      g.campo.splice(posto, 0, c);
      eventi.push({ tipo: 'evocato', g: g.indice, carta: nome, id: c.id, dorata, posto });
    },
  };
}

/** Una magia in mano; se non ci sta, è persa. */
function metti(g: Giocatore, magia: string, eventi: Evento[]) {
  if (g.mano.length >= R.MAX_MANO) eventi.push({ tipo: 'perde', g: g.indice, carta: magia });
  else {
    g.mano.push({ tipo: 'magia', nome: magia });
    eventi.push({ tipo: 'riceve', g: g.indice, carta: magia });
  }
}

/** Una creatura già uscita dalla riserva va in mano; se non ci sta, ci torna. */
function prendi(p: Partita, g: Giocatore, nome: string, eventi: Evento[]) {
  if (g.mano.length >= R.MAX_MANO) {
    rimetti(p.riserva, nome);
    eventi.push({ tipo: 'perde', g: g.indice, carta: nome });
  } else {
    g.mano.push({ tipo: 'creatura', creatura: nuovaCreatura(nome, p.prossimoId++) });
    eventi.push({ tipo: 'riceve', g: g.indice, carta: nome });
  }
}

/** Gli effetti che reagiscono a un'azione: da sinistra a destra, uno alla volta. */
function reagisci(p: Partita, g: Giocatore, eventi: Evento[], quale: 'dopoMagia') {
  const b = banco(p, g, eventi);
  for (const c of [...g.campo]) (EFFETTI[c.carta] as Effetto | undefined)?.[quale]?.(b, c);
}

/** Fine turno: prima le creature da sinistra a destra (con «Al gelo»), poi l'eroe. */
export function fineTurno(p: Partita, g: Giocatore, eventi: Evento[]) {
  const b = banco(p, g, eventi);
  // «Al gelo»: taverna congelata con almeno 2 creature ancora in vendita.
  const gelo = g.congelata && b.inVendita() >= R.CREATURE_PER_IL_GELO;
  for (const c of [...g.campo]) {
    const e = EFFETTI[c.carta] as Effetto | undefined;
    e?.fineTurno?.(b, c);
    if (gelo) e?.alGelo?.(b, c);
  }
  if (gelo && g.eroe === 'sibilla') b.armatura(numeriEroe(g.eroe)[0]!);
}

/** Chi è stato venduto, chi reagisce (da sinistra a destra), poi l'eroe. */
function vendita(p: Partita, g: Giocatore, venduta: Creatura, eventi: Evento[]) {
  const b = banco(p, g, eventi);
  const prima = !g.venduto;
  g.venduto = true;
  EFFETTI[venduta.carta]?.venduta?.(b, venduta);
  for (const c of [...g.campo]) EFFETTI[c.carta]?.quandoVendi?.(b, c, prima);
  if (g.eroe === 'malerba' && prima) {
    const c = scegli(p.caso, g.campo);
    const v = numeriEroe(g.eroe);
    if (c) b.potenzia(c, v[0]!, v[1]!, EROI.get(g.eroe)!.potere);
  }
}

/** Tre copie uguali non dorate diventano subito una dorata, che va in mano. */
export function controllaDorate(p: Partita, g: Giocatore, eventi: Evento[]) {
  for (;;) {
    const tutte = [...g.campo, ...g.mano.flatMap((c) => (c.tipo === 'creatura' ? [c.creatura] : []))];
    const conta = new Map<string, Creatura[]>();
    for (const c of tutte) if (!c.dorata && CREATURE.has(c.carta)) conta.set(c.carta, [...(conta.get(c.carta) ?? []), c]);
    const tre = [...conta.values()].find((l) => l.length >= 3)?.slice(0, 3);
    if (!tre) return;
    const ids = new Set(tre.map((c) => c.id));
    g.campo = g.campo.filter((c) => !ids.has(c.id));
    g.mano = g.mano.filter((c) => c.tipo !== 'creatura' || !ids.has(c.creatura.id));
    const oro = unisci(tre, p.prossimoId++);
    eventi.push({ tipo: 'dorata', g: g.indice, carta: oro.carta });
    if (g.mano.length >= R.MAX_MANO) {
      rimetti(p.riserva, oro.carta, oro.copie);
      eventi.push({ tipo: 'perde', g: g.indice, carta: oro.carta });
    } else g.mano.push({ tipo: 'creatura', creatura: oro });
  }
}

export function unisci(tre: Creatura[], id: number): Creatura {
  const nome = tre[0]!.carta;
  const def = CREATURE.get(nome)!;
  const oro = nuovaCreatura(nome, id, true);
  oro.attacco = Math.max(0, oro.attacco + tre.reduce((s, c) => s + c.attacco - def.attacco, 0));
  oro.salute = Math.max(1, oro.salute + tre.reduce((s, c) => s + c.salute - def.salute, 0));
  for (const k of ['provocazione', 'scudo', 'veleno', 'rinascita', 'doppio'] as const) oro[k] = tre.some((c) => c[k]);
  oro.copie = tre.reduce((s, c) => s + c.copie, 0);
  return oro;
}

function lancia(p: Partita, g: Giocatore, nome: string, bersaglio: Creatura | undefined, eventi: Evento[]) {
  const b = banco(p, g, eventi);
  const v = numeri(MAGIE.get(nome)!.testo);
  eventi.push({ tipo: 'lancia', g: g.indice, magia: nome, bersaglio: bersaglio?.carta ?? null });
  g.magieLanciate++;
  /** Attacco e salute dati da una magia: ogni Procione aggiunge il suo bonus. */
  const dona = (c: Creatura, attacco: number, salute: number) => {
    b.potenzia(c, attacco, salute, nome);
    for (const u of g.campo) {
      const extra = EFFETTI[u.carta]?.bonusMagia?.(u);
      if (extra) b.potenzia(c, ...extra, u.carta);
    }
  };
  switch (nome) {
    case 'Zuppa Bollente':
      dona(bersaglio!, v[0]!, v[1]!);
      break;
    case 'Pane di Ieri': {
      const scelte: Creatura[] = [];
      while (scelte.length < v[0]!) {
        const c = scegli(p.caso, g.campo.filter((x) => !scelte.includes(x)));
        if (!c) break;
        scelte.push(c);
      }
      for (const c of scelte) dona(c, v[1]!, v[2]!);
      break;
    }
    case 'Campanella di Servizio': {
      const quante = FAZIONI.map((f) => g.campo.filter((c) => fazione(c.carta) === f).length);
      const piu = Math.max(...quante);
      const f = piu ? scegli(p.caso, FAZIONI.filter((_, k) => quante[k] === piu)) : undefined;
      ricambia(p, g, f ? diFazione(f, g.livello) : undefined);
      break;
    }
    case 'Coperchio di Rame':
      bersaglio!.scudo = true;
      break;
    case 'Brindisi':
      for (const c of unaPerFazione(p.caso, g.campo)) dona(c, v[0]!, v[1]!);
      break;
    case 'Lanterna dei Desideri': {
      const opzioni = pescaDiverse(p.riserva, p.caso, v[1]!, diLivello(g.livello));
      if (opzioni.length) g.scelta = { tipo: 'lanterna', opzioni };
      break;
    }
    case 'Lievito di Luna':
      dona(bersaglio!, 0, bersaglio!.salute);
      break;
    case 'Ricetta Segreta':
      p.riserva[bersaglio!.carta]!--;
      prendi(p, g, bersaglio!.carta, eventi);
      break;
    default:
      throw new Error(`Magia senza effetto: ${nome}`);
  }
  reagisci(p, g, eventi, 'dopoMagia');
}

function potere(p: Partita, g: Giocatore, bersaglio: number | undefined, eventi: Evento[]) {
  const b = banco(p, g, eventi);
  const nome = EROI.get(g.eroe)!.potere;
  const v = numeriEroe(g.eroe);
  g.monete -= costoPotere(g.eroe)!;
  g.potereUsato = true;
  eventi.push({ tipo: 'potere', g: g.indice, potere: nome });
  switch (g.eroe) {
    case 'ottavia':
      b.potenzia(g.campo[0]!, 0, v[0]!, nome);
      b.potenzia(g.campo[g.campo.length - 1]!, v[1]!, 0, nome);
      break;
    case 'baldovino':
      ricambia(p, g, undefined, diLivello(g.livello));
      break;
    case 'rosalinda': {
      const c = g.campo[bersaglio!]!;
      // Il «+N salute» scritto nel testo si aggiunge dopo lo scambio.
      const extra = Number(EROI.get(g.eroe)!.testo.match(/\+(\d+) salute/)?.[1] ?? 0);
      b.potenzia(c, c.salute - c.attacco, c.attacco - c.salute + extra, nome);
      break;
    }
    case 'baffetto':
      if (intero(p.caso, 2) === 0) b.monete(v[0]!);
      else {
        const c = scegli(p.caso, g.campo);
        if (c) b.potenzia(c, v[1]!, v[2]!, nome);
      }
      break;
    case 'tappo':
      b.magiaInMano(g.livello);
      break;
    case 'orsolo': {
      const c = g.campo[bersaglio!]!;
      c.provocazione = true;
      b.potenzia(c, 0, v[0]!, nome);
      break;
    }
    case 'baratto':
      g.armatura -= v[0]!;
      b.monete(v[1]!);
      break;
  }
}

/** Applica una mossa. Se non è valida, errore e la partita non cambia. */
export function esegui(p: Partita, i: number, m: Mossa, eventi: Evento[]) {
  if (!eValida(p, i, m)) throw new Error(`Mossa non valida del giocatore ${i}: ${JSON.stringify(m)}`);
  const g = p.giocatori[i]!;
  switch (m.tipo) {
    case 'compra': {
      const nome = g.taverna[m.posto]!;
      g.taverna[m.posto] = null;
      g.monete -= R.COSTO_CREATURA;
      eventi.push({ tipo: 'compra', g: i, carta: nome, costo: R.COSTO_CREATURA });
      g.mano.push({ tipo: 'creatura', creatura: nuovaCreatura(nome, p.prossimoId++) });
      break;
    }
    case 'compraMagia': {
      const nome = g.magia!;
      const costo = MAGIE.get(nome)!.costo;
      g.magia = null;
      g.monete -= costo;
      eventi.push({ tipo: 'compra', g: i, carta: nome, costo });
      g.mano.push({ tipo: 'magia', nome });
      break;
    }
    case 'gioca': {
      const [carta] = g.mano.splice(m.mano, 1);
      if (carta?.tipo !== 'creatura') throw new Error('Non è una creatura');
      const c = carta.creatura;
      g.campo.splice(m.posto, 0, c);
      eventi.push({ tipo: 'gioca', g: i, carta: c.carta, id: c.id, dorata: c.dorata, posto: m.posto });
      EFFETTI[c.carta]?.arrivo?.(banco(p, g, eventi), c);
      if (c.dorata && g.eroe === 'agata') {
        const b = banco(p, g, eventi);
        const v = numeriEroe(g.eroe);
        for (const x of g.campo) b.potenzia(x, v[0]!, v[1]!, EROI.get(g.eroe)!.potere);
      }
      if (c.dorata) {
        // La ricompensa arriva dopo l'Arrivo.
        const livello = Math.min(R.MAX_LIVELLO, g.livello + 1);
        const opzioni = pescaDiverse(p.riserva, p.caso, 3, diLivello(livello));
        if (opzioni.length) g.scelta = { tipo: 'ricompensa', opzioni };
      }
      break;
    }
    case 'lancia': {
      const [carta] = g.mano.splice(m.mano, 1);
      if (carta?.tipo !== 'magia') throw new Error('Non è una magia');
      lancia(p, g, carta.nome, m.bersaglio === undefined ? undefined : g.campo[m.bersaglio], eventi);
      break;
    }
    case 'vendi': {
      const [c] = g.campo.splice(m.posto, 1);
      g.monete += R.VENDITA;
      rimetti(p.riserva, c!.carta, c!.copie);
      eventi.push({ tipo: 'vendi', g: i, carta: c!.carta });
      vendita(p, g, c!, eventi);
      break;
    }
    case 'sposta': {
      const [c] = g.campo.splice(m.da, 1);
      g.campo.splice(m.a, 0, c!);
      eventi.push({ tipo: 'sposta', g: i });
      break;
    }
    case 'ricambia':
      g.monete -= R.COSTO_RICAMBIO;
      ricambia(p, g);
      eventi.push({ tipo: 'ricambia', g: i });
      break;
    case 'congela':
      g.congelata = !g.congelata;
      eventi.push({ tipo: 'congela', g: i, congelata: g.congelata });
      break;
    case 'potenzia':
      g.monete -= g.costoPotenzia;
      g.livello++;
      g.costoPotenzia = R.COSTO_LIVELLO[g.livello + 1] ?? 0;
      eventi.push({ tipo: 'potenzia', g: i, livello: g.livello });
      if (g.eroe === 'gisella') {
        const quanta = numeriEroe(g.eroe)[0]!;
        g.armatura += quanta;
        eventi.push({ tipo: 'armatura', g: i, quanta });
      }
      break;
    case 'potere':
      potere(p, g, m.bersaglio, eventi);
      break;
    case 'scegli': {
      const { opzioni } = g.scelta!;
      g.scelta = null;
      opzioni.forEach((nome, k) => k !== m.opzione && rimetti(p.riserva, nome));
      prendi(p, g, opzioni[m.opzione]!, eventi);
      break;
    }
    case 'finito':
      g.finito = true;
      break;
  }
  controllaDorate(p, g, eventi);
}
