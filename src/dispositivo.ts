export type Sistema = 'iphone' | 'android' | 'mac' | 'pc';

export function sistema(agente: string, puntiDiTocco = 0): Sistema {
  if (/iPhone|iPad|iPod/.test(agente)) return 'iphone';
  // Gli iPad recenti si presentano come Mac, ma hanno lo schermo tattile.
  if (/Macintosh/.test(agente)) return puntiDiTocco > 1 ? 'iphone' : 'mac';
  if (/Android/.test(agente)) return 'android';
  return 'pc';
}

export const ISTRUZIONI: Record<Sistema, { titolo: string; passi: string[] }> = {
  iphone: {
    titolo: 'iPhone e iPad',
    passi: [
      'Apri questa pagina in Safari.',
      'Tocca il tasto Condividi (il quadrato con la freccia in su). Se non lo vedi, tocca prima i tre puntini.',
      'Scegli «Aggiungi alla schermata Home», poi «Aggiungi».',
    ],
  },
  android: {
    titolo: 'Android',
    passi: [
      'Apri questa pagina in Chrome.',
      'Tocca i tre puntini in alto a destra.',
      'Scegli «Installa app» (o «Aggiungi a schermata Home») e conferma.',
    ],
  },
  mac: {
    titolo: 'Mac',
    passi: [
      'Con Safari: menu File, poi «Aggiungi al Dock».',
      'Con Chrome: icona di installazione a destra nella barra dell’indirizzo, poi «Installa».',
    ],
  },
  pc: {
    titolo: 'PC',
    passi: [
      'Apri questa pagina in Chrome o Edge.',
      'Clicca l’icona di installazione a destra nella barra dell’indirizzo, poi «Installa».',
    ],
  },
};
