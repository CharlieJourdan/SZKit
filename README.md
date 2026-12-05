# Sauvegarde privée : kit Segment Zero et ateliers

Sauvegarde personnelle. Ce dépôt doit rester **privé et sans collaborateur** : la licence du kit (`kit/segment-zero-style/LICENSE.md`) est « un achat, une personne » et interdit de le partager, y compris avec les membres de l'équipe et dans un dépôt partagé.

| Dossier | Contenu |
|---|---|
| `kit/segment-zero-style/` | Le kit 1.2.0 tel que livré (plugin, skills, moteur, bibliothèque) |
| `guide/` | La version texte du guide |
| `ateliers/SZ-Ricks/`, `ateliers/SZ-Japon/` | Les deux dossiers de chaîne : fiche de chaîne, moteur installé, outils, et chaque épisode (plan, caméra, film, minutage, images de référence, journal) |
| `studio/` | Le tableau de bord Studio SZ |

Non inclus, à garder ailleurs : les vidéos rendues (`out/`), les voix, la musique et les bruitages (fichiers audio), les images de contrôle (`qc/`), `node_modules` et `.venv` (ils se réinstallent).

Pour remettre un atelier en route sur une autre machine : installer Node, ffmpeg, Python 3.13 et Chrome, puis dans le dossier de la chaîne `npm install` et recréer `.venv`. La clé d'images se met dans la variable d'environnement `GEMINI_API_KEY`, jamais dans un fichier.
