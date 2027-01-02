import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/philosopher/latin-400.css';
import '@fontsource/philosopher/latin-700.css';
import './immagini.css';
import './stile.css';
import './tavolo/tavolo.css';
import './effetti.css';
import './online/amici.css';
import './interfaccia.css';
import { tieniAggiornato } from './aggiornamento';
import { avviaAudio, suona } from './audio/audio';
import { immagine } from './immagini';
import { paginaIniziale } from './inizio';
import { avviaPresenza } from './online/presenza';
import { battaglia } from './tavolo/battaglia';

declare const __VERSIONE__: string;

const scena = document.querySelector<HTMLElement>('#scena')!;
avviaAudio();
for (const pezzo of ['finestra', 'tassello', 'targhetta', 'casella']) document.documentElement.style.setProperty(`--${pezzo}`, `url(${immagine(`interfaccia/${pezzo}`)})`);
// Ogni tasto fa un piccolo scatto, tranne quelli che hanno già il loro suono.
document.addEventListener(
  'click',
  (ev) => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('button');
    if (b && !b.disabled && !b.matches('[data-azione=potenzia], [data-azione=ricambia], [data-azione=congela], [data-scegli]')) suona('tocco');
  },
  true,
);
paginaIniziale(scena, __VERSIONE__, battaglia(scena));
avviaPresenza();
if (import.meta.env.PROD) tieniAggiornato();
