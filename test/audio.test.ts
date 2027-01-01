import { existsSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SUONI, fileDi, suona } from '../src/audio/audio';

test('ogni suono e ogni musica ha il suo file, leggero', () => {
  let totale = 0;
  for (const nome of [...SUONI.flatMap(fileDi), 'musica-menu', 'musica-tavolo', 'musica-scontro']) {
    const file = `public/suoni/${nome}.mp3`;
    expect(existsSync(file), file).toBe(true);
    totale += statSync(file).size;
  }
  expect(totale).toBeLessThan(2_500_000);
});

test('senza audio del dispositivo non succede nulla e non si rompe nulla', () => {
  expect(() => suona('compra')).not.toThrow();
});
