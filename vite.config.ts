import { execSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import gioco from './gioco.config.json' with { type: 'json' };

const versione = (): string => {
  const data = new Date().toISOString().slice(0, 16).replace('T', ' ');
  try {
    return `${data} · ${execSync('git rev-parse --short HEAD').toString().trim()}`;
  } catch {
    return data;
  }
};

export default defineConfig({
  // Su GitHub Pages il gioco sta in una sottocartella: la passa la pubblicazione.
  base: process.env.BASE_PERCORSO ? `${process.env.BASE_PERCORSO.replace(/\/$/, '')}/` : '/',
  define: { __VERSIONE__: JSON.stringify(versione()) },
  plugins: [
    {
      name: 'nome-del-gioco',
      transformIndexHtml: (html) =>
        html.replaceAll('%NOME%', gioco.nome).replaceAll('%DESCRIZIONE%', gioco.descrizione),
    },
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        name: gioco.nome,
        short_name: gioco.nome,
        description: gioco.descrizione,
        lang: 'it',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'landscape',
        background_color: gioco.coloreFondo,
        theme_color: gioco.coloreFondo,
        icons: [
          { src: 'icone/icona-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone/icona-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone/icona-maschera-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,webp,png,svg,mp3,woff2,txt,webmanifest}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // I suoni di prova dello scontro non servono al gioco: non si scaricano in anticipo.
        globIgnores: ['**/prova-scontro/**'],
        cleanupOutdatedCaches: true,
        // La pagina di prova e la galleria hanno il loro indirizzo: non vanno sostituite con quella del gioco.
        navigateFallbackDenylist: [/prova-motore/, /galleria/],
        ignoreURLParametersMatching: [/^utm_/, /^partita$/],
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
  build: { rollupOptions: { input: ['index.html', 'prova-motore.html', 'galleria.html', 'galleria-scontro.html'] } },
  // Le prove che simulano molte partite sono lente sul computer di pubblicazione: 5 secondi non bastano.
  test: { include: ['test/**/*.test.ts'], testTimeout: 60_000 },
});
