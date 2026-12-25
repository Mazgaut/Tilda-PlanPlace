import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Historical Tilda URLs. Destinations are the nearest current help topics.
// Keep aliases out of the sitemap: the canonical articles remain the only entries.
const redirects = {
  'configurator_basics': 'osnovy-konfiguratora',
  'vychislaemie_znachenia': 'vychislyaemye-znacheniya',
  'math_methods': 'matematicheskie-vychisleniya',
  'menuap-zayavki-na-raschet': 'zayavki-na-raschet',
  'menuap-obshchij-funkcional': 'interfeys-sceny',
  'menuap-shablony-pisem': 'forma-zayavki-i-shablony-pisem',
  'menuap-dekory-i-materialy': 'dekory-i-tekstury',
  'menuap-karnizy': 'nastroyki-po-umolchaniyu',
  'menuap-komplekt_furny': 'prays-listy',
  'menuap-mojki': 'mojki',
  'menuap-kuhni-na-zakaz': 'scenariy-mebel-na-zakaz',
  'menuap-modules_kitchen': 'scenariy-modulnaya-seriynaya',
  'menuap-sozdanie-individualnyh-kuhonnyh-modulej': 'osnovy-konfiguratora',
  'menuap-3d-modeli-fasadov': '3d-modeli-fasadov',
};
const root = resolve('dist');
for (const [from, to] of Object.entries(redirects)) {
  const path = resolve(root, from);
  const target = 'https://help.planplace.online/' + to + '/';
  if (!existsSync(resolve(root, to, 'index.html'))) throw new Error('Missing redirect target: ' + to);
  if (existsSync(resolve(path, 'index.html'))) throw new Error('Redirect would overwrite a page: ' + from);
  mkdirSync(path, { recursive: true });
  const html = '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
    '<title>Страница справки перенесена</title><link rel="canonical" href="' + target + '">' +
    '<meta http-equiv="refresh" content="0;url=' + target + '"></head><body>' +
    '<p>Страница перенесена. <a href="' + target + '">Открыть актуальную статью</a>.</p>' +
    '<script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash);</script>' +
    '</body></html>';
  writeFileSync(resolve(path, 'index.html'), html, 'utf8');
}
console.log('Legacy aliases: ' + Object.keys(redirects).length);
