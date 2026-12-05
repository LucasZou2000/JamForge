import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const output = process.argv[2];
if (!output) throw new Error('Usage: npm run offline -- NEW_FILE.html');
const pages = {
  game: ['main', 'index', 'hud'],
  wharf: ['main', 'index', 'hud'],
  gallery: ['gallery', 'gallery', 'gallery'],
  portrait: ['portrait/portrait', 'portrait/index', 'portrait/portrait'],
  apprentice: ['portrait/apprentice/viewer', 'portrait/apprentice/index', 'portrait/apprentice/apprentice'],
};
const variant = process.argv[3] || 'game';
if (!Object.hasOwn(pages, variant)) throw new Error('Unknown offline entry: ' + variant);
const [entry, page, stylesheet] = pages[variant];
const root = fileURLToPath(new URL('.', import.meta.url));
const [bundle, source, css, notice] = await Promise.all([
  build({
    absWorkingDir: root,
    entryPoints: [entry + '.js'],
    bundle: true,
    minify: true,
    legalComments: 'inline',
    target: 'es2022',
    format: 'iife',
    write: false,
  }),
  readFile(new URL(page + '.html', import.meta.url), 'utf8'),
  readFile(new URL(stylesheet + '.css', import.meta.url), 'utf8'),
  readFile(new URL('node_modules/three/LICENSE', import.meta.url), 'utf8'),
]);
const js = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const startPage = variant === 'wharf' ? source.replace('<canvas id="play"', '<canvas id="play" data-start="wharf"') : source;
const html = startPage
  .replace(/<link\b[^>]*href="\.\/(?:hud|gallery|portrait|apprentice)\.css"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="importmap">[\s\S]*?<\/script>/, '')
  .replace(
    /<script type="module">[\s\S]*?<\/script>/,
    () =>
      '<script>try{' +
      js +
      '}catch(e){const n=document.getElementById("boot");n.hidden=false;n.textContent=e.message;throw e;}</script>',
  )
  .replace('</html>', () => '<!-- Three.js license\n' + notice + '-->\n</html>');
await writeFile(output, html, { flag: 'wx' });
console.log(output, Buffer.byteLength(html), 'bytes');
