// Briques d'interface : icônes du Figma, composants, feuille, toast, liste à glisser, story.
import { CAND } from './data.js';

export const RACINE = new URL('../', import.meta.url).href; // l'appli vit dans app/, les fichiers communs à la racine

const st = (w, d) => `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d.map((x) => `<path d="${x}"/>`).join('')}</g>`;
// [taille du viewBox, contenu] : tracés exportés tels quels du Figma
const ICONES = {
  chev: [20, st(1.66667, ['M12.5 15L7.5 10L12.5 5'])],
  grid: [24, st(2, ['M4.5 3H8.5C9.32843 3 10 3.67157 10 4.5V8.5C10 9.32843 9.32843 10 8.5 10H4.5C3.67157 10 3 9.32843 3 8.5V4.5C3 3.67157 3.67157 3 4.5 3Z', 'M15.5 3H19.5C20.3284 3 21 3.67157 21 4.5V8.5C21 9.32843 20.3284 10 19.5 10H15.5C14.6716 10 14 9.32843 14 8.5V4.5C14 3.67157 14.6716 3 15.5 3Z', 'M4.5 14H8.5C9.32843 14 10 14.6716 10 15.5V19.5C10 20.3284 9.32843 21 8.5 21H4.5C3.67157 21 3 20.3284 3 19.5V15.5C3 14.6716 3.67157 14 4.5 14Z', 'M15.5 14H19.5C20.3284 14 21 14.6716 21 15.5V19.5C21 20.3284 20.3284 21 19.5 21H15.5C14.6716 21 14 20.3284 14 19.5V15.5C14 14.6716 14.6716 14 15.5 14Z'])],
  bell: [24, st(2, ['M6 8C6 6.4087 6.63214 4.88258 7.75736 3.75736C8.88258 2.63214 10.4087 2 12 2C13.5913 2 15.1174 2.63214 16.2426 3.75736C17.3679 4.88258 18 6.4087 18 8C18 15 21 17 21 17H3C3 17 6 15 6 8Z', 'M10.3 21C10.4674 21.3044 10.7134 21.5583 11.0125 21.7352C11.3115 21.912 11.6526 22.0053 12 22.0053C12.3474 22.0053 12.6885 21.912 12.9875 21.7352C13.2865 21.5583 13.5326 21.3044 13.7 21'])],
  users: [20, st(1.66667, ['M13.3334 17.5V15.8333C13.3334 14.9493 12.9822 14.1014 12.357 13.4763C11.7319 12.8512 10.8841 12.5 10 12.5H5.00002C4.11597 12.5 3.26812 12.8512 2.643 13.4763C2.01788 14.1014 1.66669 14.9493 1.66669 15.8333V17.5', 'M10.8334 5.83333C10.8334 7.67428 9.34097 9.16667 7.50002 9.16667C5.65907 9.16667 4.16669 7.67428 4.16669 5.83333C4.16669 3.99238 5.65907 2.5 7.50002 2.5C9.34097 2.5 10.8334 3.99238 10.8334 5.83333Z', 'M18.3333 17.5V15.8333C18.3328 15.0948 18.0869 14.3773 17.6345 13.7936C17.182 13.2099 16.5484 12.793 15.8333 12.6083', 'M13.3333 2.60834C14.0503 2.79192 14.6858 3.20892 15.1397 3.7936C15.5935 4.37827 15.8398 5.09736 15.8398 5.8375C15.8398 6.57765 15.5935 7.29674 15.1397 7.88141C14.6858 8.46609 14.0503 8.88309 13.3333 9.06667'])],
  invite: [20, st(1.66667, ['M13.3334 17.5V15.8333C13.3334 14.9493 12.9822 14.1014 12.357 13.4763C11.7319 12.8512 10.8841 12.5 10 12.5H5.00002C4.11597 12.5 3.26812 12.8512 2.643 13.4763C2.01788 14.1014 1.66669 14.9493 1.66669 15.8333V17.5', 'M10.8334 5.83333C10.8334 7.67428 9.34097 9.16667 7.50002 9.16667C5.65907 9.16667 4.16669 7.67428 4.16669 5.83333C4.16669 3.99238 5.65907 2.5 7.50002 2.5C9.34097 2.5 10.8334 3.99238 10.8334 5.83333Z', 'M15.8333 6.66666V11.6667M18.3333 9.16666H13.3333'])],
  news: [22, st(1.83333, ['M4.58333 3.66669H17.4167C18.4292 3.66669 19.25 4.4875 19.25 5.50002V16.5C19.25 17.5125 18.4292 18.3334 17.4167 18.3334H4.58333C3.57081 18.3334 2.75 17.5125 2.75 16.5V5.50002C2.75 4.4875 3.57081 3.66669 4.58333 3.66669Z', 'M6.41669 7.33331H15.5834M6.41669 11H15.5834M6.41669 14.6666H11.9167'])],
  house: [22, st(1.83333, ['M2.75 9.16667L11 2.75L19.25 9.16667V18.3333C19.25 18.8196 19.0568 19.2859 18.713 19.6297C18.3692 19.9735 17.9029 20.1667 17.4167 20.1667H13.75V13.75H8.25V20.1667H4.58333C4.0971 20.1667 3.63079 19.9735 3.28697 19.6297C2.94315 19.2859 2.75 18.8196 2.75 18.3333V9.16667Z'])],
  flag: [22, st(1.83333, ['M4.58331 20.1667V3.66669H15.5833L13.75 7.33335L15.5833 11H4.58331'])],
  trophy: [22, st(1.83333, ['M7.33329 19.25H14.6666M11 15.5834V19.25M6.41663 3.66669H15.5833V8.25002C15.5833 9.4656 15.1004 10.6314 14.2409 11.4909C13.3813 12.3505 12.2155 12.8334 11 12.8334C9.78438 12.8334 8.6186 12.3505 7.75905 11.4909C6.89951 10.6314 6.41663 9.4656 6.41663 8.25002V3.66669Z', 'M15.5833 4.58331H18.3333V6.41665C18.3333 7.14599 18.0436 7.84547 17.5278 8.36119C17.0121 8.87692 16.3126 9.16665 15.5833 9.16665M6.41663 4.58331H3.66663V6.41665C3.66663 7.14599 3.95636 7.84547 4.47208 8.36119C4.98781 8.87692 5.68728 9.16665 6.41663 9.16665'])],
  user: [22, st(1.83333, ['M14.6666 7.33335C14.6666 9.3584 13.025 11 11 11C8.97494 11 7.33331 9.3584 7.33331 7.33335C7.33331 5.30831 8.97494 3.66669 11 3.66669C13.025 3.66669 14.6666 5.30831 14.6666 7.33335Z', 'M3.66669 19.25V18.3333C3.66669 16.8746 4.24615 15.4757 5.2776 14.4442C6.30905 13.4128 7.708 12.8333 9.16669 12.8333H12.8334C14.292 12.8333 15.691 13.4128 16.7224 14.4442C17.7539 15.4757 18.3334 16.8746 18.3334 18.3333V19.25'])],
  share: [20, st(1.66667, ['M3.33325 10V15.8333C3.33325 16.2754 3.50885 16.6993 3.82141 17.0118C4.13397 17.3244 4.55789 17.5 4.99992 17.5H14.9999C15.4419 17.5 15.8659 17.3244 16.1784 17.0118C16.491 16.6993 16.6666 16.2754 16.6666 15.8333V10', 'M6.66675 5.00001L10.0001 1.66667L13.3334 5.00001M10.0001 1.66667V13.3333'])],
  info: [20, st(1.66667, ['M17.5 10C17.5 14.1421 14.1421 17.5 10 17.5C5.85786 17.5 2.5 14.1421 2.5 10C2.5 5.85786 5.85786 2.5 10 2.5C14.1421 2.5 17.5 5.85786 17.5 10Z', 'M10 13.3333V10M10 6.66667H10.0083'])],
  plus: [20, st(1.66667, ['M10.0001 4.16669V15.8334M4.16675 10H15.8334'])],
  close: [20, st(1.66667, ['M15 5L5 15M5 5L15 15'])],
  chat: [24, st(2, ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'])],
  agenda: [24, st(2, ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'M16 2v4M8 2v4M3 10h18'])],
  image: [24, st(2, ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M9 7a2 2 0 1 1 0 4a2 2 0 0 1 0-4Z', 'M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21'])],
  crayon: [24, st(2, ['M12 20h9', 'M16.4 3.6a2 2 0 0 1 3 3L7.4 18.6 3 20l1.4-4.4Z'])],
  envoi: [24, st(2.4, ['M12 19V5M6 11l6-6 6 6'])],
};
export const ic = (n, t = ICONES[n][0]) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 ${ICONES[n][0]} ${ICONES[n][0]}" aria-hidden="true">${ICONES[n][1]}</svg>`;
export const cadenas = '<svg class="ic" width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M9 6H3C1.89543 6 1 6.89543 1 8V11.5C1 12.6046 1.89543 13.5 3 13.5H9C10.1046 13.5 11 12.6046 11 11.5V8C11 6.89543 10.1046 6 9 6Z" fill="#8C8A96"/><path d="M3.19995 6V4.3C3.19995 3.55739 3.49495 2.8452 4.02005 2.3201C4.54515 1.795 5.25734 1.5 5.99995 1.5C6.74256 1.5 7.45475 1.795 7.97985 2.3201C8.50495 2.8452 8.79995 3.55739 8.79995 4.3V6" stroke-width="1.6" stroke="#8C8A96" fill="none"/></svg>';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const cote = (n) => `×\u00a0${String(n).replace('.', ',')}`;
export const pts = (n) => `${n} pt${Math.abs(n) > 1 ? 's' : ''}`;
export const signe = (n) => (n >= 0 ? `+${n}` : `−${-n}`);
/** En petit : le mot seul, d'une couleur. En grand : le logo avec le F en couleurs. */
export const NATIF = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null; // appli installée depuis un APK ou un magasin
export const logo = `<span class="logo"><img src="${RACINE}assets/logo/mot-sombre.svg" alt="Front Row"></span>`;
export const logoGrand = `<span class="logo grand"><img src="${RACINE}assets/logo/ligne-sombre.svg" alt="Front Row"></span>`;
export const img = (src, cls = '', alt = '') => `<img src="${RACINE}assets/${src}.webp" class="${cls}" alt="${alt}">`;
/** « Monaco » → « de Monaco », « Italie » → « d'Italie », « Japon » → « du Japon » */
export const de = (n) => (n === 'États-Unis' ? `des ${n}` : ['Portugal', 'Japon', 'Canada', 'Brésil', 'Qatar', 'Mexique'].includes(n) ? `du ${n}` : /^[AEIOUÉ]/.test(n) ? `d'${n}` : `de ${n}`);

export const rond = (icone, attr, label, cls = '') => `<button class="rond ${cls}" ${attr} aria-label="${label}">${ic(icone, 20)}</button>`;
export const retour = (vers) => rond('chev', vers ? `data-go="${vers}"` : 'data-a="retour"', 'Retour');
export const entete = (titre, { vers, droite = '', avant = '' } = {}) => `<header class="entete">${retour(vers)}${avant}<h1>${titre}</h1>${droite}</header>`;
export const bouton = (t, attr, cls = '') => `<button class="btn ${cls}" ${attr}>${t}</button>`;
export const onglets = (l, actif, action, cls = '') =>
  `<div class="onglets ${cls}" role="tablist">${l.map(([id, nom]) => `<button role="tab" aria-selected="${id === actif}" data-a="${action}" data-v="${id}">${nom}</button>`).join('')}</div>`;
/** Un perso : pilote (« leclerc ») ou émotion de la mascotte (« malin »). Rond sur fond noir, ou détouré. */
export const tete = (id, cls = '') => img(CAND[id] ? `pilotes/${id}` : `mascotte/${EMOJIS.includes(id) ? id : 'content'}`, `tete ${cls}`);
const EMOJIS = ['content', 'euphorique', 'fan', 'malin', 'concentre', 'stresse', 'choque', 'enerve', 'triste', 'endormi'];
export const perso = (id, cls = '') => img(`persos/${CAND[id] ? id : `m-${EMOJIS.includes(id) ? id : 'content'}`}`, `perso ${cls}`);
export const rang = (n) => (n === 1 ? '1er' : `${n.toLocaleString('fr-FR')}e`);
/** Podium de trois marches. l = [1er, 2e, 3e], chacun { image, nom, bas, attr } ou null (marche vide). */
export const podium = (l, cls = '') => `<div class="po ${cls}">${[1, 0, 2].map((i) => {
  const x = l[i], balise = x?.attr ? 'button' : 'div';
  return `<${balise} class="m${i + 1} ${x ? '' : 'libre'}" ${x?.attr || ''}>${x ? x.image : '<span class="vide">+</span>'}<span>${x ? x.nom : 'À toi'}</span><b>${x?.bas ?? `P${i + 1}`}</b></${balise}>`;
}).join('')}</div>`;
/** « 14:32 » aujourd'hui, « hier », « lundi » cette semaine, sinon « 12 mai ». */
export function heure(t) {
  if (!t) return '';
  const d = new Date(t), jours = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  if (jours <= 0) return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return jours === 1 ? 'hier' : jours < 7 ? d.toLocaleDateString('fr-FR', { weekday: 'long' }) : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
export const inter = (on, action, v, label) => `<button class="inter" role="switch" aria-checked="${!!on}" aria-label="${label}" data-a="${action}" data-v="${v}"><i></i></button>`;

const NAV = [['accueil', 'house', 'Accueil'], ['groupes', 'trophy', 'Groupes'], ['parier', 'plus', 'Nouveau pari ou modifier'], ['chat', 'chat', 'Chat'], ['profil', 'user', 'Profil']];
export const nav = (actif, nonLus = 0) => `<nav class="nav" aria-label="Navigation">${NAV.map(([r, i, l]) => `<button data-go="${r}" class="${r === 'parier' ? 'ajout' : ''}" aria-label="${l}${r === 'chat' && nonLus ? `, ${nonLus} non lu${nonLus > 1 ? 's' : ''}` : ''}" ${r === actif ? 'aria-current="page"' : ''}>${ic(i, r === 'parier' ? 26 : 22)}${r === 'chat' && nonLus ? `<em>${nonLus > 9 ? '9+' : nonLus}</em>` : ''}</button>`).join('')}</nav>`;

/** Réduit n'importe quelle image en vignette carrée, assez légère pour être gardée avec le profil ou le groupe. */
export async function vignette(fichier, cote = 192) {
  let im;
  try { im = await createImageBitmap(fichier); } catch { throw new Error("Cette image n'est pas lisible. Essaie en JPG ou PNG."); }
  const c = document.createElement('canvas'), k = Math.min(im.width, im.height);
  c.width = c.height = cote;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, cote, cote);
  x.imageSmoothingQuality = 'high';
  x.drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, cote, cote);
  const w = c.toDataURL('image/webp', 0.82);
  return w.startsWith('data:image/webp') ? w : c.toDataURL('image/jpeg', 0.82);
}

// --- Feuille et toast ---
const racine = () => document.getElementById('app');
let avantFeuille = null;
export function feuille(html, { sombre = false } = {}) {
  fermer();
  avantFeuille = document.activeElement;
  const d = document.createElement('div');
  d.className = 'voile';
  d.innerHTML = `<div class="feuille ${sombre ? 'sombre' : ''}" role="dialog" aria-modal="true" tabindex="-1"><i class="poignee"></i>${html}</div>`;
  d.addEventListener('click', (e) => { if (e.target === d) fermer(); });
  racine().append(d);
  d.firstChild.focus();
  return d;
}
export function fermer() {
  const v = racine().querySelector('.voile');
  if (!v) return false;
  v.remove();
  if (avantFeuille?.isConnected) avantFeuille.focus();
  return true;
}
export function toast(t) {
  racine().querySelector('.toast')?.remove();
  const d = document.createElement('div');
  d.className = 'toast';
  d.setAttribute('role', 'status');
  d.textContent = t;
  racine().append(d);
  setTimeout(() => d.remove(), 2600);
}

/** Liste à réordonner : glisser la poignée, ou flèches haut/bas au clavier. */
export function triable(ul, surChange) {
  const defile = ul.closest('.corps');
  const numeroter = () => [...ul.children].forEach((li, i) => { li.querySelector('.place').textContent = i + 1; });
  const fin = () => { numeroter(); surChange([...ul.children].map((li) => li.dataset.id)); };
  ul.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('.poignee-tri');
    if (!h || e.button) return;
    e.preventDefault();
    const li = h.closest('li');
    let y = e.clientY, vitesse = 0, actif = true;
    let decal = y - li.getBoundingClientRect().top;
    li.classList.add('glisse');
    const placer = () => {
      li.style.transform = '';
      const haut = y - decal;
      const milieu = haut + li.offsetHeight / 2;
      const prec = li.previousElementSibling, suiv = li.nextElementSibling;
      const centre = (n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; };
      if (prec && milieu < centre(prec)) { prec.before(li); numeroter(); return placer(); }
      if (suiv && milieu > centre(suiv)) { suiv.after(li); numeroter(); return placer(); }
      li.style.transform = `translateY(${haut - li.getBoundingClientRect().top}px)`;
    };
    const bouge = (ev) => {
      y = ev.clientY;
      const r = defile.getBoundingClientRect();
      vitesse = y < r.top + 60 ? -8 : y > r.bottom - 60 ? 8 : 0;
      placer();
    };
    const boucle = () => {
      if (!actif) return;
      if (vitesse) { defile.scrollTop += vitesse; placer(); }
      requestAnimationFrame(boucle);
    };
    const stop = () => {
      actif = false;
      li.style.transform = '';
      li.classList.remove('glisse');
      for (const t of ['pointerup', 'pointercancel']) window.removeEventListener(t, stop);
      window.removeEventListener('pointermove', bouge);
      fin();
    };
    window.addEventListener('pointermove', bouge);
    for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, stop);
    boucle();
  });
  ul.addEventListener('keydown', (e) => {
    const h = e.target.closest('.poignee-tri');
    if (!h || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const li = h.closest('li');
    if (e.key === 'ArrowUp') li.previousElementSibling?.before(li);
    else li.nextElementSibling?.after(li);
    h.focus();
    fin();
  });
}
export const ligneTri = (id, i, avatar, nom, sous) => `<li data-id="${id}"><b class="place">${i + 1}</b>${avatar}<span class="qui">${nom}${sous ? `<small>${sous}</small>` : ''}</span>
  <button class="poignee-tri" aria-label="Déplacer ${nom} (flèches haut et bas)"><i></i><i></i></button></li>`;

const charger = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
/** Image de story 1080 × 1920 : partage natif sur téléphone, téléchargement sinon.
 *  trio = trois pilotes sur les marches, ou grand + sous = un gros chiffre et sa légende. */
export async function story({ gp, mascotte = 'euphorique', titre, droite = '', trio, grand, sous = '', phrase, bas }) {
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1920;
  const x = c.getContext('2d');
  x.scale(3, 3); // on dessine sur 360 × 640
  const [fond, lg, m, ...p] = await Promise.all([charger(`${RACINE}assets/gp/${gp}.webp`), charger(`${RACINE}assets/logo/ligne-sombre.svg`), charger(`${RACINE}assets/persos/m-${mascotte}.webp`),
    ...(trio || []).map((id) => charger(`${RACINE}assets/pilotes/${id}.webp`)), document.fonts.load('800 60px "Plus Jakarta Sans"'), document.fonts.load('600 40px "Plus Jakarta Sans"')]);
  const texte = (t, a, b, taille, { couleur = '#1c1b21', poids = 800, align = 'left', max = 300 } = {}) => {
    x.font = `${poids} ${taille}px "Plus Jakarta Sans"`; x.letterSpacing = `${-taille * (poids > 700 ? 0.035 : 0)}px`; x.fillStyle = couleur; x.textAlign = align; x.fillText(t, a, b, max);
  };
  const boite = (a, b, l, h, rayon, couleur) => { x.fillStyle = couleur; x.beginPath(); x.roundRect(a, b, l, h, rayon); x.fill(); };
  x.fillStyle = '#1c1b21'; x.fillRect(0, 0, 360, 640);
  const k = Math.max(360 / fond.width, 380 / fond.height), l = fond.width * k;
  x.drawImage(fond, (360 - l) * 0.7, 0, l, fond.height * k);
  const g = x.createLinearGradient(0, 0, 0, 390);
  g.addColorStop(0, '#1c1b21b0'); g.addColorStop(0.4, '#1c1b2130'); g.addColorStop(0.97, '#1c1b21'); x.fillStyle = g; x.fillRect(0, 0, 360, 640);
  x.drawImage(lg, 77, 34, 206, 206 * lg.height / lg.width);
  const hm = 142, lm = hm * m.width / m.height;
  x.drawImage(m, 180 - lm / 2, 82, lm, hm);
  x.save(); boite(18, 212, 324, 246, 32, '#cdb8ff'); x.clip();
  texte(titre, 36, 244, 20, { max: 190 }); texte(droite, 324, 243, 14, { align: 'right', max: 120 });
  if (trio) [[1, 72, '#ffffff'], [0, 104, '#ffe04a'], [2, 52, '#ede5ff']].forEach(([i, h, couleur], n) => {
    const a = 36 + n * 98, cx = a + 46, haut = 458 - h;
    boite(a, haut, 92, h + 20, 15, couleur);
    texte(`P${i + 1}`, cx, haut + 32, 22, { align: 'center' });
    texte(CAND[trio[i]].nom, cx, haut - 9, 13, { align: 'center', max: 92 });
    x.save(); x.beginPath(); x.arc(cx, haut - 54, 29, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(cx, haut - 54, 26.5, 0, 7); x.clip();
    x.drawImage(p[i], cx - 26.5, haut - 80.5, 53, 53); x.restore();
  });
  else { texte(grand, 180, 366, 82, { align: 'center' }); texte(sous, 180, 408, 17, { align: 'center', poids: 600 }); }
  x.restore();
  texte(phrase, 24, 512, 35, { couleur: '#fff', max: 312 });
  boite(24, 540, 312, 56, 21, '#ffe04a');
  texte(bas, 180, 574, 16, { align: 'center', max: 290 });
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  if (NATIF) {
    const data = await new Promise((r) => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(blob); });
    try {
      const { uri } = await NATIF.Filesystem.writeFile({ path: 'front-row-story.png', data, directory: 'CACHE' });
      await partager({ files: [uri] });
    } catch { toast("L'image n'a pas pu être créée"); }
    return;
  }
  const f = new File([blob], 'front-row-story.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); } catch { /* partage annulé */ }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = f.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Story téléchargée');
}
/** Partage par le téléphone : fenêtre native dans l'appli Android ou iOS, celle du navigateur sinon. Renvoie false si rien n'est disponible. */
export async function partager(o) {
  const p = NATIF ? NATIF.Share : null;
  if (!p && !navigator.share) return false;
  try { await (p ? p.share(o) : navigator.share(o)); } catch { /* annulé */ }
  return true;
}
export async function copier(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg); } catch { toast(t); }
}
