import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/philosopher/latin-400.css';
import '@fontsource/philosopher/latin-700.css';
import './immagini.css';
import './stile.css';
import { tieniAggiornato } from './aggiornamento';
import { paginaIniziale } from './inizio';

declare const __VERSIONE__: string;

paginaIniziale(document.querySelector<HTMLElement>('#scena')!, __VERSIONE__);
if (import.meta.env.PROD) tieniAggiornato();
