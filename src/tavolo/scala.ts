// Il disegno parte da 740x360 e si ingrandisce in proporzione.
/** Adatta il palco allo schermo; `cambiata` riceve l'ingrandimento. Restituisce come smettere. */
export function adatta(radice: HTMLElement, palco: HTMLElement, cambiata: (scala: number) => void = () => {}): () => void {
  const misura = () => {
    const stile = getComputedStyle(radice);
    const l = radice.clientWidth - parseFloat(stile.paddingLeft) - parseFloat(stile.paddingRight);
    const a = radice.clientHeight - parseFloat(stile.paddingTop) - parseFloat(stile.paddingBottom);
    if (l <= 0 || a <= 0) return;
    const scala = Math.min(l / 740, a / 360);
    palco.style.width = `${l / scala}px`;
    palco.style.height = `${a / scala}px`;
    palco.style.transform = `scale(${scala})`;
    cambiata(scala);
  };
  const osserva = new ResizeObserver(misura);
  osserva.observe(radice);
  misura();
  return () => osserva.disconnect();
}
