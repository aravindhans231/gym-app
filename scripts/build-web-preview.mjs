// Builds the web version of the app as ONE self-contained HTML file
// (all JavaScript, fonts and images inlined), so it can be hosted anywhere,
// even at a sub-path, and opened on a phone without installing anything.
//
//   node scripts/build-web-preview.mjs [outFile]
//
// Default output: dist-preview/index.html
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] ?? 'dist-preview/index.html';
const tmp = 'dist-web';
fs.rmSync(tmp, { recursive: true, force: true });
execSync(`npx expo export -p web --output-dir ${tmp}`, { stdio: 'inherit', env: { ...process.env, EXPO_OFFLINE: '1' } });

const mime = { '.png': 'image/png', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
const dataUri = (rel) => {
  const file = path.join(tmp, rel);
  return `data:${mime[path.extname(file)] ?? 'application/octet-stream'};base64,${fs.readFileSync(file).toString('base64')}`;
};

let html = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)];
let code = '';
for (const [, src] of scripts) {
  let js = fs.readFileSync(path.join(tmp, src), 'utf8');
  // Asset paths are absolute ("/assets/..."); swap them for inline data.
  js = js.replace(/"(\/assets\/[^"]+)"/g, (m, rel) => (fs.existsSync(path.join(tmp, rel)) ? JSON.stringify(dataUri(rel)) : m));
  code += js.replace(/<\/script/gi, '<\\/script') + '\n';
}
html = html.replace(/<script src="[^"]+" defer><\/script>/g, '');
html = html.replace(/<link rel="icon"[^>]*>/, '');

// The router reads the page's path. When the file is served from some other
// path (e.g. /something/index.html), reset it to "/" before the app starts.
const boot = `<script>try{if(!/^\\/(today|plan|progress|quiz)?$/.test(location.pathname))history.replaceState(null,'','/'+location.hash)}catch(e){}</script>`;
html = html.replace('</head>', `<style>html,body{background:#F6F7F9;color-scheme:light}</style>${boot}</head>`);
html = html.replace('</body>', () => `<script>${code}</script></body>`);

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Wrote ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
