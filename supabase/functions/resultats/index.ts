// js/data.js
var ECURIES = [
  { id: "mclaren", nom: "McLaren", c: "#ff8000" },
  { id: "ferrari", nom: "Ferrari", c: "#e8002d" },
  { id: "redbull", nom: "Red Bull", c: "#1e2a5a" },
  { id: "mercedes", nom: "Mercedes", c: "#2e3035" },
  { id: "aston", nom: "Aston Martin", c: "#00594f" },
  { id: "alpine", nom: "Alpine", c: "#0090d0" },
  { id: "williams", nom: "Williams", c: "#1868db" },
  { id: "racingbulls", nom: "Racing Bulls", c: "#1634cb" },
  { id: "audi", nom: "Audi", c: "#e10a17" },
  { id: "haas", nom: "Haas", c: "#e6002b" },
  { id: "cadillac", nom: "Cadillac", c: "#1c1c1e" }
];
var p = (id2, prenom, nom, e, f, rookie = false) => ({ id: id2, prenom, nom, e, f, rookie });
var PILOTES = [
  p("leclerc", "Charles", "Leclerc", "ferrari", 93),
  p("norris", "Lando", "Norris", "mclaren", 94),
  p("piastri", "Oscar", "Piastri", "mclaren", 92),
  p("verstappen", "Max", "Verstappen", "redbull", 94),
  p("russell", "George", "Russell", "mercedes", 91),
  p("hamilton", "Lewis", "Hamilton", "ferrari", 89),
  p("antonelli", "Kimi", "Antonelli", "mercedes", 89),
  p("alonso", "Fernando", "Alonso", "aston", 82),
  p("hadjar", "Isack", "Hadjar", "redbull", 85),
  p("sainz", "Carlos", "Sainz", "williams", 81),
  p("albon", "Alex", "Albon", "williams", 80),
  p("gasly", "Pierre", "Gasly", "alpine", 79),
  p("lawson", "Liam", "Lawson", "racingbulls", 77),
  p("hulkenberg", "Nico", "H\xFClkenberg", "audi", 77),
  p("bearman", "Oliver", "Bearman", "haas", 78),
  p("lindblad", "Arvid", "Lindblad", "racingbulls", 75),
  p("bortoleto", "Gabriel", "Bortoleto", "audi", 75),
  p("stroll", "Lance", "Stroll", "aston", 73),
  p("colapinto", "Franco", "Colapinto", "alpine", 72),
  p("camara", "Rafael", "C\xE2mara", "haas", 73, true),
  p("perez", "Sergio", "P\xE9rez", "cadillac", 72),
  p("bottas", "Valtteri", "Bottas", "cadillac", 72)
];
var PIL = Object.fromEntries(PILOTES.map((x) => [x.id, x]));
var ajouterRemplacants = (l = {}) => {
  for (const [id2, x] of Object.entries(l || {})) PIL[id2] ??= { id: id2, nom: String(x.nom).replace(/[<>&"']/g, ""), e: x.e, f: 0, reserve: true };
};
var ECU = Object.fromEntries(ECURIES.map((x) => [x.id, x]));
var gp = (img, nom, lieu, dates, s, circuit, km, tours, virages, depuis, note) => ({ img, nom, lieu, dates, s, circuit, km, tours, virages, depuis, note });
var GPS = [
  gp("bahrein", "Bahre\xEFn", "Sakhir", "12-14 mars", true, "Circuit international de Bahre\xEFn", 5.412, 57, 15, 2004, "Une course de nuit en plein d\xE9sert. Le sable pos\xE9 sur la piste change l'adh\xE9rence, et les longues lignes droites invitent \xE0 doubler."),
  gp("arabie", "Arabie saoudite", "Djeddah", "19-21 mars", false, "Corniche de Djeddah", 6.174, 50, 27, 2021, "Un circuit urbain tr\xE8s rapide, au bord de la mer Rouge. Les murs sont tout pr\xE8s : la safety car n'est jamais loin."),
  gp("australie", "Australie", "Melbourne", "2-4 avril", true, "Albert Park", 5.278, 58, 14, 1996, "Des routes de parc autour d'un lac, au c\u0153ur de la ville. La piste manque d'adh\xE9rence le vendredi et progresse tout le week-end."),
  gp("japon", "Japon", "Suzuka", "9-11 avril", true, "Suzuka", 5.807, 53, 18, 1987, "Le seul trac\xE9 en forme de huit de la saison. Les pilotes l'adorent pour ses \xAB S \xBB qui s'encha\xEEnent."),
  gp("chine", "Chine", "Shanghai", "16-18 avril", false, "Circuit international de Shanghai", 5.451, 56, 16, 2004, "Un premier virage en escargot et une ligne droite de plus d'un kilom\xE8tre avant l'\xE9pingle, le meilleur endroit pour attaquer."),
  gp("miami", "Miami", "Miami", "30 avril-2 mai", false, "Autodrome international de Miami", 5.412, 57, 19, 2022, "Trac\xE9 autour du stade des Dolphins. La chaleur et l'humidit\xE9 fatiguent les pneus autant que les pilotes."),
  gp("canada", "Canada", "Montr\xE9al", "21-23 mai", true, "Circuit Gilles-Villeneuve", 4.361, 70, 14, 1978, "Une \xEEle sur le Saint-Laurent, de gros freinages, et le \xAB mur des champions \xBB \xE0 la sortie de la derni\xE8re chicane."),
  gp("monaco", "Monaco", "Monte-Carlo", "4-6 juin", true, "Circuit de Monaco", 3.337, 78, 19, 1950, "Le trac\xE9 le plus court et le plus \xE9troit. Doubler y est presque impossible : la place sur la grille compte \xE9norm\xE9ment."),
  gp("portugal", "Portugal", "Portim\xE3o", "18-20 juin", false, "Autodrome international de l'Algarve", 4.653, 66, 15, 2020, "Des montagnes russes : la piste monte et descend sans arr\xEAt, avec plusieurs virages \xE0 l'aveugle."),
  gp("grandebretagne", "Grande-Bretagne", "Silverstone", "2-4 juil.", true, "Silverstone", 5.891, 52, 18, 1950, "Un ancien a\xE9rodrome, et le lieu de la toute premi\xE8re course du championnat du monde. Des virages rapides et une m\xE9t\xE9o joueuse."),
  gp("autriche", "Autriche", "Spielberg", "9-11 juil.", false, "Red Bull Ring", 4.326, 71, 10, 1970, "Un tour tr\xE8s court dans les Alpes. Les \xE9carts sont minuscules en qualifs, et les limites de piste co\xFBtent cher."),
  gp("belgique", "Belgique", "Spa", "23-25 juil.", false, "Spa-Francorchamps", 7.004, 44, 19, 1950, "Le plus long tour de la saison. Il peut pleuvoir \xE0 un bout du circuit et faire sec \xE0 l'autre."),
  gp("hongrie", "Hongrie", "Budapest", "30 juil.-1er ao\xFBt", false, "Hungaroring", 4.381, 70, 14, 1986, "Un trac\xE9 sinueux, souvent sous la chaleur. On y double peu : la strat\xE9gie d'arr\xEAts fait la diff\xE9rence."),
  gp("italie", "Italie", "Monza", "3-5 sept.", true, "Autodrome de Monza", 5.793, 53, 11, 1950, "Le temple de la vitesse, dans un parc royal. Les pilotes passent l'essentiel du tour \xE0 fond."),
  gp("espagne", "Espagne", "Madrid", "10-12 sept.", false, "Madring", 5.414, 57, 22, 2026, "Un circuit r\xE9cent autour du parc des expositions de Madrid, avec un grand virage relev\xE9."),
  gp("azerbaidjan", "Azerba\xEFdjan", "Bakou", "24-26 sept.", false, "Circuit urbain de Bakou", 6.003, 51, 20, 2016, "Un passage minuscule le long de la vieille ville, puis une ligne droite interminable. Souvent chaotique."),
  gp("turquie", "Turquie", "Istanbul", "1-3 oct.", false, "Istanbul Park", 5.338, 58, 14, 2005, "Il tourne \xE0 l'envers des aiguilles d'une montre. Le virage 8, avec ses multiples points de corde, use les pneus et les nuques."),
  gp("singapour", "Singapour", "Marina Bay", "8-10 oct.", false, "Marina Bay", 4.927, 62, 19, 2008, "De nuit, en ville, dans une chaleur \xE9touffante. Une des courses les plus dures physiquement."),
  gp("etatsunis", "\xC9tats-Unis", "Austin", "22-24 oct.", false, "Circuit des Am\xE9riques", 5.513, 56, 20, 2012, "Un d\xE9part en mont\xE9e vers un premier virage \xE0 l'aveugle, tr\xE8s large : tout le monde tente quelque chose."),
  gp("mexique", "Mexique", "Mexico", "29-31 oct.", false, "Autodrome Hermanos Rodr\xEDguez", 4.304, 71, 17, 1963, "\xC0 plus de 2 200 m d'altitude, l'air est rare : moteurs et freins souffrent. L'arriv\xE9e traverse un stade."),
  gp("bresil", "Br\xE9sil", "S\xE3o Paulo", "5-7 nov.", true, "Interlagos", 4.309, 71, 15, 1973, "Un tour court et vallonn\xE9, une ambiance unique, et des averses qui renversent les courses."),
  gp("lasvegas", "Las Vegas", "Las Vegas", "18-20 nov.", false, "Circuit du Strip", 6.201, 50, 17, 2023, "\xC0 fond sur le Strip, en pleine nuit. Le froid emp\xEAche les pneus de chauffer."),
  gp("qatar", "Qatar", "Lusail", "3-5 d\xE9c.", true, "Circuit international de Lusail", 5.419, 57, 16, 2021, "Des virages rapides qui s'encha\xEEnent sous les projecteurs. Les pneus y souffrent beaucoup."),
  gp("aboudhabi", "Abou Dhabi", "Yas Marina", "10-12 d\xE9c.", true, "Yas Marina", 5.281, 58, 16, 2009, "La finale de la saison. Le d\xE9part est donn\xE9 au coucher du soleil, l'arriv\xE9e se juge de nuit.")
];
var arr = (x) => Math.round(x * 10) / 10;
var coteNon = (oui2) => arr(1 / (1.08 - 1 / oui2));
var ouiNon = (oui2, non = coteNon(oui2)) => [{ id: "oui", nom: "Oui", cote: oui2 }, { id: "non", nom: "Non", cote: non }];
function parPilote(min, max, { inverse = false } = {}) {
  const tri = [...PILOTES].sort((a, b) => inverse ? a.f - b.f : b.f - a.f);
  return tri.map((x, i) => ({ id: x.id, nom: x.nom, cote: Math.round(min + (max - min) * (i / (tri.length - 1)) ** 1.4) }));
}
var abandons = parPilote(6, 25, { inverse: true });
var favoris = { stroll: 6, colapinto: 7, bearman: 8 };
var premierAbandon = [
  ...Object.entries(favoris).map(([id2, cote]) => ({ id: id2, nom: PIL[id2].nom, cote })),
  ...abandons.filter((o) => !favoris[o.id]).map((o) => ({ ...o, cote: Math.max(9, o.cote) }))
];
var TOP = ["mclaren", "ferrari", "redbull", "mercedes"];
var oui = (b) => b ? "oui" : "non";
var PARIS = [
  { id: "sc", champ: "safetyCar", s: "Course", nom: "Une safety car pendant la course\xA0?", o: ouiNon(1.6, 2.2), gagne: (r) => oui(r.safetyCar) },
  { id: "abandon1", s: "Course", nom: "Qui abandonne en premier\xA0?", o: premierAbandon, gagne: (r) => r.abandons[0] || null },
  { id: "duel", s: "Course", nom: "Chez Ferrari, qui finit devant\xA0?", o: [{ id: "leclerc", nom: "Leclerc", cote: 1.7 }, { id: "hamilton", nom: "Hamilton", cote: 2.1 }], gagne: (r) => r.course.find((x) => PIL[x].e === "ferrari") },
  { id: "vsc", champ: "vsc", s: "Course", nom: "Une safety car virtuelle\xA0?", o: ouiNon(2), gagne: (r) => oui(r.vsc) },
  { id: "rouge", champ: "drapeauRouge", s: "Course", nom: "Drapeau rouge\xA0?", o: ouiNon(4.5), gagne: (r) => oui(r.drapeauRouge) },
  { id: "nbabandons", s: "Course", nom: "Combien d'abandons\xA0?", o: [{ id: "plus", nom: "Plus de 2,5", cote: 2.1 }, { id: "moins", nom: "Moins", cote: coteNon(2.1) }], gagne: (r) => r.abandons.length > 2.5 ? "plus" : "moins" },
  { id: "tour", s: "Course", nom: "Qui fait le meilleur tour\xA0?", o: parPilote(3, 20), gagne: (r) => r.meilleurTour },
  { id: "pdj", champ: "piloteDuJour", arrete: true, s: "Course", nom: "Qui est \xE9lu pilote du jour\xA0?", o: parPilote(4, 30), gagne: (r) => r.piloteDuJour },
  { id: "gain", s: "Course", nom: "Qui gagne le plus de places\xA0?", o: parPilote(5, 25, { inverse: true }), gagne: (r) => r.plusGrosGain },
  { id: "polewin", s: "Course", nom: "Le pilote en pole gagne la course\xA0?", o: ouiNon(1.9), gagne: (r) => oui(r.qualifs[0] === r.course[0]) },
  { id: "ecart", s: "Course", nom: "Moins de 5 s entre le 1er et le 2e\xA0?", o: ouiNon(2.6), gagne: (r) => oui(r.ecartCourse < 5) },
  { id: "double", s: "Course", nom: "Les deux Red Bull dans les points\xA0?", o: ouiNon(1.8), gagne: (r) => oui(r.course.slice(0, 10).filter((x) => PIL[x].e === "redbull").length === 2) },
  { id: "rookie", s: "Course", nom: "Un rookie dans les points\xA0?", o: ouiNon(2.3), gagne: (r) => oui(r.course.slice(0, 10).some((x) => PIL[x].rookie)) },
  { id: "penalite", champ: "penalites", s: "Course", nom: "Qui prend une p\xE9nalit\xE9\xA0?", o: PILOTES.map((x) => ({ id: x.id, nom: x.nom, cote: 3 })), gagne: (r) => r.penalites },
  { id: "pluie", champ: "pluie", s: "Course", nom: "Course sous la pluie\xA0?", o: ouiNon(3.5), gagne: (r) => oui(r.pluie) },
  { id: "pole", s: "Qualifs", nom: "Qui fait la pole\xA0?", o: parPilote(2.5, 40), gagne: (r) => r.qualifs[0] },
  { id: "dixieme", s: "Qualifs", nom: "Moins de 0,1 s entre la pole et le 2e\xA0?", o: ouiNon(2.4), gagne: (r) => oui(r.ecartPole < 0.1) },
  { id: "q1top", s: "Qualifs", nom: "Une grande \xE9curie \xE9limin\xE9e d\xE8s la Q1\xA0?", o: ouiNon(3.8), gagne: (r) => oui(r.qualifs.slice(16).some((x) => TOP.includes(PIL[x].e))) },
  { id: "rougeq", champ: "drapeauRougeQ", s: "Qualifs", nom: "Drapeau rouge en qualifs\xA0?", o: ouiNon(2.8), gagne: (r) => oui(r.drapeauRougeQ) },
  { id: "sprintwin", s: "Sprint", nom: "Qui gagne la Sprint\xA0?", o: parPilote(2, 30), gagne: (r) => r.sprint?.[0] },
  { id: "scsprint", champ: "safetyCarSprint", s: "Sprint", nom: "Une safety car pendant la Sprint\xA0?", o: ouiNon(2.4), gagne: (r) => oui(r.safetyCarSprint) },
  { id: "doublewin", s: "Sprint", nom: "Le vainqueur de la Sprint gagne aussi la course\xA0?", o: ouiNon(2.2), gagne: (r) => oui(r.sprint?.[0] === r.course[0]) }
];
var CANDIDATS_28 = [
  ...PILOTES.map(({ id: id2, nom, e }) => ({ id: id2, nom, info: ECU[e].nom, rookie: false })),
  { id: "tsunoda", nom: "Tsunoda", info: "Sans baquet", rookie: false },
  { id: "ocon", nom: "Ocon", info: "Sans baquet", rookie: false },
  { id: "fornaroli", nom: "Fornaroli", info: "Rookie", rookie: true },
  { id: "dunne", nom: "Dunne", info: "Rookie", rookie: true },
  { id: "beganovic", nom: "Beganovic", info: "Rookie", rookie: true },
  { id: "tsolov", nom: "Tsolov", info: "Rookie", rookie: true }
];
var CAND = Object.fromEntries(CANDIDATS_28.map((x) => [x.id, x]));
var CODES = "FR BE CH CA LU MC DE AD AE AR AT AU AZ BF BG BH BI BJ BR CD CF CG CI CL CM CN CO CR CU CY CZ DJ DK DO DZ EC EE EG ES FI GA GB GE GN GR HK HR HT HU ID IE IL IN IS IT JP KE KM KR KW KZ LB LT LV MA MG ML MT MU MX MY NE NG NL NO NZ PE PH PL PT PY QA RO RS RU RW SA SE SG SI SK SN TD TG TH TN TR TW UA US UY VE VN ZA".split(" ");
var noms = new Intl.DisplayNames(["fr"], { type: "region" });
var nomPays = (c) => noms.of(c);
var drapeau = (c) => String.fromCodePoint(...[...c].map((x) => 127397 + x.charCodeAt(0)));
var PAYS = CODES.map((id2) => ({ id: id2, nom: `${drapeau(id2)} ${nomPays(id2)}` }));

// js/scoring.js
function scoreGrille(call, res) {
  const lignes = [];
  let exact = 0, proche = 0;
  call.forEach((id2, i) => {
    const d = Math.abs(res.indexOf(id2) - i);
    if (d === 0) exact++;
    else if (d === 1) proche++;
  });
  if (exact) lignes.push([`${exact} pilote${exact > 1 ? "s" : ""} \xE0 la place exacte`, exact * 5]);
  if (proche) lignes.push([`${proche} pilote${proche > 1 ? "s" : ""} \xE0 une place pr\xE8s`, proche * 2]);
  if (call[0] === res[0]) lignes.push(["Le vainqueur", 10]);
  if (memes(call, res, 3)) lignes.push(["Le podium dans l'ordre", 15]);
  let total = somme(lignes);
  if (memes(call, res, 10)) {
    lignes.push(["Top 10 parfait : points doubl\xE9s", total]);
    total *= 2;
  }
  return { total, lignes };
}
function scorePodium(call, res) {
  const lignes = [];
  const top = res.slice(0, 3);
  call.forEach((id2, i) => {
    if (top[i] === id2) lignes.push([`Le ${PLACE(i)} exact`, [15, 10, 8][i]]);
    else if (top.includes(id2)) lignes.push([`${PLACE(i)} : bon pilote, mauvaise marche`, 3]);
  });
  if (memes(call, res, 3)) lignes.push(["Les trois dans l'ordre", 10]);
  return { total: somme(lignes), lignes };
}
var scoreCourse = (call, res) => call.mode === "podium" ? scorePodium(call.ordre, res) : scoreGrille(call.ordre, res);
function scoreQualifs(call, res) {
  const { ordre } = call;
  const lignes = [];
  if (ordre[0] === res[0]) lignes.push(["La pole", 10]);
  if (memes(ordre, res, 3)) lignes.push(["Le top 3 dans l'ordre", 8]);
  const q3 = ordre.slice(0, 10).filter((id2, i) => res[i] === id2).length;
  if (q3) lignes.push([`${q3} \xE0 la place exacte dans le top 10`, q3 * 2]);
  return { total: somme(lignes), lignes };
}
function scoreSprint(call, res) {
  const base = Math.round(scoreCourse(call, res).total * 0.5);
  const lignes = [];
  if (base) lignes.push(["La Sprint, points divis\xE9s par deux", base]);
  if (call.ordre[0] === res[0]) lignes.push(["Le vainqueur de la Sprint", 5]);
  return { total: somme(lignes), lignes };
}
var gain = (mise, cote) => Math.round(mise * cote);
function scoreChampionnat(call, res, type, mult = 1) {
  const [champion, place] = type === "pilotes" ? [100, 10] : [80, 8];
  const exact = call.filter((id2, i) => res[i] === id2).length;
  return Math.round(((call[0] === res[0] ? champion : 0) + exact * place) * mult);
}
var PLACE = (i) => i ? `${i + 1}e` : "1er";
var memes = (a, b, n) => a.length >= n && a.slice(0, n).every((x, i) => x === b[i]);
var somme = (l) => l.reduce((t, [, v]) => t + v, 0);
var BAREME_F1 = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
var BAREME_SPRINT = [8, 7, 6, 5, 4, 3, 2, 1];
function compterF1(cumul, r) {
  r.course.forEach((id2, i) => {
    if (!r.abandons.includes(id2)) cumul[id2] = (cumul[id2] || 0) + (BAREME_F1[i] || 0);
  });
  r.sprint?.forEach((id2, i) => {
    cumul[id2] = (cumul[id2] || 0) + (BAREME_SPRINT[i] || 0);
  });
  return cumul;
}
var humeur = (total) => total >= 60 ? "euphorique" : total >= 25 ? "malin" : total > 0 ? "content" : total < 0 ? "enerve" : "triste";

// js/simulation.js
var normal = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
var choix = (l, rnd) => l[Math.floor(rnd() * l.length)];
var classer = (bruit, rnd = Math.random, bonus = {}) => PILOTES.map((x) => [x.id, x.f + (bonus[x.id] || 0) + normal(rnd) * bruit]).sort((a, b) => b[1] - a[1]).map(([id2]) => id2);
function simulerGP(sprint, rnd = Math.random) {
  const qualifs = classer(3.5, rnd);
  const avantage = Object.fromEntries(qualifs.map((id2, i) => [id2, (11 - i) * 0.35]));
  let course = classer(3.5, rnd, avantage);
  const nb = [0, 1, 1, 2, 2, 3, 3, 4][Math.floor(rnd() * 8)];
  const abandons2 = [];
  while (abandons2.length < nb) {
    const id2 = choix(PILOTES, rnd).id;
    if (!abandons2.includes(id2)) abandons2.push(id2);
  }
  course = [...course.filter((id2) => !abandons2.includes(id2)), ...[...abandons2].reverse()];
  const gains = course.filter((id2) => !abandons2.includes(id2)).map((id2) => [id2, qualifs.indexOf(id2) - course.indexOf(id2)]);
  return {
    qualifs,
    course,
    abandons: abandons2,
    sprint: sprint ? classer(3.5, rnd, avantage) : null,
    meilleurTour: choix(course.slice(0, 6), rnd),
    piloteDuJour: choix(course.slice(0, 8), rnd),
    plusGrosGain: gains.sort((a, b) => b[1] - a[1])[0][0],
    penalites: PILOTES.filter(() => rnd() < 0.15).map((x) => x.id),
    safetyCar: rnd() < 0.58,
    vsc: rnd() < 0.46,
    drapeauRouge: rnd() < 0.2,
    drapeauRougeQ: rnd() < 0.33,
    safetyCarSprint: rnd() < 0.38,
    pluie: rnd() < 0.26,
    ecartCourse: rnd() * 14,
    ecartPole: rnd() * 0.25
  };
}
function depouiller({ calls, paris }, r) {
  const blocs = [];
  const add = (nom, s) => blocs.push({ nom, ...s });
  if (calls.qualifs) add("Qualifs", scoreQualifs(calls.qualifs, r.qualifs));
  if (calls.sprint && r.sprint) add("Sprint", scoreSprint(calls.sprint, r.sprint));
  if (calls.course) add("Course", scoreCourse(calls.course, r.course));
  const regles = paris.map((x) => {
    const pari = PARIS.find((y) => y.id === x.id);
    if (pari.champ && r[pari.champ] == null) return { ...x, ok: false, rendu: true, retour: x.mise - x.offert };
    const ok = [pari.gagne(r)].flat().includes(x.opt);
    return { ...x, ok, retour: ok ? gain(x.mise, x.cote) : 0 };
  });
  const retour = regles.reduce((t, x) => t + x.retour, 0);
  const net = regles.reduce((t, x) => t + x.retour - (x.mise - x.offert), 0);
  const calcule = blocs.reduce((t, b) => t + b.total, 0);
  return { blocs, paris: regles, retour, net, calls: calcule, total: calcule + net };
}

// serveur/robot.mjs
var OPENF1 = "https://api.openf1.org/v1";
var JOLPICA = "https://api.jolpi.ca/ergast/f1";
var H = 36e5;
var DELAI = 5 * H;
var PATIENCE = 36 * H;
var CIRCUITS = ["Sakhir", "Jeddah", "Melbourne", "Suzuka", "Shanghai", "Miami", "Montreal", "Monte Carlo", "Algarve International Circuit", "Silverstone", "Spielberg", "Spa-Francorchamps", "Hungaroring", "Monza", "Madring", "Baku", "Istanbul", "Singapore", "Austin", "Mexico City", "Interlagos", "Las Vegas", "Lusail", "Yas Marina Circuit"];
var ALIAS = { max_verstappen: "verstappen", arvid_lindblad: "lindblad", kevin_magnussen: "magnussen", rafael_camara: "camara" };
var EQUIPES = { aston_martin: "aston", red_bull: "redbull", rb: "racingbulls" };
var id = (r) => {
  const x = r.Driver.driverId, nom = r.Driver.familyName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const k = [ALIAS[x], x, nom].find((y) => PIL[y]);
  if (k) return k;
  const e = r.Constructor?.constructorId, neuf = nom.replace(/[^a-z]/g, "");
  if (!ECU[EQUIPES[e] || e]) throw new Error(`\xC9curie inconnue : ${e} (${r.Driver.familyName}). Ajoute-la dans EQUIPES.`);
  ajouterRemplacants({ [neuf]: { nom: r.Driver.familyName, e: EQUIPES[e] || e } });
  return neuf;
};
var secondes = (t) => t?.split(":").reduce((a, b) => a * 60 + +b, 0);
var complet = (l) => [...l, ...PILOTES.map((p2) => p2.id).filter((p2) => !l.includes(p2))];
function traduire({ qualifs, sprint, course }, ev) {
  const Q = qualifs.map(id), C = course.map(id);
  const fini = (r) => /^(Finished|Lapped|\+\d+ Laps?)$/.test(r.status);
  const abandons2 = course.filter((r) => !fini(r) && !/^(Did not (start|qualify|prequalify)|Withdrew)$/.test(r.status)).sort((a, b) => a.laps - b.laps).map(id);
  const gains = course.filter(fini).map((r) => [id(r), (+r.grid || PILOTES.length) - +r.position]).sort((a, b) => b[1] - a[1]);
  const temps = (r) => secondes(r.Q3 || r.Q2 || r.Q1);
  const S = sprint?.length ? sprint.map(id) : null, reserve = [.../* @__PURE__ */ new Set([...Q, ...C, ...S || []])].filter((p2) => PIL[p2].reserve);
  return {
    ...ev,
    qualifs: complet(Q),
    course: complet(C),
    sprint: S && complet(S),
    abandons: abandons2,
    remplacants: Object.fromEntries(reserve.map((p2) => [p2, { nom: PIL[p2].nom, e: PIL[p2].e }])),
    meilleurTour: C[course.findIndex((r) => r.FastestLap?.rank === "1")] ?? null,
    plusGrosGain: gains[0]?.[0] ?? null,
    ecartCourse: fini(course[1]) && course[1].Time?.time?.startsWith("+") ? secondes(course[1].Time.time.slice(1)) : 99,
    ecartPole: temps(qualifs[1]) - temps(qualifs[0])
  };
}
function bilans(d, r) {
  const joueurs = {}, de = (j) => joueurs[j] ??= { calls: { qualifs: null, sprint: null, course: null }, paris: [] };
  for (const p2 of d.pronos) de(p2.joueur).calls[p2.type] = p2.data;
  for (const m of d.mises) de(m.joueur).paris.push({ id: m.pari, opt: m.opt, cote: +m.cote, mise: m.mise, offert: m.offert });
  const finale = d.gp.manche === 23;
  if (finale) d.saison.filter((s) => s.type !== "grille28").forEach((s) => de(s.joueur));
  d.passes.forEach((x) => ajouterRemplacants(x.remplacants));
  const cumul = Object.fromEntries(PILOTES.map((p2) => [p2.id, 0]));
  [...d.passes, r].forEach((x) => compterF1(cumul, x));
  const ecuries = {};
  for (const [p2, v] of Object.entries(cumul)) ecuries[PIL[p2].e] = (ecuries[PIL[p2].e] || 0) + v;
  const tri = (o) => Object.keys(o).sort((a, b) => o[b] - o[a]);
  const champions = { pilotes: tri(cumul).filter((p2) => !PIL[p2].reserve), constructeurs: tri(ecuries) };
  return Object.entries(joueurs).map(([joueur, w]) => {
    const x = depouiller(w, r), bloc = (n) => x.blocs.find((b) => b.nom === n)?.total || 0;
    const lignes = finale ? d.saison.filter((s) => s.joueur === joueur && champions[s.type]).map((s) => [`Championnat ${s.type === "pilotes" ? "pilotes" : "\xE9curies"} (\xD7 ${String(+s.mult).replace(".", ",")})`, scoreChampionnat(s.data, champions[s.type], s.type, +s.mult)]) : [];
    const plus = lignes.reduce((t, [, v]) => t + v, 0), total = x.total + plus;
    return {
      joueur,
      total,
      sprint: bloc("Sprint"),
      credit: x.calls + x.retour + plus,
      data: { calls: w.calls, blocs: x.blocs, paris: x.paris, net: x.net, total, humeur: humeur(total), ...lignes.length ? { saison: { total: plus, lignes } } : {} }
    };
  });
}
function horaires(seances, circuits = CIRCUITS) {
  return circuits.map((c, manche) => {
    const l = seances.filter((s) => s.circuit_short_name === c), de = (n) => l.find((s) => s.session_name === n);
    const course = de("Race"), qualifs = de("Qualifying"), sprint = de("Sprint"), premiere = de("Sprint Qualifying") || de("Sprint Shootout") || qualifs;
    return course && premiere && { manche, cloture: premiere.date_start, course: course.date_start, annule: !!course.is_cancelled, cles: { course: course.session_key, qualifs: qualifs?.session_key, sprint: sprint?.session_key } };
  }).filter(Boolean);
}
function evenements({ course, qualifs, sprint, meteo }, numeros) {
  const jusquaLArrivee = (l) => {
    const i = l.findIndex((m) => m.flag === "CHEQUERED");
    return i < 0 ? l : l.slice(0, i);
  };
  const voiture = (l) => l.some((m) => /^SAFETY CAR DEPLOYED/.test(m.message)), rouge = (l) => l.some((m) => m.flag === "RED");
  const c = course && jusquaLArrivee(course), fin = course?.find((m) => m.flag === "CHEQUERED")?.date;
  const penalises = course?.filter((m) => /PENALTY FOR CAR \d+/.test(m.message) && !/PENALTY SERVED|GRID/.test(m.message)).map((m) => numeros[/FOR CAR (\d+)/.exec(m.message)[1]]);
  return {
    piloteDuJour: null,
    safetyCar: c ? voiture(c) : null,
    vsc: c ? c.some((m) => /^(VSC|VIRTUAL SAFETY CAR) DEPLOYED/.test(m.message)) : null,
    drapeauRouge: c ? rouge(c) : null,
    penalites: penalises ? [...new Set(penalises.filter(Boolean))] : null,
    drapeauRougeQ: qualifs ? rouge(qualifs) : null,
    safetyCarSprint: sprint ? voiture(jusquaLArrivee(sprint)) : null,
    // Un relevé par minute : il faut au moins 5 minutes de pluie entre le départ et l'arrivée
    pluie: meteo ? meteo.releves.filter((x) => x.rainfall > 0 && Date.parse(x.date) >= Date.parse(meteo.depart) && (!fin || Date.parse(x.date) <= Date.parse(fin))).length >= 5 : null
  };
}
async function passage({ lire: lire2, rpc: rpc2, maintenant = Date.now(), saison = 2027, circuits = CIRCUITS, attendre = () => {
} }) {
  let gps = [], notes = [];
  const { essai, gp: faux } = await rpc2("robot_etat");
  if (essai) {
    if (maintenant >= Date.parse(essai.fin)) {
      await rpc2("finir_essai");
      notes.push("saison d'essai finie, tout est remis \xE0 z\xE9ro");
    } else if (!essai.courses[faux.manche]) return `Essai : tous les GP sont jou\xE9s, remise \xE0 z\xE9ro le ${essai.fin.slice(0, 10)}`;
    else if (maintenant < Date.parse(faux.course) + H) return `Essai, ${faux.nom} : en attente de la fausse course`;
    else {
      const d2 = await rpc2("a_depouiller", { p_manche: faux.manche }), res2 = { ...simulerGP(faux.sprint), remplacants: {} };
      return `Essai, ${faux.nom} : points compt\xE9s pour ${await rpc2("cloturer", { p_manche: faux.manche, p_resultat: res2, p_bilans: bilans(d2, res2) })} joueur(s)`;
    }
  }
  try {
    gps = horaires(await lire2(`${OPENF1}/sessions?year=${saison}`), circuits);
    if (gps.length < 15) {
      notes.push(`calendrier incomplet (${gps.length} GP)`);
      gps = [];
    } else await rpc2("regler_horaires", { p_gps: gps.map(({ cles: cles2, ...g }) => g) });
  } catch (e) {
    notes.push(`horaires illisibles : ${e.message}`);
  }
  const fin = (t) => [t, ...notes].join(" ; ");
  const { gp: gp2 } = await rpc2("robot_etat");
  if (!gp2) return fin("saison finie");
  if (gp2.annule_vu && maintenant - Date.parse(gp2.annule_vu) > 24 * H) {
    await rpc2("annuler_gp", { p_manche: gp2.manche });
    return fin(`${gp2.nom} : annul\xE9, mises rendues`);
  }
  if (gp2.annule_vu) return fin(`${gp2.nom} : annonc\xE9 annul\xE9, confirmation sous 24 h`);
  const age = maintenant - Date.parse(gp2.course);
  if (!gp2.course || age < DELAI) return fin(`${gp2.nom} : en attente de la course`);
  const course = (await lire2(`${JOLPICA}/${saison}/races/?limit=100`)).MRData.RaceTable.Races.find((r2) => Math.abs(Date.parse(`${r2.date}T${r2.time || "12:00:00Z"}`) - Date.parse(gp2.course)) < 36 * H);
  if (!course) return fin(`${gp2.nom} : course absente des r\xE9sultats publics`);
  const resultats = async (quoi, champ) => (await lire2(`${JOLPICA}/${saison}/${course.round}/${quoi}/?limit=100`)).MRData.RaceTable.Races[0]?.[champ] || [];
  const r = { qualifs: await resultats("qualifying", "QualifyingResults"), course: await resultats("results", "Results"), sprint: gp2.sprint ? await resultats("sprint", "SprintResults") : null };
  if (r.course.length < 15 || r.qualifs.length < 15 || gp2.sprint && r.sprint.length < 15 && age < PATIENCE) return fin(`${gp2.nom} : r\xE9sultats pas encore publi\xE9s`);
  const cles = gps.find((x) => x.manche === gp2.manche)?.cles || {};
  const seance = async (quoi, cle2) => {
    if (!cle2) return null;
    await attendre();
    try {
      const l = await lire2(`${OPENF1}/${quoi}?session_key=${cle2}`);
      return Array.isArray(l) && l.length ? l : null;
    } catch {
      return null;
    }
  };
  const brut = { course: await seance("race_control", cles.course), qualifs: await seance("race_control", cles.qualifs), sprint: gp2.sprint ? await seance("race_control", cles.sprint) : null };
  const releves = await seance("weather", cles.course);
  if ((!brut.course || !brut.qualifs || !releves || gp2.sprint && !brut.sprint) && age < PATIENCE) return fin(`${gp2.nom} : \xE9v\xE9nements pas encore publi\xE9s`);
  const d = await rpc2("a_depouiller", { p_manche: gp2.manche });
  d.passes.forEach((x) => ajouterRemplacants(x.remplacants));
  const numeros = Object.fromEntries(r.course.map((x) => [x.number, id(x)]));
  const res = traduire(r, evenements({ ...brut, meteo: releves && { releves, depart: gp2.course } }, numeros));
  const n = await rpc2("cloturer", { p_manche: gp2.manche, p_resultat: res, p_bilans: bilans(d, res) });
  return fin(`${gp2.nom} : points compt\xE9s pour ${n} joueur(s)`);
}

// serveur/fonction.mjs
var url = Deno.env.get("SUPABASE_URL");
var cle = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
var rpc = async (fn, args = {}) => {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: cle, "Content-Type": "application/json", ...cle.startsWith("eyJ") ? { Authorization: `Bearer ${cle}` } : {} }, body: JSON.stringify(args) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn} : ${t}`);
  return t ? JSON.parse(t) : null;
};
var lire = async (u) => {
  const r = await fetch(u, { signal: AbortSignal.timeout(25e3) });
  if (!r.ok) throw new Error(`${new URL(u).host} ${r.status}`);
  return r.json();
};
Deno.serve(async (req) => {
  const c = req.headers.get("x-cle") || "";
  if (!/^[0-9a-f-]{36}$/.test(c) || !await rpc("robot_cle", { p_cle: c })) return new Response("Interdit", { status: 403 });
  let message;
  try {
    message = await passage({ lire, rpc, attendre: () => new Promise((f) => setTimeout(f, 500)) });
  } catch (e) {
    message = `Erreur : ${e.message}`;
  }
  await rpc("robot_note", { p_message: message });
  return Response.json({ message });
});
