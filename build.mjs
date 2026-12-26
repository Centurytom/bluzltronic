/* Bundles src/ into automatic, German and English modules (minified). Usage: node build.mjs [--watch] [--dev]
   --dev keeps the output readable. */
import * as esbuild from 'esbuild';
import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const dev = process.argv.includes('--dev') || process.argv.includes('--watch');
const banner = `/*! Oriel v${pkg.version} | MIT licence | Includes the Outfit font, (c) The Outfit Project Authors, SIL Open Font License 1.1 (see src/fonts/OFL.txt) */`;

const opts = {
  entryPoints: ['src/index.js'],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  outfile: 'dist/oriel.js',
  loader: { '.ttf': 'dataurl', '.webp': 'dataurl', '.svg': 'dataurl' },
  banner: { js: banner },
  legalComments: 'none',
  minify: !dev,
  logLevel: 'info',
};

for (const lang of ['auto', 'de', 'en']) {
  const options = { ...opts, define: { __ORIEL_LANGUAGE__: JSON.stringify(lang) },
    outfile: lang === 'auto' ? opts.outfile : `dist/oriel-${lang}.js` };
  if (process.argv.includes('--watch')) {
    const ctx = await esbuild.context(options);
    await ctx.watch();
  } else {
    await esbuild.build(options);
  }
}
