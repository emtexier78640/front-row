// Barème de Front Row (page « Règles et points » du Figma). Fonctions pures, testées dans test/.

export function scoreGrille(call, res) {
  const lignes = [];
  let exact = 0, proche = 0;
  call.forEach((id, i) => {
    const d = Math.abs(res.indexOf(id) - i);
    if (d === 0) exact++;
    else if (d === 1) proche++;
  });
  if (exact) lignes.push([`${exact} pilote${exact > 1 ? 's' : ''} à la place exacte`, exact * 5]);
  if (proche) lignes.push([`${proche} pilote${proche > 1 ? 's' : ''} à une place près`, proche * 2]);
  if (call[0] === res[0]) lignes.push(['Le vainqueur', 10]);
  if (memes(call, res, 3)) lignes.push(["Le podium dans l'ordre", 15]);
  let total = somme(lignes);
  if (memes(call, res, 10)) { lignes.push(['Top 10 parfait : points doublés', total]); total *= 2; }
  return { total, lignes };
}

export function scorePodium(call, res) {
  const lignes = [];
  const top = res.slice(0, 3);
  call.forEach((id, i) => {
    if (top[i] === id) lignes.push([`Le ${PLACE(i)} exact`, [15, 10, 8][i]]);
    else if (top.includes(id)) lignes.push([`${PLACE(i)} : bon pilote, mauvaise marche`, 3]);
  });
  if (memes(call, res, 3)) lignes.push(["Les trois dans l'ordre", 10]);
  return { total: somme(lignes), lignes };
}

/** Course : la grille complète et le mode podium ne se cumulent pas. */
export const scoreCourse = (call, res) => (call.mode === 'podium' ? scorePodium(call.ordre, res) : scoreGrille(call.ordre, res));

export function scoreQualifs(call, res) {
  const { ordre } = call;
  const lignes = [];
  if (ordre[0] === res[0]) lignes.push(['La pole', 10]);
  if (memes(ordre, res, 3)) lignes.push(["Le top 3 dans l'ordre", 8]);
  const q3 = ordre.slice(0, 10).filter((id, i) => res[i] === id).length;
  if (q3) lignes.push([`${q3} à la place exacte dans le top 10`, q3 * 2]);
  return { total: somme(lignes), lignes };
}

export function scoreSprint(call, res) {
  const base = Math.round(scoreCourse(call, res).total * 0.5);
  const lignes = [];
  if (base) lignes.push(['La Sprint, points divisés par deux', base]);
  if (call.ordre[0] === res[0]) lignes.push(['Le vainqueur de la Sprint', 5]);
  return { total: somme(lignes), lignes };
}

// --- Paris : de 10 pts à 30 % du solde, 50 pts offerts par GP ---
export const MISE_MIN = 10;
export const OFFERTS = 50;
export const miseMax = (solde, offerts = 0) => Math.max(Math.floor(solde * 0.3), offerts);
export const gain = (mise, cote) => Math.round(mise * cote);

// --- Saison : plus le call est posé tôt, plus il rapporte ---
/** courus = nombre de GP déjà courus. */
export function multiplicateur(courus, pauseEte = 13) {
  if (courus < 1) return 3;
  if (courus < 5) return 2; // avant le 6e GP
  return courus < pauseEte ? 1.5 : 1;
}

export function scoreChampionnat(call, res, type, mult = 1) {
  const [champion, place] = type === 'pilotes' ? [100, 10] : [80, 8];
  const exact = call.filter((id, i) => res[i] === id).length;
  return Math.round(((call[0] === res[0] ? champion : 0) + exact * place) * mult);
}

/** call / res : { ecurie: [pilote, pilote] }. Les baquets officiels ne rapportent rien. */
export function scoreGrilleSuivante(call, res, officiels = {}, rookies = [], mult = 1) {
  let pts = 0;
  for (const e of Object.keys(res)) {
    const verrou = (officiels[e] || []).filter(Boolean);
    const bons = (call[e] || []).filter((id) => id && !verrou.includes(id) && res[e].includes(id));
    pts += bons.length * 10 + bons.filter((id) => rookies.includes(id)).length * 15;
    if (bons.length && bons.length + verrou.length === 2) pts += 10;
  }
  return Math.round(pts * mult);
}

const PLACE = (i) => (i ? `${i + 1}e` : '1er');
const memes = (a, b, n) => a.length >= n && a.slice(0, n).every((x, i) => x === b[i]);
const somme = (l) => l.reduce((t, [, v]) => t + v, 0);


// --- Vrais points F1, pour classer les championnats ---
const BAREME_F1 = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const BAREME_SPRINT = [8, 7, 6, 5, 4, 3, 2, 1];
/** Ajoute les points d'un week-end au cumul { pilote: points }. */
export function compterF1(cumul, r) {
  r.course.forEach((id, i) => { if (!r.abandons.includes(id)) cumul[id] = (cumul[id] || 0) + (BAREME_F1[i] || 0); });
  r.sprint?.forEach((id, i) => { cumul[id] = (cumul[id] || 0) + (BAREME_SPRINT[i] || 0); });
  return cumul;
}
export const humeur = (total) => (total >= 60 ? 'euphorique' : total >= 25 ? 'malin' : total > 0 ? 'content' : total < 0 ? 'enerve' : 'triste');
