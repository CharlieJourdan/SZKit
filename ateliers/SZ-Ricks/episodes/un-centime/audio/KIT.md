# Sound kit: un-centime

## 1. Music
| candidate | source id | tempo | full-energy windows | holes | final hit / ending | fits because |
|---|---|---|---|---|---|---|
| Mysterious Figures (J.F. Gloss) | epidemic:dffafa40-c421-48dd-ace7-8a3f4f3c2848 | 139.7 | 15–28, 32–39, 40–50, 51–68, 75–96, 111–121, 123–138 | 138–141 | 86.75 / 137.14 | comedic and sneaky, full from 15 s, long full windows for A and B, a clean ending |
| Pitfall (Arthur Benson) | epidemic:6a4eba53-d701-4a6f-b94e-b0bf31ecb096 | 123.0 | 35–41, 66–75, 98–109, 126–137, 149–168 | 0–6, 8–11, 41–45 | 124.3 / 169.32 | too many holes for a 64 s bed |
| Pet Detective (Stationary Sign) | epidemic:135e6f1b-ec34-42f1-a72e-a6f60f5be56f | 89.1 | 0–12, 13–28, 42–72, 73–100 | 128–131 | 118.26 / 181.58 | chase mood, slower pulse than the voice (244 wpm) |
| Monsieur Cat Walk (Speedy The Spider) | epidemic:ca1a8bcd-76b8-4926-af4e-2eca0cdec2c3 | 117.5 | 58–71, 74–90, 99–139 | 0–4, 5–8, 28–31 | 107.14 / 140.78 | quiet first minute |
| Leave It to the Professionals (Arthur Benson) | epidemic:8d146451-a50f-3d6b-a1de-fbd883597f7d | 139.7 | 6–14, 15–46, 60–77, 84–98 | 99–102 | 67.87 / 98.55 | loud master (-10 LUFS), denser mids against the voice |
| How to Tango (Arthur Benson) | epidemic:e77751ba-27c6-3003-ad44-83dd44c366e1 | 152.0 | broken into short windows | 13–16, 30–33 | 119.42 / 138.74 | tango colour does not fit the channel |

Measured on the previews with `tools/music.py` (audio/music_prev/measure.json); the chosen track measured again on the full MP3 (audio/music/measure.json).

- Chosen: Mysterious Figures (licence: the user's Epidemic Sound plan; choice made by delegation 2026-12-04). No stems downloaded (the mix does not need them).
- `music_start` (hook): downbeat at 18.74 s in the track − T(7 "centime") 1.56 s = 17.18 s
- Section B: starts at 108.0 s in the track on film time 34.56 s (the cut to the bank), so the track's ending (137.14 s) lands on the end of word 258 (63.70 s)
- Twist hole: 33.20–34.60 s (from "sonne :" to "Une conseillère"), −18 dB; riser whoosh_6 with its peak on the cut to the bank
- Dips: 54.6–56.4 s ("Il n'a jamais revu son sweat.") −6 dB
- Level: lu_under_voice −12 in audio/music_plan.json → measured 14.1 LU under the voice after the hole, the dip and the ducking (≤ 3 dB)

## 2. Sound effects
All 68 files: real recordings from Epidemic Sound, downloaded as WAV into audio/sfx_raw/, cut by `tools/mix.py un-centime --kit` into audio/sfx/ (audio/sfx/kit.json). Hits are used once each; the four ambience recordings return each time the film returns to their place.
Recordings that are not exactly what their name says are noted in the event column. **Chosen from titles and measured, not auditioned by ear** (Claude cannot listen): the user should listen once to the final.

| name | source | licence | event | used at (word) |
|---|---|---|---|---|
| alarm_beep | epidemic:48950be1-14c9-4b6d-a89c-b453dd332d35 « Alarms, Clock, Digital, Beeping 02 » | Epidemic Sound, the user's plan | 8 o'clock (recording: digital alarm clock beeping, about 6 s, trim) | w114 |
| amb_kitchen_day | epidemic:9e33ba67-b460-464d-9fc6-23c4fc15c85a « Machines, Appliance, Fridge, Fan Hum, Light » | Epidemic Sound, the user's plan | his kitchen, morning (recording: light fridge fan hum only, no birds/street) | w0, w33, w77, w105, w134, w161, w205 |
| amb_kitchen_evening | epidemic:e9442fab-b2d1-4b3d-acc6-64eb9b0e2f92 « Ambience, Room Tone, Living Room A, Open Balcony Door, After Rain » | Epidemic Sound, the user's plan | kitchen in the evening (recording: living room tone with open balcony door after rain (outside air, possibly drips)) | w49, w129, w200, w241 |
| amb_livingroom | epidemic:1576461f-1568-465b-9c15-847e2934b105 « Clocks, Tick, Tick Tock, Loop » | Epidemic Sound, the user's plan | her living room (recording: clock tick-tock loop only, no separate room tone) | w15, w91, w221 |
| amb_office | epidemic:cf04317b-ff76-466a-accd-f6dbac145969 « Ambience, Office, Office, Printer Room, Distant People (AmbiX) » | Epidemic Sound, the user's plan | anti-fraud floor (recording: office printer room with distant people; AmbiX ambisonic file, check channel count / downmix) | w145, w178 |
| bass_thump_1 | epidemic:6d82b75c-2d2f-40b3-9e1b-4d822c1173d5 « Designed, Boom, Low Hit » | Epidemic Sound, the user's plan | bass under the flick (recording: designed low boom hit with tail) | w5 |
| bass_thump_2 | epidemic:e618c885-981a-4516-ba89-c3a61f29e9b1 « Designed, Boom, Bass, Boom, Low, Distant 02 » | Epidemic Sound, the user's plan | bass under the stamp (recording: distant low bass boom, long tail) | w154 |
| blender | epidemic:8d5e8e35-abf8-415b-b482-6a90728df47f « Machines, Appliance, Blender, On, Off, Contents Inside » | Epidemic Sound, the user's plan | the blender roars (recording: blender switched on then off with contents, 7 s) | w128 |
| cash_register | epidemic:6caad476-d3e4-44ad-afa1-1e9187c46bd0 « Cash Register, Kaching, Money » | Epidemic Sound, the user's plan | +0,01 € from Valérie (recording: cartoon cash register ka-ching) | w213 |
| clock_fast | epidemic:c01d3778-e34f-4f0a-8a33-55d6c576b644 « Clocks, Tick, Designed, Ticking Clock, Speed, Fast, Loop » | Epidemic Sound, the user's plan | the clock hands race (recording: designed fast clock ticking loop) | w202 |
| cloth_rustle | epidemic:1273d5e6-0a6e-429f-919c-a78bf7882ccd « Cloth, Movement, Clothing, Hoodie, Fast » | Epidemic Sound, the user's plan | she leans to the phone (recording: hoodie fast cloth movement, several rustles) | w93 |
| coin_catch_1 | epidemic:eb62bc14-9e29-45ce-b9e3-f519cb7ae130 « Sports, Court, Tennis Ball, Catch In Hand » | Epidemic Sound, the user's plan | he catches the cent (recording: tennis ball caught in hand, soft slap) | w34 |
| coin_catch_2 | epidemic:9739b657-3d7e-4457-a282-70d3c2a18a74 « Sports, Field, Australian Football, AFL, Catch Ball With Hands 03 » | Epidemic Sound, the user's plan | a cent flies in, he catches it (recording: ball caught with hands, heavier slap) | w210 |
| coin_flick_1 | epidemic:32688dac-d3ab-41f6-b8d7-c41ed948957a « Objects, Coin, Designed Ping » | Epidemic Sound, the user's plan | thumb flicks the cent (recording: designed coin ping with ring-out) | w5 |
| coin_flick_2 | epidemic:a08a327d-f581-4b30-8edf-2383c8046c8f « Objects, Coin, Coins, Ting, Digital, Cluster, Money » | Epidemic Sound, the user's plan | flick of the day (recording: cluster of digital coin tings, not a single ping) | w116 |
| coin_flick_3 | epidemic:c1da0512-9298-44d5-b421-467ce96a9e99 « Objects, Coin, Coin, Flip, Bright » | Epidemic Sound, the user's plan | he flicks a cent to Valérie (recording: single bright coin flip ping) | w249 |
| coin_land_glass | epidemic:11214eb1-567c-4cff-953d-8408c4c26832 « Objects, Coin, Money, Pound, Coin, Down On Table » | Epidemic Sound, the user's plan | the cent lands on her phone (recording: single pound coin put down on table (table, not glass)) | w20 |
| coin_toss_1 | epidemic:3431cf1b-2055-4f23-979a-ad8b9e19bf79 « Objects, Coin, Coins, Flip, Toss, Spin, Money » | Epidemic Sound, the user's plan | he tosses the cent in his hand (recording: coin flip/toss with spin, long (4.5 s), may include landing) | w0 |
| coin_toss_2 | epidemic:bf6c5e41-8df7-49da-93f4-b78209e4754e « Objects, Coin, Spin, Metal Plate, Flip Away » | Epidemic Sound, the user's plan | he tosses the cent (recording: coin spinning on metal plate then flipped away) | w112 |
| dog_whine | epidemic:d82b66fb-5930-45f7-86bf-0afb2cde84bb « Animals, Dog, Labrador, Yelp, Whine, Internal » | Epidemic Sound, the user's plan | the dog sighs (recording: labrador yelp/whine (not a small dog)) | w86 |
| flip_clock | epidemic:62eedce7-acf3-49cf-bd50-e83aa673174b « Clocks, Mechanics, Old Wooden Clock, Wall Hanging, Inside Mechanism, Clicks, Ticks 13 » | Epidemic Sound, the user's plan | the flip clock turns to 8:00 (recording: mechanical clock clicks/clacks, NOT a real flip clock; cut one clack) | w114 |
| gasp_man | epidemic:7e174dd0-0fe0-4a08-b13a-1d151aa19c13 « Voices, Reaction, Male, Gasp, Shock 01 » | Epidemic Sound, the user's plan | he jumps (recording: short male shocked gasp) | w128 |
| gasp_woman | epidemic:91eafea5-4043-45ea-a631-57b5c24bd13a « Voices, Reaction, Female, Gasp 01 » | Epidemic Sound, the user's plan | she is startled (recording: female gasp) | w20 |
| grunt_man | epidemic:006b764a-5072-444c-abe0-05c40d972fd5 « Voices, Male, Middle Aged, Stretch And Yawn » | Epidemic Sound, the user's plan | he stretches: a sport (recording: male stretch and yawn, long (5.8 s), trim) | w107 |
| gulp | epidemic:f5d05616-ede7-4004-ac46-9a57c9b21396 « Cartoon, Vocal, Cartoon Character, Gulp, Swallow » | Epidemic Sound, the user's plan | he gulps (recording: cartoon vocal gulp) | w161 |
| hanger_wood | epidemic:828e17ed-703d-43c9-9566-6d63269756d9 « Objects, Household, Clothes Hanger, Wooden, Drop On Carpeted Floor » | Epidemic Sound, the user's plan | the empty hanger swings (recording: wooden hanger dropped on carpet (clatter, not on a hook)) | w40 |
| hm_woman | epidemic:f0e4f958-3dfb-49a5-8b27-7937b9002123 « Voices, Laugh, Female, Laugh » | Epidemic Sound, the user's plan | a small smile (recording: very short female laugh (not a hm)) | w101 |
| hmm_man | epidemic:438164d1-c760-4ead-a190-640f86050b8e « Voices, Reaction, Male 03, Hmm, Thinking, Unsure, Varied Emotion 01 » | Epidemic Sound, the user's plan | he thinks, hand on chin (recording: male thinking hmm, 3 s, may hold more than one take) | w45 |
| huff_woman | epidemic:acb8f5d6-d30d-479a-9357-1d88b7a27cf5 « Human, Breath, Female 01, Sigh, Exhale, Bored, Dissapointed, Relieved 02 » | Epidemic Sound, the user's plan | she crosses her arms (recording: female bored/disappointed sigh-exhale, breathy rather than voiced ugh) | w32 |
| idea_ding | epidemic:780cad80-4987-4710-910d-5d068747b0af « Musical, Percussion Tuned, Mallet Percussion, Glockenspiel, Single Tone ( A) » | Epidemic Sound, the user's plan | the idea: finger up (recording: single glockenspiel note A with ring-out) | w53 |
| keyboard_office | epidemic:5dd650b3-0f30-4872-9b85-ca51efc7bd4d « Computers, Keyboard & Mouse, Typing On Keyboard » | Epidemic Sound, the user's plan | Valérie types (recording: computer keyboard typing, 17 s) | w146 |
| laugh_group | epidemic:eb654fb3-b1ae-46c5-be74-6aa6437d5568 « Crowds, Laughter, Small Group, Adult, Interior » | Epidemic Sound, the user's plan | the colleagues pop up and laugh (recording: small group of adults laughing indoors) | w195 |
| laugh_woman | epidemic:5949b230-d031-4112-9cf1-cf92adabb6eb « Voices, Laugh, Female 03, Laugh, Short Giggle, Funny, Happy » | Epidemic Sound, the user's plan | Valérie bursts out laughing (recording: female happy laugh/giggle, 4.7 s, lighter than a hearty burst) | w183 |
| light_switch_1 | epidemic:2b2e2214-2f82-4614-a840-75eb7bff59b7 « Mechanical, Switch, Light Switch, On, Off » | Epidemic Sound, the user's plan | evening: the lamp comes on (recording: light switch on then off (two clicks)) | w49 |
| light_switch_2 | epidemic:ccc6c7f4-bf41-451a-a49e-7ac716284623 « Mechanical, Switch, Light Switch, Turn On, Off, Apartment 02 » | Epidemic Sound, the user's plan | evening again (recording: apartment light switch on then off (two clicks)) | w129 |
| notif_ding_1 | epidemic:a6dae59d-6111-42cb-887d-9bad152480e1 « User Interface, Alert, Notification, Message, Text » | Epidemic Sound, the user's plan | bank notification (recording: message notification alert) | w20 |
| notif_ding_2 | epidemic:96e6bbfb-71dc-42ff-b506-1ff2ab96da2d « User Interface, Alert, Notification, Message, Text 02 » | Epidemic Sound, the user's plan | another cent arrives (recording: message notification alert) | w91 |
| notif_ding_3 | epidemic:745414bd-65dd-4e2f-9a9f-32d66fb86c5b « User Interface, Alert, Notification, Message, Text 01 » | Epidemic Sound, the user's plan | and another (recording: very short message notification) | w96 |
| paper_flutter_1 | epidemic:d5fa8ed8-58dc-49fa-ae69-dcab9d0b8333 « Paper, Flutter, Laminated, Large Sheet, Drop 02 » | Epidemic Sound, the user's plan | calendar leaves fly (recording: single large laminated sheet fluttering down) | w11 |
| paper_flutter_2 | epidemic:71e0d2bd-e82a-4a72-961d-5058e8d12f1f « Paper, Flutter, Paper Sheets, Many, Wobble » | Epidemic Sound, the user's plan | six months of calendar leaves (recording: many paper sheets wobbling/fluttering, 5 s) | w134 |
| paper_tear | epidemic:5c48bd2e-b2d6-4935-81f9-4c5f8682af9f « Notepad, Small, Binded Page, Tear Out 05 » | Epidemic Sound, the user's plan | a calendar leaf: day 1 (recording: one page torn out of a small notepad) | w77 |
| phone_buzz | epidemic:29ee2675-96c4-4139-a679-f11fb9a3a9d0 « Communications, Cellphone, Mobile Phone, Vibrate, Held In Hand 01 » | Epidemic Sound, the user's plan | her message buzzes, ignored (recording: single phone vibration buzz, held in hand) | w241 |
| phone_pickup | epidemic:0af19821-5525-4447-9292-ce12d0d4d39b « Objects, Misc, Electronics, Tablet, Plastic, Slide And Pick Up From Table » | Epidemic Sound, the user's plan | he picks up (recording: device slid and picked up from table (handling sound, no beep)) | w143 |
| phone_ring | epidemic:09f95375-b247-4c4c-9f45-90c875628846 « Communications, Cellphone, Ringtone, Loop 03 » | Epidemic Sound, the user's plan | his phone rings (recording: cellphone ringtone loop, 3.2 s) | w139 |
| phone_typing_1 | epidemic:3296055e-26b0-4a67-8815-d1186b52eda0 « Communications, Cellphone, Smartphone, Tablet, iPad, Typing, Touch Screen, Tap » | Epidemic Sound, the user's plan | he types the amount and the note (recording: touch screen typing taps, 12 s) | w71 |
| phone_typing_2 | epidemic:3a010c6a-a9c8-45af-a8e6-6491d59e808d « Communications, Cellphone, Smartphone, Tablet, iPad, Typing, Touch Screen, Tap, Close Perspective » | Epidemic Sound, the user's plan | he types about the dog (recording: touch screen typing taps, close, 5 s) | w84 |
| send_swoosh_1 | epidemic:c52cf22f-9ad0-4e26-b841-f5951a4f7526 « Swooshes, Whoosh, Designed, Swoosh, Light » | Epidemic Sound, the user's plan | he presses Envoyer (recording: light designed swoosh) | w76 |
| send_swoosh_2 | epidemic:93505bfe-e95d-4b5f-96aa-508d405b7013 « Swooshes, Swish, Short, Bright, Fast, Flyby » | Epidemic Sound, the user's plan | Pizza ou sushi ce soir ? sent (recording: short bright fast flyby swish) | w258 |
| shiver_man | epidemic:3f7dec92-43d9-4f74-8fc0-21b09e439580 « Toys, Mechanical, Plastic Chatter Teeth, Rapid, Rattling 02 » | Epidemic Sound, the user's plan | he shivers without his sweat (recording: TOY plastic chattering teeth, not a human shiver/brr) | w119 |
| stamp_thud | epidemic:d530c5b9-3047-42fe-a06a-7c479d637b60 « Office Supplies, Rubber Stamp, Document 01 » | Epidemic Sound, the user's plan | SIGNALÉ stamps the screen (recording: single rubber stamp hit on document) | w154 |
| tv_dull | epidemic:14f1dd7e-7ce6-4a23-88ec-b5482f7311ea « Crowds, Laughter, Crowd Laughs, Small Medium Group 03 » | Epidemic Sound, the user's plan | a dull series on TV (recording: small-medium crowd laugh used as sitcom laugh track; NOT a TV recording, needs muffling EQ) | w130 |
| ui_pop_1 | epidemic:9da883ac-6b03-4df0-b8e6-cd85c7c926a5 « User Interface, Click, Pops, Glass, UI, Pops » | Epidemic Sound, the user's plan | blocked: Messages (recording: glassy UI pops (possibly more than one)) | w27 |
| ui_pop_2 | epidemic:7cce069c-4a3a-4746-b5c8-94a653fab587 « User Interface, Click, UI Buttons, Bubbly, Select » | Epidemic Sound, the user's plan | blocked: Snaps (recording: bubbly UI select click) | w28 |
| ui_pop_3 | epidemic:19edc18a-387f-4987-9110-75d1abecc3fa « User Interface, Click, UI Buttons, Bubbly, Option » | Epidemic Sound, the user's plan | blocked: Photos (recording: bubbly UI option click) | w29 |
| ui_pop_4 | epidemic:998fe887-42ea-4d38-9fd2-f430d8475bb1 « User Interface, Click, UI Buttons, Confirm, Menu » | Epidemic Sound, the user's plan | blocked: Musique (recording: UI confirm click) | w32 |
| ui_unblock | epidemic:49276c68-40b0-4b9d-bc8b-4584daa7395a « User Interface, Click, UI Buttons, Confirm, Option » | Epidemic Sound, the user's plan | she unblocks him (recording: positive UI confirm chime) | w234 |
| washing_machine | epidemic:df8fdd1b-14e4-4f93-90dc-c2e33772e59d « Machines, Appliance, Washing Machine, Drum, Spin By Hand » | Epidemic Sound, the user's plan | the little washing machine spins (recording: washing machine drum spun by hand (no motor)) | w157 |
| whoosh_1 | epidemic:e62847da-57d8-4abf-a96c-552aa7db1969 « Whoosh, Soft, Short 02 » | Epidemic Sound, the user's plan | through the window to her flat (recording: soft short cloth-type whoosh) | w15 |
| whoosh_2 | epidemic:a48476fb-c4f6-457d-bdc8-b07c8178707d « Whoosh, Soft, Short 03 » | Epidemic Sound, the user's plan | back to his kitchen (recording: soft short cloth-type whoosh) | w33 |
| whoosh_3 | epidemic:79611651-6fd3-464c-83b7-086b5ffe2674 « Cloth, Flap, Whoosh, Soft, Short, Multiple » | Epidemic Sound, the user's plan | to her flat (recording: soft cloth flap whoosh, possibly multiple) | w91 |
| whoosh_4 | epidemic:073cf199-3d1b-4a67-9128-a5abd13870ff « Designed, Whoosh, Soft Airy » | Epidemic Sound, the user's plan | back to him (recording: designed soft airy whoosh) | w105 |
| whoosh_5 | epidemic:e435dfaf-5d20-4eb9-91b4-5c3a6bb11025 « Whoosh, Soft, Long 01 » | Epidemic Sound, the user's plan | the cent flies off (recording: soft whoosh, slightly longer) | w116 |
| whoosh_6 | epidemic:6cc8bdbd-103a-48fd-859f-d04e033a45f1 « Whoosh, Soft, Long 02 » | Epidemic Sound, the user's plan | riser into the bank's office (recording: soft whoosh) | w145 |
| whoosh_7 | epidemic:f48a88f1-d92f-4875-b751-50eb4cb3d5b7 « Swooshes, Swish, Stick, Bendy, Whoosh, Air, Fast 03 » | Epidemic Sound, the user's plan | back to him (recording: fast thin stick swish) | w161 |
| whoosh_8 | epidemic:f50b2cde-d934-4069-ab4d-d607ad8f1198 « Swooshes, Swish, Stick, Bendy, Whoosh, Air, Fast 04 » | Epidemic Sound, the user's plan | to Valérie (recording: fast thin stick swish) | w178 |
| whoosh_coin_1 | epidemic:0777d9b6-0728-4c50-ba5f-a2eb8028a9ae « Swooshes, Swish, Stick, Fast Swipe Through Air 01 » | Epidemic Sound, the user's plan | the cent flies to the window (recording: very short thin fast swipe) | w5 |
| whoosh_coin_2 | epidemic:b7c25d77-694e-4b55-b99b-539c940a9b33 « Swooshes, Swish, Stick, Bendy, Whoosh, Air, Fast 01 » | Epidemic Sound, the user's plan | the cent leaves the phone (recording: very short thin fast swish) | w76 |
| wood_knock | epidemic:42ace3cc-24e4-4b99-be50-580e0cfb47d1 « Doors, Knock, Knocking on Wood » | Epidemic Sound, the user's plan | he points at the hanger, it swings (recording: several knocks on wood, cut one) | w176 |

## 3. Mix report
Voice intelligibility: transcript of mix.wav against the transcript of vo.wav (same local Whisper model): similarity 0.991 (≥ 0.98).

```
mix report: un-centime · 63.95 s · 80 cues
integrated loudness: -14.06 LUFS (target -14 ± 0.5)
true peak: -2.30 dBTP (≤ -2)
music under voice: -14.1 LU (target -13 … -15; applied gain -15.8 dB)
SFX layer in the first 5.5 s: -6.9 LU against the voice (target about -5 … -6)
cues per second: 1.25 (≈ 1, warn under 0.8)
voice: -16.6 LUFS, p99 peak -8.4 dBFS
twist hole 33.20–34.60 s: -18.0 dB (target -18 ± 2)
alignment: every hit and whoosh is placed by its peak on T(i) + dt (0 ms error by construction); beds start on T(i) + dt
startle: every hit peak = voice p99 peak + db (db ≤ 0), beds are capped at the voice p99 peak

cue sheet (time · name · kind · dB against the voice · event):
    0.00  amb_kitchen_day        bed      -24  his kitchen, morning
    0.20  coin_toss_1            hit       -8  he tosses the cent in his hand
    1.08  bass_thump_1           hit       -8  bass under the flick
    1.08  coin_flick_1           hit       -4  thumb flicks the cent
    1.39  whoosh_coin_1          whoosh   -12  the cent flies to the window
    2.36  paper_flutter_1        bed      -14  calendar leaves fly
    3.23  whoosh_1               whoosh   -10  through the window to her flat
    3.28  amb_livingroom         bed      -22  her living room
    4.14  coin_land_glass        hit       -5  the cent lands on her phone
    4.29  notif_ding_1           hit       -7  bank notification
    4.64  gasp_woman             hit      -10  she is startled
    6.59  ui_pop_1               hit       -7  blocked: Messages
    6.97  ui_pop_2               hit       -7  blocked: Snaps
    7.75  ui_pop_3               hit       -7  blocked: Photos
    8.79  ui_pop_4               hit       -7  blocked: Musique
    9.12  amb_kitchen_day        bed      -24  his kitchen
    9.12  whoosh_2               whoosh   -10  back to his kitchen
    9.24  huff_woman             hit       -9  she crosses her arms
    9.55  coin_catch_1           hit       -9  he catches the cent
   10.85  hanger_wood            hit       -8  the empty hanger swings
   12.16  hmm_man                hit      -11  he thinks, hand on chin
   12.89  amb_kitchen_evening    bed      -23  kitchen in the evening
   12.94  light_switch_1         hit       -8  evening: the lamp comes on
   13.78  idea_ding              hit       -8  the idea: finger up
   17.22  phone_typing_1         bed      -14  he types the amount and the note
   18.44  amb_kitchen_day        bed      -24  kitchen, morning again
   18.64  send_swoosh_1          hit       -6  he presses Envoyer
   18.69  paper_tear             hit      -10  a calendar leaf: day 1
   18.94  whoosh_coin_2          whoosh   -12  the cent leaves the phone
   21.04  phone_typing_2         bed      -15  he types about the dog
   21.80  dog_whine              hit       -8  the dog sighs
   22.62  amb_livingroom         bed      -22  her living room
   22.62  whoosh_3               whoosh   -10  to her flat
   22.96  cloth_rustle           hit      -13  she leans to the phone
   23.24  notif_ding_2           hit       -7  another cent arrives
   23.63  notif_ding_3           hit       -8  and another
   24.48  hm_woman               hit       -9  a small smile
   25.16  amb_kitchen_day        bed      -24  kitchen, morning
   25.16  whoosh_4               whoosh   -10  back to him
   25.70  grunt_man              hit      -10  he stretches: a sport
   26.54  coin_toss_2            hit      -10  he tosses the cent
   26.92  flip_clock             hit       -6  the flip clock turns to 8:00
   27.04  alarm_beep             bed      -12  8 o'clock
   27.59  coin_flick_2           hit       -5  flick of the day
   27.89  whoosh_5               whoosh   -12  the cent flies off
   28.22  shiver_man             hit       -9  he shivers without his sweat
   29.94  blender                bed       -8  the blender roars
   30.06  gasp_man               hit       -8  he jumps
   30.26  amb_kitchen_evening    bed      -23  evening
   30.26  light_switch_2         hit       -9  evening again
   30.60  tv_dull                bed      -14  a dull series on TV
   31.58  paper_flutter_2        bed      -12  six months of calendar leaves
   31.68  amb_kitchen_day        bed      -24  morning
   32.64  phone_ring             bed       -8  his phone rings
   34.31  phone_pickup           hit       -9  he picks up
   34.56  amb_office             bed      -20  anti-fraud floor
   34.56  whoosh_6               whoosh    -8  riser into the bank's office
   34.82  keyboard_office        bed      -16  Valérie types
   37.18  bass_thump_2           hit       -9  bass under the stamp
   37.18  stamp_thud             hit       -5  SIGNALÉ stamps the screen
   37.92  washing_machine        bed      -10  the little washing machine spins
   38.92  amb_kitchen_day        bed      -24  kitchen
   38.92  whoosh_7               whoosh   -10  back to him
   39.20  gulp                   hit       -7  he gulps
   42.12  wood_knock             hit       -9  he points at the hanger, it swings
   42.60  amb_office             bed      -20  anti-fraud floor
   42.60  whoosh_8               whoosh   -10  to Valérie
   44.28  laugh_woman            bed       -9  Valérie bursts out laughing
   47.58  laugh_group            bed      -10  the colleagues pop up and laugh
   48.66  amb_kitchen_evening    bed      -23  40 minutes on the phone: evening
   49.20  clock_fast             bed      -10  the clock hands race
   50.28  amb_kitchen_day        bed      -24  two days later, morning
   51.46  coin_catch_2           hit       -7  a cent flies in, he catches it
   52.36  cash_register          hit       -6  +0,01 € from Valérie
   54.60  amb_livingroom         bed      -22  her living room, she wears the sweat
   57.52  ui_unblock             hit       -7  she unblocks him
   59.40  amb_kitchen_evening    bed      -23  his kitchen, golden hour
   59.60  phone_buzz             hit       -8  her message buzzes, ignored
   61.34  coin_flick_3           hit       -5  he flicks a cent to Valérie
   63.73  send_swoosh_2          hit       -7  Pizza ou sushi ce soir ? sent

RESULT: PASS
```
