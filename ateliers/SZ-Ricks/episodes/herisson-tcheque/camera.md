# Plan caméra : herisson-tcheque (v1)

**Idée de caméra : la caméra reste du côté du hérisson, au sud de la route, et regarde toujours vers ce qui vient d'en face.** Une seule caméra continue pour tout le film (spline `camK` dans `film.js`, clés sur les mots).

Cuts: none

Profondeur de champ : sur tout le film (piste `FT` dans `film.js`), aucune plage sans flou (`noDof: []`).

| phrase | mouvement | net sur (mot du changement de point) |
|---|---|---|
| l1 | Plan moyen : le commandant pose l'étoile ; poussée rapide (x1,25 à 1 s), arc vers l'ouest (le piano surgit), puis derrière l'étoile vers la barrière et les chars | commandant → étoile (« posé ») → piano (« piano ») → chars (« devant ») |
| l2 | Petit retour sur les deux hommes : il refuse le marteau, l'étoile bouge sous sa main | commandant (« il ») |
| l3 | Glisse vers l'est : la barrière et la guérite, puis descend sur le bloc de béton | barrière (« frontière ») → bloc (« antichar ») |
| l4 | Recul et levée vers la balance géante : le plateau du char tombe sur « 100 » | balance (« qu'un ») |
| l5 | Avance vers la tourelle : l'officier rit et manque de tomber | officier (« face ») |
| l6 | Léger recul : il montre l'étoile du doigt, ses hommes rient | officier |
| l7 | Retour vers l'homme au hérisson, de trois quarts face : il lève le marteau | commandant (« hérisson ») → point de frappe |
| l8 | Grue : la caméra monte, la ligne de hérissons part jusqu'à l'horizon | ligne proche (« jusqu'à ») → ligne lointaine (« 200 ») |
| l9 | Redescente pendant le changement de saison ; la barrière se lève | route (« d'automne ») → barrière (« est ») |
| l10 | Au ras du sol : le char arrive, la caméra avance vers lui | officier (« débarque ») |
| l11 | Derrière le hérisson : la mitrailleuse tire | hérisson → canon (« vide ») |
| l12 | Poussée sur le hérisson : les balles ricochent | hérisson (« Mais ») |
| l13 | Monte vers le sourire de l'officier ; fumée du moteur | officier (« il ») |
| l14 | De côté : le char fonce, le hérisson bascule ; remonte sur l'officier qui crie victoire | hérisson (« Il ») → officier (« il crie ») |
| l15 | Descend au ras du sol sur le hérisson, debout sur une autre patte | hérisson (« Sauf »), gros plan |
| l16 | Bas, vers le dessous du char : le hérisson roule sous le ventre | nez du char (« il ») → hérisson (« le ») |
| l17 | Tourne vers le tankiste dans le noir : il marche sur l'osselet | tankiste (« déjà ») |
| l18 | Descend près du sol : l'osselet retombe, une pointe en l'air | osselet (« importe »), gros plan |
| l19 | Recul : l'osselet devient un hérisson, à côté de l'homme | hérisson géant (« un ») |
| l20 | Revient sur le char de trois quarts : il pousse, le nez monte | char (« Plus ») |
| l21 | Recul large : le char bascule et reste perché ; puis bas vers les chenilles | char (« le Panzer ») → hérisson (« les ») |
| l22 | Part vers l'ouest : l'officier hurle ; le commandant entre dans l'image avec sa valise | officier (« ses ») → commandant (« tchèque ») |
| l23 | Le commandant marche vers nous, l'officier rage derrière | officier (« Enlevez ») |
| l24 | Même axe, lente avancée : il hausse l'épaule ; dernière image = le commandant devant le char perché | commandant (« Désolé ») |

Accroche : image 0 = plan moyen (commandant + étoile), poussée 7,6 m → 6,0 m en 1 s.
Point ouvert (animatique) : panoramique rapide à 4,2 s (94 °/s) entre les chars et les deux hommes.
