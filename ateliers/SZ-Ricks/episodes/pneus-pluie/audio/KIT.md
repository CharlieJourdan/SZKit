# pneus-pluie: sound kit

## 1. Music

Six candidates from the Epidemic Sound connector (previews in `audio/music_prev/`, measured with `tools/music.py measure`, full output in `audio/music_prev/measure.txt`).

| candidate | bpm | LUFS | full-energy windows (s) | main hit / ending (s) | verdict |
|---|---|---|---|---|---|
| one_more_for_the_road | 107.7 | -10.8 | 18–110 | 86.89 / 108.97 | **chosen**: 1950s swing in the story's period, one long full-energy window (no dead bars under the voice), a big hit 22 s before its real ending |
| spread_the_twist | 107.7 | -12.9 | 26–44, 69–105 | 95.46 / 111.06 | second choice: same tempo, but a 25 s low stretch in the middle |
| busted_swing | 123.0 | -14.5 | short windows | 134.54 / 141.32 | energy comes in short bursts |
| front_window_shadows | 129.2 | -12.4 | 62–163 | 189.01 / 210.77 | too modern for 1950s racing |
| the_cast | 152.0 | -13.6 | 52–96 | 98.94 / 143.94 | too fast under a 272 wpm voice |
| the_plan | 92.3 | -13.5 | 73–92 | 86.24 / 121.7 | too slow, sneaky mood |

Choice approved by delegation on 2026-12-04 (the user delegated every approval; the kit's recommended option = the candidate whose full-energy window covers the film and whose ending can land on the last word).

Track: "One More for the Road" (Golden Age Radio), Epidemic Sound id 064e1173-b786-3c88-aff8-54634d95382c, `audio/music/one_more_for_the_road.mp3`. Licence: the user's Epidemic Sound subscription.

Cut to the story (`audio/music_plan.json`):
- Section A: film 0 s = track 18.52 s (a downbeat; the full band from the first frame), +2 dB on the first 3.6 s.
- Twist hole: 42.0–43.4 s at -18 dB, under "Même la pluie est de leur côté" and the breath before "le ciel s'ouvre".
- Section B: film 43.5 s = track 86.97 s, so the track's main hit (86.89 s) lands on the lightning (43.52 s) and its real ending (108.97 s) lands on the last word (65.5 s).
- Dip -6 dB at 36.9–38.1 s ("il regarde les nuages": wind and far thunder).
- Level: about 14 LU under the voice, ducked 3 dB by the voice.

## 2. Sound effects

62 recordings from the Epidemic Sound connector (WAV, raw files in `audio/sfx_raw/`, cut files in `audio/sfx/`, cuts in `audio/sfx_raw/cuts.json`). Licence for all: the user's Epidemic Sound subscription. Downloaded after the one question per episode was answered by delegation (2026-12-04). No generated sound. Chosen by title and loudness profile; substitutes are named in the note column.

| name | Epidemic id | title | used for | note |
|---|---|---|---|---|
| amb_paddock_evening | a053931f-e388-4f97-b187-20ed3cf85054 | Ambience, Birdsong, Rural France, Evening, Birds, Quiet | paddock on the eve: evening birds | quiet rural evening, birds |
| amb_racetrack_crowd | 94b65cda-8ed4-42a1-9c47-a73560ab4e61 | Ambience, Sport, Cheltenham Festival, Crowds, Between Races, Race Track, United Kingdom 01 | race day: crowd round the track | outdoor crowd murmur at a HORSE race track between races (no engines); may contain distant PA |
| amb_rain_heavy | 2473e044-9251-407e-a8bf-0244baa9441b | Rain, Concrete, Heavy, On Asphalt | cloudburst on the track | heavy steady rain on asphalt |
| amb_rain_light | acd0ae6b-158f-4cc0-b9b3-8a1526d57cc4 | Rain, General, Starting, Light To Medium, Wind In Trees, Dripping Details | first rain | rain starting, light to medium, wind in trees; use the first part for the first drops |
| bass_boom | d106e784-e06e-4673-ae48-a36e145a715d | Designed, Boom, Impact, Dark, Cinematic, Low HIt | bass under the thunder | dark cinematic low boom (designed) |
| bass_thump_1 | 8b884170-f07c-4bc7-96a5-c03b7e7286b5 | Designed, Boom, Bass, Boom, Low, Thump | bass under the first stroke | low bass thump (designed) |
| bass_thump_2 | 6d82b75c-2d2f-40b3-9e1b-4d822c1173d5 | Designed, Boom, Low Hit | bass under the crash | low hit boom (designed) |
| bell_small | dbfce0fc-ba2e-4344-968a-1e9f20523ac3 | Bells, Handbell, Small, Reception Desk Bell, Single Ring | the prize: the winner tyres on every Formula 1 | reception desk bell, single ding (not a swung hand bell) |
| body_stumble | e745c9bc-7b46-4a35-be38-4aa8c21d3166 | Cloth, Impact, Shorts, Drop On Wood | he nearly faints | cloth garment dropped on wood: soft cloth thud, not a real body fall |
| brush_swish_1 | 2afdbeb5-01fd-4adc-89c3-d072a364c7ec | Tools, Hand, Paintbrush, Single Stroke | fourth stroke, short scrape | single paintbrush stroke |
| brush_swish_2 | 8f267b70-3413-4fae-8955-a704d061bbbe | Tools, Hand, Paintbrush, Strokes On Wall | the steward paints the white seal | several paintbrush strokes on a wall |
| car_passby_1 | c75bad7c-a617-4c54-8beb-5efed7b30d88 | Vehicles, Racing, Old Race Car, Pass By, Fast, Birds | the giant car through the corner, glued | old race car fast pass-by, birds in background |
| car_passby_2 | 84035ba0-0515-4c96-881d-35f7f1bba146 | Vehicles, Racing, Old Race Car, Idle, Exhaust, Drive Away | the cars launch | NOT a pass-by: old race car idling then driving away; use the departure half |
| car_passby_3 | a30bdcbf-693d-4ff6-b9c4-d503f4be1710 | Vehicles, Racing, Old Race Car, Approach, Stop, Idle | the leader arrives flat out | NOT a pass-by: old race car approaching, stopping, idling; use the approach half |
| car_passby_4 | 766e5cb3-7245-4e85-b6bd-133eb3561b42 | Vehicles, Car, Fiat 600 1955, City Car, Pass By, Fast | the grooved car drives past | period 1955 Fiat 600 city car fast pass-by: right era, small engine, not a race car |
| cloth_rustle | 4e9f7218-a9a1-4bb5-9563-d808edb6482c | Cloth, Movement, Fast 04 | he turns the wheel | fast cloth movement rustle |
| crowd_gasp | 2c6b5030-e950-47a8-a03b-aefbe7ebd05f | Crowds, Reaction, Medium, Gasps, Surprised | the stand gasps | medium crowd surprised gasps; 10 s, probably several takes |
| crowd_laugh | 14f1dd7e-7ce6-4a23-88ec-b5482f7311ea | Crowds, Laughter, Crowd Laughs, Small Medium Group 03 | the last corner stand laughs: the cheese grater | small/medium group laughter (setting not specified, may be indoor) |
| crowd_ooh | eec1a058-ff9d-4df7-b83b-a1b2fdee907b | Crowds, Loop Group, TV Audience, Ooh 02 | the stand reacts | studio audience ooh (indoor loop group, not outdoor) |
| curl_drop | 1139a7da-eefc-4413-b913-cb1a5ad00115 | Toys, Misc, Plastic, Drop On Floor | the rubber curl falls on the ground | small plastic toy piece dropped on floor |
| engine_idle_vintage | 9f3f0466-0953-40b7-8268-0a40874f44d2 | Vehicles, Racing, Old Race Car, Idle, Front | a red car idles in the giant garage; the giant car idles on the grid | old race car idling, front perspective |
| engine_rev_scream | ad262880-0a62-4880-9087-06ddb737aa19 | Vehicles, Interior, Car, Old, Motor, High Rpm 01 | the engine screams | old car engine at high rpm, INTERIOR perspective |
| engine_start_roar | 1fc0b1f7-ed51-4d57-b284-e20dd50da9cf | Vehicles, Racing, Old Race Car, Idle, Rev, Drive Away, Exhaust | the leader laps the grooved car; the leader passes the pits, nothing changes; the leader engine in the rain | old race car: idle, revs, then drives away (exhaust perspective); 50 s, cut the rev + departure |
| flag_snap | 6488d973-1382-4d06-85f7-2895d6188b71 | Cloth, Flap, Designed, Sheet, Large, Flap In Wind | the flag drops | large cloth sheet flapping in wind (not a flag) |
| flipboard_clack | 8822307a-9553-44ef-954b-3f4dc61b33b9 | Wood, Impact, Wooden Blocks, Small, Place Down On Others | the lap board flips to 50 | small wooden blocks clacking together |
| footsteps_gravel | 5268e922-a9d7-4b7f-a0f9-c6aec3f0844b | Footsteps, Human, Gravel, Male, Normal Tempo | the boss walks up; the steward walks in | man walking on gravel, normal tempo |
| gasp_man | 7e174dd0-0fe0-4a08-b13a-1d151aa19c13 | Voices, Reaction, Male, Gasp, Shock 01 | the boss sees the holes | male shock gasp |
| glass_squeak | 70d0fca1-a0ce-4394-ab9a-c535314ed97b | Glass, Friction, Finger Rub And Squeak On Glass Door 01 | a wet glass sliding on a table | finger squeak on glass |
| glint_ting | 1dd7f999-152c-4b7e-8e32-6e89136b455b | User Interface, Misc, Pings, Tings, Triangle, High, Tings | slick as a bowling ball: glint on the tyre | high triangle tings (may be more than one ting) |
| gouge_cut_1 | 2c148984-51da-467e-b7a2-44ad3ff877c4 | Stanley Knife, Scoring Knife, Cut Wood 02 | second stroke | knife scoring stroke (on wood, not rubber) |
| gouge_cut_2 | 296fd25d-86e0-4988-b666-10e4399e0949 | Tools, Hand, Stanley Knife, Scoring Knife, Cut Wood | one more groove | knife scoring stroke (on wood, not rubber) |
| gouge_cut_3 | cfeeeec1-686e-473e-a3ce-49042a4ec9b5 | Pumpkin, Cut, Knife, Halloween 04 | first stroke of the gouge in the new tyre | knife cutting a pumpkin (dense, slightly wet cut); substitute for rubber |
| gouge_cut_4 | 62b291aa-d233-4808-a21f-b9fac7d065b1 | Pumpkin, Cut, Knife, Halloween 03 | third stroke | knife cutting a pumpkin (dense, slightly wet cut); substitute for rubber |
| gravel_spray | 1c1aee2a-b5fc-4b3e-9c4b-39792b046b41 | Vehicles, Brake, Car, Approach, Dirt, Gravel, Skid, Stop, Fast | dust and gravel on the outside | car approaching and skidding to a stop on dirt/gravel |
| hat_slap | ae45c851-8055-49a7-a768-26ca24229b87 | Cloth, Impact, Shorts, Drop On Floor 01 | the hat hits the ground | cloth garment dropped on floor (not a hat) |
| hay_crash | a4fe4f7f-cf3d-4df3-acee-9abc7e57434c | Vegetation, Grass, Hay, Small Pile Of Hay, Interior, Pick Up, Impact, Stack Of Hay, Hard | into the straw bales | real hay handling: pick-ups and hard impacts on a hay stack, 82 s of takes; small scale, layer with wood_crash_debris/bass_boom for a car crash |
| impact_wrench | 3f56e94b-3e9e-4cb3-979b-e970e58edf2a | Tools, Hand, Ratchet Wrench Fast Turn Click | the giant crew at work: ratchet | hand ratchet wrench clicking (not a pneumatic impact wrench) |
| laugh_man_short | c693643b-dadf-4998-b48d-b76c0c10df8a | Voices, Laugh, Male, Chuckle | the team mate chuckles | male chuckle |
| metal_tool_clink | 90eba5cf-65d8-4ed3-8bcb-9846a3f39ea4 | Tools, Hand, Monkey Wrench, Down On Ground | a tool put down by the slick tyre | monkey wrench put down on the ground |
| radio_crackle | 6391b4ec-4ea5-475f-b17b-05d1d4d99348 | Communications, Static, Analog, Tuning, Radio, Buzz, Noise, MW | the radio: sunshine forecast | analog medium-wave radio tuning static and buzz |
| rain_drops_plip | b756f9f4-7e47-48df-a8d9-50c487c4affc | Water, Drip, Single Drop Falling | first drops | single water drops falling, repeated over 47 s |
| riser_short | 566b642a-4341-4ad7-961a-d25000cf8341 | Designed, Riser, Cymbal, Reverse, Crescendo, Suspense, Climax 02 | the sky opens | 1.6 s reversed cymbal riser |
| shout_man_angry | afd19aa4-016f-419c-9436-342ab523c9bc | Voices, Scream, Male 06, Attack, Yell, Shout, Growl 01 | the boss shouts | male attack yell/growl, wordless; 5 s long, likely needs trimming to one shout |
| steering_creak | e456ac6d-39eb-4b57-81b1-1e0d4f61ba0c | Leather, Creak, Rub Hard, Squeak 01 | the steering goes light | leather creak/squeak |
| stomp_foot | d0060ba0-ae43-4081-9bde-03d6f37c8409 | Footsteps, Human, On Ground, Boot, Dirt | he stamps his foot | single boot step on dirt |
| stopwatch_tick | 6467596e-741a-487d-8804-e5c2d242321f | Clocks, Tick, Small Pocket Watch, Ticking | too late: the clock | small pocket watch ticking |
| thunder_crack | 0063b70b-3cee-4c8b-8166-89ea6afc12f3 | Weather, Thunder, Loud Clap Lightning Strike | lightning and thunder | loud close thunder clap with tail |
| thunder_far | 85524c68-6cba-453e-810d-0a84fbf56414 | Weather, Thunder, Tropical, Distant Thunder, Rolling Thunder 03 | far thunder | distant rolling thunder |
| tyre_skid_long | bc7f5713-beed-468e-b116-a198fefe2d3e | Vehicles, Skid, Peugeot, Drive, Accelerate, Depart, Slip, Tire, Drift, Screech 02 | the grooved car slides wide | 6 s tyre drift screech; modern Peugeot accelerating, engine audible |
| tyre_squeal_short | 46bf6fed-2948-41fa-878d-3354031c7d9a | Vehicles, Brake, Car, Tire Squeal, Brake Skid 02 | the car goes straight on | short tyre squeal (brake skid) |
| umbrella_open | f224ece7-3e7e-4248-b02f-0997ca96e873 | Objects, Umbrella Large, Open | not used (kept in reserve) | large umbrella opening |
| water_rush | 259a0a2a-186f-42ab-ad65-0becf74f80d7 | Vehicles, Car, Tatra T603 V8, Drive Away, Normal Speed, Wet Road | the grater slices the water | period Tatra T603 V8 driving away on a wet road at normal speed (engine audible) |
| water_splash_big | 470465e0-f601-4c9e-bd29-2307c92a9bbf | Vehicles, Car, Audi Q5, Exterior, Fast Pass Through Water Puddle | the car hits the water | modern Audi Q5 passing fast through a puddle; 47 s, probably several passes, cut one splash |
| water_spray_hiss | 764d8732-59ca-4648-9b29-68eb5b55ddaf | Water, Spray, Hose, Spray Onto Hard Ground | tyres on standing water; every groove spits the water sideways | hose spraying onto hard ground |
| wheelspin_wet | e61d80ba-8f79-4e4e-b273-7d9f995e35c1 | Vehicles, Skid, Ice, Wheel Spin, Distant, Approaching, Wheel Stutter | wheels spin on the water | wheel spin on ICE (not wet asphalt), starts distant and approaches |
| whistle_cuckoo | a9bb128a-9940-48b6-8c26-34c3c42effca | Cartoon, Whistle, Slide, Descend Then Ascend | the team mate: he has lost his head | slide whistle down then up |
| whoosh_dark | 689b1489-8811-4963-a9af-28187d5c7486 | Swooshes, Whoosh, Deep, Low, Cinematic | dive into the groove, dip to dark | deep low whoosh |
| whoosh_fast_1 | c406a00b-d4b3-42e9-ba76-707ba5174543 | Swooshes, Whoosh, Designed, Generic, Air | camera rises over to the giant garage | fast air whoosh (designed) |
| whoosh_fast_2 | 80b5582a-2908-4e3c-a78c-6b8160655a12 | Swooshes, Swish, Stick, Bendy, Whoosh, Air, Fast 02 | back to the grooved car | very short stick swish through air |
| whoosh_fast_3 | f48a88f1-d92f-4875-b751-50eb4cb3d5b7 | Swooshes, Swish, Stick, Bendy, Whoosh, Air, Fast 03 | the boss throws his hat | very short stick swish through air |
| wind_rising | 383cf888-51e2-4b6f-a1d4-27b13f06ec2f | Wind, General, Heavy Wind, Trees Rustling | wind rises, he watches the clouds | heavy wind in trees; not explicitly a rising gust, fade it in |
| wood_crash_debris | 7f20a7db-c133-4eee-90ea-12f41a8e1f15 | Wood, Crash & Debris, Impact, Wood, Break 01 | the fence breaks | wood break impact with debris |

## 3. Signature sound

The channel has no `brand/signature.wav` yet, so no signature is mixed in (nothing invented).
