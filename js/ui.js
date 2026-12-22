// Briques d'interface : icônes du Figma, composants, feuille, toast, liste à glisser, story.
import { PIL, ECU } from './data.js';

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
  search: [18, st(1.5, ['M13.5 8.25C13.5 11.1495 11.1495 13.5 8.25 13.5C5.35051 13.5 3 11.1495 3 8.25C3 5.35051 5.35051 3 8.25 3C11.1495 3 13.5 5.35051 13.5 8.25Z', 'M15.75 15.75L12.525 12.525'])],
  close: [20, st(1.66667, ['M15 5L5 15M5 5L15 15'])],
  chat: [24, st(2, ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'])],
  agenda: [24, st(2, ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'M16 2v4M8 2v4M3 10h18'])],
  image: [24, st(2, ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M9 7a2 2 0 1 1 0 4a2 2 0 0 1 0-4Z', 'M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21'])],
  crayon: [24, st(2, ['M12 20h9', 'M16.4 3.6a2 2 0 0 1 3 3L7.4 18.6 3 20l1.4-4.4Z'])],
  send: [18, st(1.5, ['M16.5 1.5L8.25 9.75', 'M16.5 1.5L11.25 16.5L8.25 9.75L1.5 6.75L16.5 1.5Z'])],
};
export const ic = (n, t = ICONES[n][0]) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 ${ICONES[n][0]} ${ICONES[n][0]}" aria-hidden="true">${ICONES[n][1]}</svg>`;
export const cadenas = '<svg class="ic" width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M9 6H3C1.89543 6 1 6.89543 1 8V11.5C1 12.6046 1.89543 13.5 3 13.5H9C10.1046 13.5 11 12.6046 11 11.5V8C11 6.89543 10.1046 6 9 6Z" fill="#8C8A96"/><path d="M3.19995 6V4.3C3.19995 3.55739 3.49495 2.8452 4.02005 2.3201C4.54515 1.795 5.25734 1.5 5.99995 1.5C6.74256 1.5 7.45475 1.795 7.97985 2.3201C8.50495 2.8452 8.79995 3.55739 8.79995 4.3V6" stroke-width="1.6" stroke="#8C8A96" fill="none"/></svg>';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const cote = (n) => `×\u00a0${String(n).replace('.', ',')}`;
export const pts = (n) => `${n} pt${Math.abs(n) > 1 ? 's' : ''}`;
export const signe = (n) => (n >= 0 ? `+${n}` : `−${-n}`);
export const logo = `<span class="logo"><img src="${RACINE}assets/logo/ligne-sombre.svg" alt="Front Row"></span>`;
export const logoBloc = `<span class="logo"><img src="${RACINE}assets/logo/bloc-sombre.svg" alt="Front Row"></span>`;
export const img = (src, cls = '', alt = '') => `<img src="${RACINE}assets/${src}.webp" class="${cls}" alt="${alt}">`;
/** « Monaco » → « de Monaco », « Italie » → « d'Italie », « Japon » → « du Japon » */
export const de = (n) => (n === 'États-Unis' ? `des ${n}` : ['Portugal', 'Japon', 'Canada', 'Brésil', 'Qatar', 'Mexique'].includes(n) ? `du ${n}` : /^[AEIOUÉ]/.test(n) ? `d'${n}` : `de ${n}`);

export const rond = (icone, attr, label, cls = '') => `<button class="rond ${cls}" ${attr} aria-label="${label}">${ic(icone, 20)}</button>`;
export const retour = (vers) => rond('chev', vers ? `data-go="${vers}"` : 'data-a="retour"', 'Retour');
export const entete = (titre, { pastille = '', citron = false, droite = '<span class="rond vide"></span>', vers } = {}) =>
  `<header class="entete">${retour(vers)}<div><h1>${titre}</h1>${pastille ? `<span class="pastille ${citron ? 'citron' : ''}">${pastille}</span>` : ''}</div>${droite}</header>`;
export const info = rond('info', 'data-go="regles"', 'Règles et points');
export const bouton = (t, attr, cls = '') => `<button class="btn ${cls}" ${attr}>${t}</button>`;
export const onglets = (l, actif, action, cls = '') =>
  `<div class="onglets ${cls}" role="tablist">${l.map(([id, nom]) => `<button role="tab" aria-selected="${id === actif}" data-a="${action}" data-v="${id}">${nom}</button>`).join('')}</div>`;
export const initiale = (nom, c, cls = '') => `<span class="ini ${c} ${cls}">${esc(nom.trim()[0]?.toUpperCase() || '?')}</span>`;
export const avatarPilote = (id) => `<span class="ini pil" style="background:${ECU[PIL[id].e].c}">${PIL[id].nom[0]}</span>`;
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

export function frise(mult, avant, petit = false) {
  const pas = [[3, 'GP 1'], [2, 'GP 6'], [1.5, 'Été'], [1, 'Après']];
  const texte = { 3: 'avant<br>le premier GP', 2: 'avant<br>le 6e GP', 1.5: `avant<br>${avant}`, 1: 'après<br>la pause d\'été' }[mult];
  return `<section class="frise ${petit ? 'petit' : ''}"><div class="haut"><b>${cote(mult)}</b><span>si tu valides ${texte}</span></div>
    <ol>${pas.map(([m, l]) => `<li class="${m > mult ? 'passe' : m === mult ? 'ici' : ''}"><b>${cote(m)}</b><i></i><span>${l}</span></li>`).join('')}</ol></section>`;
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

/** Feuille de choix avec recherche. liste : [{id, nom, info, img?}] */
export function choisir(titre, liste, cb) {
  const ligne = (o) => `<button class="choix" data-id="${o.id}">${o.img ? img(o.img, 'mini') : ''}<span><b>${o.nom}</b><small>${o.info || ''}</small></span>${o.droite ? `<em>${o.droite}</em>` : ''}</button>`;
  const d = feuille(`<h2>${titre}</h2><label class="recherche">${ic('search')}<input type="search" placeholder="Rechercher" aria-label="Rechercher"></label><div class="liste-choix">${liste.map(ligne).join('')}</div>`);
  d.querySelector('input').addEventListener('input', (e) => {
    const q = norm(e.target.value);
    d.querySelectorAll('.choix').forEach((b) => { b.hidden = !norm(b.textContent).includes(q); });
  });
  d.querySelector('.liste-choix').addEventListener('click', (e) => {
    const b = e.target.closest('.choix');
    if (b) { fermer(); cb(b.dataset.id); }
  });
}
export const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Liste à réordonner : glisser la poignée, ou flèches haut/bas au clavier. */
export function triable(ul, surChange) {
  const defile = ul.closest('.corps');
  const numeroter = () => [...ul.children].forEach((li, i) => { li.querySelector('.place').textContent = `P${i + 1}`; });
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
export const ligneTri = (id, i, avatar, nom, sous) => `<li data-id="${id}"><b class="place">P${i + 1}</b>${avatar}<span class="qui"><b>${nom}</b>${sous ? `<small>${sous}</small>` : ''}</span>
  <button class="poignee-tri" aria-label="Déplacer ${nom} (flèches haut et bas)"><i></i><i></i><i></i></button></li>`;

/** Story 1080 × 1920 : partage natif sur téléphone, téléchargement sinon. */
export async function story({ titre, grand, sous, lignes = [], mascotte = 'euphorique' }) {
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1920;
  const x = c.getContext('2d');
  await Promise.all(['800 60px "Plus Jakarta Sans"', '500 40px "Plus Jakarta Sans"'].map((f) => document.fonts.load(f)));
  const im = new Image();
  im.src = `${RACINE}assets/mascotte/${mascotte}.webp`;
  const lg = new Image();
  lg.src = `${RACINE}assets/logo/ligne-sombre.svg`;
  await Promise.all([im.decode(), lg.decode()]);
  const txt = (t, y, taille, couleur, poids = 800, max = 920) => {
    x.font = `${poids} ${taille}px "Plus Jakarta Sans"`;
    x.fillStyle = couleur;
    x.fillText(t, 540, y, max);
  };
  x.fillStyle = '#1c1b21'; x.fillRect(0, 0, 1080, 1920);
  x.textAlign = 'center';
  const hl = 560 * lg.height / lg.width;
  x.drawImage(lg, 260, 160 - hl / 2, 560, hl);
  x.globalCompositeOperation = 'lighten'; x.drawImage(im, 240, 270, 600, 600); x.globalCompositeOperation = 'source-over';
  txt(titre, 980, 62, '#fff');
  if (grand) txt(grand, 1190, 190, '#ffe04a');
  if (sous) txt(sous, grand ? 1290 : 1050, 42, '#8c8a96', 500);
  const y0 = grand ? 1360 : 1130;
  lignes.slice(0, 3).forEach((l, i) => {
    x.fillStyle = ['#ffe04a', '#cdb8ff', '#ede5ff'][i];
    x.beginPath(); x.roundRect(140, y0 + i * 140, 800, 116, 36); x.fill();
    txt(l, y0 + 76 + i * 140, 48, '#1c1b21', 800, 740);
  });
  txt('Ta place est devant.', 1850, 40, '#8c8a96', 500);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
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
export async function copier(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg); } catch { toast(t); }
}
