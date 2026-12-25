import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
const root = resolve('dist');
const host = 'https://help.planplace.online/';
let count = 0;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name === 'index.html') {
      const old = readFileSync(path, 'utf8');
      const existing = /<link rel="canonical" href="(https:\/\/help\.planplace\.online\/[^"]*)"/.exec(old);
      const route = relative(root, dir).split(sep).join('/');
      const target = existing?.[1] ?? host + (route ? route + '/' : '');
      if (!target.startsWith(host)) throw new Error('Unexpected redirect target ' + target);
      const html = '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
        '<title>Справочный центр PlanPlace переехал</title><link rel="canonical" href="' + target + '">' +
        '<meta http-equiv="refresh" content="0;url=' + target + '"></head><body>' +
        '<p>Справочный центр переехал. <a href="' + target + '">Открыть текущую статью</a>.</p>' +
        '<script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash);</script></body></html>';
      writeFileSync(path, html, 'utf8');
      count++;
    }
  }
}
walk(root);
console.log('Canonical redirect pages: ' + count);

// No alternate-host URLs in the old sitemap; refer to the canonical sitemap instead.
for (const name of readdirSync(root).filter(n => /^sitemap.*\.xml$/.test(n))) {
  const path = resolve(root, name);
  const xml = readFileSync(path, 'utf8').replaceAll('https://mazgaut.github.io/Tilda-PlanPlace/', host);
  writeFileSync(path, xml, 'utf8');
}