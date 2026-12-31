import { existsSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SUONI, suona } from '../src/audio/audio';

test('ogni suono e ogni musica ha il suo file, leggero', () => {
  let totale = 0;
  for (const nome of [...SUONI, 'musica-menu', 'musica-tavolo']) {
    const file = `public/suoni/${nome}.mp3`;
    expect(existsSync(file), file).toBe(true);
    totale += statSync(file).size;
  }
  expect(totale).toBeLessThan(1_200_000);
});

test('senza audio del dispositivo non succede nulla e non si rompe nulla', () => {
  expect(() => suona('compra')).not.toThrow();
});
