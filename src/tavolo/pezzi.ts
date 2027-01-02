// I pezzi del tavolo: creature, magie, eroi e carte grandi, montati con le immagini IA.
import { CARTE } from '../dati/carte';
import { carta, cornicePer, immagine, pedina, slug } from '../immagini';
import type { Creatura } from '../motore/tipi';
import { SALUTE_EROE as SALUTE_INIZIALE } from '../motore/regole';

export const DEF_CREATURE = new Map([...CARTE.creature, ...CARTE.gettoni].map((c) => [c.nome, c]));
export const DEF_MAGIE = new Map(CARTE.magie.map((m) => [m.nome, m]));
export const DEF_EROI = new Map(CARTE.eroi.map((e) => [e.id, e]));

/** Una creatura com'è stampata (per quelle ancora in vendita o offerte come premio). */
export function stampata(nome: string): Creatura {
  const d = DEF_CREATURE.get(nome)!;
  const ha = (a: string) => (d.abilita as string[]).includes(a);
  return {
    id: -1,
    carta: nome,
    dorata: false,
    attacco: d.attacco,
    salute: d.salute,
    provocazione: ha('Provocazione'),
    scudo: ha('Scudo'),
    veleno: ha('Veleno'),
    rinascita: ha('Rinascita'),
    doppio: ha('Doppio attacco'),
    copie: 1,
  };
}

const testoDi = (c: Creatura): string => {
  const d = DEF_CREATURE.get(c.carta)!;
  if (!('testo' in d) || !('dorata' in d)) return '';
  return String(c.dorata ? d.dorata : d.testo).replace(/^Uguale:.*/, String(d.testo));
};

const abilita = (c: Creatura) => (c.provocazione ? ['Provocazione'] : []).concat(c.scudo ? ['Scudo'] : []);

/** I numeri migliorati diventano verdi, quelli peggiorati (salute o attacco) rossi. */
function colora(html: string, c: Creatura): string {
  const d = DEF_CREATURE.get(c.carta)!;
  const per = c.dorata ? 2 : 1;
  const tinta = (tipo: 'sinistra' | 'destra', ora: number, base: number) => {
    if (ora === base) return;
    html = html.replace(`class="simbolo ${tipo}"`, `class="simbolo ${tipo} ${ora > base ? 'piu' : 'meno'}"`);
  };
  tinta('sinistra', c.attacco, d.attacco * per);
  tinta('destra', c.salute, d.salute * per);
  return html;
}

const SEGNI = { veleno: 'Veleno', rinascita: 'Rinascita', doppio: 'Doppio attacco' } as const;

export function creatura(c: Creatura): string {
  const cornice = cornicePer(abilita(c), c.dorata);
  const livello = DEF_CREATURE.get(c.carta)!.livello;
  let html = pedina({ nome: c.carta, cornice, attacco: c.attacco, salute: c.salute, livello }).replaceAll(' loading="lazy"', '');
  // Lo Scudo si vede anche sopra la Provocazione o sopra una dorata.
  if (c.scudo && cornice !== 'scudo')
    html = html.replace('<span class="simbolo', `<img class="cornice" src="${immagine('cornici/scudo')}" alt="Scudo"><span class="simbolo`);
  const segni = (Object.keys(SEGNI) as (keyof typeof SEGNI)[])
    .filter((k) => c[k])
    .map((k) => `<img class="${k}" src="${immagine(`tavolo/${k}`)}" alt="${SEGNI[k]}">`)
    .join('');
  return colora(html, c).replace(/<\/span>$/, `${segni ? `<span class="segni">${segni}</span>` : ''}</span>`);
}

/** Una magia in piccolo: ha la forma di una carta, così non si confonde con le creature. */
export function magia(nome: string): string {
  const m = DEF_MAGIE.get(nome)!;
  return carta({ nome, testo: '', costo: m.costo }).replace('class="carta"', 'class="carta mini"').replaceAll(' loading="lazy"', '');
}

/** Una carta della mano: la stessa carta grande, in piccolo (nome, testo e targhetta si leggono sollevandola). */
export const inMano = (html: string): string => html.replace('class="carta"', 'class="carta mini"');

/** Il ritratto di un eroe nella cornice ad arco: a destra l'armatura nello scudo (solo se c'è), sotto la vita. */
const arco = (nome: string, slugNome: string) =>
  `<span class="arco-eroe"><img src="${immagine(`arte/${slugNome}`)}" alt=""></span><img class="cornice" src="${immagine('tavolo/cornice-eroe')}" alt="${nome}">`;

/** Un ritratto nella cornice ad arco degli eroi, senza numeri: l'oste. */
export const incorniciato = (nome: string, slugNome: string): string => `<span class="pedina di-eroe">${arco(nome, slugNome)}</span>`;

export function eroe(id: string, salute?: number, armatura?: number): string {
  const e = DEF_EROI.get(id)!;
  const numero = (pezzo: string, classe: string, n: number, nome: string) =>
    `<span class="simbolo ${classe}" style="background-image:url(${immagine(`tavolo/${pezzo}`)})" aria-label="${nome} ${n}">${n}</span>`;
  // La vita persa si vede: numero rosso bordato di chiaro.
  const persa = salute !== undefined && salute < SALUTE_INIZIALE ? ' vita-persa' : '';
  return `<span class="pedina di-eroe">
    ${arco(e.nome, slug(e.nome))}
    ${armatura ? numero('scudo', 'destra-sopra', armatura, 'armatura') : ''}
    ${salute === undefined ? '' : numero('vita', `destra${persa}`, salute, 'salute')}</span>`;
}

/** Le icone dei poteri disegnate; gli eroi nuovi non ne hanno ancora. */
const ICONE_POTERI: Record<string, string> = {
  ottavia: 'mestolata', baldovino: 'oroscopo', rosalinda: 'sottosopra', grufolo: 'carica',
  baffetto: 'testa-o-croce', tappo: 'cantina', gisella: 'pentole', nebbia: 'conto',
};

export const iconaPotere = (id: string): string =>
  ICONE_POTERI[id] ? `<img class="icona-potere" src="${immagine(`poteri/${ICONE_POTERI[id]}`)}" alt="">` : '';

export const slugEroe = (id: string): string => slug(DEF_EROI.get(id)!.nome);

export const ritrattoTondo = (nome: string, slugNome: string) =>
  `<span class="tondino"><img src="${immagine(`arte/${slugNome}`)}" alt="${nome}"></span>`;

export const cartaCreatura = (c: Creatura): string =>
  colora(
    carta({
      nome: c.carta,
      testo: testoDi(c),
      dorata: c.dorata,
      attacco: c.attacco,
      salute: c.salute,
      livello: DEF_CREATURE.get(c.carta)!.livello,
      targa: DEF_CREATURE.get(c.carta)!.fazione,
    }),
    c,
  ).replaceAll(' loading="lazy"', '');

export const cartaMagia = (nome: string): string => {
  const m = DEF_MAGIE.get(nome)!;
  return carta({ nome, testo: m.testo, livello: m.livello, costo: m.costo, targa: 'magia' }).replaceAll(' loading="lazy"', '');
};

export const cartaEroe = (id: string): string => {
  const e = DEF_EROI.get(id)!;
  return carta({ nome: e.nome, testo: `${e.potere}: ${e.testo}`, costo: e.costo ?? undefined }).replaceAll(' loading="lazy"', '');
};

// I poteri speciali: nel riquadro si spiegano solo questi, senza ripetere il testo della carta.
const PAROLE: [string, string][] = [
  ['Provocazione', 'I nemici che attaccano devono scegliere una creatura con Provocazione.'],
  ['Scudo', 'Il primo danno che riceve viene annullato, poi lo Scudo sparisce.'],
  ['Veleno', 'Una volta per scontro, la creatura a cui toglie salute viene distrutta.'],
  ['Doppio attacco', 'Quando è il suo turno attacca due volte di fila.'],
  ['Rinascita', 'La prima volta che muore in uno scontro torna con 1 salute.'],
  ['Arrivo', 'Succede quando la giochi dalla mano.'],
  ['Commiato', 'Succede quando muore in uno scontro. Vendere non è morire.'],
  ['Inizio scontro', 'Succede una volta, prima del primo attacco.'],
];

/** La targa delle spiegazioni, da passare a chi contiene i riquadri. */
export const stileTarga = `--targa:url(${immagine('tavolo/targa')});--gemma:url(${immagine('tavolo/targa-gemma')})`;

/** I riquadri dei poteri speciali di una carta: vuoto se non ne ha. */
export function spiegazioni(testo: string, c?: Creatura): string {
  const attive = new Set<string>();
  if (c) {
    if (c.provocazione) attive.add('Provocazione');
    if (c.scudo) attive.add('Scudo');
    if (c.veleno) attive.add('Veleno');
    if (c.rinascita) attive.add('Rinascita');
    if (c.doppio) attive.add('Doppio attacco');
  }
  return PAROLE.filter(([p]) => attive.has(p) || testo.includes(p))
    .map(([p, s]) => `<p><b>${p}</b>: ${s}</p>`)
    .join('');
}

export const testoCreatura = testoDi;
