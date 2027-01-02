// L'avversario difficile: sceglie una fazione in base a ciò che ha, insegue le triple e le
// combinazioni, sale quando conviene, usa bene magie e potere e dispone la squadra.
// Conosce le carte come un giocatore esperto, ma non vede niente di nascosto.
import { fazione, FAZIONI, livelloDi, MAGIE, valori } from '../carte';
import * as R from '../regole';
import type { Creatura, Mossa } from '../tipi';
import type { Vista } from '../vista';
import { barattoloDaVendere, capienza, vuoleIlGelo, copieNonDorate, inMano, mie, migliore, quanteDi, riordina, scelte, stampata, type Carattere } from './comune';

/** Turno dal quale vuole essere almeno a quel livello taverna. */
const SALITA: [number, number][] = [[12, 6], [10, 5], [7, 4], [5, 3], [2, 2]];

/** La fazione su cui puntare: quella in cui ha già di più. */
function scegliFazione(v: Vista, car: Carattere): string {
  if (car.fissa) return car.fazione;
  const miei = mie(v);
  return migliore(v.fazioni, (f) =>
    miei.filter((c) => fazione(c.carta) === f).reduce((s, c) => s + livelloDi(c.carta) + (c.dorata ? 4 : 0) + 1, f === car.fazione ? 0.5 : 0),
  )!;
}

const EVOCATORI = [
  'Pagnotta Scappata', 'Cesto di Panini', 'Torta a Sorpresa', 'Sua Maestà la Credenza',
  'Gemelli delle Mannaie', 'Pupazzo di Guardia', 'Ululatore', 'Frana Ambulante', 'Nido di Cenere',
];
const DA_MAGIA = ['Apprendista Stregato', 'Baronessa Cornacchia', 'Procione Alchimista', 'Gazza Spadaccina'];

/**
 * Quanto vale una creatura. `nuova`: non è ancora in campo, quindi conta anche ciò che succede
 * quando la si gioca.
 */
function valore(v: Vista, car: Carattere, c: Creatura, nuova: boolean): number {
  const campo = v.io.campo;
  const altre = campo.filter((x) => x.id !== c.id);
  const f = fazione(c.carta);
  const muschio = quanteDi(altre, 'muschio');
  const gazze = quanteDi(altre, 'gazze');
  const per = c.dorata ? 2 : 1;
  /** Quanti turni di crescita ha ancora davanti. */
  const orizzonte = Math.max(2, Math.min(6, 13 - v.turno)) * 0.6;

  let s = c.attacco + c.salute;
  if (c.scudo) s += 2 + c.attacco * 0.6;
  if (c.veleno) s += 8 + v.turno * 0.6;
  if (c.rinascita) s += 1 + c.attacco * 0.5;
  if (c.doppio) s += c.attacco * 0.7;
  if (c.provocazione) s += 1.5;

  let scontro = 0;
  let cresce = 0;
  let arrivo = 0;
  switch (c.carta) {
    case 'Pagnotta Scappata': scontro = 4; break;
    case 'Cucchiaino Audace': scontro = quanteDi(altre, 'dispensa') ? 2 : 0; break;
    case 'Riccio Muschiato': cresce = 1; break;
    case 'Lumachina Paziente': arrivo = muschio ? 2 : 0; break;
    case 'Gazza Ladruncola': scontro = 2; break;
    case 'Volpe Contabile': arrivo = 1; break;
    case 'Teiera Borbottona': scontro = 4; break;
    case 'Cesto di Panini': scontro = 8; break;
    case 'Fungo Brontolone': cresce = altre.length ? 1 : 0; break;
    case 'Talpa Giardiniera': arrivo = Math.min(2, altre.length) * 2; break;
    case 'Guardiana di Ghisa': scontro = altre.length ? 4 : 0; break;
    case 'Falena di Vetro': scontro = 2; break;
    case 'Furetto Borsaiolo': scontro = v.turno <= 7 ? 3 : 1; break;
    case 'Apprendista Stregato': cresce = 1.5; break;
    case 'Paiolo Vagante': scontro = EVOCATORI.filter((n) => altre.some((x) => x.carta === n)).length * 6; break;
    case 'Cervo Fiorito': cresce = altre.length ? 2 : 0; break;
    case 'Armatura Vuota': scontro = altre.length ? 5 : 0; break;
    case 'Campanaro di Ottone': scontro = 5; break;
    case 'Corvo Scrivano': arrivo = 3 + (DA_MAGIA.some((n) => altre.some((x) => x.carta === n)) ? 4 : 0); break;
    case 'Gatta Strozzina': cresce = 2.5; break;
    case 'Torta a Sorpresa': scontro = 16; break;
    case 'Tasso Erborista': cresce = muschio; break;
    case 'Orso Sonnacchioso': cresce = 2; break;
    case 'Sentinella del Faro': scontro = altre.filter((x) => x.provocazione).length * 7; break;
    case 'Procione Alchimista': cresce = 1.5; break;
    case 'Gazza Spadaccina': scontro = 3; break;
    case 'Menestrello Stonato': cresce = FAZIONI.filter((x) => altre.some((y) => fazione(y.carta) === x)).length * 2; break;
    case 'Gran Calderone': scontro = altre.filter((x) => EVOCATORI.includes(x.carta)).length * 7; break;
    case 'Vecchia Quercia Ciarliera': arrivo = muschio * 5; break;
    case 'Lampionaio Gigante': scontro = Math.min(2, altre.length) * 5; break;
    case 'Baronessa Cornacchia': cresce = (gazze + 1) * 1.5; break;
    case 'Drago da Salotto': scontro = 5; break;
    case 'Sua Maestà la Credenza': scontro = 28; break;
    case 'Grande Rospo Lunare': cresce = muschio * 4; break;
    case 'Faro Errante': scontro = altre.length * 3; break;
    case 'Re dei Borsaioli': scontro = 12; break;
    case 'Zanna Novizia': scontro = 2; break;
    case 'Tamburino di Guerra': scontro = Math.min(2, altre.length) * 2; break;
    case 'Lanciaccette': scontro = 4; break;
    case 'Bruto Sfregiato': scontro = quanteDi(altre, 'zannaferro') * 2; break;
    case "Maestra d'Armi": arrivo = quanteDi(altre, 'zannaferro') * 2; break;
    case 'Gemelli delle Mannaie': scontro = 8; break;
    case 'Portastendardo di Ferro': scontro = quanteDi(altre, 'zannaferro') * 5; break;
    case 'Capoclan Spaccaelmi': scontro = quanteDi(altre, 'zannaferro') * 6; break;
    case 'Urzanna, Madre di Guerra': scontro = 20; break;
    case 'Lucciola di Brina': cresce = 1; break;
    case 'Volpina delle Nevi': scontro = 3; break;
    case 'Pupazzo di Guardia': scontro = 4; break;
    case 'Pescatrice del Ghiaccio': cresce = Math.min(2, altre.length); break;
    case 'Lince Bianca': scontro = 6; break;
    case 'Tessitrice di Ghiaccio': scontro = 4; break;
    case 'Tricheco Mercante': cresce = 2.5; break;
    case 'Matriarca dei Ghiacci': cresce = quanteDi(altre, 'gelo') * 2; break;
    case 'Vecchio Inverno': scontro = 24; break;
    case 'Cucciolo Mannaro': scontro = altre.length < 4 ? 3 : 0; break;
    case 'Sarta delle Pelli': arrivo = quanteDi(altre, 'mezzanotte') ? 5 : 0; break;
    case 'Lupa Mannara': scontro = (7 - Math.max(1, altre.length + 1)) * 4; break;
    case 'Ululatore': scontro = quanteDi(altre, 'mezzanotte') * 3 + 2; break;
    case 'Cacciatrice della Luna': scontro = altre.length * 2; break;
    case 'Capobranco Zannagrigia': scontro = altre.length < 5 ? altre.length * 7 : 0; break;
    case 'La Bestia di Mezzanotte': scontro = (7 - Math.max(1, altre.length + 1)) * 8; break;
    case 'Sassolino': cresce = 0.5; break;
    case 'Raccattapietre': arrivo = quanteDi(altre, 'spaccamonti') ? 2 : 0; break;
    case 'Pugno di Granito': scontro = c.salute / 2; break;
    case 'Lavandaia di Roccia': cresce = 1; break;
    case 'Scalpellino': arrivo = Math.min(2, altre.length) * 2; break;
    case 'Frana Ambulante': scontro = quanteDi(altre, 'spaccamonti') * 3 + 3; break;
    case 'Ariete di Basalto': cresce = quanteDi(altre, 'spaccamonti') + 1; break;
    case 'Re sotto la Montagna': scontro = quanteDi(altre, 'spaccamonti') * 7 + c.salute / 2; break;
    case 'Il Monte che Cammina': scontro = c.salute / 2; break;
    case 'Megera Apprendista': cresce = 0.5; arrivo = 2; break;
    case 'Rana da Pentolone': scontro = 0; break;
    case 'Comare del Fango': cresce = 1; break;
    case 'Vecchia del Calderotto': cresce = 1; break;
    case 'Megera degli Spilli': scontro = altre.length ? 8 : 0; break;
    case 'Tessitrice di Malocchi': cresce = quanteDi(altre, 'megere'); break;
    case 'Mamma Melma': scontro = Math.min(2, altre.length) * 9; break;
    case 'Gran Madre della Palude': cresce = altre.length * 1.2; break;
    case 'Larva Ardente': scontro = 2; break;
    case 'Verme Scavatore': scontro = 3; break;
    case 'Bruco di Lava': scontro = 7; break;
    case 'Nido di Cenere': scontro = 8; break;
    case 'Sputabrace': scontro = 8; break;
    case 'Verme Ingordo': scontro = quanteDi(altre, 'vermi') * 3; break;
    case 'Serpente di Brace': scontro = 18; break;
    case 'Madre Covatrice': scontro = quanteDi(altre, 'vermi') * 4; break;
    case 'Il Verme sotto il Focolare': scontro = 35; break;
  }
  s += (scontro + cresce * orizzonte * 1.5 + (nuova ? arrivo : 0)) * per;
  if (c.dorata) s += 6;
  if (f === scegliFazione(v, car)) s += Math.min(5, quanteDi(mie(v).filter((x) => x.id !== c.id), f)) * (0.3 + v.turno / 20);
  if (c.carta === car.carta) s += 200;
  return s;
}

/** Quanto conviene prendere una creatura non ancora propria: conta anche la tripla. */
function valoreNuova(v: Vista, car: Carattere, nome: string): number {
  const uguali = copieNonDorate(mie(v), nome);
  return valore(v, car, stampata(nome), true) + (uguali >= 2 ? 30 : uguali === 1 ? 6 : 0);
}

/** La creatura in campo di cui si fa a meno più volentieri. */
function debole(v: Vista, car: Carattere): { posto: number; voto: number } | undefined {
  const miei = mie(v);
  return migliore(
    v.io.campo.map((c, posto) => ({ posto, voto: valore(v, car, c, false) + (copieNonDorate(miei, c.carta) === 2 && !c.dorata ? 8 : 0) })),
    (x) => -x.voto,
  );
}

function lancio(v: Vista, mosse: Mossa[], car: Carattere): Mossa | undefined {
  const g = v.io;
  const carte = g.mano.flatMap((c, mano) => (c.tipo === 'magia' ? [{ nome: c.nome, mano }] : []));
  const lanci = scelte(mosse)('lancia');
  for (const { nome, mano } of carte) {
    const qui = lanci.filter((m) => m.mano === mano);
    if (!qui.length) continue;
    const su = (voto: (c: Creatura) => number) => migliore(qui, (m) => voto(g.campo[m.bersaglio!]!));
    switch (nome) {
      case 'Zuppa Bollente': {
        const m = su((c) => valore(v, car, c, false) + (c.veleno ? -6 : 0) + (c.doppio ? 6 : 0));
        if (m) return m;
        break;
      }
      case 'Coperchio di Rame': {
        const m = su((c) => (c.scudo ? -100 : c.attacco + (c.veleno ? 30 : 0) + (c.doppio ? c.attacco : 0)));
        if (m && !g.campo[m.bersaglio!]!.scudo) return m;
        break;
      }
      case 'Lievito di Luna': {
        const m = su((c) => c.salute * (c.provocazione || c.veleno ? 1.4 : 1) + valore(v, car, c, false) * 0.1);
        if (m) return m;
        break;
      }
      case 'Ricetta Segreta': {
        if (g.mano.length >= R.MAX_MANO) break;
        const m = su((c) => copieNonDorate(mie(v), c.carta) * 100 + valore(v, car, c, false));
        if (m) return m;
        break;
      }
      case 'Campanella di Servizio':
        // Ha senso solo se poi può comprare.
        if (g.monete >= R.COSTO_CREATURA && g.campo.length >= 2) return qui[0];
        break;
      case 'Pane di Ieri':
      case 'Brindisi':
        if (g.campo.length) return qui[0];
        break;
      default:
        return qui[0];
    }
  }
  return undefined;
}

/** Quanto vale comprare la magia in vendita (0: non la vuole). */
function voglia(v: Vista, car: Carattere): number {
  const g = v.io;
  if (!g.magia || !g.campo.length) return 0;
  const conMagie = g.campo.some((c) => DA_MAGIA.includes(c.carta));
  const piu = conMagie ? 6 : 0;
  switch (g.magia) {
    case 'Zuppa Bollente': return 4 + piu;
    case 'Pane di Ieri': return (g.campo.length >= 2 ? 3 : 1) + piu;
    case 'Campanella di Servizio': return conMagie || quanteDi(g.campo, scegliFazione(v, car)) >= 3 ? 2 + piu : 0;
    case 'Coperchio di Rame': return g.campo.some((c) => !c.scudo && c.attacco >= 6) ? 7 + piu : piu;
    case 'Brindisi': return FAZIONI.filter((f) => quanteDi(g.campo, f)).length * 2 + piu;
    case 'Lanterna dei Desideri': return g.livello >= 3 ? 9 : 4;
    case 'Lievito di Luna': return Math.max(...g.campo.map((c) => c.salute)) >= 10 ? 12 : 5 + piu;
    case 'Ricetta Segreta': return g.campo.some((c) => !c.dorata && copieNonDorate(mie(v), c.carta) === 2) ? 30 : 4;
    default: return 2;
  }
}

function usaPotere(v: Vista, mosse: Mossa[], car: Carattere, restano: boolean): Mossa | undefined {
  const g = v.io;
  const potere = scelte(mosse)('potere');
  if (!potere.length) return undefined;
  switch (g.eroe) {
    case 'baffetto':
      // Rende più di quel che costa: sempre, appena può.
      return potere[0];
    case 'baldovino':
      return undefined; // è il suo ricambio: lo usa quando cerca carte
    case 'rosalinda': {
      // Aggiunge comunque 1 salute; meglio se lo scambio migliora la creatura.
      const m = migliore(potere, (x) => {
        const c = g.campo[x.bersaglio!]!;
        const dopo = { ...c, attacco: c.salute, salute: c.attacco + 1 };
        return valore(v, car, dopo, false) - valore(v, car, c, false) + Math.min(dopo.attacco, dopo.salute) - Math.min(c.attacco, c.salute);
      })!;
      const c = g.campo[m.bersaglio!]!;
      const meglio = c.veleno ? c.attacco > c.salute : c.provocazione ? c.attacco >= c.salute : c.salute >= c.attacco;
      return restano && (meglio || Math.abs(c.salute - c.attacco) <= 2) ? m : undefined;
    }
    case 'orsolo':
      return restano ? migliore(potere, (x) => valore(v, car, g.campo[x.bersaglio!]!, false) + (g.campo[x.bersaglio!]!.provocazione ? -5 : 0)) : undefined;
    case 'baratto':
      return g.monete % R.COSTO_CREATURA === R.COSTO_CREATURA - 1 ? potere[0] : undefined;
    case 'ottavia':
    case 'tappo':
      return restano ? potere[0] : undefined;
    default:
      return potere[0];
  }
}

/** Chi sta a sinistra attacca per primo. */
function disposizione(v: Vista): Creatura[] {
  const voto = (c: Creatura) => {
    // Chi aiuta finché è vivo sta in fondo.
    if (c.carta === 'Paiolo Vagante' || c.carta === 'Gran Calderone') return -1000;
    // Chi ha poco attacco e una funzione sta dietro.
    if (c.carta === 'Sentinella del Faro' || c.carta === 'Procione Alchimista') return -500 + c.attacco;
    let s = c.attacco;
    if (c.doppio) s += c.attacco;
    if (c.veleno) s += 25;
    if (c.scudo) s += 10;
    // Chi lascia qualcosa morendo parte presto.
    if (EVOCATORI.includes(c.carta)) s += 40;
    if (c.carta === 'Faro Errante') s += 60;
    if (c.provocazione) s -= 6;
    return s;
  };
  const ordine = [...v.io.campo].sort((a, b) => voto(b) - voto(a) || a.id - b.id);
  const sposta = (c: Creatura, posto: number) => {
    ordine.splice(ordine.indexOf(c), 1);
    ordine.splice(Math.max(0, Math.min(ordine.length, posto)), 0, c);
  };
  const conScudo = ordine.filter((c) => c.carta === 'Lampionaio Gigante');
  for (const c of conScudo) sposta(c, ordine.length); // gli scudi vanno agli altri
  // L'Armatura dà lo Scudo a chi ha a sinistra: le si mette accanto chi lo sfrutta di più.
  for (const a of ordine.filter((c) => c.carta === 'Armatura Vuota')) if (ordine.indexOf(a) === 0 && ordine.length > 1) sposta(a, 1);
  // La Guardiana rinforza, morendo, chi ha a destra; il Fungo, a fine turno, fa lo stesso.
  for (const aiuto of ordine.filter((c) => c.carta === 'Guardiana di Ghisa' || c.carta === 'Fungo Brontolone'))
    if (ordine.indexOf(aiuto) === ordine.length - 1 && ordine.length > 1) sposta(aiuto, ordine.length - 2);
  return ordine;
}

export function mossaDifficile(v: Vista, mosse: Mossa[], car: Carattere): Mossa {
  const g = v.io;
  const di = scelte(mosse);
  const miei = mie(v);
  if (g.scelta) return migliore(di('scegli'), (m) => valoreNuova(v, car, g.scelta!.opzioni[m.opzione]!))!;

  // Il potere di Baffetto può dare monete: per primo.
  if (g.eroe === 'baffetto' && g.campo.length && di('potere')[0]) return di('potere')[0]!;

  const sali = di('potenzia')[0];
  const obiettivo = SALITA.find(([turno]) => v.turno >= turno)?.[1] ?? 1;
  const vita = g.salute + g.armatura;
  const inPericolo = v.turno >= 6 && vita <= 12;
  const creature = miei.length;
  const saleOra =
    !!sali &&
    ((g.livello < obiettivo && (v.turno === 2 || creature >= 4) && (!inPericolo || g.monete - g.costoPotenzia >= R.COSTO_CREATURA)) ||
      // Se costa poco e resta di che comprare, sale in anticipo.
      (!inPericolo && g.livello <= obiettivo && creature >= 6 && g.monete - g.costoPotenzia >= R.COSTO_CREATURA));

  // Una dorata giocata dà un premio del livello successivo: prima si sale.
  const dorata = inMano(v).some((c) => c.dorata);
  if (dorata && saleOra) return sali!;

  // Volpe Contabile: rende solo dopo un ricambio.
  if (inMano(v).some((c) => c.carta === 'Volpe Contabile') && !g.ricambiato && g.campo.length < R.MAX_CAMPO && g.monete >= 1 && di('ricambia')[0])
    return { tipo: 'ricambia' };

  // Mette in campo la creatura migliore.
  const gioca = migliore(di('gioca'), (m) => {
    const c = (g.mano[m.mano] as { creatura: Creatura }).creatura;
    // La Talpa sta nel mezzo, per avere due vicine.
    const centro = c.carta === 'Talpa Giardiniera' ? -Math.abs(m.posto - g.campo.length / 2) : m.posto === g.campo.length ? 0.5 : 0;
    return valore(v, car, c, true) * 10 + centro;
  });
  if (gioca) return gioca;

  const barattolo = barattoloDaVendere(v);
  if (barattolo >= 0) return { tipo: 'vendi', posto: barattolo };
  const posti = capienza(v);

  // A campo pieno, fa posto se in mano c'è di meglio.
  const scarto = g.campo.length >= R.MAX_CAMPO ? debole(v, car) : undefined;
  if (scarto && inMano(v).some((c) => c.dorata || valore(v, car, c, true) > scarto.voto + 4)) return { tipo: 'vendi', posto: scarto.posto };

  const magia = lancio(v, mosse, car);
  if (magia) return magia;

  if (saleOra) return sali!;

  // Compra: prima ciò che chiude una tripla, poi ciò che migliora la squadra.
  const offerte = g.taverna.flatMap((nome, posto) => (nome ? [{ nome, posto, voto: valoreNuova(v, car, nome) }] : []));
  const soglia = 6 + v.turno * 1.3;
  const vuole = (o: { nome: string; voto: number }): 'compra' | 'cambia' | null => {
    const uguali = copieNonDorate(miei, o.nome);
    if (uguali >= 2 || o.nome === car.carta) return 'compra';
    if (creature < posti) return creature < 5 || o.voto >= soglia ? 'compra' : null;
    const d = debole(v, car);
    // Una seconda copia si può tenere in mano in attesa della terza.
    if (uguali === 1 && inMano(v).length < 3 && o.voto > (d?.voto ?? 0)) return 'compra';
    return d && o.voto > d.voto + 12 ? 'cambia' : null;
  };
  const voluta = migliore(offerte.filter((o) => vuole(o)), (o) => o.voto);
  if (voluta) {
    const come = vuole(voluta)!;
    const compra = di('compra').find((m) => m.posto === voluta.posto);
    if (come === 'compra' && compra) return compra;
    const d = debole(v, car);
    if (come === 'cambia' && d && g.campo.length >= posti && g.monete + R.VENDITA >= R.COSTO_CREATURA && g.mano.length < R.MAX_MANO)
      return { tipo: 'vendi', posto: d.posto };
  }

  // La magia, se rende più di altro e non toglie una creatura.
  const compraMagia = di('compraMagia')[0];
  if (compraMagia) {
    const quanto = voglia(v, car);
    const costo = MAGIE.get(g.magia!)!.costo;
    const avanza = !voluta || Math.floor((g.monete - costo) / R.COSTO_CREATURA) === Math.floor(g.monete / R.COSTO_CREATURA);
    if (quanto > 0 && g.mano.length < 6 && (avanza || quanto >= 12)) return compraMagia;
  }
  // Salire con le monete che altrimenti andrebbero perse.
  if (sali && !voluta && !inPericolo && g.livello <= obiettivo && creature >= 4 && g.monete < g.costoPotenzia + R.COSTO_CREATURA) return sali;

  // La Gatta vuole almeno una moneta a fine turno.
  const riserva = g.campo.some((c) => c.carta === 'Gatta Strozzina') ? Math.min(...g.campo.filter((c) => c.carta === 'Gatta Strozzina').map((c) => valori(c)[0] ?? 1)) : 0;
  const libere = g.monete - riserva;

  const potere = usaPotere(v, mosse, car, !voluta || (libere - 1) % R.COSTO_CREATURA >= 0);
  if (potere) return potere;

  // Cerca qualcosa di meglio. Con pochi spiccioli cerca una carta da congelare.
  const daTenere = offerte.some((o) => vuole(o));
  if (!daTenere && !g.congelata && libere >= R.COSTO_RICAMBIO) {
    if (g.eroe === 'baldovino' && di('potere')[0]) return di('potere')[0]!;
    if (di('ricambia')[0]) return { tipo: 'ricambia' };
  }

  // Congela ciò che vuole e non può comprare ora.
  const tieni = offerte.some((o) => {
    const uguali = copieNonDorate(miei, o.nome);
    return vuole(o) !== null && (uguali >= 1 || o.voto >= soglia + 6) && g.monete < R.COSTO_CREATURA;
  }) || vuoleIlGelo(v);
  if (tieni !== g.congelata) return { tipo: 'congela' };

  return riordina(g.campo, disposizione(v)) ?? { tipo: 'finito' };
}
