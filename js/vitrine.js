import { GPS, PILOTES } from './data.js';
import { CONFIG } from './config.js';

document.getElementById('troupe').innerHTML = PILOTES.map((p) => `<img src="assets/pilotes/${p.id}.webp" width="240" height="240" loading="lazy" alt="${p.nom}" title="${p.nom}">`).join('');
document.getElementById('circuits').innerHTML = GPS.map((g, i) => `<figure><img src="assets/gp/${g.img}.webp" width="762" height="506" loading="lazy" alt=""><figcaption><small>GP ${i + 1}${g.s ? ' · Sprint' : ''}</small><b>${g.nom}</b><span>${g.dates}</span></figcaption></figure>`).join('');

const jours = Math.ceil((Date.UTC(2027, 2, 12) - Date.now()) / 864e5);
if (jours > 0) {
  const d = document.getElementById('depart');
  d.innerHTML = `<b>${jours}</b> jour${jours > 1 ? 's' : ''} avant le premier Grand Prix de 2027`;
  d.hidden = false;
}
if (CONFIG.supabaseUrl) {
  document.querySelectorAll('[data-demo]').forEach((x) => { x.hidden = true; });
  document.querySelectorAll('[data-ligne]').forEach((x) => { x.hidden = false; });
}
