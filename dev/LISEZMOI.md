# Travailler sur le jeu

- `dev/jeu.html` : le jeu lui-même (règles, écrans, sons, bots). C'est le fichier à modifier.
- `dev/online.js` : comptes, base Firebase, photos et vocal.
- `dev/sw.js` : marche sans réseau, prend toujours la dernière version sinon.
- `python3 dev/build.py` : fabrique `index.html`, `online.js` et `sw.js` à la racine. Un `git push` sur `main` met le jeu à jour pour tout le monde.
- Tests des règles : `node dev/test-t2.js`, `node dev/test-t4.js`, `node dev/test-t5.js`.
- `dev/apk` : l'appli Android. Elle charge le jeu depuis internet, il ne faut la refaire que pour l'icône, le nom ou une autorisation. La clé de signature n'est pas dans ce dépôt : sans elle, on ne peut pas mettre à jour l'appli installée.
- Un nouveau son ou une nouvelle musique doit avoir un nouveau nom de fichier (les anciens restent en mémoire sur les téléphones).

- `snd/tours.mp3` : le commentateur (tours 1 à 40, mort subite). Fabriqué par `dev/commentateur/` avec la voix de synthèse Piper « tom » (fr_FR), puis hauteur, écho de salle et public ajoutés. Les durées sont dans `TRL` (jeu.html).
