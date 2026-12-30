import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/philosopher/latin-400.css';
import '@fontsource/philosopher/latin-700.css';
import './immagini.css';
import './stile.css';
import { tieniAggiornato } from './aggiornamento';
import { paginaIniziale } from './inizio';
import { battaglia } from './tavolo/battaglia';

declare const __VERSIONE__: string;

const scena = document.querySelector<HTMLElement>('#scena')!;
paginaIniziale(scena, __VERSIONE__, battaglia(scena));
if (import.meta.env.PROD) tieniAggiornato();
