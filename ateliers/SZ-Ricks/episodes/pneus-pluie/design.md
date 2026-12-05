# Design: Les pneus rainurés (pneus-pluie)

Le texte et la voix sont de l'utilisateur et sont finaux (décision du 2026-12-04). Ce design sert l'image : il ne change aucun mot.

## 1. Core
- The trick in one sentence: un mécano taille des rainures dans des pneus neufs avant une course au sec ; quand le déluge arrive, les pneus lisses du géant flottent sur l'eau et ses rainures la chassent.
- Why someone watches twice: pour revoir la première image (les rainures taillées à la main) en sachant ce qu'elles vont faire sous la pluie.

## 2. Type
Mocked, then right (« moqué, puis il a raison »), avec un petit contre un géant.

## 3. Openings
| # | type | text | verdict |
|---|---|---|---|
| A | strange deliberate act | « Il a creusé des rainures dans quatre pneus de course tout neufs, la veille de la plus grande course de l'année. » | chosen: c'est l'ouverture de la voix finale ; elle a l'objet à dessiner (le pneu) et l'acte étrange |
| B | – | – | pas d'autre variante : le texte est enregistré et final |
| C | – | – | idem |

## 4. Beats → length
| beat | new information or picture | sentence(s) |
|---|---|---|
| 1 | il taille des rainures dans des pneus neufs, la veille | 1 |
| 2 | le patron voit et s'effondre presque, l'accuse | 2–3 |
| 3 | l'enjeu : petite écurie contre le géant du pneu | 4 |
| 4 | la règle : on finit avec les pneus du départ ; trop tard | 5–7 |
| 5 | l'équipe le croit fou ; il taille une rainure de plus | 8–9 |
| 6 | la voiture du géant, pneus lisses | 10 |
| 7 | départ ; le géant colle, la voiture rainurée part large | 11–13 |
| 8 | tour 50 : un tour de retard ; la tribune se moque (« râpe à fromage ») | 14–15 |
| 9 | soleil annoncé ; lui regarde les nuages | 16–18 |
| 10 | premières gouttes, rien ne change ; le patron jette son chapeau | 19–21 |
| 11 | TWIST : le ciel s'ouvre | 22 |
| 12 | l'explication : l'eau, les pneus lisses roulent dessus (le verre mouillé) | 23–24 |
| 13 | le leader perd la direction, ses roues patinent | 25–26 |
| 14 | la râpe à fromage tranche l'eau, les rainures la recrachent | 27 |
| 15 | dernier virage : le volant ne répond pas, tout droit dans le foin sous la tribune | 28–30 |
Length: 65,65 s (voix finale, ~280 mots/min, non modifiée). Twist et secondes après le dernier mot : voir STATUS.md (mesurés sur la timeline).

## 5. Visual world
- Époque : course d'endurance stylisée des années 1960 (bottes de foin, monoplaces en cigare, pneus étroits), sans marque ni nom réel.
- Hub: le circuit, côté ligne des stands et dernier virage, avec la tribune en bois au-dessus des bottes de foin. États : veille au soir (stand, lumière chaude), jour de course au soleil, ciel qui se charge, déluge.
- Satellites: le box de la petite écurie (établi, pile de pneus) ; le mur des stands ; la piste vue de près au ras du pneu (l'eau).
- Carrier object: le pneu rainuré à la main (planté phrase 1, payé phrase 27) ; en face, le pneu lisse.
- From packs (catalog ids): `hill_race` (banderole, fanions, tribune à auvent, drapeau à damier), `hill_valley` (campagne autour du circuit), `crowd` (tribune qui rit puis sursaute), `cast_pack` + `cast_civil` (mécano, patron au chapeau, équipe), `strike` (coup d'outil : le geste de tailler), `kit/weather.js` (pluie), skies `summer` → `overcast` → `drizzle`, materials `asphalt`, `planks`, `worn_paint`, `cast_metal`.
- To build (3 hero assets): 1) la monoplace (deux livrées : petite écurie / géant), 2) le pneu (lisse et rainuré, lisible de près), 3) le circuit : ligne des stands + dernier virage avec bottes de foin et tribune.
- Things that must work: la gouge qui laisse une rainure dans le pneu ; le chapeau jeté par terre ; la pluie en deux temps (gouttes, puis déluge) et la piste qui se couvre d'eau ; l'eau recrachée par les rainures / la roue lisse qui flotte ; la voiture qui tire tout droit dans le foin ; la tribune qui réagit.
- One camera idea for the whole film: la caméra reste au ras du pneu ; chaque scène part du pneu (ou y revient) puis s'ouvre sur les gens et la piste.

## 6. Shots by beat
| beat | place, light | who and how big | event → word | camera idea |
|---|---|---|---|---|
| 1 | box, veille au soir, lampe chaude | mécano en plan moyen, pneu neuf devant lui | la gouge mord → « creusé » ; les 4 pneus → « quatre » | poussée rapide vers le pneu |
| 2 | box | patron entre, plein pied, chancelle | il voit → « trous » ; chancelle → « pommes » | glisse du pneu au patron |
| 3 | paddock | petite voiture devant le grand camion du géant | le géant → « plus gros fabricant » | montée qui révèle la taille du rival |
| 4 | box | pile de pneus, tableau de course | règle → « pneus du départ » | détail du pneu monté sur la voiture |
| 5 | box | équipe en groupe, mécano de dos au pneu | une rainure de plus → « rainure » | arc autour du mécano |
| 6 | grille, soleil | voiture du géant, pneu lisse en gros plan | reflet lisse → « bowling » | travelling au ras du pneu lisse |
| 7 | ligne de départ, soleil | starter, deux voitures | drapeau → « tombe » ; dérive → « large » | la caméra part avec les voitures |
| 8 | dernier virage, tribune | foule qui rit, voiture rainurée seule | panneau tour 50 → « cinquante » ; rires → « râpe à fromage » | de la piste vers la tribune |
| 9 | mur des stands | mécano tête levée | il lève les yeux → « nuages » | montée du mécano vers le ciel qui se charge |
| 10 | mur des stands, ciel gris | patron | gouttes → « gouttes » ; chapeau → « chapeau » | descente du ciel au patron |
| 11 | circuit entier | – | le déluge → « s'ouvre » | changement de lumière dans le plan |
| 12 | piste, déluge | pneu lisse sur le film d'eau, de profil | l'eau sous le pneu → « roulent dessus » | coupe du pneu au ras de l'eau |
| 13 | piste | pilote du géant au volant | volant léger → « légère » ; roues → « patinent » | au ras de la roue avant |
| 14 | piste | voiture rainurée, gerbes sur les côtés | gerbes → « recrache » | même cadre que le pneu lisse, pour comparer |
| 15 | dernier virage, tribune | leader, bottes de foin, foule | volant tourné → « rien » ; choc → « foin » | la caméra suit tout droit jusqu'au foin, la voiture rainurée passe derrière |

## 7. Ending
- Payoff type: conséquence (la voiture du géant dans le foin, sous la tribune qui se moquait).
- Final picture: la voiture rainurée passe le virage derrière le foin qui retombe ; le pneu rainuré en dernier gros plan rappelle l'image 0.
