// Packs the page into one HTML file for a click-through preview. The leaderboard needs the real site.
import { readFile, writeFile } from 'node:fs/promises';

const read = (f) => readFile(new URL('../public/' + f, import.meta.url), 'utf8');
const [html, css, questions, app] = await Promise.all(['index.html', 'styles.css', 'questions.js', 'app.js'].map(read));
const js = (questions + app.replace(/^import .*\n/gm, '')).replace(/^export /gm, '');
const out = html
  .replace('<link rel="stylesheet" href="styles.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="app.js"></script>', () => `<script type="module">\nconst PREVIEW = true;\n${js.replace('const PREVIEW = false;\n', '')}</script>`);
if (out.includes('src="app.js"') || out.includes('href="styles.css"')) throw new Error('Could not pack the page');
await writeFile(process.argv[2] ?? 'preview.html', out);
