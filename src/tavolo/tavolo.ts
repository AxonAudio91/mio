// Il tavolo di reclutamento. Parla con la partita solo tramite `Posto`
// (vista, mosse valide, muovi e gli eventi che il giocatore può ricevere).
import { annuncia, preparaStendardo } from './fase';
import { miccia } from './miccia';
import { abbassaMusica, suona } from '../audio/audio';
import { effettoCarta, scenaCarta, voloCarta, type ScenaAperta } from '../carte-effetti/disegna';
import { CREATURE as SCHEDE, MAGIE as SCHEDE_MAGIE, POTERI as SCHEDE_POTERI, SCENE } from '../carte-effetti/schede';
import { preparaCarte, suonaCarta, type Momento } from '../carte-effetti/suoni';
import { immagine, simbolo, stendardo, stileTasto } from '../immagini';
import { stendardoLocanda } from './locanda';
import { COSTO_CREATURA, COSTO_RICAMBIO, MAX_CAMPO, MAX_MANO, secondiDelTurno } from '../motore/regole';
import type { Creatura, Evento, Mossa, Scontro } from '../motore/tipi';
import type { Vista } from '../motore/vista';
import { animaScontro, mostraArrivo, type Regia } from './animazione';
import type { Pacchetto, Posto } from './arbitro';
import { ascoltaPannello, pannelloAudio } from '../pannello-audio';
import { effetti, type Punto } from './effetti';
import { effettiRidotti, NOMI_DIFFICOLTA, passiVisti, scegliVelocita, segnaTutorial, tutorialFatto, VELOCITA, velocitaScelta } from './opzioni';
import { BERSAGLI, disegnaGuida, PASSI, prossimoPasso, testoPasso, type Passo } from './guida';
import * as P from './pezzi';
import { rilascio } from './rilascio';
import { adatta } from './scala';

const ULTIMI = 10;
const TANTE = 2; // oltre, le spiegazioni vanno su due colonne
const SOGLIA = 9; // pixel di spostamento oltre i quali il tocco diventa trascinamento

type Fonte = { da: 'vendita' | 'mano' | 'campo'; i: number } | { da: 'magia' | 'potere' | 'eroe' | 'oste' };

type Sopra = 'niente' | 'carta' | 'scelta' | 'scontro' | 'menu' | 'fine' | 'guida';

export interface Uscite {
  /** Torna alla pagina iniziale. `chiudiPartita`: non c'è più nulla da riprendere. */
  menu(chiudiPartita?: boolean): void;
  ancora(): void;
}

export interface Ripresa {
  /** Secondi rimasti nel turno, per una partita ripresa. */
  restano?: number;
  /** Il tavolo dice all'esterno quanti secondi restano, per salvarli. */
  orologio?: (leggi: () => { turno: number; restano: number }) => void;
  /** Falso se la partita è andata avanti in un'altra finestra. */
  attuale?: () => boolean;
}

/** Il tavolo disegnato, ricomposto dai suoi pezzi (strumenti/fondo-tavolo.py). */
const fondo = (): string => {
  const pezzo = (classe: string, nome: string) => `<i class="${classe}" style="background-image:url(${immagine(`tavolo/${nome}`)})"></i>`;
  const fascia = (f: 'alto' | 'basso') =>
    `<div class="fascia di-${f}">${['riempi-sx', 'riempi-dx'].map((c) => pezzo(c, `${f}-riempi`)).join('')}${['sx', 'dx', 'centro'].map((c) => pezzo(c, `${f}-${c}`)).join('')}</div>`;
  return `<div class="fondo" aria-hidden="true">${pezzo('mezzo', 'mezzo')}${pezzo('muro-sx', 'muro-sx')}${pezzo('muro-dx', 'muro-dx')}${fascia('alto')}${fascia('basso')}</div>`;
};

export function apriTavolo(radice: HTMLElement, posto: Posto, uscite: Uscite, ripresa: Ripresa = {}): () => void {
  /** Partita con gli amici: decide il server, e il tempo non si ferma. */
  const online = posto.online;
  /** Il mio posto: 0 contro il computer, online quello che mi ha dato il server. */
  const IO = posto.vista().io.indice;
  radice.innerHTML = `
    <div class="palco viola">
      ${fondo()}
      <aside class="classifica" aria-label="Classifica"></aside>
      <div class="gioco">
        <div class="riga banco">
          <div class="lato-oste sx"><button class="vessillo" data-azione="potenzia"></button></div>
          <div class="nicchia"><div class="oste" data-presa="oste">${P.incorniciato('Il Lanternone', 'il-lanternone')}</div><span class="taverna"></span></div>
          <div class="lato-oste dx">
            <button class="vessillo" data-azione="ricambia"></button>
            <button class="vessillo" data-azione="congela"></button>
          </div>
          <div class="zona-vendi" style="--vassoio:url(${immagine('tavolo/zona-vendi')})"><b>Vendi</b><span>+1 moneta</span></div>
        </div>
        <div class="riga vendita"></div>
        <div class="riga campo"></div>
        <div class="riga basso">
          <div class="mio-eroe" data-presa="eroe"></div>
          <button class="tondo potere" data-presa="potere" style="${stileTasto('potere')}"></button>
          <div class="mano"></div>
        </div>
      </div>
      <aside class="destra-tavolo">
        <button class="esci" data-azione="pausa" aria-haspopup="dialog" style="--disegno:url(${immagine('tavolo/tasto-menu')})">Menu</button>
        <div class="tempo" role="timer" style="--disegno:url(${immagine('tavolo/quadrante-tempo')})"><b></b><span></span></div>
        <button class="fine" data-azione="fine" style="--disegno:url(${immagine('tavolo/tasto-fine-turno')})">Fine turno</button>
        <div class="monete"></div>
      </aside>
      <div class="sollevata" hidden></div>
      <div class="arena" hidden></div>
      <div class="miccia" hidden></div>
      <div class="inserisci" hidden></div>
      <div class="scintille" aria-hidden="true"></div>
      <p class="avviso" role="status"></p>
      <div class="velo" hidden></div>
    </div>`;

  const q = <T extends HTMLElement = HTMLElement>(s: string) => radice.querySelector<T>(s)!;
  const palco = q('.palco');
  const velo = q('.velo');
  let v: Vista = posto.vista();
  let mosse: Mossa[] = posto.mosse();
  let scala = 1;
  /** Cosa copre il tavolo adesso. */
  let sopra: Sopra = 'niente';
  /** Cosa c'era sotto il menu. */
  let sotto = 'niente' as Sopra;
  /** Lo scontro in corso, se c'è. */
  let regia: Regia | null = null;
  let sceltaNascosta = false;
  let apertaDa = 0;
  /** Potere che aspetta un bersaglio. */
  let mira = false;
  let lampi = new Set<number>();

  const scritti = new Map<Element, string>();
  const metti = (el: Element, html: string) => {
    if (scritti.get(el) !== html) {
      el.innerHTML = html;
      scritti.set(el, html);
    }
  };

  // ——— Misure: il disegno parte da 740x360 e si ingrandisce in proporzione ———
  const smettiDiMisurare = adatta(radice, palco, (s) => (scala = s));

  /** Da coordinate dello schermo a coordinate del disegno. */
  const rett = (el: Element) => {
    const b = palco.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: (r.left - b.left) / scala, y: (r.top - b.top) / scala, l: r.width / scala, a: r.height / scala };
  };

  // ——— Effetti ———
  const fx = effetti(q('.scintille'), effettiRidotti);
  const centro = (el: Element | null | undefined): Punto => {
    if (!el) return { x: 370, y: 180 };
    const r = rett(el);
    return { x: r.x + r.l / 2, y: r.y + r.a / 2 };
  };
  /** Un piccolo movimento di un pezzo del tavolo; con gli effetti ridotti non si muove nulla. */
  const muovi = (el: Element | null | undefined, fotogrammi: Keyframe[], ms: number, ritardo = 0) => {
    if (!effettiRidotti()) el?.animate(fotogrammi, { duration: ms, delay: ritardo, easing: 'ease-out', fill: 'backwards' });
  };

  // ——— Le carte: effetto e suono propri ———
  let scena: ScenaAperta | null = null;
  let attese: number[] = [];
  /** Fa qualcosa fra un momento; uscendo dal tavolo o passando allo scontro si annulla. */
  const poi = (ms: number, fa: () => void) => attese.push(window.setTimeout(fa, ms));
  const lasciaPerdere = () => {
    attese.forEach(clearTimeout);
    attese = [];
    scena?.chiudi();
  };
  const diCarta = (punto: Punto, nome: string, momento: Exclude<Momento, 'scena'>, volume = 1) => {
    effettoCarta(q('.scintille'), punto, nome, momento, { ridotti: effettiRidotti() });
    suonaCarta(nome, momento, volume);
  };
  const pezzoInCampo = (id: number) => radice.querySelector(`.campo [data-id="${id}"]`);

  /** Le creature potenziate: si vede da quale carta arriva il bonus. `giocata` è quella appena scesa. */
  function potenziamenti(eventi: Evento[], giocata?: { id: number; carta: string }) {
    const perFonte = new Map<string, number[]>();
    for (const e of eventi) if (e.tipo === 'potenziata' && e.g === IO) perFonte.set(e.fonte, [...(perFonte.get(e.fonte) ?? []), e.id]);
    // Gli arrivi senza bonus (monete, magie in mano) mostrano comunque l'abilità.
    if (giocata && !perFonte.has(giocata.carta) && eventi.some((e) => (e.tipo === 'monete' || e.tipo === 'riceve') && e.g === IO)) perFonte.set(giocata.carta, []);
    let giro = 0;
    for (const [fonte, ids] of perFonte) {
      const bersagli = [...new Set(ids)];
      if (SCHEDE[fonte]) {
        const chi = giocata?.carta === fonte ? giocata.id : v.io.campo.find((c) => c.carta === fonte)?.id;
        const da = centro(chi === undefined ? null : pezzoInCampo(chi));
        poi((giocata ? 320 : 120) + giro * 220, () => {
          diCarta(da, fonte, 'abilita');
          for (const id of bersagli) if (id !== chi) voloCarta(q('.scintille'), da, centro(pezzoInCampo(id)), fonte, { ridotti: effettiRidotti() });
        });
      } else if (SCHEDE_MAGIE[fonte] || SCHEDE_POTERI[fonte])
        bersagli.forEach((id, i) => poi(260 + i * 90, () => effettoCarta(q('.scintille'), centro(pezzoInCampo(id)), fonte, 'abilita', { ridotti: effettiRidotti() })));
      giro++;
    }
  }

  // ——— Avvisi ———
  let timerAvviso = 0;
  const avvisa = (testo: string) => {
    const el = q('.avviso');
    el.textContent = testo;
    el.classList.add('su');
    clearTimeout(timerAvviso);
    timerAvviso = window.setTimeout(() => el.classList.remove('su'), 2200);
  };

  /** Il tavolo si può toccare: niente sopra, oppure una scelta nascosta per guardare il campo. */
  const libero = () => sopra === 'niente' || (sopra === 'scelta' && sceltaNascosta);

  // ——— Disegno ———
  const puo = (tipo: Mossa['tipo'], altro: (m: any) => boolean = () => true) => mosse.some((m) => m.tipo === tipo && altro(m));
  const nomeGiocatore = (i: number) => (i === IO ? 'Tu' : v.giocatori[i]!.nome);

  function disegnaClassifica() {
    const ordine = [...v.giocatori].sort(
      (a, b) => Number(b.vivo) - Number(a.vivo) || (a.vivo ? b.salute + b.armatura - a.salute - a.armatura : a.piazzamento! - b.piazzamento!),
    );
    metti(
      q('.classifica'),
      ordine
        .map((g) => {
          const prossimo = v.avversario?.avversario === g.indice;
          const assente = !!online?.assenti().includes(g.indice);
          return `<button class="avversario${assente ? ' assente' : ''}${prossimo ? ' prossimo' : ''}${g.indice === IO ? ' io' : ''}${g.vivo ? '' : ' fuori'}" data-giocatore="${g.indice}" aria-label="${g.nome}${prossimo ? ', prossimo avversario' : ''}${assente ? ', non collegato' : ''}">
            ${P.ritrattoTondo(g.nome, P.slugEroe(g.eroe))}<img class="cornice" src="${immagine(`tavolo/cornice-${prossimo ? 'prossimo' : 'classifica'}`)}" alt=""></button>`;
        })
        .join(''),
    );
  }

  /** Dove stanno adesso le carte in vendita, per posto e nome. */
  const postiVendita = () =>
    new Map([...radice.querySelectorAll<HTMLElement>('.vendita .pezzo')].map((p) => [`${p.dataset.i ?? 'magia'} ${p.dataset.n}`, rett(p).x]));

  /** Comprata una carta, le altre tornano al centro scivolando. Con carte nuove (ricambio, turno) no. */
  function riallinea(prima: Map<string, number>) {
    const pezzi = [...radice.querySelectorAll<HTMLElement>('.vendita .pezzo')];
    const chiave = (p: HTMLElement) => `${p.dataset.i ?? 'magia'} ${p.dataset.n}`;
    if (effettiRidotti() || pezzi.some((p) => !prima.has(chiave(p)))) return;
    for (const p of pezzi) {
      const da = prima.get(chiave(p))! - rett(p).x;
      if (Math.abs(da) > 1) p.animate([{ translate: `${da}px 0` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.25,1)' });
    }
  }

  function disegna() {
    v = posto.vista();
    mosse = posto.mosse();
    const io = v.io;
    disegnaClassifica();

    metti(q('.taverna'), stendardo(io.livello));
    // Gli stendardi non hanno scritte: il nome del tasto si legge con gli strumenti di accessibilità.
    const tasto = (azione: 'potenzia' | 'ricambia' | 'congela', nome: string, costo?: number) => {
      const el = q<HTMLButtonElement>(`[data-azione=${azione}]`);
      metti(el, stendardoLocanda(azione, costo));
      el.setAttribute('aria-label', costo === undefined ? nome : `${nome}, costo ${costo}`);
      el.disabled = !puo(azione);
      return el;
    };
    if (io.livello >= 6) tasto('potenzia', 'Taverna al massimo');
    else tasto('potenzia', 'Potenzia', io.costoPotenzia);
    tasto('ricambia', 'Ricambia', COSTO_RICAMBIO);
    tasto('congela', io.congelata ? 'Scongela' : 'Congela', 0).classList.toggle('premuto', io.congelata);

    const vendita = q('.vendita');
    vendita.classList.toggle('gelata', io.congelata);
    const prima = postiVendita();
    metti(
      vendita,
      io.taverna
        .map((n, i) =>
          n
            ? `<div class="pezzo${puo('compra', (m) => m.posto === i) ? ' attivo' : ''}" data-presa="vendita" data-i="${i}" data-n="${n}">${P.creatura(P.stampata(n))}</div>`
            : '',
        )
        .join('') +
        (io.magia
          ? `<div class="pezzo incanto${puo('compraMagia') ? ' attivo' : ''}" data-presa="magia" data-n="${io.magia}">${P.magia(io.magia)}</div>`
          : ''),
    );
    riallinea(prima);

    metti(
      q('.campo'),
      io.campo
        .map((c, i) => {
          const bersaglio = mira && puo('potere', (m) => m.bersaglio === i);
          return `<div class="pezzo${bersaglio ? ' bersaglio' : ''}${lampi.has(c.id) ? ' lampo' : ''}" data-presa="campo" data-i="${i}" data-id="${c.id}">${P.creatura(c)}</div>`;
        })
        .join('') || '<p class="invito">Trascina qui le creature dalla mano</p>',
    );

    q('.basso').style.setProperty('--carte', String(io.mano.length));
    metti(
      q('.mano'),
      io.mano
        .map((c, i) => {
          const usabile = c.tipo === 'creatura' ? puo('gioca', (m) => m.mano === i) : puo('lancia', (m) => m.mano === i);
          return `<div class="pezzo${usabile ? ' attivo' : ''}" data-presa="mano" data-i="${i}">${P.inMano(c.tipo === 'creatura' ? P.cartaCreatura(c.creatura) : P.cartaMagia(c.nome))}</div>`;
        })
        .join(''),
    );

    metti(q('.mio-eroe'), P.eroe(io.eroe, Math.max(0, io.salute), io.armatura));
    const e = P.DEF_EROI.get(io.eroe)!;
    const potere = q<HTMLButtonElement>('.potere');
    potere.setAttribute('aria-label', `Potere dell'eroe: ${e.potere}`);
    const passivo = e.costo === null;
    // Con l'icona la scritta «Potere» non serve; resta «Usato».
    const icona = P.iconaPotere(io.eroe);
    const scritta = passivo ? 'Passivo' : io.potereUsato ? 'Usato' : icona ? '' : 'Potere';
    metti(potere, `<span>${scritta}</span>${icona}${passivo ? '' : simbolo('moneta', e.costo!, 'alto-destra')}`);
    potere.classList.toggle('con-icona', !!icona);
    potere.classList.toggle('spento', !passivo && !puo('potere'));
    potere.classList.toggle('attivo', puo('potere'));
    potere.classList.toggle('mira', mira);

    metti(q('.monete'), `${simbolo('moneta', io.monete)}<span>monete</span>`);
    q('.tempo span').textContent = `Turno ${v.turno}`;
    const fine = q<HTMLButtonElement>('[data-azione=fine]');
    fine.disabled = !puo('finito');
    if (online) fine.textContent = io.finito && io.vivo && !v.finita ? `Aspetto ${online.mancano()}` : 'Fine turno';
    lampi = new Set();

    if (io.scelta && (sopra === 'niente' || sopra === 'scelta')) mostraScelta();
    else if (!io.scelta && sopra === 'scelta') chiudiVelo();
    programmaGuida();
  }

  // ——— Il tutorial: un passo per volta, dopo una mossa o all'inizio di un turno; il tempo è fermo ———
  // Online il tempo non si può fermare: niente tutorial.
  let guidaPronta = !online;
  let passo: Passo | null = null;
  let timerGuida = 0;
  function programmaGuida(attesa = 700) {
    clearTimeout(timerGuida);
    if (guidaPronta && !tutorialFatto()) timerGuida = window.setTimeout(mostraGuida, attesa);
  }
  function mostraGuida() {
    if (!guidaPronta || tutorialFatto() || regia || v.finita || !v.io.vivo) return;
    // Aspetta che il tavolo sia sgombro: niente sopra, nessun trascinamento, nessuna scena di carta.
    if (sopra !== 'niente' || presa || mira || alzata !== null || scena?.aperta() || fermo()) return programmaGuida();
    const io = v.io;
    const e = P.DEF_EROI.get(io.eroe)!;
    passo = prossimoPasso(
      { turno: v.turno, inMano: io.mano.length, inCampo: io.campo.length, passivo: e.costo === null, puo: (m) => puo(m) },
      passiVisti(),
    );
    if (!passo) return;
    const zone = [...radice.querySelectorAll(BERSAGLI[passo])].map(rett);
    // Della mano si illumina solo la prima carta, e solo la parte che si vede.
    if (passo === 'gioca' || passo === 'compra') zone.splice(1);
    if (!zone.length) return;
    const W = palco.clientWidth;
    const H = palco.clientHeight;
    for (const z of zone) z.a = Math.min(z.a, H - 2 - z.y);
    const [titolo, testo] = testoPasso(passo, { nome: e.potere, testo: e.testo, passivo: e.costo === null });
    guidaPronta = false;
    apertaDa = performance.now();
    copri('guida', disegnaGuida(W, H, zone, titolo, testo, bottone), 'guida');
  }
  const guidaDinuovo = () => (guidaPronta = !online);
  function chiudiGuida(salta: boolean) {
    if (passo) segnaTutorial(passo);
    if (salta || PASSI.every((p) => passiVisti().includes(p))) segnaTutorial('fatto');
    passo = null;
    chiudiVelo();
    ultimo = performance.now();
  }

  const riquadro = (html: string) => `<div class="spiega${html.split('<p>').length - 1 > TANTE ? ' tante' : ''}" style="${P.stileTarga}">${html}</div>`;

  // ——— La carta sollevata dalla mano: grande, con le parole chiave; da lì si può anche trascinare ———
  let alzata: number | null = null;
  function abbassa() {
    if (alzata === null) return;
    alzata = null;
    const el = q('.sollevata');
    el.hidden = true;
    el.innerHTML = '';
  }
  function alza(i: number) {
    const c = v.io.mano[i];
    const pezzo = radice.querySelector(`.mano [data-i="${i}"]`);
    if (!c || !pezzo || !libero()) return;
    alzata = i;
    const el = q('.sollevata');
    const riquadri = c.tipo === 'creatura' ? P.spiegazioni(P.testoCreatura(c.creatura), c.creatura) : P.spiegazioni(P.DEF_MAGIE.get(c.nome)!.testo);
    el.innerHTML = `<div class="grande${pezzo.classList.contains('attivo') ? ' attivo' : ''}" data-presa="mano" data-i="${i}">${
      c.tipo === 'creatura' ? P.cartaCreatura(c.creatura) : P.cartaMagia(c.nome)
    }</div>${riquadri ? riquadro(riquadri) : ''}`;
    el.hidden = false;
    // Sopra la sua carta della mano, senza uscire dallo schermo; le spiegazioni dalla parte dove c'è posto.
    const grande = el.querySelector<HTMLElement>('.grande')!;
    const largo = palco.clientWidth;
    const w = grande.offsetWidth;
    let x = Math.max(4, Math.min(largo - w - 4, centro(pezzo).x - w / 2));
    const spiega = el.querySelector<HTMLElement>('.spiega');
    if (spiega) {
      const s = spiega.offsetWidth + 8;
      // Se non c'è posto né a sinistra né a destra, è la carta a spostarsi.
      if (x - s < 4 && x + w + s > largo - 4) x = largo - w - 4;
      spiega.style.left = `${x - s >= 4 ? x - s : x + w + 8}px`;
    }
    grande.style.left = `${x}px`;
  }

  // ——— Ciò che copre il tavolo ———
  function copri(tipo: typeof sopra, html: string, classe = '') {
    abbassa();
    sopra = tipo;
    velo.className = `velo ${classe}`;
    velo.innerHTML = html;
    velo.hidden = false;
  }
  function chiudiVelo() {
    sopra = regia ? 'scontro' : 'niente';
    velo.hidden = true;
    velo.innerHTML = '';
    if (!regia && v.io.scelta) mostraScelta();
  }

  const bottone = (azione: string, testo: string) => `<button class="tasto" data-azione="${azione}" style="${stileTasto('menu')}">${testo}</button>`;

  function mostraScelta() {
    const s = v.io.scelta!;
    const titolo = s.tipo === 'ricompensa' ? 'Premio della dorata: scegline una' : 'Lanterna dei Desideri: scegline una';
    if (sceltaNascosta) {
      copri('scelta', bottone('mostra', 'Mostra la scelta'), 'nascosta');
      return;
    }
    copri(
      'scelta',
      `<h2>${titolo}</h2><div class="offerte">${s.opzioni
        .map((n, i) => `<button class="offerta" data-scegli="${i}" aria-label="Scegli ${n}">${P.cartaCreatura(P.stampata(n))}</button>`)
        .join('')}</div>${bottone('nascondi', 'Nascondi')}`,
    );
  }

  function mostraCarta(html: string, riquadri: string) {
    if (!libero()) return;
    apertaDa = performance.now();
    copri('carta', `${html}${riquadri ? riquadro(riquadri) : ''}<p class="chiudi">Tocca per chiudere</p>`, 'esame');
  }

  function esamina(f: Fonte) {
    const io = v.io;
    const creatura = (c: Creatura) => mostraCarta(P.cartaCreatura(c), P.spiegazioni(P.testoCreatura(c), c));
    const incanto = (n: string) => mostraCarta(P.cartaMagia(n), P.spiegazioni(P.DEF_MAGIE.get(n)!.testo));
    if (f.da === 'vendita' && io.taverna[f.i]) creatura(P.stampata(io.taverna[f.i]!));
    else if (f.da === 'campo' && io.campo[f.i]) creatura(io.campo[f.i]!);
    else if (f.da === 'mano') alza(f.i);
    else if (f.da === 'magia' && io.magia) incanto(io.magia);
    else if (f.da === 'eroe' || f.da === 'potere') {
      const e = P.DEF_EROI.get(io.eroe)!;
      mostraCarta(P.cartaEroe(io.eroe), P.spiegazioni(e.testo));
    } else if (f.da === 'oste')
      mostraCarta(
        `<div class="scheda"><h2>Il Lanternone</h2><p>L'oste della taverna.</p><p>La tua taverna è al livello <b>${io.livello}</b>.</p></div>`,
        '<p><b>Potenzia</b>: sale di livello e offre creature più forti.</p><p><b>Ricambia</b>: cambia le carte in vendita.</p><p><b>Congela</b>: le tiene per il turno dopo.</p>',
      );
  }

  function esaminaGiocatore(i: number) {
    const g = v.giocatori[i]!;
    const prossimo = v.avversario?.avversario === i;
    mostraCarta(
      `<div class="scheda">${P.eroe(g.eroe, g.salute, g.armatura)}<h2>${g.nome}${i === IO ? ' (tu)' : ''}</h2>
        <p>Salute ${g.salute} · Armatura ${g.armatura} · Taverna ${g.livello}</p>
        ${g.vivo ? (prossimo ? `<p class="rosso">Il tuo prossimo avversario${v.avversario!.fantasma ? ' (fantasma)' : ''}</p>` : '') : `<p>Eliminato: ${g.piazzamento}° posto</p>`}</div>`,
      `<p class="potere-di-eroe">${P.iconaPotere(g.eroe)}<b>${P.DEF_EROI.get(g.eroe)!.potere}</b>: ${P.DEF_EROI.get(g.eroe)!.testo}</p>`,
    );
  }

  // ——— Mosse ———
  /** Fa qualcosa sulla partita; se non si può, lo dice e si ferma. */
  function prudente<T>(azione: () => T): T | undefined {
    if (ripresa.attuale && !ripresa.attuale()) {
      blocca('La partita è andata avanti in un’altra finestra.', 'Chiudi questa e continua dall’altra, oppure riaprila da «Gioca».');
      return undefined;
    }
    try {
      return azione();
    } catch (errore) {
      console.error(errore);
      blocca('Qualcosa è andato storto.', 'Torna alla pagina iniziale e riapri la partita da «Gioca».');
      return undefined;
    }
  }

  function blocca(titolo: string, testo: string) {
    regia?.chiudi();
    regia = null;
    lasciaPerdere();
    clearTimeout(cronaca);
    annullaTrascinamento();
    copri('menu', `<div class="scheda larga"><h2>${titolo}</h2><p>${testo}</p><div class="fila">${bottone('menu', 'Menu')}</div></div>`);
    palco.classList.add('bloccato');
  }

  /** Da dove parte ciò che la mossa sposta: va letto prima di ridisegnare il tavolo. */
  function origine(mossa: Mossa): { punto: Punto; html: string } {
    const el =
      mossa.tipo === 'compra'
        ? radice.querySelector(`.vendita [data-i="${mossa.posto}"]`)
        : mossa.tipo === 'compraMagia'
          ? radice.querySelector('.vendita [data-presa=magia]')
          : mossa.tipo === 'vendi'
            ? radice.querySelectorAll('.campo .pezzo')[mossa.posto]
            : mossa.tipo === 'lancia' || mossa.tipo === 'gioca'
              ? radice.querySelectorAll('.mano .pezzo')[mossa.mano]
              : null;
    return { punto: centro(el), html: el?.querySelector('.pedina, .carta')?.outerHTML ?? '' };
  }

  /** Suoni ed effetti di una mossa già fatta: non cambiano nulla della partita. */
  function festeggia(mossa: Mossa, eventi: Evento[], da: { punto: Punto; html: string }) {
    const io = v.io;
    const borsa = centro(q('.monete .simbolo'));
    const pezzi = [...radice.querySelectorAll<HTMLElement>('.campo .pezzo')];
    const vendita = rett(q('.vendita'));
    const inMezzo = { x: centro(q('.campo')).x, y: centro(q('.campo')).y - 50 };
    switch (mossa.tipo) {
      case 'compra':
      case 'compraMagia': {
        suona('compra');
        const arrivo = [...radice.querySelectorAll('.mano .pezzo')].at(-1);
        fx.monete(borsa, da.punto, mossa.tipo === 'compra' ? 3 : 1);
        fx.volo(da.html, da.punto, centro(arrivo), 360, 0, 'volo pezzo-in-volo');
        muovi(arrivo?.firstElementChild, [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], 420);
        break;
      }
      case 'vendi':
        suona('vendi');
        fx.volo(da.html, da.punto, centro(q('.oste')), 340, 0, 'volo pezzo-in-volo');
        fx.onda(da.punto, 'oro');
        fx.monete(da.punto, borsa);
        break;
      case 'potenzia': {
        suona('potenzia');
        const oste = centro(q('.oste'));
        fx.raggi(oste, 1000);
        fx.onda(oste, 'oro', 700);
        fx.scintille(oste, 'oro', 14, 60);
        fx.striscione({ x: oste.x, y: oste.y + 62 }, `Taverna livello ${io.livello}`);
        muovi(q('.taverna .stendardo'), [{ scale: '2.2' }, { scale: '1' }], 450);
        break;
      }
      case 'ricambia':
        suona('ricambia');
        [...radice.querySelectorAll('.vendita .pezzo')].forEach((p, i) =>
          muovi(p.firstElementChild, [{ transform: 'rotateY(90deg) translateY(-8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260, i * 45),
        );
        fx.scintille(centro(q('.vendita')), 'magia', 8, 90);
        break;
      case 'congela':
        suona(io.congelata ? 'congela' : 'scongela');
        fx.velo(vendita.x, vendita.y, vendita.l, vendita.a, io.congelata ? 'ghiaccio' : 'oro');
        fx.pioggia(vendita.x, vendita.y, vendita.l, vendita.a, 'ghiaccio', io.congelata ? 26 : 8);
        break;
      case 'sposta':
        suona('tocco');
        break;
      case 'gioca': {
        const e = eventi.find((x) => x.tipo === 'gioca' && x.g === IO);
        if (e?.tipo !== 'gioca') break;
        const pezzo = radice.querySelector(`.campo [data-id="${e.id}"]`) ?? pezzi[mossa.posto];
        const p = centro(pezzo);
        suona('gioca');
        muovi(pezzo?.firstElementChild, [{ transform: 'translateY(-12px) scale(1.3)' }, { transform: 'translateY(2px) scale(.96)', offset: 0.7 }, { transform: 'none' }], 280);
        fx.onda({ x: p.x, y: p.y + 30 }, 'terra');
        fx.scintille({ x: p.x, y: p.y + 34 }, 'terra', 8, 40);
        diCarta(p, e.carta, 'ingresso');
        if (SCENE[e.carta]) {
          scena = scenaCarta(palco, e.carta, { ridotti: effettiRidotti() });
          suonaCarta(e.carta, 'scena');
        }
        potenziamenti(eventi, e);
        if (e.dorata) {
          suona('dorata');
          fx.raggi(p);
          fx.scintille(p, 'oro', 18, 80);
          fx.striscione(inMezzo, 'Dorata in campo!');
        }
        break;
      }
      case 'lancia': {
        const e = eventi.find((x) => x.tipo === 'lancia' && x.g === IO);
        const bersaglio = mossa.bersaglio === undefined ? null : pezzi[mossa.bersaglio];
        const p = bersaglio ? centro(bersaglio) : centro(q('.campo'));
        fx.volo('<i></i>', da.punto, p, 260, 0, 'volo scia');
        fx.onda(p, 'magia', 750);
        fx.scintille(p, 'magia', 8, 70);
        if (e?.tipo === 'lancia') {
          diCarta(p, e.magia, 'abilita');
          fx.striscione(inMezzo, e.magia, 'magia', 1000);
        }
        break;
      }
      case 'potere': {
        const p = mossa.bersaglio === undefined ? centro(q('.potere')) : centro(pezzi[mossa.bersaglio]);
        fx.volo('<i></i>', centro(q('.potere')), p, 260, 0, 'volo scia');
        fx.onda(centro(q('.potere')), 'magia');
        fx.onda(p, 'magia', 700);
        diCarta(p, P.DEF_EROI.get(io.eroe)!.potere, 'abilita');
        break;
      }
      case 'scegli':
        suona('evoca');
        fx.scintille(centro([...radice.querySelectorAll('.mano .pezzo')].at(-1)), 'oro', 12, 40);
        break;
    }
    if (mossa.tipo !== 'gioca') potenziamenti(eventi);
    if (eventi.some((e) => e.tipo === 'armatura' && e.g === IO)) diCarta(centro(q('.mio-eroe')), 'Pentole addosso', 'abilita');
    if (eventi.some((e) => e.tipo === 'potenziata')) {
      suona('potenziata', 0.5);
      for (const e of eventi) if (e.tipo === 'potenziata') fx.scintille(centro(radice.querySelector(`.campo [data-id="${e.id}"]`)), 'verde', 6, 34);
    }
    if (mossa.tipo !== 'vendi' && eventi.some((e) => e.tipo === 'monete' && e.g === IO)) suona('monete');
    const tripla = eventi.find((e) => e.tipo === 'dorata');
    if (tripla?.tipo === 'dorata') {
      suona('tripla');
      const oro = [...radice.querySelectorAll('.mano .pezzo')].at(-1);
      const p = centro(oro);
      for (const [i, x] of [vendita.x + 40, inMezzo.x, vendita.x + vendita.l - 40].entries()) fx.volo('<i></i>', { x, y: inMezzo.y }, p, 420, i * 60, 'volo scia');
      fx.raggi(p);
      fx.scintille(p, 'oro', 18, 70);
      fx.striscione(inMezzo, 'Tripla!');
      muovi(oro?.firstElementChild, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.7 }, { transform: 'none' }], 500, 380);
    }
  }

  /** La mossa mandata al server che aspetta risposta. */
  let attesa: { n: number; mossa: Mossa; da: ReturnType<typeof origine>; timer: number } | null = null;
  const smettiDiAspettare = () => {
    if (attesa) clearTimeout(attesa.timer);
    attesa = null;
    palco.classList.remove('aspetta');
  };

  function fai(mossa: Mossa) {
    const prima = v;
    const da = origine(mossa);
    abbassa();
    if (online) {
      if (attesa) return;
      const timer = window.setTimeout(() => {
        smettiDiAspettare();
        avvisa('Il server non risponde: mi ricollego.');
        online.ricollega();
      }, 6000);
      attesa = { n: online.invia(mossa), mossa, da, timer };
      palco.classList.add('aspetta');
      return;
    }
    const eventi = prudente(() => posto.muovi(mossa));
    if (!eventi) return;
    dopoMossa(mossa, prima, da, eventi);
  }

  function dopoMossa(mossa: Mossa, prima: Vista, da: ReturnType<typeof origine>, eventi: Evento[]) {
    const nuova = posto.vista();
    const turnoNuovo = nuova.turno !== prima.turno || nuova.finita;
    let arrivo: number | null = null;
    for (const e of eventi) {
      if (turnoNuovo) break;
      if (e.tipo === 'dorata') avvisa(`Tripla! ${e.carta} è diventata dorata: è nella tua mano.`);
      else if (e.tipo === 'perde') avvisa(`Mano piena: ${e.carta} è persa.`);
      else if (e.tipo === 'monete' && e.g === IO) avvisa(`+${e.quante} monete`);
      else if (e.tipo === 'armatura' && e.g === IO) avvisa(`+${e.quanta} armatura`);
      else if (e.tipo === 'potenziata') lampi.add(e.id);
      else if (e.tipo === 'gioca' && e.g === IO && P.testoCreatura(P.stampata(e.carta)).startsWith('Arrivo')) arrivo = e.id;
    }
    if (turnoNuovo) return chiudiTurno(prima, eventi);
    guidaDinuovo();
    disegna();
    festeggia(mossa, eventi, da);
    const pezzo = arrivo === null ? null : radice.querySelector<HTMLElement>(`.campo [data-id="${arrivo}"]`);
    if (pezzo) mostraArrivo(pezzo);
  }

  /** Gli effetti di «Fine turno» si vedono sul tavolo, per un attimo, prima dello scontro. Un tocco li salta. */
  let contoInSospeso = false;
  function chiudiTurno(prima: Vista, eventi: Evento[]) {
    lasciaPerdere();
    abbassa();
    contoInSospeso = v.io.eroe === 'nebbia' && eventi.some((e) => e.tipo === 'dannoEroe' && e.g === IO);
    if (!eventi.some((e) => e.tipo === 'potenziata' && e.g === IO)) return combattimento(prima, eventi);
    annullaTrascinamento();
    mira = false;
    velo.hidden = true;
    sopra = 'scontro';
    const tenda = document.createElement('button');
    tenda.className = 'salta-fine-turno';
    tenda.setAttribute('aria-label', 'Salta gli effetti di fine turno');
    palco.append(tenda);
    potenziamenti(eventi);
    const avanti = () => {
      tenda.remove();
      lasciaPerdere();
      combattimento(prima, eventi);
    };
    tenda.addEventListener('click', avanti);
    poi(1150 / velocita, avanti);
  }

  function prova(mossa: Mossa | undefined, perche: string) {
    if (mossa) fai(mossa);
    else if (perche) {
      suona('no');
      avvisa(perche);
    }
  }
  const trova = <T extends Mossa['tipo']>(tipo: T, filtro: (m: Extract<Mossa, { tipo: T }>) => boolean = () => true) =>
    mosse.find((m): m is Extract<Mossa, { tipo: T }> => m.tipo === tipo && filtro(m as Extract<Mossa, { tipo: T }>));

  /** Quanto resta lo stendardo, a velocità ×1. */
  const DURATA_SCONTRO = 1300;
  const DURATA_RITORNO = 1150;

  // ——— Fine turno: lo scontro animato ———
  preparaStendardo();
  let velocita = velocitaScelta();

  function combattimento(prima: Vista, eventi: Evento[]) {
    annullaTrascinamento();
    abbassa();
    mira = false;
    sceltaNascosta = false;
    velo.hidden = true;
    const scontro = eventi
      .flatMap((e) => (e.tipo === 'scontro' ? [e.scontro] : []))
      .find((s: Scontro) => s.giocatori.includes(IO) && (!s.fantasma || s.giocatori[0] === IO));
    if (!scontro) return dopoLoScontro();
    const mio = scontro.giocatori[0] === IO ? 0 : 1;
    const altro = scontro.giocatori[mio === 0 ? 1 : 0];
    // I valori di prima dello scontro: in basso io, in alto l'avversario.
    const inScena = (i: number) => {
      const g = prima.giocatori[i]!;
      return { id: g.eroe, nome: g.nome, salute: g.salute, armatura: g.armatura, livello: g.livello };
    };
    const perde = scontro.vincitore === null ? null : scontro.giocatori[1 - scontro.vincitore]!;
    const colpo = eventi.find((e) => e.tipo === 'dannoEroe' && e.g === perde);
    const arena = q('.arena');
    sopra = 'scontro';
    arena.hidden = false;
    palco.classList.add('in-scontro');
    annuncia(palco, 'Scontro!', DURATA_SCONTRO / velocita, effettiRidotti());
    q('.avviso').classList.remove('su');
    const avversario = inScena(altro);
    if (scontro.fantasma) {
      avversario.nome = `Fantasma di ${avversario.nome}`;
      avversario.salute = Math.max(0, avversario.salute);
    }
    regia = animaScontro(arena, {
      scontro,
      mio,
      io: inScena(IO),
      avversario,
      dopo:
        colpo && colpo.tipo === 'dannoEroe'
          ? { salute: colpo.salute, armatura: colpo.armatura, eliminato: eventi.some((e) => e.tipo === 'eliminato' && e.g === perde) }
          : null,
      velocita: () => velocita,
      ridotti: effettiRidotti,
      fermo: () => fermo() || sopra === 'menu',
      colpito: () => {
        v = posto.vista();
        disegnaClassifica();
      },
      annuncia: (testo) => annuncia(palco, testo, DURATA_RITORNO / velocita, effettiRidotti()),
      finito: dopoLoScontro,
    });
  }

  function dopoLoScontro() {
    regia?.chiudi();
    regia = null;
    const arena = q('.arena');
    arena.hidden = true;
    arena.innerHTML = '';
    palco.classList.remove('in-scontro');
    velo.hidden = true;
    sopra = 'niente';
    nuovoTempo();
    guidaDinuovo();
    online?.visto();
    // Online la vista è già quella del turno nuovo.
    disegna();
    preparaCarte([...v.io.campo.map((c) => c.carta), ...v.io.taverna.flatMap((n) => n ?? [])]);
    if (contoInSospeso && v.io.vivo) diCarta(centro(q('.mio-eroe')), 'Conto in sospeso', 'abilita');
    contoInSospeso = false;
    if (v.finita || !v.io.vivo) risultato();
    ricevi();
  }

  // ——— Gli aggiornamenti dal server ———
  function ricevi() {
    // Durante lo scontro aspettano: si leggono quando è finito.
    while (online && !regia && sopra !== 'scontro') {
      const prima = v;
      const p = online.prossimo();
      if (!p) return;
      gestisci(prima, p);
    }
  }

  function gestisci(prima: Vista, p: Pacchetto) {
    if (p.tipo === 'no') {
      if (attesa && p.n === attesa.n) smettiDiAspettare();
      avvisa(p.messaggio);
      return disegna();
    }
    const nuova = posto.vista();
    const turnoNuovo = nuova.turno !== prima.turno || nuova.finita !== prima.finita;
    const mia = attesa && p.n === attesa.n ? attesa : null;
    if (mia || turnoNuovo || p.intero) smettiDiAspettare();
    if (p.intero) {
      annullaTrascinamento();
      lasciaPerdere();
      velo.hidden = true;
      sopra = 'niente';
      disegna();
      nuovoTempo();
      if (v.finita || !v.io.vivo) risultato();
      else online!.visto();
      return;
    }
    // Chi è fuori vede solo i risultati, turno per turno.
    if (!prima.io.vivo) {
      if (!turnoNuovo) return;
      v = nuova;
      return cronacaTurno(prima.turno, p.eventi);
    }
    if (turnoNuovo) return chiudiTurno(prima, p.eventi);
    if (!nuova.io.vivo) {
      disegna();
      return risultato();
    }
    if (mia) return dopoMossa(mia.mossa, prima, mia.da, p.eventi);
    disegna();
  }

  // ——— Fine partita: il mio posto e la mia squadra; per chi è fuori, il resto della partita ———
  function risultato() {
    clearTimeout(cronaca);
    v = posto.vista();
    const p = v.io.piazzamento!;
    const uscita = posto.uscita();
    const squadra = v.io.squadraFinale ?? v.io.campo;
    const vincitore = v.finita && v.vincitore !== IO ? ` Vince ${nomeGiocatore(v.vincitore!)}.` : '';
    const quando = !uscita
      ? `Partita vinta al turno ${v.turno}.`
      : uscita.arreso
        ? `Ti sei arreso al turno ${uscita.turno}.`
        : `Sei uscito al turno ${uscita.turno}.`;
    copri(
      'fine',
      `<div class="scheda finale">
        <div class="campione">${P.eroe(v.io.eroe)}<div><h2>${p === 1 ? 'Hai vinto la partita!' : `Sei arrivato ${p}°`}</h2>
        <p>${quando}${vincitore} Avversari: ${NOMI_DIFFICOLTA[posto.difficolta]}.</p></div></div>
        <div class="squadra" aria-label="La tua squadra finale">${
          squadra.map((c) => `<span class="posto">${P.creatura(c)}</span>`).join('') || '<p>Nessuna creatura in campo.</p>'
        }</div>
        ${online && !v.finita ? '<p>Puoi guardare: a ogni turno arrivano i risultati.</p>' : ''}
        <div class="fila">${online ? '' : `${v.finita ? '' : bottone('guarda', 'Guarda chi vince')}${bottone('ancora', 'Gioca ancora')}`}${bottone('chiudi', 'Menu')}</div></div>`,
    );
    esito(p);
  }

  /** Il suono e la festa del mio risultato: una volta sola. */
  let festeggiato = false;
  function esito(posto: number) {
    if (festeggiato) return;
    festeggiato = true;
    abbassaMusica(3);
    if (posto === 1) {
      suona('vittoria');
      fx.raggi({ x: 370, y: 180 }, 2600);
      for (const x of [130, 370, 610]) fx.pioggia(x - 110, -10, 220, 330, 'oro', 18);
    } else if (posto <= 4) {
      suona('turno-vinto');
      fx.pioggia(60, -10, 620, 260, 'oro', 16);
    } else {
      suona('sconfitta');
      fx.velo(-40, -40, 820, 440, 'rosso');
      fx.pioggia(60, -10, 620, 300, 'rosso', 16);
    }
  }

  let cronaca = 0;
  /** Gioca un turno degli altri e ne mostra i risultati. */
  function guarda(finoInFondo = false) {
    clearTimeout(cronaca);
    let turno = v.turno;
    let eventi: Evento[] = [];
    do {
      turno = v.turno;
      const nuovi = prudente(() => posto.prosegui());
      if (!nuovi) return;
      eventi = nuovi;
      v = posto.vista();
    } while (finoInFondo && !v.finita);
    cronacaTurno(turno, eventi);
  }

  function cronacaTurno(turno: number, eventi: Evento[]) {
    disegnaClassifica();
    const nome = (i: number) => (i === IO ? 'Tu' : v.giocatori[i]!.nome);
    const sfide = eventi
      .flatMap((e) => (e.tipo === 'scontro' ? [e.scontro] : []))
      .map((s) => {
        const lato = (k: 0 | 1) =>
          `<span class="sfidante${s.vincitore === k ? ' vince' : ''}">${P.ritrattoTondo(nome(s.giocatori[k]), P.slugEroe(v.giocatori[s.giocatori[k]]!.eroe))}<span>${k === 1 && s.fantasma ? (s.giocatori[k] === IO ? 'Il tuo fantasma' : `Fantasma di ${nome(s.giocatori[k])}`) : nome(s.giocatori[k])}</span></span>`;
        return `<li>${lato(0)}<b>${s.vincitore === null ? 'pari' : s.danno ? `−${s.danno}` : '·'}</b>${lato(1)}</li>`;
      })
      .join('');
    const fuori = eventi.flatMap((e) => (e.tipo === 'eliminato' ? [`${nome(e.g)} (${e.piazzamento}°)`] : []));
    const campione = v.finita ? v.giocatori[v.vincitore!]! : null;
    copri(
      'fine',
      `<div class="scheda cronaca">
        ${campione ? `<div class="campione">${P.eroe(campione.eroe)}<h2>Vince ${campione.nome}!</h2></div>` : `<h2>Turno ${turno}</h2>`}
        <ul>${sfide}</ul>
        ${fuori.length ? `<p class="rosso">Eliminati: ${fuori.join(', ')}</p>` : ''}
        <div class="fila">${
          campione
            ? `${bottone('mia', 'La mia squadra')}${online ? '' : bottone('ancora', 'Gioca ancora')}${bottone('chiudi', 'Menu')}`
            : online
              ? `${bottone('mia', 'La mia squadra')}${bottone('chiudi', 'Menu')}`
              : `${bottone('guarda', 'Avanti')}${bottone('allafine', 'Vai alla fine')}${bottone('mia', 'La mia squadra')}`
        }</div></div>`,
    );
    if (!v.finita && !online) {
      const prossimo = () => (fermo() ? (cronaca = window.setTimeout(prossimo, 500)) : guarda());
      cronaca = window.setTimeout(prossimo, 3500);
    }
  }

  // ——— Tempo ———
  const fuoco = miccia(q('.miccia'), ULTIMI);
  let restano = 0;
  let ultimo = performance.now();
  const verticale = matchMedia('(orientation: portrait) and (pointer: coarse)');
  const fermo = () => document.hidden || verticale.matches;
  function nuovoTempo(rimasti?: number) {
    const intero = secondiDelTurno(v.turno);
    // A una partita ripresa restano almeno pochi secondi per guardare il tavolo.
    restano = rimasti === undefined ? intero : Math.min(intero, Math.max(3, rimasti));
    scriviTempo();
  }
  function scriviTempo() {
    const s = Math.max(0, Math.ceil(restano));
    const numero = q('.tempo b');
    if (numero.textContent !== String(s)) numero.textContent = String(s);
    const poco = s <= ULTIMI;
    palco.classList.toggle('poco-tempo', poco);
    fuoco.segna(poco ? restano : null);
  }
  const orologio = window.setInterval(() => {
    const ora = performance.now();
    const passato = (ora - ultimo) / 1000;
    ultimo = ora;
    if (online) return tempoDelServer();
    if (fermo() || scena?.aperta() || sopra === 'scontro' || sopra === 'fine' || sopra === 'menu' || sopra === 'guida' || regia || v.finita || !v.io.vivo) return fuoco.ferma();
    const secondo = Math.ceil(restano);
    restano -= passato;
    scriviTempo();
    if (Math.ceil(restano) !== secondo && restano > 0) {
      posto.salva();
      if (restano <= 5) suona('tic');
    }
    if (restano <= 0) scaduto();
  }, 100);

  /** Online il conto è del server: qui si mostra soltanto. */
  function tempoDelServer() {
    if (v.finita || !v.io.vivo || regia || sopra === 'scontro') return fuoco.ferma();
    const secondo = Math.ceil(restano);
    restano = online!.restano() ?? secondiDelTurno(v.turno);
    scriviTempo();
    if (Math.ceil(restano) < secondo && restano > 0 && restano <= 5) suona('tic');
  }

  /** Allo scadere le scelte aperte si risolvono a caso, poi il turno si chiude. */
  function scaduto() {
    annullaTrascinamento();
    abbassa();
    mira = false;
    if (sopra !== 'niente') {
      sopra = 'niente';
      velo.hidden = true;
    }
    for (;;) {
      mosse = posto.mosse();
      const scelte = mosse.filter((m) => m.tipo === 'scegli');
      if (!scelte.length) break;
      if (!prudente(() => posto.muovi(scelte[Math.floor(Math.random() * scelte.length)]!))) return;
    }
    v = posto.vista();
    mosse = posto.mosse();
    const fine = trova('finito');
    if (fine) fai(fine);
  }

  // ——— Dito e mouse ———
  let presa: { f: Fonte; el: HTMLElement; id: number; x: number; y: number; ombra?: HTMLElement; dx: number; dy: number; soglia: number } | null = null;

  function annullaTrascinamento() {
    presa?.ombra?.remove();
    presa?.el.classList.remove('presa');
    presa = null;
    palco.classList.remove('trascina-vendita', 'trascina-campo', 'trascina-mano');
    q('.inserisci').hidden = true;
    radice.querySelectorAll('.sotto').forEach((e) => e.classList.remove('sotto'));
    radice.querySelectorAll('.campo .mirino').forEach((e) => e.classList.remove('mirino'));
  }

  const punto = (ev: PointerEvent) => {
    const b = palco.getBoundingClientRect();
    return { x: (ev.clientX - b.left) / scala, y: (ev.clientY - b.top) / scala };
  };
  const creature = () => [...radice.querySelectorAll<HTMLElement>('.campo .pezzo')];
  const sottoIlDito = (p: { x: number; y: number }) =>
    creature().findIndex((el) => {
      const r = rett(el);
      return p.x >= r.x && p.x <= r.x + r.l && p.y >= r.y - 6 && p.y <= r.y + r.a + 6;
    });
  /** Il posto in cui finirebbe la creatura lasciata a questa altezza del campo. */
  const postoDa = (x: number, esclusa = -1) =>
    creature().filter((el, i) => {
      const r = rett(el);
      return i !== esclusa && r.x + r.l / 2 < x;
    }).length;

  /** Cosa succede se lascio qui ciò che sto trascinando. */
  function meta(f: Fonte, p: { x: number; y: number }): { mossa?: Mossa; perche: string } {
    const io = v.io;
    const vendita = rett(q('.vendita'));
    const basso = rett(q('.basso'));
    const niente = { perche: '' };
    if (io.scelta) return { perche: 'Prima scegli la creatura.' };
    const mano = io.mano.length >= MAX_MANO ? 'La mano è piena.' : '';
    if (f.da === 'vendita' || f.da === 'magia') {
      if (p.y < vendita.y + vendita.a) return niente;
      if (f.da === 'magia') return { mossa: trova('compraMagia'), perche: mano || 'Non hai abbastanza monete.' };
      const k = 'i' in f ? f.i : -1;
      return { mossa: trova('compra', (m) => m.posto === k), perche: mano || (io.monete < COSTO_CREATURA ? 'Non hai abbastanza monete.' : '') };
    }
    if (f.da === 'campo') {
      const esito = rilascio(p, {
        vendita: rett(q('.zona-vendi')),
        // Anche con il dito un po' alto o basso rispetto alla fila si riordina.
        alto: vendita.y + vendita.a / 2,
        basso: basso.y + 30,
        centri: creature().map((el) => {
          const r = rett(el);
          return r.x + r.l / 2;
        }),
      });
      if (esito.tipo === 'vendi') return { mossa: trova('vendi', (m) => m.posto === f.i), perche: '' };
      if (esito.tipo === 'niente') return niente;
      return { mossa: trova('sposta', (m) => m.da === f.i && m.a === esito.a), perche: '' };
    }
    if (f.da === 'mano') {
      const c = io.mano[f.i];
      if (!c || p.y > basso.y + 4) return niente;
      if (c.tipo === 'creatura') {
        if (p.y < vendita.y + vendita.a / 2) return niente;
        const dove = postoDa(p.x);
        return { mossa: trova('gioca', (m) => m.mano === f.i && m.posto === dove), perche: io.campo.length >= MAX_CAMPO ? 'Il campo è pieno.' : '' };
      }
      const lanci = mosse.filter((m) => m.tipo === 'lancia' && m.mano === f.i) as Extract<Mossa, { tipo: 'lancia' }>[];
      if (lanci.some((m) => m.bersaglio === undefined)) return { mossa: lanci[0], perche: '' };
      const i = sottoIlDito(p);
      return { mossa: lanci.find((m) => m.bersaglio === i), perche: lanci.length ? 'Lascia la magia sopra una tua creatura.' : 'Non c’è un bersaglio adatto per questa magia.' };
    }
    if (f.da === 'potere') {
      const i = sottoIlDito(p);
      return { mossa: trova('potere', (m) => m.bersaglio === i), perche: '' };
    }
    return niente;
  }

  const miraPotere = () => mosse.some((m) => m.tipo === 'potere' && m.bersaglio !== undefined);

  function segui(ev: PointerEvent) {
    if (!presa) return;
    const p = punto(ev);
    const o = presa.ombra!;
    o.style.left = `${p.x - presa.dx}px`;
    o.style.top = `${p.y - presa.dy}px`;
    const { mossa } = meta(presa.f, p);
    const segno = q('.inserisci');
    segno.hidden = true;
    radice.querySelectorAll('.campo .mirino').forEach((e) => e.classList.remove('mirino'));
    q('.zona-vendi').classList.toggle('sotto', mossa?.tipo === 'vendi');
    q('.mano').classList.toggle('sotto', mossa?.tipo === 'compra' || mossa?.tipo === 'compraMagia');
    if (mossa?.tipo === 'gioca' || mossa?.tipo === 'sposta') {
      const altre = creature().filter((_, i) => !(mossa.tipo === 'sposta' && i === mossa.da));
      const k = mossa.tipo === 'gioca' ? mossa.posto : mossa.a;
      const campo = rett(q('.campo'));
      const r = altre[k] ? rett(altre[k]!) : altre.length ? rett(altre[altre.length - 1]!) : null;
      segno.style.left = `${r ? (altre[k] ? r.x - 4 : r.x + r.l + 1) : campo.x + campo.l / 2 - 1}px`;
      segno.style.top = `${campo.y + 6}px`;
      segno.style.height = `${campo.a - 12}px`;
      segno.hidden = false;
    } else if ((mossa?.tipo === 'lancia' || mossa?.tipo === 'potere') && mossa.bersaglio !== undefined)
      creature()[mossa.bersaglio]?.classList.add('mirino');
  }

  radice.addEventListener('pointerdown', (ev) => {
    if (presa || ev.button !== 0 || !libero()) return;
    const t = ev.target as Element;
    // Un tocco fuori dalla mano e dalla carta sollevata la rimette a posto.
    if (!t.closest('.sollevata .grande, .mano .pezzo')) abbassa();
    let el = t.closest<HTMLElement>('[data-presa]');
    if (!el) return;
    const da = el.dataset.presa as Fonte['da'];
    const f = (da === 'vendita' || da === 'mano' || da === 'campo' ? { da, i: Number(el.dataset.i) } : { da }) as Fonte;
    // Sulla carta grande serve un movimento più deciso: un tocco impreciso non deve giocarla.
    const grande = !!el.closest('.sollevata');
    if (grande) el = radice.querySelector<HTMLElement>(`.mano [data-i="${el.dataset.i}"]`)!;
    presa = { f, el, id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0, soglia: grande ? SOGLIA * 3 : SOGLIA };
    radice.setPointerCapture(ev.pointerId);
  });
  radice.addEventListener('pointermove', (ev) => {
    if (!presa || ev.pointerId !== presa.id) return;
    if (!presa.ombra) {
      const { f, el } = presa;
      if (Math.hypot(ev.clientX - presa.x, ev.clientY - presa.y) < presa.soglia) return;
      if (f.da === 'eroe' || f.da === 'oste' || (f.da === 'potere' && !miraPotere())) return;
      abbassa();
      const r = rett(el);
      const o = el.cloneNode(true) as HTMLElement;
      o.classList.add('ombra');
      o.classList.remove('presa', 'lampo');
      o.removeAttribute('data-presa');
      Object.assign(o.style, { width: `${r.l}px`, height: `${r.a}px`, margin: '0' });
      presa.dx = r.l / 2;
      presa.dy = r.a / 2;
      palco.append(o);
      presa.ombra = o;
      el.classList.add('presa');
      palco.classList.add(`trascina-${f.da === 'campo' ? 'campo' : f.da === 'mano' ? 'mano' : 'vendita'}`);
    }
    segui(ev);
  });
  radice.addEventListener('pointerup', (ev) => {
    if (!presa || ev.pointerId !== presa.id) return;
    const { f, ombra, x, y, soglia } = presa;
    // La meta si calcola a trascinamento aperto: la zona di vendita si misura finché è visibile.
    const lasciata = ombra ? meta(f, punto(ev)) : null;
    annullaTrascinamento();
    if (lasciata) prova(lasciata.mossa, lasciata.perche);
    else if (Math.hypot(ev.clientX - x, ev.clientY - y) < Math.max(soglia, SOGLIA * 2)) tocco(f);
  });
  radice.addEventListener('pointercancel', annullaTrascinamento);
  // Senza questo, dopo un trascinamento veloce col dito il browser può ignorare il tocco successivo.
  // I cursori del volume invece si devono poter trascinare.
  radice.addEventListener('touchmove', (ev) => (ev.target as Element).matches('input') || ev.preventDefault(), { passive: false });
  ascoltaPannello(radice);
  radice.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    const el = (ev.target as Element).closest<HTMLElement>('[data-presa]');
    if (!el || presa || !libero()) return;
    const da = el.dataset.presa as Fonte['da'];
    esamina({ da, i: Number(el.dataset.i) } as Fonte);
  });
  radice.addEventListener('dragstart', (ev) => ev.preventDefault());

  function tocco(f: Fonte) {
    if (mira) {
      mira = false;
      const i = f.da === 'campo' ? f.i : -1;
      const m = trova('potere', (x) => x.bersaglio === i);
      if (m) fai(m);
      else disegna();
      return;
    }
    // Un secondo tocco sulla stessa carta la riabbassa.
    if (f.da === 'mano' && alzata === f.i) return abbassa();
    abbassa();
    if (f.da === 'potere') {
      if (miraPotere()) {
        mira = true;
        avvisa('Tocca una tua creatura.');
        disegna();
        return;
      }
      const m = trova('potere');
      if (m) return fai(m);
    }
    esamina(f);
  }

  // ——— Il menu di partita ———
  const scheda = (titolo: string, corpo: string, classe = '') => `<div class="scheda menu ${classe}" role="dialog" aria-label="${titolo}"><h2>${titolo}</h2>${corpo}</div>`;
  const inGioco = () => posto.vista().io.vivo && !posto.vista().finita;

  function menuPartita() {
    copri(
      'menu',
      scheda(
        'Menu',
        `${bottone('opzioni', 'Opzioni')}${inGioco() ? bottone('resa', 'Resa') : ''}${bottone('menu', online ? 'Esci' : 'Esci e salva')}${bottone('resta', 'Torna alla partita')}` +
          (online ? '<p class="nota">Il tempo continua. Se esci, dal turno dopo gioca il computer al tuo posto finché non rientri.</p>' : ''),
      ),
    );
  }

  function menuOpzioni() {
    const intero = document.fullscreenEnabled
      ? `<p>Schermo</p>${bottone('schermo', document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero')}`
      : '';
    copri(
      'menu',
      scheda(
        'Opzioni',
        `<div class="colonne">${pannelloAudio()}<div><p>Velocità degli scontri</p><div class="fila">${VELOCITA.map(
          (n) => `<button class="scelta" data-azione="ritmo" data-ritmo="${n}" aria-pressed="${n === velocita}">×${n}</button>`,
        ).join('')}</div>${intero}<p class="nota">Difficoltà di questa partita: ${NOMI_DIFFICOLTA[posto.difficolta]}. Si sceglie nel menu Battaglia.</p></div></div>${bottone('pausa-indietro', 'Indietro')}`,
        'opzioni',
      ),
    );
  }

  function chiediResa() {
    const posizione = posto.vista().giocatori.filter((g) => g.vivo).length;
    copri('menu', scheda('Arrendersi?', `<p>La partita finisce qui e arrivi ${posizione}°.</p>${bottone('arrendo', 'Mi arrendo')}${bottone('pausa-indietro', 'Annulla')}`));
  }

  function resa() {
    if (online) {
      online.arrendi();
      return chiudiMenu();
    }
    if (!prudente(() => posto.arrendi())) return;
    regia?.chiudi();
    regia = null;
    q('.arena').hidden = true;
    q('.arena').innerHTML = '';
    palco.classList.remove('in-scontro');
    sopra = 'niente';
    disegna();
    risultato();
  }

  function apriMenu() {
    if (sopra === 'menu' || sopra === 'carta' || sopra === 'fine') return;
    abbassa();
    annullaTrascinamento();
    mira = false;
    sotto = sopra;
    menuPartita();
  }

  function chiudiMenu() {
    velo.hidden = true;
    velo.innerHTML = '';
    sopra = sotto === 'scontro' && regia ? 'scontro' : 'niente';
    if (!regia && v.io.scelta) mostraScelta();
    programmaGuida(200);
  }

  radice.addEventListener('click', (ev) => {
    const t = ev.target as Element;
    if (sopra === 'guida') {
      // Un tocco chiude la spiegazione; «Salta» chiude tutto il tutorial.
      const salta = !!t.closest('[data-azione=guida-salta]');
      if (salta || performance.now() - apertaDa > 350) chiudiGuida(salta);
      return;
    }
    if (t.closest('[data-rivedi]')) {
      guidaDinuovo();
      return;
    }
    if (sopra === 'carta') {
      // Il clic che ha appena aperto la carta non la richiude.
      if (performance.now() - apertaDa > 250) chiudiVelo();
      return;
    }
    const scelta = t.closest<HTMLElement>('[data-scegli]');
    if (scelta) {
      const m = trova('scegli', (x) => x.opzione === Number(scelta.dataset.scegli));
      sopra = 'niente';
      velo.hidden = true;
      if (m) fai(m);
      return;
    }
    const g = t.closest<HTMLElement>('[data-giocatore]');
    if (g && libero()) return esaminaGiocatore(Number(g.dataset.giocatore));
    const b = t.closest<HTMLButtonElement>('[data-azione]');
    if (!b || b.disabled) return;
    const azione = b.dataset.azione!;
    if (azione === 'potenzia' || azione === 'ricambia' || azione === 'congela') {
      mira = false;
      const m = trova(azione);
      if (m) fai(m);
    } else if (azione === 'fine') {
      const m = trova('finito');
      if (m) fai(m);
    } else if (azione === 'nascondi' || azione === 'mostra') {
      sceltaNascosta = azione === 'nascondi';
      mostraScelta();
    } else if (azione === 'guarda') guarda();
    else if (azione === 'allafine') guarda(true);
    else if (azione === 'mia') risultato();
    else if (azione === 'pausa') apriMenu();
    else if (azione === 'resta') chiudiMenu();
    else if (azione === 'pausa-indietro') menuPartita();
    else if (azione === 'opzioni') menuOpzioni();
    else if (azione === 'ritmo') {
      velocita = Number(b.dataset.ritmo);
      scegliVelocita(velocita);
        menuOpzioni();
    } else if (azione === 'schermo') {
      const cambia = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      cambia.then(() => sopra === 'menu' && menuOpzioni()).catch(() => avvisa('Questo dispositivo non lo permette.'));
    } else if (azione === 'resa') chiediResa();
    else if (azione === 'arrendo') resa();
    else if (azione === 'menu') uscite.menu();
    else if (azione === 'chiudi') uscite.menu(true);
    else if (azione === 'ancora') uscite.ancora();
  });

  // Durante uno scontro il conto è quello del turno finito: non va salvato.
  ripresa.orologio?.(() => ({ turno: regia ? -1 : v.turno, restano }));
  nuovoTempo(online ? (online.restano() ?? undefined) : ripresa.restano);
  disegna();
  online?.ascolta(ricevi);
  // Il primo aggiornamento è la situazione di partenza, già disegnata.
  if (online) online.visto();
  if (v.finita || !v.io.vivo) risultato();
  else if (ripresa.restano !== undefined) avvisa(`Partita ripresa · turno ${v.turno}`);

  return () => {
    clearInterval(orologio);
    regia?.chiudi();
    lasciaPerdere();
    clearTimeout(cronaca);
    clearTimeout(timerAvviso);
    clearTimeout(timerGuida);
    smettiDiAspettare();
    online?.ascolta(() => {});
    smettiDiMisurare();
  };
}
