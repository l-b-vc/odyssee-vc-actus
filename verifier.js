// Contrôle actus.json avant chaque mise à jour. Usage : node verifier.js [fichier]
const fs = require('fs'), path = require('path');
const PL = ['genesia', 'fundara', 'gradia', 'mosaika', 'sourcia', 'metrika', 'valora', 'dilutia', 'termina', 'liquida'], KEYS = 'a,c,d,o,pl,s,t,u';
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date()), old = new Date(Date.now() - 61 * 864e5).toISOString().slice(0, 10);
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d)) && new Date(d).toISOString().slice(0, 10) === d;
const text = (v, max, w) => { if (typeof v !== 'string' || !v.trim()) return w + ' vide'; if (v.length > max) return `${w} trop long (${v.length} > ${max})`; if (/[<>]|\*\*|https?:|\[[^\]]*\]\(/.test(v)) return w + ' : HTML, markdown ou lien interdit'; return ''; };
// Renvoie la liste des problèmes (vide si tout va bien).
function check(x) { const bad = [];
if (Object.keys(x || {}).sort().join() !== 'at,items,v') return ['racine : attendu { v, at, items }'];
if (x.v !== 1) bad.push('v doit valoir 1');
if (!isDay(x.at) || x.at > today) bad.push('at : date invalide ou future');
if (!Array.isArray(x.items) || x.items.length < 1 || x.items.length > 30) bad.push('items : 1 à 30 actus');
const urls = new Set(), titles = new Set(); let prev = '9999';
(Array.isArray(x.items) ? x.items : []).forEach((n, i) => { const B = m => m && bad.push(`actu ${i + 1} : ${m}`);
  if (Object.keys(n || {}).sort().join() !== KEYS) return B('champs attendus ' + KEYS);
  if (!['deal', 'fonds', 'prix', 'exit'].includes(n.c)) B('c inconnu');
  if (!isDay(n.d) || n.d > today) B('d : date invalide ou future'); else { if (n.d < old) B('plus de 60 jours'); if (n.d > prev) B('ordre : la plus récente en premier'); prev = n.d; }
  if (typeof n.a !== 'number' || !(n.a >= 0 && n.a <= 200000)) B('a : millions d’euros, nombre positif');
  for (const [k, max] of [['t', 140], ['s', 420]]) { if (!Array.isArray(n[k]) || n[k].length !== 2) B(k + ' : [français, anglais]'); else { B(text(n[k][0], max, k + ' français')); B(text(n[k][1], max, k + ' anglais')); if (n[k][0] === n[k][1]) B(k + ' : le français et l’anglais sont identiques'); } }
  B(text(n.o, 60, 'o')); if (!PL.includes(n.pl)) B('pl inconnu');
  let u; try { u = new URL(n.u); } catch { return B('u : adresse invalide'); }
  if (u.protocol !== 'https:' || u.username || u.port) B('u : https simple attendu'); if (u.pathname.replace(/\/$/, '').length < 12) B('u : il faut l’adresse directe de l’article');
  if (urls.has(n.u)) B('lien en double'); urls.add(n.u); if (Array.isArray(n.t) && titles.has(n.t[0])) B('titre en double'); titles.add(n.t?.[0]); });
return bad; }
module.exports = { check, today, old };
if (require.main === module) {
  let x; try { x = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, 'actus.json'), 'utf8')); } catch (e) { console.error('JSON illisible : ' + e.message); process.exit(1); }
  const bad = check(x); if (bad.length) { console.error(bad.join('\n') + `\n${bad.length} problème(s) : ne rien envoyer.`); process.exit(1); }
  console.log(`OK : ${x.items.length} actus, à jour au ${x.at}`);
}
