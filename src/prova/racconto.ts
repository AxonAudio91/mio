// Racconta in italiano una partita già giocata, turno per turno.
import type { PartitaGiocata } from '../motore/bot/indice';
import { EROI, MAGIE } from '../motore/carte';
import type { Creatura, Scontro } from '../motore/tipi';

export interface RaccontoScontro {
  titolo: string;
  esito: string;
  campi: string[];
  passi: string[];
}

export interface RaccontoTurno {
  numero: number;
  /** Note fin dall'inizio del reclutamento. */
  sfide: string[];
  reclutamento: { chi: string; testo: string }[];
  scontri: RaccontoScontro[];
  dopo: string[];
}

export interface Racconto {
  seme: number;
  vincitore: string;
  turni: RaccontoTurno[];
  classifica: string[];
}

const conSegno = (n: number) => (n < 0 ? `${n}` : `+${n}`);
const scheda = (c: Creatura) => `${c.carta}${c.dorata ? ' dorata' : ''} ${c.attacco}/${c.salute}`;

export function racconta({ partita, eventi }: PartitaGiocata): Racconto {
  // Il nome corto del giocatore è quello del suo eroe (la prima parola che lo distingue).
  const corto = (i: number) => {
    const id = partita.giocatori[i]!.eroe;
    return id.charAt(0).toUpperCase() + id.slice(1);
  };

  const turni: RaccontoTurno[] = [];
  let azioni = new Map<number, string[]>();
  let bonus = new Map<number, Map<string, [number, number]>>();
  let turno: RaccontoTurno | undefined;

  const azione = (g: number, testo: string) => (azioni.get(g) ?? azioni.set(g, []).get(g)!).push(testo);

  const chiudiReclutamento = () => {
    if (!turno || turno.reclutamento.length) return;
    for (const g of partita.giocatori) {
      const lista = azioni.get(g.indice) ?? [];
      const cresciute = [...(bonus.get(g.indice) ?? [])].map(([nome, [a, s]]) => `${nome} ${conSegno(a)}/${conSegno(s)}`);
      if (!lista.length && !cresciute.length) continue;
      // Più ricambi di fila diventano una voce sola.
      const unite: [string, number][] = [];
      for (const v of lista) {
        const ultima = unite.at(-1);
        if (ultima && ultima[0] === v) ultima[1]++;
        else unite.push([v, 1]);
      }
      const testo = unite.map(([v, n]) => (n > 1 ? `${v} (${n} volte)` : v)).join('; ');
      const crescita = cresciute.length ? `Bonus: ${cresciute.join(', ')}` : '';
      turno.reclutamento.push({ chi: corto(g.indice), testo: [testo, crescita].filter(Boolean).join('. ') + '.' });
    }
  };

  for (const e of eventi) {
    if (e.tipo === 'turno') {
      turno = { numero: e.turno, sfide: [], reclutamento: [], scontri: [], dopo: [] };
      turni.push(turno);
      azioni = new Map();
      bonus = new Map();
      continue;
    }
    if (!turno) continue;
    switch (e.tipo) {
      case 'avversario':
        // Una riga per sfida: la scrive il giocatore col posto più basso, o chi affronta il fantasma.
        if (e.fantasma) turno.sfide.push(`${corto(e.g)} contro il fantasma di ${corto(e.avversario)}`);
        else if (e.g < e.avversario) turno.sfide.push(`${corto(e.g)} contro ${corto(e.avversario)}`);
        break;
      case 'compra':
        azione(e.g, MAGIE.has(e.carta) ? `compra la magia ${e.carta}` : `compra ${e.carta}`);
        break;
      case 'gioca':
        azione(e.g, `gioca ${e.carta}${e.dorata ? ' dorata' : ''}`);
        break;
      case 'lancia':
        azione(e.g, `lancia ${e.magia}${e.bersaglio ? ` su ${e.bersaglio}` : ''}`);
        break;
      case 'vendi':
        azione(e.g, `vende ${e.carta}`);
        break;
      case 'ricambia':
        azione(e.g, 'ricambia la taverna');
        break;
      case 'potenzia':
        azione(e.g, `porta la taverna al livello ${e.livello}`);
        break;
      case 'potere':
        azione(e.g, `usa il potere «${e.potere}»`);
        break;
      case 'riceve':
        azione(e.g, `riceve ${e.carta}`);
        break;
      case 'perde':
        azione(e.g, `perde ${e.carta} perché la mano è piena`);
        break;
      case 'dorata':
        azione(e.g, `unisce tre ${e.carta} in una dorata`);
        break;
      case 'monete':
        azione(e.g, `guadagna ${e.quante} ${e.quante === 1 ? 'moneta' : 'monete'}`);
        break;
      case 'evocato':
        azione(e.g, `evoca ${e.carta}`);
        break;
      case 'armatura':
        azione(e.g, `ottiene ${e.quanta} armatura`);
        break;
      case 'potenziata': {
        const suoi = bonus.get(e.g) ?? bonus.set(e.g, new Map()).get(e.g)!;
        const [a, s] = suoi.get(e.carta) ?? [0, 0];
        suoi.set(e.carta, [a + e.attacco, s + e.salute]);
        break;
      }
      case 'scontro':
        chiudiReclutamento();
        turno.scontri.push(raccontaScontro(e.scontro, corto, partita.giocatori.map((g) => g.eroe)));
        break;
      case 'dannoEroe': {
        const s = turno.scontri.at(-1)!;
        s.esito += `: ${corto(e.g)} perde ${e.quanto} (restano ${Math.max(0, e.salute)} salute e ${e.armatura} armatura)`;
        break;
      }
      case 'eliminato':
        turno.dopo.push(`${corto(e.g)} è fuori: ${e.piazzamento}º posto.`);
        break;
      case 'fine':
        turno.dopo.push(`Vince ${corto(e.vincitore)}!`);
        break;
    }
  }

  const classifica = [...partita.giocatori]
    .sort((a, b) => a.piazzamento! - b.piazzamento!)
    .map((g) => `${g.nome}, taverna livello ${g.livello}`);
  return { seme: partita.seme, vincitore: partita.giocatori[partita.vincitore!]!.nome, turni, classifica };
}

export function raccontaScontro(scontro: Scontro, corto: (i: number) => string, eroi: string[]): RaccontoScontro {
  const [a, b] = scontro.giocatori;
  const nomi: [string, string] = [corto(a), scontro.fantasma ? `il fantasma di ${corto(b)}` : corto(b)];
  const creature = new Map<number, { c: Creatura; lato: 0 | 1 }>();
  const chi = (id: number) => {
    const x = creature.get(id)!;
    return `${x.c.carta} (${x.lato === 0 ? nomi[0] : nomi[1]})`;
  };
  const passi: string[] = [];
  const campi: string[] = [];
  /** I danni degli attacchi si leggono già dalle morti: si scrivono solo quelli degli effetti. */
  let daEffetto = false;

  for (const e of scontro.eventi) {
    switch (e.tipo) {
      case 'inizio':
        ([0, 1] as const).forEach((l) => {
          for (const c of e.campi[l]) creature.set(c.id, { c: { ...c }, lato: l });
          campi.push(`${l === 0 ? nomi[0] : nomi[1]}: ${e.campi[l].map(scheda).join(', ') || 'nessuna creatura'}`);
        });
        passi.push(`Comincia ${nomi[e.primo]}.`);
        break;
      case 'effetto':
        daEffetto = true;
        passi.push(e.id === null ? `${nomi[e.lato]}: «${e.nome}».` : `Si attiva ${chi(e.id)}.`);
        break;
      case 'attacco': {
        daEffetto = false;
        const [x, y] = [creature.get(e.da)!.c, creature.get(e.bersaglio)!.c];
        passi.push(`${chi(e.da)} ${x.attacco}/${x.salute} attacca ${chi(e.bersaglio)} ${y.attacco}/${y.salute}.`);
        break;
      }
      case 'danno':
        creature.get(e.id)!.c.salute = e.salute;
        if (daEffetto) passi.push(`${chi(e.id)} perde ${e.quanto} salute.`);
        break;
      case 'modifica': {
        const c = creature.get(e.id)!.c;
        c.attacco = e.nuovoAttacco;
        c.salute = e.nuovaSalute;
        passi.push(`${chi(e.id)} ${conSegno(e.attacco)}/${conSegno(e.salute)}.`);
        break;
      }
      case 'scudo':
        passi.push(`${chi(e.id)} ottiene Scudo.`);
        break;
      case 'parola':
        passi.push(`${chi(e.id)} ottiene ${e.parola === 'doppio' ? 'Doppio attacco' : e.parola[0]!.toUpperCase() + e.parola.slice(1)}.`);
        break;
      case 'scudoPerso':
        passi.push(`${chi(e.id)} perde lo Scudo.`);
        break;
      case 'veleno':
        passi.push(`Il Veleno di ${chi(e.da)} distrugge ${chi(e.id)}.`);
        break;
      case 'morte':
        passi.push(`Muore ${chi(e.id)}.`);
        break;
      case 'evoca':
        creature.set(e.creatura.id, { c: { ...e.creatura }, lato: e.lato });
        passi.push(`Compare ${scheda(e.creatura)} (${nomi[e.lato]}).`);
        break;
      case 'rinascita':
        creature.set(e.creatura.id, { c: { ...e.creatura }, lato: e.lato });
        passi.push(`Rinasce ${scheda(e.creatura)} (${nomi[e.lato]}).`);
        break;
      case 'monete':
        passi.push(`${nomi[e.lato]} avrà ${e.quante} ${e.quante === 1 ? 'moneta' : 'monete'} in più.`);
        break;
      case 'fine':
        if (e.motivo === 'troppiAttacchi') passi.push('Dopo 200 attacchi lo scontro si ferma.');
        if (e.motivo === 'senzaAttacco') passi.push('Nessuno ha più attacco.');
        break;
    }
  }

  const potere = (i: number) => EROI.get(eroi[i]!)!.potere;
  const v = scontro.vincitore;
  const esito = v === null ? 'Pareggio' : `Vince ${nomi[v]}`;
  return {
    titolo: `${nomi[0]} («${potere(a)}») contro ${nomi[1]} («${potere(b)}»)`,
    esito,
    campi,
    passi,
  };
}
