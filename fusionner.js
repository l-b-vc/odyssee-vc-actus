// Ajoute les nouvelles actus conformes à actus.json. Usage : node fusionner.js nouvelles.json   (un tableau d'actus)
const fs = require('fs'), path = require('path'), { check, today, old } = require('./verifier.js'), F = path.join(__dirname, 'actus.json');
const one = n => check({ v: 1, at: today, items: [n] }), key = n => n.u.replace(/[?#].*$/, '').replace(/\/$/, '');
const now = JSON.parse(fs.readFileSync(F, 'utf8')), add = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); if (!Array.isArray(add)) throw new Error('un tableau est attendu');
const urls = new Set(), titles = new Set(), keep = []; let n = 0; const known = new Set(now.items.map(key));
for (const x of [...add, ...now.items.filter(x => x.d >= old)]) { const bad = one(x); if (bad.length) { console.log('écartée :', String(Array.isArray(x?.t) ? x.t[0] : x?.t).slice(0, 70), '|', bad.map(b => b.replace(/^actu 1 : /, '')).join(' ; ')); continue; }
  if (urls.has(key(x)) || titles.has(x.t[0])) continue; urls.add(key(x)); titles.add(x.t[0]); if (!known.has(key(x))) n++; keep.push(x); }
const out = { v: 1, at: today, items: keep.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0).slice(0, 30) }, bad = check(out);
if (bad.length) { console.error(bad.join('\n') + '\nactus.json n’a pas été modifié.'); process.exit(1); }
fs.writeFileSync(F, JSON.stringify(out, null, 1) + '\n'); console.log(`${n} nouvelle(s), ${out.items.length} au total, à jour au ${out.at}`);
