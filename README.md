# Front Row

Le prono F1 entre potes : tu poses ton call, tu suis ta grille, tout se joue en points, jamais en argent.

Site statique en HTML, CSS et JavaScript, sans dépendance à installer ni étape de build. Direction artistique « Noir citron », d'après les maquettes Figma.

## Lancer le site

```bash
npm start
```

Puis ouvrir http://localhost:8000. Les tests du barème (Node 20 ou plus) :

```bash
npm test
```

## Mettre en ligne avec GitHub Pages

Settings > Pages > Deploy from a branch, branche `main`, dossier `/ (root)`.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Écuries, pilotes, calendrier 2027, paris et cotes, actus |
| `js/scoring.js` | Barème (page « Règles et points » du Figma) |
| `js/simulation.js` | Week-end simulé et dépouillement des calls |
| `js/store.js` | État du joueur, gardé dans le navigateur |
| `js/ui.js` | Icônes, composants, liste à glisser, export en story |
| `js/app.js` | Écrans, actions et navigation |
| `css/style.css` | Variables du design system et styles |

## Limites de cette version

- Pas de serveur : profil, grilles et messages restent sur l'appareil. Les potes sont fictifs et un lien d'invitation ne synchronise pas les classements.
- Les résultats des GP sont simulés et les cotes sont indicatives.
- Les baquets 2028 « officiels » sont ceux de la maquette, à remplacer par de vraies annonces.

## Crédits

Police Plus Jakarta Sans (SIL OFL, `assets/fonts/OFL.txt`). QR code : qrcode-generator de Kazuhiko Arase (MIT). Projet de fan, sans lien avec la Formule 1.
