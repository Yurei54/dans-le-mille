# Travailler sur le jeu

- `dev/jeu.html` : le jeu lui-même (règles, écrans, sons, bots). C'est le fichier à modifier.
- `dev/online.js` : comptes, base Firebase, photos et vocal.
- `dev/sw.js` : marche sans réseau, prend toujours la dernière version sinon.
- `python3 dev/build.py` : fabrique `index.html`, `online.js` et `sw.js` à la racine. Un `git push` sur `main` met le jeu à jour pour tout le monde.
- Tests des règles : `node dev/test-t2.js`, `node dev/test-t4.js`, `node dev/test-t5.js`.
- `dev/apk` : l'appli Android. Elle charge le jeu depuis internet, il ne faut la refaire que pour l'icône, le nom ou une autorisation. La clé de signature n'est pas dans ce dépôt : sans elle, on ne peut pas mettre à jour l'appli installée.
- Un nouveau son ou une nouvelle musique doit avoir un nouveau nom de fichier (les anciens restent en mémoire sur les téléphones).

- Annonce des tours : coupée (`COM=false` dans jeu.html) en attendant une bonne voix dans `snd/tours.mp3`, durées dans `TRL`.
- Nouvelle appli Android : monter `versionCode` dans `dev/apk/AndroidManifest.xml`, construire, copier l'apk à la racine, lancer `build.py`, pousser. Le jeu propose alors la mise à jour à ceux qui ont une version plus ancienne.
- **Pour une vraie nouveauté, ajouter une entrée en tête de `dev/nouveautes.json`** (id suivant, date, titre, lignes : `+` nouveau, `~` amélioré, `-` retiré, `!` demande de mettre à jour l'appli Android). C'est ce qui fait clignoter le « i ». Facultatif pour les petites retouches : `version.json`, écrit par `build.py`, suffit à prévenir les pages restées ouvertes (rechargement au retour dans le jeu, hors partie).
