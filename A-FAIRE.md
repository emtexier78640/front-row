# Ce qu'il te reste à faire

Le site, l'appli et le serveur sont codés. Il reste ce que toi seule peux faire : créer des comptes, régler des accès, décider. Prends les étapes dans l'ordre. L'étape 1 suffit pour montrer le projet, les étapes 1 à 4 pour jouer vraiment entre potes.

## 1. Mettre le site en ligne (5 minutes, gratuit)

- [ ] Ouvre **Settings > Pages** dans le dépôt GitHub.
- [ ] Source : **Deploy from a branch**. Branche : **main**, dossier **/ (root)**. Puis **Save**.
- [ ] Attends une ou deux minutes, puis ouvre :
  - le site vitrine : `https://emtexier78640.github.io/front-row/`
  - l'appli : `https://emtexier78640.github.io/front-row/app/`
- [ ] Teste sur ton téléphone, puis « Ajouter à l'écran d'accueil ».

À ce stade l'appli est en **mode démo** : joueurs fictifs, arrivée simulée, données gardées sur chaque appareil.

## 2. Brancher le serveur (30 minutes, offre gratuite de Supabase)

C'est ce qui rend les comptes, les groupes, le chat et les classements réels et partagés.

- [ ] Crée un compte et un projet sur [supabase.com](https://supabase.com). Choisis une région en Europe.
- [ ] Dans **SQL Editor**, colle et lance `serveur/schema.sql`, puis `serveur/donnees.sql`.
- [ ] Dans **Authentication**, autorise les **connexions anonymes** (*anonymous sign-ins*). Active aussi la protection anti-robots si le jeu devient public.
- [ ] Dans les réglages d'API, copie l'adresse du projet et la clé **publique** (`anon` ou `publishable`) dans `js/config.js`.
- [ ] Remplis aussi `site` : `https://emtexier78640.github.io/front-row/app/`

> La clé `service_role` (ou `secret`) donne tous les droits. Ne la mets jamais dans `js/config.js`, ni dans aucun fichier du dépôt.

Pour que les joueurs retrouvent leur compte sur un autre téléphone :

- [ ] Dans les modèles d'e-mail, ajoute `{{ .Token }}` au modèle **Magic Link** : l'appli demande un code, pas un clic.
- [ ] Branche un vrai service d'envoi d'e-mails (SMTP). Celui fourni par défaut est très limité.

Test à faire : deux téléphones, un groupe, un message, un prono de chaque côté.

## 3. Préparer les résultats (10 minutes, une fois)

- [ ] Dans GitHub, **Settings > Secrets and variables > Actions**, crée deux secrets : `SUPABASE_URL` et `SUPABASE_SERVICE_KEY` (la clé `service_role`).

## 4. À chaque Grand Prix

**Avant le week-end**

- [ ] Vérifie l'heure de fermeture des pronos. J'ai mis le vendredi à 00:00 UTC partout, faute d'horaires officiels. Pour la régler, dans SQL Editor (la manche 0 est Bahreïn, la 7 Monaco) :

```sql
update grand_prix set cloture = '2027-06-04 16:00+02' where manche = 7;
```

- [ ] Sur un week-end Sprint, ferme avant les qualifs de la Sprint, pour que personne ne parie après coup.
- [ ] Change les cotes si tu veux (table `cotes`). Elles sont indicatives.

**Après la course**

- [ ] Remplis `serveur/evenements/01.json` (01 pour le premier GP, 02 pour le suivant…). Ce sont les 8 infos que l'API ne donne pas : pilote du jour, pénalités, safety car, etc. Si le fichier n'existe pas, le robot le crée en local ; sinon copie le précédent.
- [ ] **Actions > Résultats du GP > Run workflow**, avec le numéro du GP et **Essai** coché. Lis le résultat.
- [ ] S'il est juste, relance sans **Essai**. Les points tombent chez tout le monde. Un GP ne peut être compté qu'une fois.

**En fin de saison**

- [ ] Les championnats se comptent tout seuls au dernier GP. **La grille 2028 non** : il faudra l'annonce officielle des baquets, puis ajouter ce calcul.

## 5. Ce que tu dois décider ou vérifier

- [ ] **Confidentialité** : dans `confidentialite.html`, remplace les deux passages surlignés (ton nom, ton contact). À faire avant d'accueillir de vrais joueurs. En France, un moins de 15 ans a besoin de l'accord d'un parent.
- [ ] **Mentions légales** : à ajouter si le site devient public.
- [ ] **Modération** : un joueur peut signaler un message. Les signalements arrivent dans la table `signalements`, c'est à toi de les lire.
- [ ] **Droits** : « F1 », « Grand Prix de… », les noms d'écuries et de pilotes sont des marques ou des noms protégés. Pour un projet d'école ou entre potes, le risque est faible. Avant une sortie publique, fais relire par quelqu'un dont c'est le métier.
- [ ] **Fiches des circuits** (`js/data.js`) : longueurs, tours et virages. Madrid est vérifié, les autres viennent de ma mémoire. À relire, surtout Istanbul et Portimão.
- [ ] **Bonus à +3 pts** : ils sont dans tes maquettes, pas dans ta page « Règles et points ». Garde ou retire.
- [ ] **Rookies 2028 et baquets « officiels »** : à relire.
- [ ] **Actus** : elles sont écrites à la main dans `js/data.js`.

## 6. Sortir sur l'App Store et Google Play (facultatif)

L'appli marche déjà sur téléphone depuis le navigateur. Pour les magasins, la configuration Capacitor est prête, mais il faut ta machine et tes comptes.

- [ ] Comptes : Apple Developer (99 $ par an) et Google Play Console (25 $ une fois).
- [ ] Remplis `js/config.js` avant : sans serveur, ce serait une démo, et les magasins les refusent.
- [ ] Choisis un identifiant définitif dans `capacitor.config.json` (`app.frontrow.prono` pour l'instant). Il ne se change plus après publication.
- [ ] Installe Node, puis Android Studio et, sur Mac, Xcode. Ensuite :

```bash
npm install
npx cap add android
npx cap add ios
npm run mobile
npx cap open android
```

- [ ] Remplace l'icône par défaut par `assets/icones/icone-1024.png`.
- [ ] Prépare les captures d'écran, la description et la fiche de confidentialité de chaque magasin.

**Pas encore développé, à prévoir avant les magasins :**

- **Bloquer un joueur** : Apple le demande pour toute appli avec un chat. Aujourd'hui, on peut seulement signaler.
- **Notifications push** : les rappels s'affichent dans l'appli, pas sur l'écran verrouillé.
- **Liens d'invitation** qui ouvrent directement l'appli installée. Pour l'instant ils ouvrent le site.
