# Studio SZ

Un tableau de bord local pour lancer et suivre vos Shorts faits avec le kit Segment Zero style, sans ouvrir de session à la main.
Il tourne sur votre PC seulement (adresse `http://127.0.0.1:4517`), rien n'est envoyé ailleurs, rien n'est jamais mis en ligne.

## Démarrer

Dans le dossier `SZ-Studio`, ouvrez un terminal et tapez :

```powershell
npm start
```

Le navigateur s'ouvre sur le Studio. Vous pouvez fermer le terminal et le navigateur : le Studio, les sessions et les rendus continuent. Pour revenir, retapez `npm start`.

Pour arrêter le Studio : `npm run stop`. Les sessions et les rendus déjà lancés vont quand même au bout ; le Studio les retrouve au prochain démarrage.

## La première fois : connecter un compte Claude

1. Cliquez sur **Profils Claude**.
2. Sur « Compte principal », cliquez sur **Se connecter**. Une fenêtre de terminal s'ouvre, puis votre navigateur : connectez-vous vous-même. Le Studio ne demande, ne lit et ne garde aucun mot de passe.
3. Revenez au Studio et cliquez sur **Vérifier**. Le compte doit passer à « connecté », et Epidemic Sound à « prêt ».

Pour utiliser un deuxième compte : **Ajouter un profil**, puis pour ce profil **Se connecter**, **Connecter Epidemic** (une fois, pour la musique et les sons), et **Vérifier**. Le Studio répartit ensuite les vidéos entre les profils actifs.

## Lancer une vidéo

1. **+ Nouvelle vidéo**.
2. Choisissez la chaîne, donnez un titre, déposez le fichier de la voix, collez le texte du script.
3. Facultatif : une vidéo d'inspiration (elle sert pour le rythme et le type de plans, jamais pour le contenu).
4. Caméra : **continue** (réglage recommandé du kit) ou **coupes franches** (un plan par phrase, le chemin plus simple du kit).
5. Budget images : 3 $ par défaut. La dépense s'arrête à ce plafond.
6. **Lancer la vidéo**.

Le Studio copie vos fichiers dans `inbox/<numéro>-<nom>/` de la chaîne et lance une vraie session Claude Code dans le dossier de la chaîne. La session appelle le point d'entrée du kit (`sz-start`) et suit le kit, étape par étape.

Pour voir tout le parcours sans rien dépenser : choisissez la chaîne **Essai à blanc**. Tout est faux (images de mire, faux rendu), mais le Studio fait exactement les mêmes gestes.

## Vos trois validations

La session s'arrête trois fois et la carte de la vidéo passe en jaune, « À vous » :

1. **Cadre de style** : la vraie image du film à côté de l'image de style, avec le plan caméra.
2. **Animatique** : le film entier sur votre voix, en qualité d'aperçu.
3. **Film final** : le film en qualité finale avec le son.

Ouvrez la carte, regardez l'aperçu, puis :

- **Valider** : la session continue.
- **Envoyer mes notes** : écrivez ce que vous voulez changer, avec vos mots. Vos notes partent mot pour mot dans la même session, qui garde toute sa mémoire. Elle corrige et vous remontre la même étape.

Une note utile dit **où** (un temps, une image) et **ce que vous voulez** : « à 2,4 s son bras cache le panneau, déplace-le à gauche ».

Tout le reste (texte, images de style, musique, accroche) est décidé par la session avec l'option recommandée du kit, et noté dans le `STATUS.md` de l'épisode comme « approved by delegation ».

## Ce que le Studio garantit

- **La voix n'est jamais modifiée.** Le fichier est en lecture seule, une copie de référence est gardée, et il est comparé après chaque tour.
- **Rien n'est mis en ligne.** Le travail s'arrête au dossier de mise en ligne (`UPLOAD.md`, vignette).
- **Le budget images est plafonné.** Chaque image est comptée ; un appel qui ferait dépasser le plafond est refusé.
- **Rien n'est supprimé hors du dossier de l'épisode.**
- **Les rendus finaux passent par la file de rendu** : 2 au maximum sur toute la machine (ceux lancés ailleurs comptent), mémoire graphique vérifiée avant chaque lancement, morceaux de 5 secondes, contrôle des images noires sur chaque morceau et sur le film assemblé, assemblage sans ré-encodage. Après une panne, seuls les morceaux manquants sont refaits.

## Quand quelque chose s'arrête

| Ce que vous voyez | Quoi faire |
|---|---|
| **Arrêt : limite d'usage du compte** | Attendre que la limite se libère puis **Relancer**, ou **Continuer sur « autre profil »**. Le travail fait est gardé. |
| **Arrêt : compte à reconnecter** | **Profils Claude** → **Se connecter** → **Vérifier**, puis **Relancer** sur la vidéo. |
| **Arrêt : rendu raté** | **Relancer le rendu** (les bons morceaux sont gardés) ou **Demander à la session de corriger**. |
| **Arrêt : erreur** | Lisez le message et le journal en bas de la page de la vidéo, puis **Relancer** : la même session reprend. |
| **File en pause** (panneau de droite) | Trois morceaux ratés de suite : la carte graphique a peut-être lâché. Redémarrez le PC, relancez `npm start`, cliquez sur **Reprendre**. |
| Un processus « garde de la mémoire graphique sans travailler » | Le Studio le signale et ne l'arrête jamais seul. Cliquez sur **Arrêter ce processus** seulement si vous savez qu'il ne sert plus. |
| La session pose une question | Répondez par écrit dans la carte : elle continue. |
| Le Studio ne répond plus | `npm run stop` puis `npm start`. Rien n'est perdu : tout l'état est dans des fichiers. |
| La première vraie vidéo s'arrête tout de suite sur une erreur d'autorisation | **Réglages** → Autorisations des sessions → « Tout autoriser dans le dossier de la chaîne », puis **Relancer**. |

## Réglages

- **Modèle et effort par étape** : par défaut ceux que le kit recommande (offre Max / Ultra). Le choix est affiché sur chaque vidéo.
- **Vidéos construites en même temps** : 3 par défaut.
- **Ajouter une chaîne** : toute chaîne du kit placée dans `Pypelyne` est trouvée toute seule ; sinon, collez son chemin.

## Où sont les fichiers

- `jobs/<vidéo>/job.json` : l'état de la vidéo. `journal.log` : ce que la session a fait. `tours/` : chaque échange avec la session.
- `renders/<rendu>/` : l'état de chaque rendu et le journal de chaque morceau.
- Dans la chaîne : `inbox/<n>-<nom>/` (vos fichiers et `studio/BRIEF.md`, la commande donnée à la session), `episodes/<nom>/` (le film, `STATUS.md`, `out/final.mp4`, `UPLOAD.md`).
- `config.json` : vos réglages. `studio.log` : les erreurs du Studio.

Le Studio ne contient aucun fichier du kit : il pointe vers vos dossiers de chaîne et vers le kit installé sur ce PC.

## Vérifier les règles

```powershell
npm test
```

Rejoue 43 contrôles sur le découpage en morceaux, les décisions de la file de rendu et le garde-fou, sans rien lancer.
