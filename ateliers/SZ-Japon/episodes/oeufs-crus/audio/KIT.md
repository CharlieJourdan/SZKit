# Sound kit: oeufs-crus

## 1. Music
| candidate | source id | tempo | full-energy windows | holes | final hit | fits because |
|---|---|---|---|---|---|---|
| ducere.mp3 | Epidemic Sound (préécoute) | 134.94 | [[19.56, 33.79], [35.56, 53.35], [58.69, 67.58]] | [[80.03, 81.81], [83.58, 85.36]] | 129.37 | écartée |
| king_of_thieves.mp3 | Epidemic Sound (préécoute) | 115.0 | [[24.12, 36.65], [53.34, 90.91], [103.43, 113.87]] | [[38.73, 40.82], [147.26, 149.34]] | 98.73 | écartée |
| pitfall.mp3 | Epidemic Sound (préécoute) | 124.53 | [[54.14, 61.85], [65.71, 75.34], [86.9, 94.61]] | [[0.18, 5.96], [7.89, 11.74]] | 169.32 | écartée |
| seeking_cat.mp3 | Epidemic Sound (préécoute) | 123.81 | [[5.63, 48.28], [75.42, 90.93]] | [[61.85, 63.79], [65.73, 67.66]] | 111.76 | **retenue** : pizzicati légers et curieux, temps fort sur « crus », coup final net |
| sunny_days.mp3 | Epidemic Sound (préécoute) | 114.97 | [[29.99, 136.45]] | [[138.54, 142.71]] | 136.71 | écartée |
| sweat_peas.mp3 | Epidemic Sound (préécoute) | 130.21 | [[47.65, 71.62], [91.89, 99.26], [117.69, 160.09]] | [[1.58, 16.32], [18.16, 20.01]] | 178.12 | écartée |

- Chosen: The Seeking Cat – Moss Harman (Epidemic 17a1818a-e7cd-3458-a66d-09a5fb8f2df7; licence: abonnement Epidemic Sound du directeur). Choix fait par délégation.
- `music_start` (hook): 5.15 (temps fort dans le morceau) − T(8) 1.78 = 3.37 s
- Section B: film 45.6 s ↔ morceau 96.38 s, pour que le coup final (111.76) tombe sur la fin du mot 264 « cru. » (60.98 s)
- Twist hole: 44.35 → 45.6 s (fin de « viennent ces œufs » → début de l'explication), −18 dB; riser `riser_short_twist`
- Dips: 33.3–34.6 s (« Et tu comprends plus rien ») −10 dB
- Level: music_db −15.3 → mesuré 14.1 LU sous la voix; accroche +2 dB de 0 à 5.5 s
- Pas de son de signature ni de carton de fin (CHANNEL.md : Signature —) : le film finit sur le dernier mot et boucle.

## 2. Sound effects
78 cues, chaque fichier utilisé une seule fois. Correspondances approximatives assumées : ambiance de petit restaurant (enregistrement d'un restaurant chinois, brouhaha sans paroles distinctes), tapis du centre de tri (convoyeur de flacons).

| name | source | licence | event | used at (word) |
|---|---|---|---|---|
| amb_small_restaurant | epidemic:c3bc05ef-0a92-4b7a-a6a7-9e635bfa5d0c (Ambience, Restaurant & Bar, Chinese Restaurant, Small Crowd, Walla) | Epidemic Sound, abonnement du directeur | petit restaurant japonais : salle calme, vaisselle au loin | Au (mot 0) |
| chopsticks_bowl_clink | epidemic:34f49875-7601-402f-a1c4-598c370897d8 (Food & Drink, Tableware, Bowl, Chopsticks, Hit 01) | Epidemic Sound, abonnement du directeur | baguettes contre le bol de riz | Au (mot 0) |
| gasp_male_small | epidemic:7e174dd0-0fe0-4a08-b13a-1d151aa19c13 (Voices, Reaction, Male, Gasp, Shock 01) | Epidemic Sound, abonnement du directeur | le voyageur ouvre de grands yeux | obligé (mot 3) |
| egg_crack_1 | epidemic:7d051d7e-0581-4d6c-a79b-879277d6a311 (Food & Drink, Ingredients, Egg, Shell, Crack, Break, Crush 02) | Epidemic Sound, abonnement du directeur | la coquille craque au bord du bol | manger (mot 5) |
| yolk_plop_wet | epidemic:6af80511-6039-44c1-bbe4-444c2998f36c (Food & Drink, Ingredients, Egg, Drop Into Pan Of Water 03) | Epidemic Sound, abonnement du directeur | le jaune se pose sur le riz | crus. (mot 8) |
| bass_thump_soft_1 | epidemic:240e5b47-f13f-49e8-a66a-75720e0a2428 (Designed, Boom, Cinematic Hit, Low Boom) | Epidemic Sound, abonnement du directeur | basse sous le plop | crus. (mot 8) |
| chopsticks_stir_rice | epidemic:d691fe14-3f54-43b5-92fd-a6f8e1e57291 (Food & Drink, Tableware, Spoon, Stir, Cereal In Bowl 01) | Epidemic Sound, abonnement du directeur | l'employé mélange son riz | Regarde, (mot 9) |
| chime_soft_shimmer | epidemic:11f6b5c0-1c8a-4dda-9fbd-fe821f01d669 (Magic, Shimmer, Christmas, Chimes, Sparkle, Magic, Shimmer Dust 03) | Epidemic Sound, abonnement du directeur | la tour rouge et blanche dans la fenêtre | Tokyo (mot 13) |
| backpack_drop_thud | epidemic:01f1f190-b92d-41e9-bed6-cc326c3386fa (Objects, Bag, Backpack Drop On Floor) | Epidemic Sound, abonnement du directeur | le voyageur se cale sur son tabouret | t'installes (mot 16) |
| stool_creak_wood | epidemic:f52c1da0-7c4f-4507-b471-2418aa7eaa31 (Objects, Furniture, Piano, Stool, Chair, Seat, Creak 02) | Epidemic Sound, abonnement du directeur | le tabouret grince | tranquillement (mot 17) |
| footsteps_indoor_soft_1 | epidemic:10cc9545-d9bc-4efa-9070-14d770ec6306 (Footsteps, Human, Wooden Floor, Socks, Hallway, Creaky Floor, Walk Medium, Room) | Epidemic Sound, abonnement du directeur | le cuisinier arrive avec le plateau | serveur (mot 23) |
| tray_set_down_wood | epidemic:b97aafb4-d753-4169-8f52-f38183102320 (Objects, Container, Pizza Box, Set Down On Wood Table 02) | Epidemic Sound, abonnement du directeur | le plateau posé sur le comptoir | bol (mot 26) |
| ceramic_bowl_set_down_1 | epidemic:158e8b10-2b3d-4966-a5e6-4fa79968ca7e (Ceramics, Impact, Bowl, Down On Dish) | Epidemic Sound, abonnement du directeur | le bol de riz posé | riz (mot 28) |
| small_dish_ting | epidemic:a847bdb8-3474-479c-a4bd-19caca2a58a1 (Food & Drink, Kitchenware, Small Metal Item Down In Ceramic Dish Or Pot 01) | Epidemic Sound, abonnement du directeur | la coupelle avec l'œuf entier | œuf (mot 33) |
| woodblock_single | epidemic:d8443e7e-8873-4100-b694-ddb81ac0cb65 (Wood, Impact, Wooden Block, Small, Place Down On Others) | Epidemic Sound, abonnement du directeur | il fixe l'œuf : cru | cru. (mot 35) |
| liquid_slosh_small | epidemic:f2fa4faa-08d4-46ce-b783-30eb538c8cb2 (Food & Drink, Misc, Bottle, Plastic, Shake, Water 03) | Epidemic Sound, abonnement du directeur | il secoue l'œuf près de l'oreille | oublié (mot 41) |
| hm_male_puzzled | epidemic:2901fd12-b08f-448c-9b4b-09f3885497b9 (Voices, Reaction, Male 05, Hmm, Thinking, Unsure, Varied Emotion) | Epidemic Sound, abonnement du directeur | il regarde le cuisinier, perplexe | cuire, (mot 45) |
| whoosh_head_turn_1 | epidemic:5e3fe73a-83d1-48e3-bb4d-87f1dc0a408b (Swooshes, Swish, Short, Short Delays, Dry) | Epidemic Sound, abonnement du directeur | tête à gauche, à droite | regardes (mot 48) |
| egg_crack_2 | epidemic:9044d452-a23f-4f72-818b-a9acaddc09c9 (Food & Drink, Ingredients, Egg, Shell, Crack, Break, Crush 03) | Epidemic Sound, abonnement du directeur | la dame casse son œuf | tout (mot 53) |
| egg_crack_3 | epidemic:fef75e8b-6208-4cda-954d-51ddb824b1c6 (Food & Drink, Ingredients, Egg, Crack) | Epidemic Sound, abonnement du directeur | l'étudiant casse le sien | le (mot 54) |
| chopsticks_whisk_egg_1 | epidemic:e5a8b789-eecb-471a-bb1a-e51ffae1c795 (Food & Drink, Cooking, Egg, Whisk In Metal Bowl With Fork 01) | Epidemic Sound, abonnement du directeur | les baguettes battent les œufs | la (mot 57) |
| chime_time_passing | epidemic:fe00e872-8dd6-41ec-bea7-883a7053f685 (Musical, Chime, Nada Ether Chime, Centrifuge Movement Bell Wind Chime) | Epidemic Sound, abonnement du directeur | le temps passe : l'après-midi | Bon, (mot 60) |
| lantern_switch_on | epidemic:20f56007-c509-42e6-bb60-c7114d9f5290 (Mechanical, Click, LED Lantern, Lamp, Switch On Or Off) | Epidemic Sound, abonnement du directeur | les lanternes s'allument | l'après-midi, (mot 61) |
| gas_burner_ignite | epidemic:77502acb-2e76-47a6-9bd6-5dc2b3b67fe1 (Machines, Appliance, Cooker, Gas Hob, Ignite) | Epidemic Sound, abonnement du directeur | le réchaud sous la marmite | restaurant (mot 66) |
| pot_simmer_bubbling | epidemic:21d77407-b995-4a81-adcd-319da8e8f6a8 (Water, Bubbles, Constant, Boil 01) | Epidemic Sound, abonnement du directeur | la marmite bouillonne | restaurant (mot 66) |
| steam_burst | epidemic:c5827c5d-7cde-45e4-9414-8baefd2b9aeb (Air, Burst, Steam Release, Medium, Textured) | Epidemic Sound, abonnement du directeur | la vapeur des légumes chauds | chauds, (mot 75) |
| pizz_question | epidemic:4f080c7d-45f9-43d2-b063-e4ee506711d3 (Pizzicato, Cartoon, Orchestra 04) | Epidemic Sound, abonnement du directeur | il cherche la sauce, la viande en l'air | sauce (mot 83) |
| footsteps_indoor_soft_2 | epidemic:89733ca0-b736-4db4-874f-615364657750 (Footsteps, Human, Wooden Floor, Socks, Hallway, Creaky Floor, Walk Medium, Room) | Epidemic Sound, abonnement du directeur | le serveur arrive | serveur (mot 89) |
| ceramic_bowl_set_down_2 | epidemic:bf7b3490-bd3e-4a57-9a1b-10ce34a341be (Ceramics, Impact, Plate, Put Down, Clink) | Epidemic Sound, abonnement du directeur | le petit bol d'œuf battu posé | bol (mot 93) |
| laugh_woman_short | epidemic:f0e4f958-3dfb-49a5-8b27-7937b9002123 (Voices, Laugh, Female, Laugh) | Epidemic Sound, abonnement du directeur | la dame rit | plus (mot 98) |
| slurp_noodle | epidemic:4bba0de8-9203-4df3-b5f1-91c27a3b0a43 (Food & Drink, Drinking, Human, Drink, Tea, Coffee, Sip, Slurp 10) | Epidemic Sound, abonnement du directeur | l'étudiant aspire sa viande trempée | personne (mot 102) |
| restaurant_chatter_laugh | epidemic:8208662c-ae29-4cdb-92c8-580d6f0b4edc (Ambience, Restaurant & Bar, Restaurant, People Talking, Laughter, Dishes, Cutlery, Busy) | Epidemic Sound, abonnement du directeur | les clients mangent et rient | l'air (mot 107) |
| gulp_swallow | epidemic:f5d05616-ede7-4004-ac46-9a57c9b21396 (Cartoon, Vocal, Cartoon Character, Gulp, Swallow) | Epidemic Sound, abonnement du directeur | il baisse les yeux vers son bol, avale sa salive | malade. (mot 112) |
| whoosh_transition_1 | epidemic:36d506f7-b031-4bf5-8b50-cad859dde276 (Designed, Whoosh, Medium Transition) | Epidemic Sound, abonnement du directeur | on entre dans l'œuf : restaurant → supermarché | Alors (mot 113) |
| amb_supermarket | epidemic:217b47ee-1b4c-4a98-8f30-dd546eb5bcae (Ambience, Public Place, Store, Supermarket 04) | Epidemic Sound, abonnement du directeur | supermarché : frigos, musique d'ambiance lointaine | Alors (mot 113) |
| checkout_beep | epidemic:d385f332-0004-45ab-85f5-bc594bd71974 (Beeps, General, Scan, Supermarket Checkout, Till) | Epidemic Sound, abonnement du directeur | bip de caisse au loin | supermarché (mot 117) |
| fluorescent_lights_on_sequence | epidemic:760580e2-697b-4d03-ba61-a49362adeb78 (Electricity, Misc, Fluorescent Light, Switch, On, Off, Hum, Clicks) | Epidemic Sound, abonnement du directeur | les néons s'allument rangée après rangée | rayons (mot 121) |
| jaw_drop_boing | epidemic:fb52e4a7-1202-42e6-9a41-f0e83d295220 (Cartoon, Boing, Squirrely, Jaw Harp) | Epidemic Sound, abonnement du directeur | mâchoire tombée devant le mur d'œufs | d'œufs. (mot 124) |
| plastic_carton_pick | epidemic:8e5777b9-bbef-4e72-8190-f4ceaf0f91ba (Objects, Packaging, Egg Box, Carton, Open 01) | Epidemic Sound, abonnement du directeur | il prend une boîte | boîtes (mot 128) |
| eggs_rattle_in_carton | epidemic:bdb7dffd-8730-45da-a6e4-67ce66d2b738 (Objects, Container, Card Box, Candy Inside, Shake) | Epidemic Sound, abonnement du directeur | il tourne la boîte, les œufs roulent | t'attendant (mot 130) |
| whoosh_flip_small | epidemic:6453ed0d-df01-443c-be18-e7f6d06541b9 (Swooshes, Swish, Short, Small Flying Object, Earh Roll) | Epidemic Sound, abonnement du directeur | il retourne la boîte | étiquette (mot 134) |
| tick_tiny_soft | epidemic:7a6b252a-d972-4a0e-bb38-128a1f1532a4 (Clocks, Tick, Simple, Clicky, Soft, Loop 03) | Epidemic Sound, abonnement du directeur | l'étiquette de date passe face caméra | œufs (mot 141) |
| cloth_rustle_shrug | epidemic:4ef678da-bcff-438b-888f-5e2c7265c481 (Cloth, Movement, Various Jacket Movements) | Epidemic Sound, abonnement du directeur | haussement d'épaules | Et (mot 146) |
| sigh_male | epidemic:026d325c-9ac9-40db-973b-3667105f8e12 (Voices, Male, Sigh, Tired) | Epidemic Sound, abonnement du directeur | il ne comprend plus rien | plus (mot 150) |
| bubble_inflate_pop_in | epidemic:27f5d89b-f494-4f0b-8224-78c4bb0bc3a3 (User Interface, Click, Software, Interface, Pop Up, Bubble) | Epidemic Sound, abonnement du directeur | la bulle de pensée se gonfle | beaucoup (mot 155) |
| coin_drop_single | epidemic:d0431dfc-a3d9-439a-96fb-205dc5a03369 (Objects, Coin, Money, Single, Down On Table) | Epidemic Sound, abonnement du directeur | la pièce : signe de pauvreté | pauvreté (mot 166) |
| buzzer_wrong_short | epidemic:15fb5184-c52e-4dbf-ab44-b99879eb60ba (Alarms, Buzzer, Wrong Answer Buzzer) | Epidemic Sound, abonnement du directeur | la croix rouge : salmonelle | salmonelle. (mot 172) |
| bass_thump_soft_3 | epidemic:3819ef1d-3800-43e4-96b1-f7fa0d0c3c10 (Designed, Boom, Low Drum Hit, Simple) | Epidemic Sound, abonnement du directeur | basse sous la croix | salmonelle. (mot 172) |
| bubble_burst_pop | epidemic:b359f164-2fc5-4d46-9442-6b155977b8ac (Water, Bubbles, Bubble, Single Pop 02) | Epidemic Sound, abonnement du directeur | la bulle éclate | Alors (mot 173) |
| shopping_cart_wheels | epidemic:ea3f9add-77cc-4675-b742-e956363a75fe (Objects, Wheeled, Hardware Store Shopping Cart, Rolling On Floor, Rattle, Pass By, Back) | Epidemic Sound, abonnement du directeur | un chariot passe | Japon, (mot 176) |
| carton_into_basket_1 | epidemic:1ee9e6a9-bd12-4cd3-8afe-87323ae2cac3 (Objects, Container, Cardboard Box, Down On Soft Surface 02) | Epidemic Sound, abonnement du directeur | une cliente pose une boîte dans son panier | normal (mot 181) |
| carton_into_basket_2 | epidemic:1017848e-3da5-4bbd-b0ca-da07d41d9b3a (Objects, Container, Cardboard Box, Down On Soft Surface 01) | Epidemic Sound, abonnement du directeur | l'employé aussi | tous (mot 184) |
| question_ding | epidemic:4877a30a-717b-4e11-ab6a-8f9d25b5f8d1 (User Interface, Misc, Pings, Tings, Generic, High, Tings) | Epidemic Sound, abonnement du directeur | le « ? » se dresse au-dessus de sa boîte | jours ? (mot 186) |
| riser_whoosh_into_egg | epidemic:fc7fc7a3-57a4-47fa-9172-028fd3ec73d9 (Designed, Riser, Transition, Whoosh, Fast, Short 02) | Epidemic Sound, abonnement du directeur | on avance dans l'œuf jusqu'au blanc (pic sur le blanc total) | et (mot 193) |
| amb_factory_conveyor | epidemic:20138708-6c93-4a8e-89da-2e530df0778d (Ambience, Industrial, Factory, Pill Bottles Being Capped As Pass On Conveyor Belt) | Epidemic Sound, abonnement du directeur | centre de tri : tapis, machines, roulements | et (mot 193) |
| reveal_boom_soft | epidemic:d106e784-e06e-4673-ae48-a36e145a715d (Designed, Boom, Impact, Dark, Cinematic, Low HIt) | Epidemic Sound, abonnement du directeur | la ligne entière se révèle | découvres (mot 196) |
| riser_short_twist | epidemic:4a3b779f-9545-4f5c-aa44-038b4813f77e (Designed, Riser, Transition, Whoosh, Fast, Short 01) | Epidemic Sound, abonnement du directeur | montée dans le trou de musique, pic sur le début de l'explication | Au (mot 200) |
| eggs_rolling_conveyor | epidemic:260dc33c-0f3f-4de5-b758-812b505cdc76 (Mechanical, Roller, Conveyor Belt, Chugging, Screws 01) | Epidemic Sound, abonnement du directeur | les œufs roulent en six rangs | production (mot 204) |
| water_jets_spray | epidemic:4e4362ea-2ab3-4cbc-9e2b-68a57f79dac0 (Water, Spray, Hose, Spray, High, Pressure, On surface) | Epidemic Sound, abonnement du directeur | les jets d'eau lavent les œufs | lavés, (mot 217) |
| uv_hum_mist_hiss | epidemic:2be5430e-bee9-4ff4-885d-1f202a78f6b8 (Air, Hiss, Steam, Mist, Smoke, Gas, Release, Close) | Epidemic Sound, abonnement du directeur | tunnel violet, brume désinfectante | désinfectés (mot 218) |
| light_ding_1 | epidemic:f7235999-2080-4af5-94dc-bf180b5612f5 (Designed, Tonal, Ping, Long, Singular, Reverberant, Musical Note G#) | Epidemic Sound, abonnement du directeur | un œuf s'allume sur la table lumineuse | contrôlés (mot 220) |
| light_ding_2 | epidemic:796f3eba-f77e-4757-b5f6-01b2ad610cb7 (Designed, Tonal, Ping, Mysterious, Piano, Musical Note C) | Epidemic Sound, abonnement du directeur | un autre | un (mot 221) |
| light_ding_3 | epidemic:e578b9d7-1ee1-4bc6-b55c-aa24921f0e9e (Musical, Percussion Tuned, Mallet Percussion, Vibraphone, Announcement Signal 01 (F)) | Epidemic Sound, abonnement du directeur | un par un | un (mot 223) |
| tiny_hammers_tapping | epidemic:3c910821-0a22-4305-8bb4-195a95b59324 (Tools, Hand, Hammering, Metallic Taps, Succession) | Epidemic Sound, abonnement du directeur | les petits marteaux tapotent les coquilles | machines (mot 229) |
| eggshell_tap_close | epidemic:d45c1730-d21a-4e50-993f-d02e28a76f04 (Food & Drink, Ingredients, Egg, Tap On Bowl But Not Crack) | Epidemic Sound, abonnement du directeur | gros plan : tic sur la coquille | coquille (mot 233) |
| eggshell_hairline_crack | epidemic:f222b3dc-7399-4322-8e49-98cd59570350 (Ice, Break, Ice Crack Medium) | Epidemic Sound, abonnement du directeur | la fissure s'allume en rouge | fissures (mot 237) |
| alarm_beep_short | epidemic:eaf97a08-258e-4e9c-95d2-4e26eb21450a (Scifi, Alarm, Beeps, Alert) | Epidemic Sound, abonnement du directeur | lampe rouge | fissures (mot 237) |
| flap_clack_eject | epidemic:7fa588e9-7609-4347-8efa-58af1c153fa1 (Mechanical, Latch, Antique Box, Open Latch) | Epidemic Sound, abonnement du directeur | le clapet éjecte l'œuf | minuscules. (mot 240) |
| carton_close_snap | epidemic:1b1cf525-5639-49f4-9af8-2a379fdc73b5 (Equipment, Sport, Skiing Shoes, Snap, Click, Lock & Unlock 01) | Epidemic Sound, abonnement du directeur | la boîte fermée glisse sous la tête d'impression | Et (mot 241) |
| stamp_thunk | epidemic:edfbe8a5-c4b4-4af0-879f-cddd7bea480c (Objects, Office, Stamp Hand, Press, Mark, Short) | Epidemic Sound, abonnement du directeur | la tête d'impression tamponne la date | date (mot 243) |
| bass_thump_soft_5 | epidemic:8df9a95d-0493-44d5-8ac0-7d05be21be39 (Designed, Bass Dive, Bass Drop, Deep Sub, Very Short 01) | Epidemic Sound, abonnement du directeur | basse sous le tampon | date (mot 243) |
| glow_shimmer | epidemic:59869c0c-1388-480e-b06d-4592db0c3415 (Magic, Shimmer, Magic Spell, Bright, Shimmer) | Epidemic Sound, abonnement du directeur | l'étiquette s'éclaire | boîte (mot 246) |
| rubber_stamp_thud | epidemic:d530c5b9-3047-42fe-a06a-7c479d637b60 (Office Supplies, Rubber Stamp, Document 01) | Epidemic Sound, abonnement du directeur | le tampon rouge PÉRIMÉ se pose | pas (mot 250) |
| marker_strike_scratch | epidemic:27ab1ab9-f045-4344-b06e-a0515914aa4a (Marker Pen, Scribble On Empty Cardboard Box 02) | Epidemic Sound, abonnement du directeur | PÉRIMÉ se fait barrer | périmé. (mot 254) |
| whoosh_sign_flip | epidemic:6a3cac7d-7046-4976-88c5-b21a6fee99a1 (Swooshes, Swish, Short, Office Style 02) | Epidemic Sound, abonnement du directeur | la pancarte saute à côté de la boîte et se retourne | Elle (mot 255) |
| success_chime | epidemic:750b3bb7-497d-4e08-a828-198e0121bba2 (User Interface, Alert, Alert Chime, Bell, Bright, Positive) | Epidemic Sound, abonnement du directeur | CRU ✓ en vert | Elle (mot 255) |
| sparkle_final | epidemic:9d4fdc7c-3985-4c7e-bc53-09baf1f4ee3b (Magic, Shimmer, Spell, Cast, Transform, Shimmer, Sparkle, Twinkle 01) | Epidemic Sound, abonnement du directeur | l'œuf levé brille : cru | cru. (mot 264) |
| bass_boom_final | epidemic:2f0a40ab-f23a-4927-a911-1d70459d52e7 (Designed, Boom, Cinematic, Deep, Boom, Impact) | Epidemic Sound, abonnement du directeur | coup final sous le dernier mot | cru. (mot 264) |

## 3. Mix report
```
ok   integrated loudness: -14.05 LUFS   (target -14 ± 0.5)
ok   true peak: -2.15 dBTP   (target <= -2)
ok   music under voice: 14.1 LU   (target 13..15)
ok   SFX layer first 5.5 s: 6.1 LU under the voice   (target about 5-6)
ok   cues per second: 1.27 (78 cues / 61.3 s)   (target ~1)
ok   bass under the first blow: ['bass_thump_soft_1']   (target a bass hit within 1.8 s)
ok   twist hole: -20.5 dB envelope (-19.2 dB measured vs before)   (target -18 ± 2)
ok   length: 61.31 s   (target 61.31 s)
info voice -16.4 LUFS, music -30.5 LUFS, voice p99.9 peak -5.4 dBFS, master gain +1.8 dB
cues:
    0.00 bed    amb_small_restaurant          -13 dB  peak  -15.2               petit restaurant japonais : salle calme, vaisselle au loin
    0.05 hit    chopsticks_bowl_clink          -5 dB  peak   -5.4  capped -0.7 dB baguettes contre le bol de riz
    0.69 hit    gasp_male_small                -6 dB  peak  -13.8               le voyageur ouvre de grands yeux
    1.24 hit    egg_crack_1                    +0 dB  peak   -5.4  capped -6.1 dB la coquille craque au bord du bol
    1.78 hit    bass_thump_soft_1              -3 dB  peak  -14.6               basse sous le plop
    1.78 hit    yolk_plop_wet                  +0 dB  peak   -5.4  capped -8.1 dB le jaune se pose sur le riz
    2.34 bed    chopsticks_stir_rice           -6 dB  peak   -5.4  capped -7.8 dB l'employé mélange son riz
    3.36 hit    chime_soft_shimmer             -7 dB  peak  -12.7               la tour rouge et blanche dans la fenêtre
    4.00 hit    backpack_drop_thud             -3 dB  peak   -6.5               le voyageur se cale sur son tabouret
    4.44 hit    stool_creak_wood               -6 dB  peak   -6.2               le tabouret grince
    5.76 bed    footsteps_indoor_soft_1       -13 dB  peak  -13.9               le cuisinier arrive avec le plateau
    6.68 hit    tray_set_down_wood             -9 dB  peak  -13.4               le plateau posé sur le comptoir
    6.94 hit    ceramic_bowl_set_down_1       -10 dB  peak  -11.8               le bol de riz posé
    7.94 hit    small_dish_ting                -9 dB  peak   -7.0               la coupelle avec l'œuf entier
    8.54 hit    woodblock_single              -10 dB  peak  -13.9               il fixe l'œuf : cru
    9.74 bed    liquid_slosh_small            -11 dB  peak   -7.1               il secoue l'œuf près de l'oreille
   10.30 hit    hm_male_puzzled               -12 dB  peak  -23.9               il regarde le cuisinier, perplexe
   11.04 whoosh whoosh_head_turn_1            -17 dB  peak  -19.5               tête à gauche, à droite
   12.06 hit    egg_crack_2                    -8 dB  peak   -5.4  capped -0.4 dB la dame casse son œuf
   12.38 hit    egg_crack_3                    -9 dB  peak   -5.4  capped -2.6 dB l'étudiant casse le sien
   12.82 bed    chopsticks_whisk_egg_1        -12 dB  peak   -7.7               les baguettes battent les œufs
   13.48 hit    chime_time_passing            -10 dB  peak  -13.2               le temps passe : l'après-midi
   14.04 hit    lantern_switch_on             -13 dB  peak   -5.4  capped -3.5 dB les lanternes s'allument
   14.96 hit    gas_burner_ignite             -11 dB  peak  -17.6               le réchaud sous la marmite
   15.16 bed    pot_simmer_bubbling           -15 dB  peak  -10.5               la marmite bouillonne
   16.72 hit    steam_burst                   -13 dB  peak  -15.6               la vapeur des légumes chauds
   18.10 hit    pizz_question                 -12 dB  peak  -20.3               il cherche la sauce, la viande en l'air
   19.43 bed    footsteps_indoor_soft_2       -13 dB  peak  -14.4               le serveur arrive
   20.78 hit    ceramic_bowl_set_down_2        -9 dB  peak   -9.7               le petit bol d'œuf battu posé
   21.66 hit    laugh_woman_short             -13 dB  peak  -18.4               la dame rit
   22.46 hit    slurp_noodle                  -11 dB  peak   -8.2               l'étudiant aspire sa viande trempée
   23.64 bed    restaurant_chatter_laugh      -17 dB  peak  -20.0               les clients mangent et rient
   24.60 hit    gulp_swallow                  -11 dB  peak  -19.5               il baisse les yeux vers son bol, avale sa salive
   24.84 bed    amb_supermarket               -20 dB  peak  -15.0               supermarché : frigos, musique d'ambiance lointaine
   24.84 whoosh whoosh_transition_1           -12 dB  peak  -17.8               on entre dans l'œuf : restaurant → supermarché
   25.62 hit    checkout_beep                 -14 dB  peak  -25.4               bip de caisse au loin
   26.79 bed    fluorescent_lights_on_sequence   -9 dB  peak   -5.4  capped -8.8 dB les néons s'allument rangée après rangée
   28.14 hit    jaw_drop_boing                -12 dB  peak  -20.8               mâchoire tombée devant le mur d'œufs
   29.06 hit    plastic_carton_pick           -10 dB  peak  -13.9               il prend une boîte
   29.66 bed    eggs_rattle_in_carton         -12 dB  peak  -10.3               il tourne la boîte, les œufs roulent
   30.44 whoosh whoosh_flip_small             -15 dB  peak  -17.9               il retourne la boîte
   32.42 hit    tick_tiny_soft                -15 dB  peak  -10.7               l'étiquette de date passe face caméra
   33.38 hit    cloth_rustle_shrug            -13 dB  peak  -13.5               haussement d'épaules
   34.26 hit    sigh_male                     -13 dB  peak  -24.7               il ne comprend plus rien
   35.08 hit    bubble_inflate_pop_in         -10 dB  peak  -18.7               la bulle de pensée se gonfle
   37.32 hit    coin_drop_single              -10 dB  peak   -6.3               la pièce : signe de pauvreté
   38.96 hit    bass_thump_soft_3             -12 dB  peak  -22.1               basse sous la croix
   38.96 hit    buzzer_wrong_short            -10 dB  peak  -19.0               la croix rouge : salmonelle
   39.54 hit    bubble_burst_pop               -9 dB  peak  -13.7               la bulle éclate
   40.28 bed    shopping_cart_wheels          -15 dB  peak  -14.9               un chariot passe
   41.20 hit    carton_into_basket_1          -10 dB  peak  -19.6               une cliente pose une boîte dans son panier
   42.08 hit    carton_into_basket_2          -10 dB  peak  -17.0               l'employé aussi
   42.35 hit    question_ding                 -11 dB  peak  -18.1               le « ? » se dresse au-dessus de sa boîte
   44.04 bed    amb_factory_conveyor          -19 dB  peak  -18.1               centre de tri : tapis, machines, roulements
   44.04 whoosh riser_whoosh_into_egg         -12 dB  peak  -24.4               on avance dans l'œuf jusqu'au blanc (pic sur le blanc total)
   44.48 hit    reveal_boom_soft               -9 dB  peak  -22.6               la ligne entière se révèle
   45.74 whoosh riser_short_twist             -11 dB  peak  -17.5               montée dans le trou de musique, pic sur le début de l'explication
   46.60 bed    eggs_rolling_conveyor         -14 dB  peak  -16.3               les œufs roulent en six rangs
   49.52 bed    water_jets_spray               -9 dB  peak  -15.0               les jets d'eau lavent les œufs
   50.00 bed    uv_hum_mist_hiss              -10 dB  peak  -15.4               tunnel violet, brume désinfectante
   50.88 hit    light_ding_1                  -11 dB  peak  -19.6               un œuf s'allume sur la table lumineuse
   51.36 hit    light_ding_2                  -11 dB  peak  -18.0               un autre
   51.70 hit    light_ding_3                  -11 dB  peak  -20.7               un par un
   53.00 bed    tiny_hammers_tapping          -10 dB  peak   -5.4  capped -5.5 dB les petits marteaux tapotent les coquilles
   54.08 hit    eggshell_tap_close            -10 dB  peak   -8.6               gros plan : tic sur la coquille
   55.24 hit    eggshell_hairline_crack        -8 dB  peak   -5.4  capped -8.3 dB la fissure s'allume en rouge
   55.36 hit    alarm_beep_short              -11 dB  peak  -16.9               lampe rouge
   55.90 hit    flap_clack_eject               -8 dB  peak   -5.4  capped -0.9 dB le clapet éjecte l'œuf
   56.58 hit    carton_close_snap              -9 dB  peak   -5.4  capped -3.2 dB la boîte fermée glisse sous la tête d'impression
   56.84 hit    bass_thump_soft_5             -11 dB  peak  -25.3               basse sous le tampon
   56.84 hit    stamp_thunk                    -7 dB  peak   -5.4  capped -1.3 dB la tête d'impression tamponne la date
   57.36 hit    glow_shimmer                  -11 dB  peak  -18.3               l'étiquette s'éclaire
   58.14 hit    rubber_stamp_thud              -9 dB  peak   -5.4  capped -7.6 dB le tampon rouge PÉRIMÉ se pose
   58.74 hit    marker_strike_scratch         -13 dB  peak  -17.8               PÉRIMÉ se fait barrer
   59.16 whoosh whoosh_sign_flip              -13 dB  peak  -12.8               la pancarte saute à côté de la boîte et se retourne
   59.56 hit    success_chime                  -9 dB  peak  -17.3               CRU ✓ en vert
   60.90 hit    bass_boom_final                -9 dB  peak  -23.2               coup final sous le dernier mot
   60.90 hit    sparkle_final                 -10 dB  peak  -17.3               l'œuf levé brille : cru
```
- Voice intelligibility (transcription voix seule vs mix) : similarité 0.996 (≥ 0.98).

## 4. Version 2 (2026-12-05, plans coupés à la demande du directeur)
Musique inchangée (la voix ne bouge pas). Bruitages recalés sur les 36 plans : 86 repères (1,40 par seconde). Retirés : les souffles des deux fondus blancs, la bulle de pensée, les lanternes. Ajoutés (Epidemic, plan du directeur) :
| nom | enregistrement | sert à |
|---|---|---|
| amb_city_street_morning | Ambience, Urban, City, Oslo, Street, Side Street, Distant Tram, Traffic, Quiet Birds 01 | la rue de Tokyo (plan 2) ; correspondance large : rue d'Oslo |
| amb_parking_lot | Ambience, Traffic, Parking Lot, Cars Rumble, Light Walla | parking du supermarché (plan 15) |
| amb_kitchen_clock | Ambience, Room Tone, Kitchen, Fan, Clock Ticking | la cuisine « ailleurs » (plans 20–21) |
| amb_restaurant_calm | Ambience, Restaurant & Bar, Restaurant, Walla, Calm 02 | le deuxième restaurant (plans 9–14) |
| amb_yard_truck_idle | Ambience, Urban, City, Construction Site, Distant Truck Idling | devant le centre des œufs (plan 24) ; correspondance large |
| footsteps_concrete (+ _2, _3) | Footsteps, Human, Sneakers, Concrete, Walk, Close | pas du voyageur dehors (plans 2, 15, 24) |
| stomach_gurgle | Stomach Gurgle 05 | « salmonelle » |
| fork_plate_clink | Food & Drink, Tableware, Knife And Fork, Put Down On China Plate | la fourchette sur l'assiette |
Les ambiances du comptoir et du supermarché reviennent plusieurs fois : chaque retour utilise un autre passage du même enregistrement (amb_small_restaurant_b/_c, amb_supermarket_b). Rapport : qc/oeufs-crus/sound/report.txt (−14,05 LUFS, −2,15 dBTP, musique 14,1 LU sous la voix).
