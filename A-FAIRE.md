# Ce qu'il te reste à faire

Le site, l'appli et le serveur sont codés. Il reste ce que toi seule peux faire : créer des comptes, régler des accès, décider. Prends les étapes dans l'ordre. Le site suffit pour montrer le projet. Les étapes 2 à 4 servent à jouer vraiment entre potes.


## Plus tard, à faire ensemble

Dans cet ordre. Rien n'est commencé.

**1. Revoir le site de présentation**

- [ ] Emma : noter ce qui ne plaît pas ou ce qui manque
- [ ] Ajouter un bouton « Installer l'appli », avec les étapes pour iPhone et pour Android
- [ ] Vérifier que les captures montrent l'appli actuelle
- [ ] Utiliser les premiers retours des testeurs pour rendre les textes plus clairs
- [ ] Mettre le Figma à jour (textes sans « F1 »)

**2. Organiser Instagram**

- [ ] Choisir le nom du compte, la bio et la photo de profil
- [ ] Décider du but : trouver des testeurs, puis des joueurs pour mars
- [ ] Choisir 3 ou 4 types de publications (exemples : le prono du week-end, les règles en images, les résultats, les coulisses)
- [ ] Créer des modèles dans le style du site : publication, story, vidéo
- [ ] Faire un calendrier, calé sur les courses d'essai puis sur la vraie saison
- [ ] Vérifier les images et les noms utilisés : pas de logo ni de photo officielle

## 1. Le site est en ligne

GitHub Pages est activé : chaque envoi sur `main` met le site à jour en une ou deux minutes.

- Le site vitrine : https://emtexier78640.github.io/front-row/
- L'appli : https://emtexier78640.github.io/front-row/app/

- [ ] Teste sur ton téléphone, puis « Ajouter à l'écran d'accueil ».

## 2. Le serveur est branché (offre gratuite de Supabase)

Les comptes, les groupes, le chat et les classements sont réels et partagés. Pour revenir au mode démo, vide les deux premières lignes de `js/config.js`.

- [x] Crée un compte et un projet sur [supabase.com](https://supabase.com). Choisis une région en Europe.
- [x] Dans **SQL Editor**, colle et lance `serveur/schema.sql`, puis `serveur/donnees.sql`.
- [x] Dans **Authentication**, autorise les **connexions anonymes** (*anonymous sign-ins*).
- [ ] Active la protection anti-robots si le jeu devient public.
- [x] Dans les réglages d'API, copie l'adresse du projet et la clé **publique** (`anon` ou `publishable`) dans `js/config.js`.
- [x] Remplis aussi `site` : `https://emtexier78640.github.io/front-row/app/`

> La clé `service_role` (ou `secret`) donne tous les droits. Ne la mets jamais dans `js/config.js`, ni dans aucun fichier du dépôt.

Pour que les joueurs retrouvent leur compte sur un autre téléphone :

- [ ] Dans **Authentication > URL Configuration**, mets `https://emtexier78640.github.io/front-row/app/` comme **Site URL**.
- [ ] Dans les modèles d'e-mail, ajoute `{{ .Token }}` au modèle **Magic Link** : l'appli demande un code, pas un clic.
- [ ] Branche un vrai service d'envoi d'e-mails (SMTP). Celui fourni par défaut est très limité.

Déjà testé avec deux joueurs dans un navigateur. Test à refaire : deux vrais téléphones, un groupe, un message, un prono de chaque côté.

## 3. Les résultats

Rien à faire : le robot est installé dans Supabase, sans clé à copier.

**Saison d'essai** : 8 faux Grands Prix du 8 janvier au 28 février, puis remise à zéro automatique le 1er mars. Dates, message à envoyer et questions : `TESTS-UTILISATEURS.md`.

## 4. À chaque Grand Prix

**Avant le week-end**

- L'heure de fermeture des pronos se règle toute seule sur les horaires publics.
- [ ] Change les cotes si tu veux (table `cotes`). Elles sont indicatives.

**Après la course**

Tout est automatique. Un robot passe toutes les 30 minutes dans Supabase :

- il règle l'heure de fermeture des pronos sur les premières qualifs du week-end, Sprint comprise ;
- il compte les points au plus tôt 5 heures après le départ, le temps que les pénalités soient jugées ;
- si un GP est annoncé annulé depuis 24 heures, il rend les mises et passe au suivant ;
- si une info reste introuvable après 36 heures, il compte le reste et rend les mises de ce pari.

- [ ] Pour voir s'il va bien : Supabase, **Table Editor**, table `robot`. `vu` donne l'heure de son dernier passage et `message` ce qu'il a fait.
- [ ] Si le projet Supabase est en pause, le robot l'est aussi : relance-le avant le week-end.
- « Pilote du jour » n'est plus proposé : c'est un vote du public qu'aucune source gratuite ne donne.

**En fin de saison**

- [ ] Les championnats se comptent tout seuls au dernier GP. **La grille 2028 non** : il faudra l'annonce officielle des baquets, puis ajouter ce calcul.

## 5. Ce que tu dois décider ou vérifier

- [x] **Confidentialité** : ton nom et ton contact sont dans `confidentialite.html`. Pense à lire cette boîte mail : les demandes de suppression y arrivent. En France, un moins de 15 ans a besoin de l'accord d'un parent.
- [ ] **Mentions légales** : à ajouter si le site devient public.
- [ ] **Modération** : le chat masque les mots les plus blessants, et chacun peut signaler un message ou bloquer un joueur. À toi de lire les signalements dans Supabase, **Table Editor** : `signalements` (messages) et `blocages`, colonne `signale` (joueurs). Pour compléter la liste de mots : fonction `motif_interdit` dans `serveur/schema.sql`.
- [ ] **Droits** : « F1 » est retiré du nom, du site et de l'appli, et la mention « Jeu de fans, non officiel » est affichée. Restent les vrais noms de pilotes, d'écuries et de Grands Prix, et des casques inspirés des vrais. Entre potes, le risque est faible. Avant une sortie sur un magasin, demande une autorisation, fais relire par quelqu'un dont c'est le métier, ou passe à des noms inventés.
- [ ] **Fiches des circuits** (`js/data.js`) : longueurs, tours et virages. Madrid est vérifié, les autres viennent de ma mémoire. À relire, surtout Istanbul et Portimão.
- [ ] **Fermeture des pronos** : une seule par week-end, avant les premières qualifs. C'est la règle partout dans l'appli.
- [ ] **Rookies 2028 et baquets « officiels »** : à relire.
- [ ] **Actus** : elles sont écrites à la main dans `js/data.js`. Décide qui en ajoute, et à quel rythme.

## 6. Sortir sur l'App Store et Google Play (facultatif)

L'appli marche déjà sur téléphone depuis le navigateur. Pour les magasins, la configuration Capacitor est prête, mais il faut ta machine et tes comptes.

- [ ] Comptes : Apple Developer (99 $ par an) et Google Play Console (25 $ une fois).
- [x] Remplis `js/config.js` avant : sans serveur, ce serait une démo, et les magasins les refusent.
- [ ] Choisis un identifiant définitif dans `capacitor.config.json` (`app.frontrow.prono` pour l'instant). Il ne se change plus après publication.
- [ ] Installe Node, puis Android Studio et, sur Mac, Xcode. Ensuite :

```bash
npm install
npx cap add android
npx cap add ios
npm run mobile
npx cap open android
```

- [x] L'icône et l'écran de démarrage Android sont posés par `bash serveur/preparer-android.sh`. Sur iOS, prends `assets/icones/icone-1024.png`.

**Fichier APK, pour installer sur Android sans magasin**

- Il est signé avec la clé du dossier `cle-android` (hors du dépôt). Garde-la : sans elle, impossible de mettre à jour l'appli déjà installée. Ne la publie jamais.
- Pour une nouvelle version : augmente `version` dans `package.json`, puis `npm run mobile`, `bash serveur/preparer-android.sh`, et dans `android/` : `CLE_ANDROID=/chemin/cle-android/cle.properties ./gradlew assembleRelease`.
- L'APK embarque les écrans : une modification du site n'y arrive qu'avec un nouvel APK.

- [ ] Prépare les captures d'écran, la description et la fiche de confidentialité de chaque magasin.

**Pas encore développé, à prévoir avant les magasins :**

- **Filtre des photos** : les images choquantes ne sont pas détectées, il faut les signaler. Bloquer un joueur, signaler et filtrer les mots, c'est fait.
- **Notifications push** : les rappels s'affichent dans l'appli, pas sur l'écran verrouillé.
- **Liens d'invitation** qui ouvrent directement l'appli installée. Pour l'instant ils ouvrent le site.
