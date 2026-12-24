# Front Row

Le prono Grand Prix entre potes : tu poses tes pronos avant chaque Grand Prix, tu suis ton groupe, tout se joue en points, jamais en argent.

- **Site vitrine** : `index.html`
- **Appli** : `app/`, installable sur téléphone, avec un mode démo et un mode en ligne
- **Serveur** : `serveur/`, une base Supabase et un robot de résultats

**Ce qu'il reste à faire est dans [A-FAIRE.md](A-FAIRE.md).**

HTML, CSS et JavaScript, sans étape de build. Noir et lilas, avec le jaune pour l'action principale, d'après les maquettes Figma.

## Lancer le site

```bash
npm start
```

Puis ouvrir http://localhost:8000 (vitrine) ou http://localhost:8000/app/ (appli). Les tests (Node 20 ou plus) :

```bash
npm test
```

Le schéma SQL se teste sur un Postgres local jetable avec `serveur/test-sql.sh`. Ne jamais le lancer sur la vraie base : il efface les comptes.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `js/config.js` | Adresse du serveur. Vide = mode démo |
| `js/data.js` | Écuries, pilotes, Grands Prix, événements, régions, actus |
| `js/scoring.js` | Barème (page « Règles et points » du Figma) |
| `js/simulation.js` | Week-end simulé et dépouillement des pronos |
| `js/store.js` | État du joueur, gardé dans le navigateur |
| `js/sync.js` | Échanges avec le serveur |
| `js/ui.js`, `js/app.js` | Composants, écrans, actions et navigation |
| `css/style.css`, `css/vitrine.css` | Styles de l'appli et du site vitrine |
| `assets/persos/`, `assets/pilotes/` | Les persos : détourés, et sur fond noir |
| `sw.js` | Fonctionnement hors ligne |
| `serveur/schema.sql`, `serveur/donnees.sql` | Base de données, calendrier et cotes |
| `serveur/robot.mjs` | Robot : règle les horaires, lit les résultats et compte les points (`npm run robot` l'empaquette pour Supabase) |
| `serveur/robot.sql` | Lance le robot toutes les 30 minutes |
| `capacitor.config.json` | Versions iOS et Android |

## Crédits

Police Plus Jakarta Sans (SIL OFL, `assets/fonts/OFL.txt`). QR code : qrcode-generator de Kazuhiko Arase (MIT). Décors des Grands Prix générés avec Figma AI. Résultats : API Jolpica. Projet de fan, sans lien avec la Formule 1.
