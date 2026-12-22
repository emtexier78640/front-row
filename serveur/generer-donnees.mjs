// Écrit donnees.sql (calendrier et cotes) à partir de js/data.js. À relancer si le calendrier ou les cotes changent.
import { writeFileSync } from 'node:fs';
import { GPS, PARIS } from '../js/data.js';
const MOIS = { mars: 3, avril: 4, mai: 5, juin: 6, 'juil.': 7, 'août': 8, 'sept.': 9, 'oct.': 10, 'nov.': 11, 'déc.': 12 };
const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
// Clôture provisoire : le vendredi à 00:00 UTC, donc avant toute séance officielle. À régler avec les vrais horaires.
const vendredi = (d) => { const [debut, reste] = d.split('-'); const [j, m] = debut.split(' '); const mois = MOIS[m] || MOIS[reste.split(' ')[1]]; return `2027-${String(mois).padStart(2, '0')}-${j.padStart(2, '0')} 00:00:00+00`; };
const sql = `-- Généré par serveur/generer-donnees.mjs. Ne remplace pas une clôture déjà réglée à la main.
insert into public.grand_prix (manche, nom, sprint, cloture) values
${GPS.map((g, i) => `  (${i}, ${q(g.nom)}, ${g.s}, '${vendredi(g.dates)}')`).join(',\n')}
on conflict (manche) do nothing;

insert into public.cotes (pari, opt, cote) values
${PARIS.flatMap((p) => p.o.map((o) => `  (${q(p.id)}, ${q(o.id)}, ${o.cote})`)).join(',\n')}
on conflict (pari, opt) do update set cote = excluded.cote;
`;
writeFileSync(new URL('./donnees.sql', import.meta.url), sql);
