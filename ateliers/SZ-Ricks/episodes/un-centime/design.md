# Design : Un centime par jour (un-centime)

Cas particulier de cet épisode (décisions de l'utilisateur) : le script et la voix sont **finaux** (`audio/vo/take_v1.wav`, 63,95 s) ; l'épisode est **inspiré du Short source** découpé dans `refs/SOURCE_BREAKDOWN.md` (accroche, scènes, ordre), reconstruit dans le moteur et le look du kit, sans aucun pixel de la source.

## 1. Core
- Le truc en une phrase : bloqué partout par son ex, il lui écrit dans le message d'un virement d'1 centime par jour ; c'est la banque qui finit par lui répondre, par le même chemin.
- Pourquoi on regarde deux fois : la chute rejoue l'accroche à l'envers (il **reçoit** 1 centime), et chaque petit mot a son gag à l'image.

## 2. Type
Paradoxe de système (pas de bouton « bloquer » dans une appli bancaire) + farceur contre une autorité (l'antifraude).

## 3. Ouvertures (le texte est fixé par la voix ; les trois variantes portent sur l'image de la première phrase)
| # | type | image de « Pendant 6 mois, il a envoyé 1 centime à son ex tous les jours… » | verdict |
|---|---|---|---|
| A | acte étrange délibéré | Lui, plan moyen dans sa cuisine la nuit, téléphone dans une main : il fait sauter une pièce d'1 centime du pouce. Poussée rapide sur la pièce, qui file par la fenêtre, traverse la ville (un compteur de jours défile) et « entre » dans le téléphone d'elle : « Vous avez reçu 0,01 € : Rends-moi mon sweat gris. » | **choisie** : l'objet dessinable (la pièce) et l'acte sont à l'image 0, la pièce relie les deux lieux en un seul mouvement, et l'écran prouve la phrase sur « message du virement ». Inspirée des plans 1 à 3 de la source. |
| B | crime en cours | On commence sur le téléphone d'elle : les notifications « +0,01 € » s'empilent ; recul sur son visage noir. | rejetée : le héros et son geste arrivent trop tard, l'image 0 n'a pas d'acteur. |
| C | acte étrange | Il colle une pièce sur chaque case d'un grand calendrier mural. | rejetée : lisible mais statique, et ne montre pas à qui va la pièce. |

## 4. Beats → longueur
| beat | information ou image nouvelle | phrase(s) |
|---|---|---|
| 1 | la pièce part de chez lui, arrive dans le téléphone d'elle | l1 |
| 2 | elle l'a bloqué partout (4 applis barrées) | l2 |
| 3 | il veut son sweat (le cintre vide, **plantation**) | l3 |
| 4 | …et l'embêter (sourire) | l4 |
| 5 | l'idée : pas de bouton « bloquer » dans la banque (**la règle, plantée sur l'écran d'envoi**) | l5, l6 |
| 6 | l'envoi : 0,01 € + un petit mot | l7 |
| 7 | jour 1, le sweat ; jour 5, le chien | l8, l9 |
| 8 | elle lit, ne répond pas, ne ferme pas son compte | l10 |
| 9 | il en fait un sport : 8 h, froid, mixeur, série | l11 à l15 |
| 10 | le téléphone sonne : l'antifraude | l16, l17 |
| 11 | Valérie : compte signalé, blanchiment | l18, l19 |
| 12 | l'aveu, mort de honte | l20 |
| 13 | silence, puis le rire | l21 |
| 14 | la réplique du mixeur | l22 |
| 15 | 40 minutes | l23 |
| 16 | **la chute** : il reçoit 1 centime, « Un café ? » | l24, l25 |
| 17 | le sweat est perdu (elle le porte) | l26 |
| 18 | elle le débloque ; il n'écrit plus qu'à Valérie | l27, l28, l29 |

Longueur : 63,95 s (voix finale, 244 mots/min mesurés). Chute (« Un café ? ») à 54,5 s = 85 %. Après la chute : 9,2 s en trois phrases, chacune avec une information nouvelle (le sweat, le déblocage, le dernier centime) ; la dernière image reprend l'image 0.
Écart assumé avec la règle du kit (3 à 5 s après la chute) : le texte est final.

## 5. Monde visuel
- Lieu central : **chez lui** = `kitchen` du catalogue (intérieur de maison avec fenêtre), rhabillé : états nuit (accroche, l'idée), matin 8 h (bande de soleil), soir.
- Satellites : **chez elle** (la même pièce du catalogue en miroir, autres couleurs, un fauteuil) · **la ville** entre les deux = `skyline` (vol de la pièce) · **l'antifraude** = `newsroom` (open space) rhabillé avec `office_props` (bureau, chaise, écran), enseigne « ANTIFRAUDE ».
- Objet porteur : **la pièce d'1 centime** ; chaque changement de lieu est un vol de pièce. Le **téléphone** porte les preuves (écrans dessinés par le moteur, en français, banque inventée, euros).
- Du catalogue : `kitchen`, `skyline`, `newsroom`, `office_props`, `cast_civil` (lui, elle, Valérie, deux collègues), `acting_props`.
- À construire (3 objets vedettes) : le téléphone à écrans (envoi 0,01 €, notification, grille d'applis barrées, appel entrant) · la pièce · le portemanteau avec cintre vide + le sweat gris. Petits accessoires : chien, mixeur et son carton, réveil 8:00, télé, plaid.
- Ce qui doit fonctionner : le texte qui se tape sur l'écran ; la pièce qui vole ; le sens interdit qui se pose sur chaque appli ; la lumière qui s'éteint dans le plan ; un open space avec 2 collègues qui réagissent.
- Marques : la voix cite iMessage, Snapchat, Instagram, Spotify ; à l'image ce sont des icônes génériques sans logo.
- **Une idée de caméra pour tout le film : la caméra voyage avec le centime.** Elle part de la main, suit la pièce d'un lieu à l'autre, et se pose à chaque fois sur l'écran ou le visage qui prouve la phrase.

## 6. Plans par beat
| beat | lieu, lumière | qui, quelle taille | événement → mot | idée de caméra |
|---|---|---|---|---|
| 1 | chez lui nuit → ville nuit → chez elle | lui plan moyen, puis la pièce, puis l'écran d'elle | pichenette → « envoyé » ; pièce → « centime » ; compteur de jours → « tous les jours » ; notification → « message du virement » | poussée rapide, puis derrière la pièce, arrivée sur l'écran |
| 2 | chez elle | sa main + grille d'applis, puis elle | un sens interdit par nom d'appli → « iMessage », « Snapchat », « Instagram », « Spotify » | insert qui recule vers elle |
| 3 | chez lui, entrée | lui en pied, le cintre vide | il montre le cintre → « sweat gris » | la pièce revient, la caméra se pose sur le portemanteau |
| 4 | chez lui | lui plan moyen | sourire, mains frottées → « embêter » | petite poussée |
| 5 | chez lui, soir → nuit | lui en pied, puis écran | la lumière s'éteint → « Un soir » ; case vide en pointillés → « bloquer » | de lui vers l'écran |
| 6 | écran | pouce + écran d'envoi | « 0,01 € » → « centime » ; le mot se tape → « petit mot » | poussée sur l'écran |
| 7 | chez lui, jour | lui + cintre ; puis le chien devant sa gamelle | bulle du message → chaque citation | ras du sol pour le chien |
| 8 | chez elle | elle, téléphone posé | elle regarde, ne touche pas → « jamais » ; → « compte » | descente vers le téléphone |
| 9 | chez lui, matin | lui : bandeau de sportif ; réveil 8:00 ; plaid ; mixeur ; télé | un accessoire par citation | un seul mouvement latéral dans la pièce |
| 10 | chez lui | téléphone qui vibre sur la table | appel entrant « Antifraude » → « sonne » | plongée sur la table |
| 11 | antifraude | Valérie plan moyen, écran « SIGNALÉ » | tampon → « signalé » ; gag du blanchiment → « blanchit » | la pièce traverse la ville, arc autour d'elle |
| 12 | chez lui | lui, rouge, goutte de sueur | montre le cintre → « sweat » | plan moyen serré |
| 13 | antifraude | Valérie visage | tout se fige → « silence » ; rire → « rire » | plan fixe puis recul |
| 14 | antifraude | Valérie + 2 collègues | les collègues passent la tête → « mixeur » | frontal |
| 15 | chez lui | lui sur une chaise, horloge | aiguilles qui tournent → « 40 minutes » | glissé vers l'horloge |
| 16 | chez lui, jour | sa main + écran | « +0,01 € » → « reçoit » ; « Un café ? » → sur les mots | poussée sur l'écran |
| 17 | chez elle | elle dans le fauteuil, capuche du sweat gris | → « sweat » | plan moyen |
| 18 | chez elle → chez lui | elle tape ; lui sourit, envoie | notification ignorée → « ne répond même pas » ; pièce qui repart → « Valérie » ; « Pizza ou sushi » sur l'écran | la dernière pièce part comme la première |

## 7. Fin
- Type de chute : retour à l'accroche (le même écran, en sens inverse) puis conséquence.
- Image finale : lui, plan moyen, fait sauter une pièce du pouce = l'image 0 (la vidéo boucle).
