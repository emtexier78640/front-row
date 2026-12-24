# Tests utilisateurs : la saison d'essai

8 faux Grands Prix, un par week-end, du 8 janvier au 28 février 2027. Les résultats sont inventés. Le 1er mars à 9 h, tous les points repartent de zéro. Les comptes, les groupes et les messages restent.

## Les dates (heure de Paris)

| Essai | Grand Prix | Fermeture des pronos | Fausse course | Points |
|---|---|---|---|---|
| 1 | Bahreïn (Sprint) | ven. 8 janvier, 16 h 30 | dim. 10, 15 h | vers 16 h 10 |
| 2 | Arabie saoudite | sam. 16 janvier, 15 h | dim. 17, 15 h | vers 16 h 10 |
| 3 | Australie (Sprint) | ven. 22 janvier, 16 h 30 | dim. 24, 15 h | vers 16 h 10 |
| 4 | Japon (Sprint) | ven. 29 janvier, 16 h 30 | dim. 31, 15 h | vers 16 h 10 |
| 5 | Chine | sam. 6 février, 15 h | dim. 7, 15 h | vers 16 h 10 |
| 6 | Miami | sam. 13 février, 15 h | dim. 14, 15 h | vers 16 h 10 |
| 7 | Canada (Sprint) | ven. 19 février, 16 h 30 | dim. 21, 15 h | vers 16 h 10 |
| 8 | Monaco (Sprint) | ven. 26 février, 16 h 30 | dim. 28, 15 h | vers 16 h 10 |

## Le message à envoyer

> Salut ! Je teste mon jeu de pronos sur les Grands Prix, Front Row. C'est gratuit, on joue pour des points. En janvier et février, les courses sont inventées pour essayer. Tu peux jouer un week-end ou plusieurs ?
> iPhone : ouvre https://emtexier78640.github.io/front-row/app/ dans Safari, puis Partager, Sur l'écran d'accueil.
> Android : installe le fichier que je t'envoie, ou ouvre le même lien dans Chrome.
> Le code de mon groupe : FR-…

## Ce qu'il faut observer

Demande de faire ces choses sans aider. Note où la personne hésite, et combien de temps elle met.

1. S'inscrire et arriver à l'accueil.
2. Rejoindre le groupe avec le code.
3. Poser un podium.
4. Jouer un événement (safety car, pluie…).
5. Changer son podium.
6. Écrire dans le chat.
7. Le dimanche : trouver ses points et comprendre d'où ils viennent.

## Les questions à poser après

1. Avec tes mots, ça sert à quoi, Front Row ?
2. Qu'est-ce qui t'a bloqué ou agacé ?
3. As-tu compris comment on gagne des points ?
4. Qu'est-ce qui te donnerait envie de revenir le week-end suivant ?
5. Qu'est-ce que tu enlèverais ?

5 personnes suffisent pour repérer la plupart des gros problèmes. Mélange des fans de course et des gens qui n'y connaissent rien.

## Ce que l'essai ne montre pas

Les pronos de champion et la grille 2028 se posent, mais ne rapportent rien pendant l'essai. Ils sont effacés le 1er mars : il faudra les reposer.

## Arrêter avant

Dans Supabase, **SQL Editor** : `select public.finir_essai();`. Tout est remis à zéro et les vrais horaires reviennent.
