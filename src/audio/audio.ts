// L'audio del gioco: effetti e musica con Web Audio. Non decide nulla della partita e non fa mai
// aspettare un comando: se un suono non è pronto o il dispositivo non lo permette, si va avanti.
import { silenzio, volumeEffetti, volumeMusica } from '../tavolo/opzioni';
import { FREQUENZA, sintetizza, type Ricetta } from './sintesi';

export const SUONI = [
  'tocco', 'no', 'tic', 'rullo',
  'compra', 'vendi', 'monete', 'potenzia', 'ricambia', 'congela', 'scongela', 'gioca', 'potenziata', 'tripla', 'dorata', 'magia',
  'battaglia', 'carica', 'colpo', 'colpo-forte', 'scudo', 'veleno', 'morte', 'evoca', 'rinascita', 'colpo-eroe',
  'turno-vinto', 'turno-perso', 'vittoria', 'sconfitta',
] as const;
export type Suono = (typeof SUONI)[number];

/** I suoni con più registrazioni: ogni volta se ne sente una diversa dalla precedente. */
export const VARIANTI: Partial<Record<Suono, number>> = { carica: 3, colpo: 4, 'colpo-forte': 3, scudo: 3, morte: 3, evoca: 3, 'colpo-eroe': 2 };
/** I nomi dei file di un suono. */
export const fileDi = (nome: Suono): string[] => {
  const n = VARIANTI[nome];
  return n ? Array.from({ length: n }, (_, i) => `${nome}-${i + 1}`) : [nome];
};
const scorsa = new Map<Suono, number>();
function variante(nome: Suono): string {
  const file = fileDi(nome);
  let i = Math.floor(Math.random() * file.length);
  if (file.length > 1 && i === scorsa.get(nome)) i = (i + 1) % file.length;
  scorsa.set(nome, i);
  return file[i]!;
}

export type Brano = 'menu' | 'tavolo' | 'scontro';
/** La durata di ogni ciclo, in secondi, come li ritaglia strumenti/musiche.py. */
export const CICLI: Record<Brano, number> = { menu: 75.469594, tavolo: 73.269906, scontro: 84.061594 };
/** Il file ha un secondo in più prima e dopo il ciclo: così la giuntura non si sente. */
const MARGINE = 1;
const PAUSA_MINIMA = 0.05;
const VOCI_INSIEME = 10;
/** La musica sta sotto gli effetti anche con tutti e due i volumi al massimo. */
const PESO_MUSICA = 0.55;

let ctx: AudioContext | null = null;
let uscitaMusica: GainNode;
let uscitaEffetti: GainNode;
const pronti = new Map<string, AudioBuffer>();
const inArrivo = new Map<string, Promise<AudioBuffer | null>>();
const ultimo = new Map<string, number>();
let voci = 0;
let voluto: Brano | null = null;
let suonando: { brano: Brano; fonte: AudioBufferSourceNode; volume: GainNode } | null = null;

const nascosta = () => document.visibilityState === 'hidden';

/** Per le prove: lo stato dell'audio si legge sulla pagina. */
const segna = () => {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.audio = ctx?.state ?? 'assente';
  document.documentElement.dataset.musica = suonando?.brano ?? '';
};

function carica(nome: string): Promise<AudioBuffer | null> {
  let p = inArrivo.get(nome);
  if (p) return p;
  p = fetch(`${import.meta.env.BASE_URL}suoni/${nome}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
    // La forma con le due funzioni va bene anche sui Safari meno recenti.
    .then((dati) => new Promise<AudioBuffer>((ok, no) => void ctx!.decodeAudioData(dati, ok, no)))
    .then((b) => {
      pronti.set(nome, b);
      return b;
    })
    .catch(() => {
      // Si riproverà la prossima volta.
      inArrivo.delete(nome);
      return null;
    });
  inArrivo.set(nome, p);
  return p;
}

function crea(): boolean {
  if (ctx) return true;
  const Contesto = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Contesto) return false;
  try {
    // Su iPhone: il gioco rispetta il tasto del silenzioso e non interrompe la musica di altre app.
    const sessione = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sessione) sessione.type = 'ambient';
    ctx = new Contesto();
  } catch {
    return false;
  }
  uscitaMusica = ctx.createGain();
  uscitaEffetti = ctx.createGain();
  uscitaMusica.connect(ctx.destination);
  uscitaEffetti.connect(ctx.destination);
  ctx.onstatechange = () => {
    if (ctx?.state === 'running' && (nascosta() || silenzio())) void ctx.suspend();
    else if (ctx?.state === 'running') suonaMusica();
    segna();
  };
  volumi();
  SUONI.flatMap(fileDi).forEach((f) => void carica(f));
  return true;
}

/** Accende o riprende l'audio. I telefoni lo permettono solo durante un tocco. */
function sveglia() {
  if (nascosta() || silenzio() || !crea()) return;
  if (ctx!.state !== 'running') {
    ctx!.resume().then(suonaMusica, () => {});
    // I vecchi iPhone si sbloccano solo facendo partire qualcosa dentro il tocco.
    const vuoto = ctx!.createBufferSource();
    vuoto.buffer = ctx!.createBuffer(1, 1, 22050);
    vuoto.connect(ctx!.destination);
    vuoto.start();
  } else suonaMusica();
}

function addormenta() {
  if (ctx && ctx.state === 'running') void ctx.suspend().then(segna, () => {});
}

export function avviaAudio(): void {
  for (const tipo of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(tipo, sveglia, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => (nascosta() ? addormenta() : ctx && sveglia()));
  addEventListener('pagehide', addormenta);
  addEventListener('pageshow', () => ctx && sveglia());
  segna();
}

/** Da chiamare quando cambiano volumi o silenzio. */
export function volumi(): void {
  if (!ctx) {
    if (!silenzio()) sveglia();
    return;
  }
  uscitaMusica.gain.value = (volumeMusica() / 100) * PESO_MUSICA;
  uscitaEffetti.gain.value = volumeEffetti() / 100;
  if (silenzio()) addormenta();
  else sveglia();
}

export function suona(nome: Suono, volume = 1, velocita = 1): void {
  if (!udibile()) return;
  const file = variante(nome);
  const buffer = pronti.get(file);
  if (!buffer) return void carica(file);
  emetti(nome, buffer, volume, velocita);
}

const udibile = () => ctx !== null && ctx.state === 'running' && !silenzio() && volumeEffetti() > 0;

/** I suoni delle carte non sono file: si calcolano la prima volta e poi restano pronti. */
const calcolati = new Map<string, AudioBuffer>();
function calcolato(chiave: string, ricetta: Ricetta): AudioBuffer | null {
  let b = calcolati.get(chiave);
  if (b || !ctx) return b ?? null;
  try {
    const dati = sintetizza(ricetta);
    b = ctx.createBuffer(1, dati.length, FREQUENZA);
    b.getChannelData(0).set(dati);
  } catch {
    return null;
  }
  calcolati.set(chiave, b);
  return b;
}

/** Calcola in anticipo, un suono alla volta, per non pesare nel momento in cui serve. */
export function preparaSuoni(elenco: [string, Ricetta][]): void {
  const resto = [...elenco];
  const uno = () => {
    const x = resto.shift();
    if (!x || !ctx) return;
    calcolato(x[0], x[1]);
    setTimeout(uno, 16);
  };
  setTimeout(uno, 0);
}

export function suonaRicetta(chiave: string, ricetta: Ricetta, volume = 1, velocita = 1): void {
  if (!udibile()) return;
  const buffer = calcolato(chiave, ricetta);
  if (buffer) emetti(chiave, buffer, volume, velocita);
}

function emetti(nome: string, buffer: AudioBuffer, volume: number, velocita: number): void {
  const ora = ctx!.currentTime;
  if (voci >= VOCI_INSIEME || ora - (ultimo.get(nome) ?? -1) < PAUSA_MINIMA) return;
  ultimo.set(nome, ora);
  try {
    const fonte = ctx!.createBufferSource();
    const forza = ctx!.createGain();
    fonte.buffer = buffer;
    fonte.playbackRate.value = velocita;
    forza.gain.value = volume;
    fonte.connect(forza).connect(uscitaEffetti);
    voci++;
    fonte.onended = () => {
      voci--;
      forza.disconnect();
    };
    fonte.start();
  } catch {
    // Un suono che non parte non deve fermare il gioco.
  }
}

/** Sceglie la musica; parte appena il dispositivo lo permette. */
export function musica(brano: Brano): void {
  voluto = brano;
  // La musica dello scontro si prepara appena si arriva al tavolo.
  if (brano === 'tavolo' && ctx) void carica('musica-scontro');
  suonaMusica();
}

/** Abbassa la musica mentre suona una fanfara. */
export function abbassaMusica(secondi: number): void {
  if (!ctx || !suonando) return;
  const g = suonando.volume.gain;
  const ora = ctx.currentTime;
  g.cancelScheduledValues(ora);
  g.setTargetAtTime(0.15, ora, 0.1);
  g.setTargetAtTime(1, ora + secondi, 0.6);
}

function suonaMusica() {
  if (!ctx || ctx.state !== 'running' || !voluto || silenzio() || volumeMusica() === 0 || suonando?.brano === voluto) return segna();
  const brano = voluto;
  const buffer = pronti.get(`musica-${brano}`);
  if (!buffer) return void carica(`musica-${brano}`).then((b) => b && suonaMusica());
  const ora = ctx.currentTime;
  if (suonando) {
    suonando.volume.gain.cancelScheduledValues(ora);
    suonando.volume.gain.setTargetAtTime(0, ora, 0.25);
    suonando.fonte.stop(ora + 1.2);
  }
  const fonte = ctx.createBufferSource();
  const volume = ctx.createGain();
  fonte.buffer = buffer;
  fonte.loop = true;
  fonte.loopStart = MARGINE;
  fonte.loopEnd = MARGINE + CICLI[brano];
  volume.gain.setValueAtTime(0, ora);
  volume.gain.linearRampToValueAtTime(1, ora + 1);
  fonte.connect(volume).connect(uscitaMusica);
  fonte.start(ora, MARGINE);
  suonando = { brano, fonte, volume };
  segna();
}
