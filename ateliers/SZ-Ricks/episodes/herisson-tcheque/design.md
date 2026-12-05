# Design : Le hérisson tchèque (herisson-tcheque)

Cas particulier (décisions de l'utilisateur) : le script et la voix sont **finaux** (`audio/vo/take_v1.mp3`, 66,35 s, 261 mots, 237 mots/min mesurés). Le design ne change aucun mot ; il décide l'image.

## Les cinq questions
1. Quelqu'un fait exprès une chose étrange : oui (il pose un obstacle antichar et refuse de le fixer au sol).
2. Une phrase, un objet qu'on peut dessiner : oui (l'étoile en acier ; elle est à l'image 0).
3. Mort, argent, liberté, travail, maison, famille : oui (la frontière d'un pays, la guerre).
4. Chute impossible à deviner à la première phrase : oui (c'est parce qu'il n'est pas fixé qu'il gagne).
5. Mécanisme vrai, comparaison de tous les jours : oui (l'osselet : une pointe reste toujours en l'air).

## 1. Core
- Le truc en une phrase : un obstacle léger et posé libre bat un char cent fois plus lourd, parce qu'il roule dessous au lieu de résister ; plus le char pousse, plus il monte dessus.
- Pourquoi on regarde deux fois : la moquerie du début (« un piège antichar ou un hérisson ? ») revient mot pour mot à la fin, retournée ; et le détail de la phrase 2 (pas fixé au sol) est la clé de tout.

## 2. Type
Moqué, puis il a raison (+ farceur contre le pouvoir).

## 3. Ouvertures (le texte est fixé par la voix ; les trois variantes portent sur l'image de la phrase 1)
| # | type | image de « Il a posé une étoile en acier, pas plus lourde qu'un piano, devant les chars nazis. » | verdict |
|---|---|---|---|
| A | acte étrange délibéré | Plan moyen : le commandant tchèque lâche l'étoile d'acier sur l'herbe, au milieu d'un chemin de frontière ; elle rebondit un peu (elle n'est pas fixée). Poussée rapide sur l'étoile, puis la caméra passe par-dessus et découvre, en face, la ligne de chars gris. | **choisie** : l'objet et le geste sont à l'image 0, le lieu se lit, et le mouvement relie l'étoile aux chars sur le mot « chars ». |
| B | paradoxe | L'étoile sur une balance face à un piano, puis face à un char. | rejetée : pas de héros ni de lieu à l'image 0 ; le piano est gardé comme petit gag fantôme sur le mot « piano ». |
| C | menace d'abord | On commence sur les chenilles du char qui avance, l'étoile minuscule au fond. | rejetée : l'objet de la phrase n'est pas lisible à l'image 0. |

## 4. Beats → longueur
| beat | information ou image nouvelle | phrase(s) |
|---|---|---|
| 1 | il pose l'étoile d'acier devant les chars | l1 |
| 2 | il refuse de la fixer (**plantation** : le soldat tend un marteau et des piquets, il dit non ; l'étoile bouge sous sa main) | l2 |
| 3 | la norme : un bloc de béton enfoncé dans la terre | l3 |
| 4 | un char pèse 100 fois plus (balance) | l4 |
| 5 | l'officier, en face, se moque | l5, l6 |
| 6 | l'homme ne répond pas, il construit | l7 |
| 7 | la ligne de 200 000 | l8 |
| 8 | matin d'automne : la frontière est cédée, les Tchèques s'en vont | l9 |
| 9 | l'officier arrive faire sa démonstration | l10 |
| 10 | la mitrailleuse, les balles ricochent | l11, l12 |
| 11 | il lance le moteur | l13 |
| 12 | il fonce, le hérisson bascule, il crie victoire | l14 |
| 13 | le hérisson retombe sur une autre patte | l15 |
| 14 | **la bascule** : il roule sous le ventre du char | l16 |
| 15 | l'osselet : une pointe toujours en l'air | l17, l18, l19 |
| 16 | plus il pousse, plus il grimpe | l20 |
| 17 | le Panzer perché, chenilles dans le vide | l21 |
| 18 | l'officier hurle ; le commandant s'en va avec sa valise | l22, l23 |
| 19 | **la chute** : « c'est juste un hérisson » | l24 |

Longueur : 66,35 s (voix finale). Bascule (l16) à 44 s = 67 %. Chute sur le dernier mot ; 0,2 s après. Écart assumé avec le kit : l'explication « Tu vois » (l19) arrive à 77 %, comme le kit le demande pour un mécanisme.

## 5. Monde visuel
- Lieu central : **le chemin de frontière** = `sets/steppe.js` du catalogue (route de terre, blé, bouleaux, moulins, collines au loin), habillé en poste-frontière par `sets/frontiere.js` (barrière rouge et blanche, guérite, clôture, blocs de béton, coin de travail). États : **été, soleil bas de côté** `cz_summer` (l1 à l8) → **matin d'automne doré** `cz_autumn` (l9 à la fin), fondu sur l9. (v1 nommait `hill_valley` : écarté après les rendus d'essai, il est lié à la ligne de chemin de fer.)
- Satellites : aucun autre lieu. La balance (l4) et l'osselet (l17 à l19) sont montrés **dans le monde** (objets géants posés dans le pré), pas sur un tableau.
- Objet porteur : **le hérisson** (trois cornières d'acier croisées, rivetées, rouille légère). Il est dans presque tous les plans.
- Du catalogue : `steppe`, `states_war`, `sky_simple`, `panzer4` (char gris du début de la guerre), `cast_military` (officier de char et ses tankistes ; commandant et soldats tchèques rhabillés en kaki), `crowd` (les hommes de l'officier qui regardent, puis qui rient ou se figent), `war_fx` (étincelles des balles, poussière), `war_kit` (marteau, piquets).
- À construire (3 objets vedettes) : **le hérisson** (avec sa physique : basculer, retomber sur trois pattes, rouler) · **la barrière de frontière** avec sa guérite · **le bloc de béton** enterré. Petits accessoires : valise, piano fantôme, balance, osselet.
- Ce qui doit fonctionner : le hérisson qui bascule et retombe toujours sur trois pattes avec une quatrième en l'air ; le char qui monte dessus, le nez qui se lève, les chenilles qui tournent dans le vide ; une longue ligne de hérissons jusqu'à l'horizon (copies légères) ; la foule des tankistes qui réagit.
- Symboles : aucun insigne nazi à l'image (pas de croix gammée). Char gris du kit avec un numéro et sa croix droite simple (telle que livrée), uniformes noirs de tankiste sans insigne. La voix dit « nazi », l'image n'en a pas besoin.
- **Une idée de caméra pour tout le film : la caméra reste à hauteur de hérisson.** Elle vit près du sol, du côté de l'étoile, et regarde toujours vers ce qui vient d'en face : d'abord les chars au loin, à la fin le ventre du char au-dessus d'elle.

## 6. Plans par beat
| beat | lieu, lumière | qui, quelle taille | événement → mot | idée de caméra |
|---|---|---|---|---|
| 1 | chemin, été | commandant plan moyen + étoile ; chars au fond | il lâche l'étoile → « posé » ; piano fantôme → « piano » ; chars → « chars » | poussée rapide, puis par-dessus l'étoile vers les chars |
| 2 | chemin | commandant + soldat au marteau | la main qui refuse → « refusé » ; l'étoile oscille → « sol » | plan rapproché au ras du sol |
| 3 | chemin, à côté | le bloc de béton enterré, un soldat tape dessus | barrière → « frontière » ; le bloc → « béton » ; coupe de terre → « enfoncé » | glisse latérale du hérisson au bloc |
| 4 | pré | balance géante : char d'un côté, hérisson de l'autre | le plateau tombe → « 100 » | recul vertical |
| 5 | de l'autre côté de la barrière | l'officier debout dans sa tourelle, plan moyen | il se tient les côtes, glisse → « tomber » ; rit → « rigole » ; montre du doigt → « hérisson » | passe la barrière, monte vers lui |
| 6 | chemin | commandant de dos, il soude | étincelles → « répond » | revient bas |
| 7 | vallée | la ligne de hérissons jusqu'à l'horizon | la ligne se déroule → « encore et encore » ; compteur → « 200 000 » | montée de grue le long de la ligne |
| 8 | même lieu, automne | la barrière se lève seule, les soldats tchèques partent | la lumière change → « automne » ; barrière → « cédée » | la grue redescend pendant le changement de saison |
| 9 | chemin | le char arrive, les tankistes à pied autour | il saute à terre, bras ouverts → « montrer » | au ras du sol, le char grossit |
| 10 | chemin | l'officier à la mitrailleuse de tourelle, le hérisson au premier plan | rafale → « vide » ; étincelles sur l'acier → « ricochent » | derrière le hérisson |
| 11 | char | l'officier, sourire, fumée d'échappement | fumée → « rugir » | poussée courte |
| 12 | chemin | char + hérisson, profil | choc → « fonce » ; bascule → « bascule » ; poing levé → « victoire » | profil qui suit le char |
| 13 | chemin | le hérisson, gros plan | il se repose sur trois pattes, une pointe se lève → « patte » | insert bas |
| 14 | chemin | sous le char | le hérisson roule dessous → « roule » ; se cale → « ventre » | la caméra glisse sous la caisse |
| 15 | pré, sombre | un pied nu, un osselet par terre, puis l'osselet qui grandit à côté d'un soldat | « aïe » → « osselet » ; la pointe brille → « pointe » ; il devient hérisson → « géant » ; le soldat à côté → « homme » | la lumière baisse dans le plan, puis revient |
| 16 | chemin | char de profil, le nez monte | chenilles qui patinent → « pousse » ; le nez se lève → « grimpe » | profil, légère contre-plongée |
| 17 | chemin | le char perché, large | il oscille, s'arrête → « perché » ; chenilles qui tournent → « vide » | recul large, le lieu entier |
| 18 | chemin | l'officier dans la tourelle, les tankistes en bas ; le commandant au loin avec sa valise | il hurle, bras en l'air → « hurle » ; valise → « valise » | de l'officier vers le commandant |
| 19 | chemin | le commandant, plan moyen, se retourne à peine ; hérisson et char derrière | il hausse les épaules → « Désolé » ; dernière image : l'étoile au premier plan, comme à l'image 0 → « hérisson » | arrêt bas derrière l'étoile |

## 7. Fin
- Type de chute : retour au mot et à l'image de l'accroche (la moquerie retournée).
- Dernière image : l'étoile d'acier au premier plan, le char dessus, le commandant qui s'en va : elle reprend l'image 0 pour la boucle.
