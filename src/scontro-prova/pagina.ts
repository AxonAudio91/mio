// Pagina di prova dello scontro (compito 8C): tre versioni di suono e animazione da confrontare.
// Non tocca il gioco.
import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/philosopher/latin-400.css';
import '@fontsource/philosopher/latin-700.css';
import '../immagini.css';
import '../tavolo/tavolo.css';
import './pagina.css';
import { CARTE } from '../dati/carte';
import { immagine } from '../immagini';
import { creatura, stampata } from '../tavolo/pezzi';
import { adatta } from '../tavolo/scala';
import { colpo, type Lottatore, type Versione } from './colpo';

const NOMI: Record<Versione, [string, string]> = {
  a: ['Urto di scudi', 'Legno e ferro, colpo pieno. Rincorsa, scintille ai lati.'],
  b: ['Lame', 'Ferro su incudine, più squillante. Fendente e pioggia di scintille.'],
  c: ['Carica brutale', 'Cupo e pesantissimo. Rincorsa lunga, terra che trema.'],
};
const QUANTI = { sibilo: 3, colpo: 4, morte: 1 } as const;

// ——— Audio ———
let ctx: AudioContext | null = null;
const pronti = new Map<string, Promise<AudioBuffer | null>>();
const ultima = new Map<string, number>();

function carica(percorso: string): Promise<AudioBuffer | null> {
  let p = pronti.get(percorso);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}${percorso}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
      .then((d) => new Promise<AudioBuffer>((ok, no) => void ctx!.decodeAudioData(d, ok, no)))
      .catch(() => {
        pronti.delete(percorso);
        return null;
      });
    pronti.set(percorso, p);
  }
  return p;
}

const file = (v: Versione, tipo: keyof typeof QUANTI, n: number) => (tipo === 'morte' ? `prova-scontro/${v}-morte` : `prova-scontro/${v}-${tipo}-${n}`);

/** Accende l'audio (dentro un tocco) e carica i suoni della versione. */
async function sveglia(v: Versione | 'ora'): Promise<void> {
  if (!ctx) {
    // Qui si ascolta anche col tasto del silenzioso: è una pagina fatta per sentire.
    const sessione = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sessione) sessione.type = 'playback';
    ctx = new (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  if (ctx.state !== 'running') await ctx.resume();
  const elenco =
    v === 'ora'
      ? ['suoni/carica', 'suoni/colpo', 'suoni/morte']
      : (Object.keys(QUANTI) as (keyof typeof QUANTI)[]).flatMap((t) => Array.from({ length: QUANTI[t] }, (_, i) => file(v, t, i + 1)));
  await Promise.all(elenco.map(carica));
}

async function suona(percorso: string): Promise<void> {
  const b = await carica(percorso);
  if (!b || !ctx) return;
  const f = ctx.createBufferSource();
  const g = ctx.createGain();
  f.buffer = b;
  // Una punta di differenza ogni volta, oltre alle varianti.
  f.playbackRate.value = 0.96 + Math.random() * 0.08;
  g.gain.value = 0.9;
  f.connect(g).connect(ctx.destination);
  f.start();
}

/** Una variante a caso, mai la stessa due volte di fila. */
function variante(chiave: string, quante: number): number {
  let n = 1 + Math.floor(Math.random() * quante);
  if (quante > 1 && n === ultima.get(chiave)) n = (n % quante) + 1;
  ultima.set(chiave, n);
  return n;
}

// ——— Il tavolo di prova ———
const radice = document.querySelector<HTMLElement>('#battaglia')!;
const pezzo = (classe: string, nome: string) => `<i class="${classe}" style="background-image:url(${immagine(`tavolo/${nome}`)})"></i>`;
const fascia = (f: 'alto' | 'basso') =>
  `<div class="fascia di-${f}">${['riempi-sx', 'riempi-dx'].map((c) => pezzo(c, `${f}-riempi`)).join('')}${['sx', 'dx', 'centro'].map((c) => pezzo(c, `${f}-${c}`)).join('')}</div>`;
const scelta = (gruppo: string, valore: string, testo: string, acceso = false) =>
  `<button data-${gruppo}="${valore}" aria-pressed="${acceso}">${testo}</button>`;

radice.innerHTML = `
  <div class="palco viola prova">
    <div class="fondo" aria-hidden="true">${pezzo('mezzo', 'mezzo')}${pezzo('muro-sx', 'muro-sx')}${pezzo('muro-dx', 'muro-dx')}${fascia('alto')}${fascia('basso')}</div>
    <div class="arena"><div class="combattenti"></div><div class="effetti"></div></div>
    <nav class="colonna sx" aria-label="Versione">
      ${(['a', 'b', 'c'] as const).map((v) => scelta('versione', v, `<b>${v.toUpperCase()}</b>${NOMI[v][0]}`, v === 'a')).join('')}
      <p class="sotto">Suono</p>
      <div class="pari">${scelta('suono', 'stessa', 'Suo', true)}${scelta('suono', 'a', 'A')}${scelta('suono', 'b', 'B')}${scelta('suono', 'c', 'C')}${scelta('suono', 'ora', 'Ora')}</div>
    </nav>
    <div class="colonna dx">
      <button class="vai" data-vai="colpo">Colpo</button>
      <button class="vai" data-vai="morte">Colpo mortale</button>
      <button class="vai" data-vai="serie">Cinque di fila</button>
      <div class="pari">${scelta('velocita', '1', '×1', true)}${scelta('velocita', '2', '×2')}${scelta('velocita', '3', '×3')}</div>
      <button data-ridotti aria-pressed="false">Effetti ridotti</button>
    </div>
    <p class="spiega-versione"></p>
  </div>`;
const palco = radice.querySelector<HTMLElement>('.palco')!;
const q = <T extends HTMLElement>(s: string) => palco.querySelector<T>(s)!;
const zona = q('.combattenti');
const effetti = q('.effetti');
adatta(radice, palco);

const nomi = CARTE.creature.map((c) => c.nome);
const file6 = ['Riccio Muschiato', 'Guardiana di Ghisa', 'Gazza Ladruncola', 'Cucchiaino Audace', 'Topo Lanternaio', 'Volpe Contabile'].map((n, i) =>
  nomi.includes(n) ? n : nomi[i]!,
);
const posti: Lottatore[] = file6.map((nome, i) => {
  const x = ((i % 3) - 1) * 88;
  const y = i < 3 ? -52 : 52;
  const nodo = document.createElement('div');
  nodo.className = 'lottatore';
  nodo.style.translate = `${x}px ${y}px`;
  nodo.innerHTML = `<div class="corpo">${creatura(stampata(nome))}</div>`;
  zona.append(nodo);
  return { nodo, x, y };
});

let versione: Versione = 'a';
let suono: 'stessa' | Versione | 'ora' = 'stessa';
let velocita = 1;
let ridotti = matchMedia('(prefers-reduced-motion: reduce)').matches;
let occupato = false;
let turno = 0;

const descrivi = () => (q('.spiega-versione').textContent = NOMI[versione][1]);
const premi = (gruppo: string, valore: string) =>
  palco.querySelectorAll<HTMLElement>(`[data-${gruppo}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[gruppo] === valore)));
descrivi();
q('[data-ridotti]').setAttribute('aria-pressed', String(ridotti));

async function uno(mortale: boolean): Promise<void> {
  const quale = suono === 'stessa' ? versione : suono;
  await sveglia(quale);
  // Attaccano a turno i miei (sotto) e gli avversari (sopra), ogni volta su un bersaglio diverso.
  const sotto = turno % 2 === 0;
  const att = posti[(sotto ? 3 : 0) + (turno % 3)]!;
  const dif = posti[(sotto ? 0 : 3) + ((turno + 1 + Math.floor(turno / 3)) % 3)]!;
  turno++;
  await colpo(
    versione,
    {
      creature: zona,
      effetti,
      velocita,
      ridotti,
      suono(tipo) {
        if (quale === 'ora') void suona(`suoni/${tipo === 'sibilo' ? 'carica' : tipo}`);
        else void suona(file(quale, tipo, variante(`${quale}-${tipo}`, QUANTI[tipo])));
      },
    },
    att,
    dif,
    mortale,
  );
  if (mortale) {
    await new Promise((ok) => setTimeout(ok, 900 / velocita));
    const c = dif.nodo.firstElementChild as HTMLElement;
    c.style.visibility = '';
    c.animate([{ opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }], { duration: 250 });
  }
}

palco.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.versione) {
    versione = d.versione as Versione;
    premi('versione', versione);
    descrivi();
  } else if (d.suono) {
    suono = d.suono as typeof suono;
    premi('suono', suono);
  } else if (d.velocita) {
    velocita = Number(d.velocita);
    premi('velocita', d.velocita);
  } else if ('ridotti' in d) {
    ridotti = !ridotti;
    b.setAttribute('aria-pressed', String(ridotti));
  }
  if (occupato || !(d.vai || d.versione || d.suono)) return;
  occupato = true;
  try {
    if (d.vai === 'serie') for (let i = 0; i < 5; i++) await uno(i === 4);
    else await uno(d.vai === 'morte');
  } finally {
    occupato = false;
  }
});
