// Construit dist/home.min.js (GSAP + ScrollTrigger + SplitText + Lenis + modules)
// et dist/home.min.css, à charger depuis jsDelivr dans Webflow.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const banner = `/*! The Lazy Dog — accueil v${pkg.version} — github.com/Cetezer44/thelazydog-webflow-custom-code */`;

await build({
  entryPoints: ['src/home.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2018'],
  legalComments: 'none',
  banner: { js: banner },
  outfile: 'dist/home.min.js',
  logLevel: 'info',
});

await build({
  entryPoints: ['src/home.css'],
  bundle: true,
  minify: true,
  target: ['chrome100', 'safari15', 'firefox100'],
  banner: { css: banner },
  outfile: 'dist/home.min.css',
  logLevel: 'info',
});
