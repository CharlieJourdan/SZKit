# Sound kit: grossesse-dix-mois

## 1. Music

Measured on the Epidemic Sound **preview** files (`audio/music_preview/*.mp3`, low quality, no licence taken yet) with
`python tools/music.py measure audio/music_preview/*.mp3 --key 1.26 --last 64.2`
(key word « dix » = word 5 at 1.26 s; final hit wanted at 64.2 s). All times are seconds in the track unless marked "film".
Measured tempo matches Epidemic's bpm on all 8. Re-measure the full-quality download of the chosen track before cutting: the numbers should hold, but check.

| candidate | source id | tempo | full-energy windows | holes | final hit | best `music_start` (hook) | section B start (final hit on 64.2) | fits because |
|---|---|---|---|---|---|---|---|---|
| switzer_swing | epidemic:daa2d4bb-45da-48cd-ae9d-e013688b716b | 88.0 bpm (beat 0.682 s) | 20.4–147.9 (one block, 128 s) | only in the intro: 1.6–3.4, 4.2–8.2, 8.4–9.1, 9.2–10.8 | 147.99, clear (35 dB decay, 1.8 s tail) | 29.806 (downbeat 31.066, strength ×2.0, stays full 118 s) | B0 133.339 at film 49.547, or 131.293 at film 47.501; one section: start 83.792 | full from the first second for as long as needed, no hole to avoid, clean ending; any cut point works |
| tiny_trot | epidemic:5e2b4a5e-c7ad-4192-b83e-d1dc906e5d48 | 168.0 bpm (bar 1.429 s) | 34.1–40.5, 68.0–103.0, 104.1–127.7, 136.6–149.8 | 56.2–57.1 | 155.66, clear (44 dB decay, 1.1 s tail) | 88.931 (downbeat 90.191, strength ×2.8; 66.7 s to the final hit) | B0 140.194 at film 48.739, or 141.622 at film 50.167; one section: start 91.455 | the surest beat grid of the set (downbeat confidence 0.93), strongest hook downbeat, sharp ending; lighter stretch 127.7–136.6 |
| high_waters | epidemic:6577e587-d641-3fdb-ade9-50ce770dc5c7 | 100.0 bpm (bar 2.400 s) | 2.7–32.1, 35.7–65.7, 68.7–99.3 | none | 98.20, clear, the strongest of the set (×7.2, 21 dB decay, 2.0 s tail) | 29.663 (downbeat 30.923 = a main hit of the track; stays full 68 s) | B0 83.721 at film 49.724, or 81.321 at film 47.324; one section: start 33.997 | full almost from the top, no holes, big final hit; loud master (−11.6 LUFS, needs a lower `music_db`), track is only 103 s |
| ducere | epidemic:30dbe4e0-6ce2-4508-afb4-07cf86eacf91 | 135.0 bpm (beat 0.444 s, feels in 3) | 0.4–8.4, 19.1–53.3, 53.8–68.4, 68.9–79.6, 110.2–128.0 | 80.2–81.7, 83.7–85.2, 128.1–129.2 (quiet 80–110) | 129.39, clear (26 dB decay, 2.9 s tail) | 23.678 (downbeat 24.938, strength ×2.1, stays full 57 s) | B0 114.277 at film 49.084 (inside the last full window); one section: start 65.193 crosses the quiet part | works only as A + B around the quiet middle; B lands almost exactly on the explanation (film 49.0) |
| low_tide | epidemic:0f929595-9286-3cd7-8a60-e5cc949c9194 | 105.0 bpm (bar 2.286 s) | 8.9–39.1, 54.0–76.3, 81.4–111.7 | none | 110.17, weak (4.7 dB decay, no real stop) | 89.370 (downbeat 90.630, strength ×1.4; only 21 s left) | B0 95.201 at film 49.234; one section: start 45.967 (key word 25 ms from a downbeat, but that start is in a lighter stretch 39–54) | steady and hole-free, but the ending is not a hit |
| pitfall | epidemic:6a4eba53-d701-4a6f-b94e-b0bf31ecb096 | 124.0 bpm (bar 1.935 s) | 32.2–40.9, 54.0–61.2, 65.1–75.2, 86.8–94.1, 98.0–109.1, 122.7–137.2, 148.3–167.7 | 12 stops (4.8–6.7, 8.9–11.4, 21.6–22.9, 41.0–42.6, 52.6–54.1, 64.3–65.7, 75.9–77.3, 84.7–87.0, …) | 169.35, clear (×10.3, 32 dB decay) | 151.163 (downbeat 152.423, strength ×2.5; only 18 s left) | B0 152.423 at film 47.268, or 154.359 at film 49.204 | strong ending, but stop-start: no full window longer than 19 s, the stops would fall under the voice at random |
| at_the_ballet | epidemic:b52b5868-87a8-4c74-aa48-a4dd6edbb934 | 114.2 bpm (loose: grid residual 27 ms) | 43.4–52.3, 57.5–67.5, 80.1–102.7, 112.7–127.4 | 5.5–8.7, 128.7–129.2 | 143.07, clear but long (15 dB decay, 5.8 s tail), 1.0 s off the bar grid | 83.976 (downbeat 85.236, strength ×4.3; stays full 19 s) | B0 123.075 at film 44.205 (last full downbeat) | quiet master (−16.7 LUFS), tempo drifts so cuts will not sit on the grid, short full windows |
| inside_a_killer_mind | epidemic:7eef9c89-2b30-39d1-9a17-f4ca2e5bf10a | 108.0 bpm (bar 2.222 s) | 77.5–113.0 only (36 s) | 9 in the first 40 s | 118.63, soft (6 dB decay, 6.0 s tail) | 79.513 (downbeat 80.773, strength ×2.0; stays full 39 s) | B0 102.995 at film 48.564 | too little full material for 64 s, and the title suggests a dark mood for a light fact Short |

Ranked recommendation (measured facts; the mood has to be confirmed by ear on the previews, the tool cannot hear "playful"):

1. **switzer_swing**: the only track that is full without a break for 128 s, so the music is in a full section from the first second whatever the cut, with a clean stop for the last word. Either one section from 83.792, or A from 29.806 and B at the explanation (film ≈ 49.5). Caveat: the bar phase is uncertain on this swing feel (downbeat confidence 0.06, meter guessed 3); the beat grid itself is solid (6 ms). Check by ear that 31.066 is a strong beat before locking `music_start`.
2. **tiny_trot**: fast and light, the most reliable grid, a very strong downbeat for « dix » at 90.191 and a sharp final hit. From 88.931 the track reaches its final hit 66.7 s later, so only 2.5 s have to be dropped: A from 88.931, B0 140.194 at film 48.739 (hidden in the twist hole). Caveat: a lighter stretch at 127.7–136.6 (film ≈ 39–48 from that start, which sits under the "Trente-six semaines… comment c'est possible ?" build and may even help).
3. **high_waters**: full from 2.7 s, no holes, the strongest final hit, and the hook downbeat 30.923 is one of the track's own main hits. A from 29.663, B0 83.721 at film 49.724. Caveats: loud master (start `music_db` near −20), and its mood is the least certain from the name.

Then ducere (A + B only, around its quiet middle), low_tide (no final hit), pitfall (stop-start), at_the_ballet (loose tempo, short windows), inside_a_killer_mind (36 s of full energy, dark).

Section B formula for any other cut point: `B0 = final_hit − (64.2 − T_B)`; `python tools/music.py measure <file> --key 1.26 --last 64.2 --tb <film s>` prints it with the distance to the nearest downbeat.

- Chosen: tiny_trot (Tiny Trot, Speedy The Spider, Epidemic id 5e2b4a5e-c7ad-4192-b83e-d1dc906e5d48; licence: the user's Epidemic plan). Approved by delegation 2026-12-04: most reliable beat grid (downbeat confidence 0.95), strong downbeat on the key word, clear final hit, playful mood for a light fact Short. Not checked by ear by a person.
- `music_start` (hook): 90.191 - T(5) 1.26 = 88.931
- Section B: starts at film 48.778 from track 140.193 (a downbeat) so the final hit 155.655 lands on the end of word 261 (64.24)
- Twist hole: from end of word 194 to word 201, -18 dB; riser riser_question_short
- Dips: none
- Level: music_db -16 (to adjust after the first mix)

## 2. Sound effects
| name | source | licence | event | used at (word) |
|---|---|---|---|---|
| amb_tokyo_street_morning | epidemic:0599fe1a-f566-468e-b470-719e384e9a37 (Ambience, Town, Street Activity, Voices, Distant Walla, Birds, Traffic, Barcelona) | user's Epidemic plan | Tokyo shopping street ambience, birds, distant voices | 0 |
| bicycle_bell | epidemic:702bcdcf-bbb9-41c0-8881-3c915dc03208 (Bicycle Bell, Ring 12) | user's Epidemic plan | a bicycle bell in the street on frame 0 | 0 |
| whoosh_push_in | epidemic:f040a2a4-0570-4a43-bcdb-d0afee3ccdc5 (Swooshes, Whoosh, Softs) | user's Epidemic plan | fast push-in on the calendar board | 0 |
| cloth_move_point | epidemic:00842817-018f-41d3-8c1a-119490de6881 (Cloth, Movement, Coat, Jacket, Thick, Arm Sleeve) | user's Epidemic plan | the woman points at the board | 3 |
| paper_page_tear | epidemic:e86cd981-a794-4d9c-82d9-70228e95a487 (Paper, Rip, Telephone Directory, Yellow Pages, Page Tear Out 04) | user's Epidemic plan | the calendar page tears off and flips to 10 | 5 |
| bass_thump_soft | epidemic:b5181a89-b87f-47d0-a67a-548416c5931e (Rubber, Impact, Balloon, Hit, Short, Deep) | user's Epidemic plan | bass under the 10 | 5 |
| sparkle_chime | epidemic:bf81899c-45a9-4b6f-a006-11c32d2040fd (Magic, Shimmer, Shing, Ringing Chime) | user's Epidemic plan | the 10 shines | 5 |
| pop_cartoon | epidemic:e46407b9-b805-4673-ae8f-f6b01c00ac04 (Cartoon, Pop, Mouth, Finger) | user's Epidemic plan | the small blue 9 page pops in | 7 |
| marker_cross_swipe | epidemic:bc31f107-f60d-49bd-ac8f-feea67f919f8 (Objects, Writing, Marker On Carton Stroke 02) | user's Epidemic plan | red cross painted over the 9, two strokes | 8 |
| woman_giggle_short | epidemic:f0e4f958-3dfb-49a5-8b27-7937b9002123 (Voices, Laugh, Female, Laugh) | user's Epidemic plan | the woman giggles | 8 |
| whoosh_paper_transition_1 | epidemic:c406a00b-d4b3-42e9-ba76-707ba5174543 (Swooshes, Whoosh, Designed, Generic, Air) | user's Epidemic plan | flash through the 10 into the wall calendar (place change) | 9 |
| whoosh_paper_transition_2 | epidemic:c52cf22f-9ad0-4e26-b841-f5951a4f7526 (Swooshes, Whoosh, Designed, Swoosh, Light) | user's Epidemic plan | flash into the calendar, out in the Tokyo street | 117 |
| whoosh_paper_transition_3 | epidemic:b3b02292-f11c-41a8-a7a6-e7d2efdbc3a0 (Swooshes, Whoosh, Short, Wide Noise, Dry) | user's Epidemic plan | flash through the 8 to New York | 135 |
| whoosh_paper_transition_4 | epidemic:a951b5b5-4deb-454c-952b-560193d79b99 (Swooshes, Whoosh, Wind) | user's Epidemic plan | flash back into the house | 141 |
| whoosh_paper_transition_5 | epidemic:ecae98ed-4fc5-434a-91d2-be2b3c77129e (Swooshes, Swish, Stick, Swing, Swish Through Air 01) | user's Epidemic plan | flash through the 36 card to the doctor's board | 201 |
| amb_room_quiet_day | epidemic:78f20c29-6714-4f01-ba5c-ad99a825f309 (Clocks, Tick, Old Wall Clock, Room Tone Ambience) | user's Epidemic plan | quiet living room ambience, clock, faint birds | 9 |
| phone_ring_short | epidemic:b430bc2e-3a02-4632-b994-eddec63fd62d (Alert Tone, Ringtone 02) | user's Epidemic plan | both women pick up their phones | 12 |
| phone_pickup_click | epidemic:36db0a52-1d1b-4bdc-99f3-01a065ba81c4 (Communications, Telephone, Receiver, Pick Up, Plastic, Modern) | user's Epidemic plan | phone picked up | 15 |
| two_women_hello_cheer | epidemic:87165c9c-27bd-457b-bf5d-e17b71d8b2e5 (Voices, Reaction, Female 03, Excited, Surprised, Happy 01) | user's Epidemic plan | both wave at each other | 19 |
| wind_chime_small | epidemic:45c5804a-1520-47c1-8819-6d217f972cf3 (Bells, Misc, Small 02) | user's Epidemic plan | Tokyo window: wind chime, tower outside | 25 |
| whoosh_soft_down | epidemic:2a2a9338-90f9-49e9-8ca7-eabc324714be (Swooshes, Whoosh, Low, Short 03) | user's Epidemic plan | camera glides down through the floor | 27 |
| venetian_blind_open | epidemic:0fdfc29c-05bf-430c-af96-09fc4a85909a (Windows, Covering, Blind, Venetian, Up 01) | user's Epidemic plan | the American opens her blind | 29 |
| city_siren_distant_night | epidemic:d44b9d9e-7a11-462d-b4a7-bffb90652903 (Ambience, Urban, City Rumble Night Distant Police Or Ambulance Sirens Traffic) | user's Epidemic plan | distant New York night traffic and siren | 30 |
| camera_shutter_click | epidemic:d8dd8d3d-9d9f-480b-8067-3db6c5fd6a8c (Communications, Camera, Digital SLR, Sony Alpha, Take Photo, Shutter Click Only) | user's Epidemic plan | ultrasound photos lifted | 35 |
| paper_photo_flick | epidemic:d303c048-246b-4d86-9247-c0b5526d813b (Photo Album, Small, Pages Flick Through 02) | user's Epidemic plan | second photo | 35 |
| shop_door_bell | epidemic:8df0ecdb-2614-423e-81e1-a8ce66b8585e (Bells, Misc, Door, Shop Open, Ring) | user's Epidemic plan | the doctor waves from his doorway | 40 |
| ping_notification_double | epidemic:75a73c70-d0bd-43e3-bdf4-2eb525b511f6 (User Interface, Misc, Pings, Tings, Generic, Notification, Tings) | user's Epidemic plan | both due-date tags light up | 44 |
| cloth_rustle_jump | epidemic:ee145111-35b9-47f9-91a0-caf7e05e6839 (Cloth, Movement, Trousers, Shake) | user's Epidemic plan | they get ready to jump | 47 |
| cheer_two_women_yay | epidemic:bb7b2d98-2b2b-488f-9e62-5cb5e62752b9 (Voices, Cheer, Female 03, Cheering, Shouting, Happy, Excited, Surprised, Happy 02) | user's Epidemic plan | both jump for joy | 52 |
| sparkle_magic_short | epidemic:61697fd3-afbd-4ed4-8f4b-1efbd283ab52 (Musical, Chime, Twinkle, Wood, Positive 04) | user's Epidemic plan | sparkle | 52 |
| pages_flutter_many | epidemic:71e0d2bd-e82a-4a72-961d-5058e8d12f1f (Paper, Flutter, Paper Sheets, Many, Wobble) | user's Epidemic plan | calendar pages fly off, time passes | 55 |
| clock_ticking_fast | epidemic:695dccc9-4001-4e6c-9e0d-31762b4e0a57 (Clocks, Tick, Antique Desk Clock, Ticking Fast) | user's Epidemic plan | time passing | 60 |
| low_hum_strange | epidemic:8289d494-60b1-47e4-a6bd-92452c2b73de (Electricity, Buzz & Hum, Fluorescent Light, Buzz & Short, Power Up, Light Switch, Off 01) | user's Epidemic plan | lamp flickers: something strange | 64 |
| footsteps_tatami_soft | epidemic:3353664b-c1e8-4361-abfb-98dceefb55c7 (Footsteps, Human, Linoleum, Sock, Medium) | user's Epidemic plan | the Japanese woman walks to her calendar | 66 |
| page_flip_single_1 | epidemic:fad4c6c0-b06c-4435-b2c5-28901f3726ad (Paper, Handle, Notepad, Front, Laminated, Page Turn, Single) | user's Epidemic plan | wall calendar flips to 6 | 73 |
| page_flip_single_2 | epidemic:ffd6737b-c2b6-4454-b803-d7ac1743f725 (Paper, Handle, Notepad, Page Turn, Single) | user's Epidemic plan | her calendar shows 5 | 92 |
| bass_thump_small_1 | epidemic:f3b81a91-02bf-4f8b-bd7f-449cc1eb4a55 (Musical, Percussion, Sub Drum Kick, One Shot 02) | user's Epidemic plan | bass under the 6 | 73 |
| bass_thump_small_2 | epidemic:9b02ca07-69f7-4db2-a96b-19106c662db5 (Musical, Percussion, Sub Drum Kick, One Shot 01) | user's Epidemic plan | bass under the 5 | 92 |
| bass_thump_small_3 | epidemic:249a7f77-82ff-4ab7-922f-634e6b06d90a (Musical, Sample, Drum Kick 01) | user's Epidemic plan | bass under the 8 | 133 |
| bass_thump_small_4 | epidemic:5d9d5ea5-9ba9-415c-9b91-76b545436483 (Musical, Sample, Drum Kick 04) | user's Epidemic plan | bass under the 7 | 140 |
| bass_thump_small_5 | epidemic:874dd257-2908-45e2-b4c8-1fb78a27de2c (Musical, Sample, Drum Kick 07) | user's Epidemic plan | bass under the four | 234 |
| finger_tap_paper | epidemic:6053c087-be0a-4c98-93f0-50f797cee83d (Paper, Impact, Paper Sheet, Thick, Hits With Hand 01) | user's Epidemic plan | she taps the 6 | 74 |
| phone_vibrate_buzz | epidemic:29ee2675-96c4-4139-a679-f11fb9a3a9d0 (Communications, Cellphone, Mobile Phone, Vibrate, Held In Hand 01) | user's Epidemic plan | the American's phone buzzes | 76 |
| footsteps_wood_two | epidemic:6ff08216-76ba-4d42-a05c-09f69fe9a28c (Footsteps, Human, Wood, Step Down On) | user's Epidemic plan | she turns to her wall calendar | 78 |
| gasp_woman_surprised | epidemic:91eafea5-4043-45ea-a631-57b5c24bd13a (Voices, Reaction, Female, Gasp 01) | user's Epidemic plan | she is surprised | 84 |
| record_scratch_short | epidemic:663d9cdd-37fc-41cd-9a1a-3d6391eddaba (Communications, Phonograph, Vinyl, Record Scratch 08) | user's Epidemic plan | Six months? | 86 |
| paper_rustle_check | epidemic:3f495b4d-546f-4afb-b97a-2b9579c50c3f (Paper, Handle, Several Sheets, Movements 02) | user's Epidemic plan | she checks the dates | 94 |
| pencil_tick_1 | epidemic:8973628b-5791-4098-8302-83bfd7133a26 (Objects, Writing, Pencil On Paper, Letter V) | user's Epidemic plan | one tick on the calendar | 98 |
| pencil_tick_2 | epidemic:36b4db51-5524-4975-963d-1292ab7b072a (Crayon, Draw Straight Line On Paper 02) | user's Epidemic plan | second tick | 100 |
| cartoon_shrug_boing | epidemic:86a42508-5c12-4d4c-8e40-3f2c1849279a (Cartoon, Boing, Spring Jump) | user's Epidemic plan | both shrug | 107 |
| sigh_woman_relief | epidemic:0f630370-0644-47da-adb2-f06b754a087c (Voices, Female, Asian Game Character, E, Sigh) | user's Epidemic plan | Bon | 108 |
| two_women_laugh_short | epidemic:a0bb79ba-782e-4864-b359-90c0de62a99d (Voices, Laugh, Female, Happy Laugh) | user's Epidemic plan | both laugh it off | 116 |
| amb_tokyo_street_birds_2 | epidemic:70100d76-20b8-4184-9a7c-f16920c57114 (Ambience, Suburban, Calm Street At Noon, Wind, Birds) | user's Epidemic plan | Tokyo street ambience, birds, breeze | 117 |
| footsteps_street_woman | epidemic:28d8d34b-6c2c-423d-a1d7-182d44a735dd (Footsteps, Human, Asphalt, Female, Heels, Walk) | user's Epidemic plan | the Japanese woman walks under the cherry trees | 119 |
| mystery_sting_short | epidemic:56418592-653a-4c42-b548-57a725ad25f7 (Musical, Sample, Cartoon Orchestra, Short Reaction, Curious, Falling Notes 01) | user's Epidemic plan | the gap becomes strange | 126 |
| page_snap_hand_1 | epidemic:59b09664-e6a6-41b7-8f1f-9a2c6baf9472 (Paper, Handle, Notepad, Pages, Flick Through 01) | user's Epidemic plan | hand calendar shows 8 | 133 |
| page_snap_hand_2 | epidemic:4467ed5b-d542-4788-9131-0df1ba46d6e9 (Paper, Handle, Pad, Pages, Flick Through 03) | user's Epidemic plan | her hand calendar shows 7 | 140 |
| amb_new_york_street_day | epidemic:f649bd98-679b-4904-bb80-c5bd9c5a1b99 (Ambience, Traffic, City, Boulevard, Diffuse Traffic From Side Street 02 (3.0)) | user's Epidemic plan | New York avenue traffic ambience | 135 |
| taxi_horn_short | epidemic:f71dd32d-1534-41c4-a2be-889593a309f6 (Vehicles, Horn, Kia Soul 2008, Horn Short, Outside) | user's Epidemic plan | a yellow taxi passes | 137 |
| amb_room_quiet_2 | epidemic:8c6eecb2-e750-4502-a188-d518525b0998 (Clocks, Tick, Next Room, Loop, Quiet, Dining Room) | user's Epidemic plan | living room ambience | 141 |
| footsteps_heavy_waddle | epidemic:f4daeb8f-0008-4d25-858a-249d26c7d5c3 (Footsteps, Human, Slippers, Concrete, Slow, Creep, Close) | user's Epidemic plan | both waddle to their calendars | 144 |
| page_flip_big_1 | epidemic:4cc96f50-79bf-403b-ac67-384d1947a81e (Page Turn 03) | user's Epidemic plan | upper calendar flips to 10 | 155 |
| page_flip_big_2 | epidemic:a558c94c-05bd-43d3-8dab-d52c24aa0cac (Page Turn 02) | user's Epidemic plan | lower calendar flips to 9 | 166 |
| drum_low_hit_1 | epidemic:a5c6400c-ec7d-420d-af0a-30badf2c91fc (Designed, Misc, Ambient Hits, Low Mid, Tom Like) | user's Epidemic plan | low drum on the 10 | 155 |
| drum_low_hit_2 | epidemic:9c737362-ac9e-4dde-ac44-8fa0a65cfefc (Musical, Percussion, Taikos, Hit, Multiple) | user's Epidemic plan | low drum on the 9 | 166 |
| whoosh_soft_down_2 | epidemic:abbe24be-7099-4a34-8fbe-6b523f666d35 (Swooshes, Whoosh, Low, Short 01) | user's Epidemic plan | camera glides down to the lower room | 160 |
| tape_measure_zip | epidemic:4def7362-9063-4d53-bade-d0f78d70e715 (Tape Measure, Pull Short Length Out 03) | user's Epidemic plan | both pull a tape of weeks | 172 |
| counting_ticks_fast | epidemic:f7ab64e6-5b61-44c8-b943-c7577aaecf84 (Mechanical, Ratchet, Click, Fast, Short) | user's Epidemic plan | weeks counted | 175 |
| ding_double_bell | epidemic:235cdcbd-b5f2-42b2-bd99-1c3a9827fc3b (User Interface, Misc, Pings, Tings, Bell, Desk, Tings) | user's Epidemic plan | two cards: 36 and 36 | 179 |
| card_slap_table | epidemic:b03e9374-3bf3-4652-9750-1f39c740974b (Playing Card, Single, Place Down On Table 03) | user's Epidemic plan | pile | 181 |
| hmm_woman_puzzled | epidemic:c319fe44-dd40-46c5-9888-44e62af7bc78 (Voices, Reaction, Type 02, Female, Thinking, Pondering, Waiting) | user's Epidemic plan | the Japanese woman is puzzled | 183 |
| whoosh_soft_down_3 | epidemic:e1c4c3b0-fdd4-47c3-8339-8ddc787e8176 (Swooshes, Whoosh, Soft Hit, Short) | user's Epidemic plan | glide to the lower face | 188 |
| hmm_woman_puzzled_2 | epidemic:dfadd67b-40c4-4af7-9243-50c32a6e8bca (Voices, Reaction, Type 03, Female, Short, Hmm, Understanding 01) | user's Epidemic plan | the American is puzzled | 192 |
| riser_question_short | epidemic:f49e5a72-8c82-441c-86ae-a53a85c4dfc9 (Designed, Riser, Short, Fast, Build Up, Suspenseful) | user's Epidemic plan | riser into the explanation, peak where the music returns | 198 |
| amb_clinic_room_quiet | epidemic:85f38cbe-e4a8-44ec-be5a-c86a39c7fd48 (Ambience, Room Tone, Quiet Hotel Room, Morning) | user's Epidemic plan | quiet clinic room, soft air, distant beeps | 201 |
| chalk_tap_board | epidemic:748b9537-86fa-44c8-8dcf-f869f21d2139 (Chalk Stick, Single Stroke On Chalk Board 03) | user's Epidemic plan | the doctor taps the board | 203 |
| cartoon_head_shake | epidemic:3a658be3-83b0-427c-81cd-322ae5d83f6f (Cartoon, Warble, Fun, Wobble Effect) | user's Epidemic plan | he shakes his head | 208 |
| finger_wag_tick | epidemic:cfb5fe79-0a59-48c2-8b04-61fb9c0ed1ea (Cartoon, Impact, Wood Knock, Single) | user's Epidemic plan | he wags a finger: not one day | 213 |
| footsteps_clinic_two | epidemic:35c4184a-36d8-4dae-bf35-2c4e80a20c32 (Footsteps, Human, On Wood, Dress Shoes, Full Stop, Slight Scuff, Variations) | user's Epidemic plan | he steps to the wall calendar | 219 |
| marker_squeak_cross | epidemic:27ab1ab9-f045-4344-b06e-a0515914aa4a (Marker Pen, Scribble On Empty Cardboard Box 02) | user's Epidemic plan | he crosses out the calendar month | 225 |
| cubes_click_row_1 | epidemic:c1627498-1da8-4eb4-a0e6-76a8f523a206 (Wood, Impact, Blocks, Hit, Rhythmic 02) | user's Epidemic plan | pink cubes snap in, rows of four | 228 |
| four_clicks_wood | epidemic:8822307a-9553-44ef-954b-3f4dc61b33b9 (Wood, Impact, Wooden Blocks, Small, Place Down On Others) | user's Epidemic plan | a row of exactly four | 234 |
| cubes_cascade_many | epidemic:09ffc53a-d1bb-4b07-a724-1aaa8d4f26c4 (Wood, Impact, Wooden, Rummaging, Shaking) | user's Epidemic plan | all cubes cascade into place | 237 |
| swell_reveal_hit | epidemic:9111d4b6-f528-43a7-b830-d15f19544227 (User Interface, Motion, Motion, Game, Jingle, Positive, Event, Chord) | user's Epidemic plan | forty cubes in place | 242 |
| counting_blips_up_1 | epidemic:59a101ec-559e-4975-afae-7142b3c7fd72 (Musical, Percussion Tuned, Mallet Percussion, Xylophone, Glissando Up 01) | user's Epidemic plan | row numbers pop 1 to 10 on the pink side | 245 |
| bell_ding_bright_1 | epidemic:ae2ef60a-b88b-4f2b-838e-d59cee17d63d (Small, Reception Desk Bell, Single Ring 05) | user's Epidemic plan | 10 months | 250 |
| counting_blips_up_2 | epidemic:651387c1-4663-4938-ba5a-4eb79124e59d (Musical, Percussion Tuned, Mallet Percussion, Xylophone, Glissando Long Up 01) | user's Epidemic plan | row numbers pop 1 to 9 on the blue side | 253 |
| bell_ding_bright_2 | epidemic:5dadc50a-fd9f-48d0-809a-7aeec055de92 (Small, Reception Desk Bell, Single Ring 03) | user's Epidemic plan | 9 months | 258 |
| final_hit_boom_soft | epidemic:4969f8ba-0853-49d3-8d5f-9787371deb54 (Designed, Boom, Impact, Thud, Deep, Heavy, Realistic, Distant) | user's Epidemic plan | final hit under the last word | 261 |

Not in the kit (no suitable recording after 3 searches): cheer_small_group_final (word 261) - only male or mixed small-group cheers found; left out rather than use a wrong voice.

## 3. Mix report
# Mix report: grossesse-dix-mois (report only)

| check | target | measured | result |
|---|---|---|---|
| integrated loudness | -14 LUFS ± 0.5 | -14.10 LUFS | PASS |
| true peak | ≤ -2 dBTP | -2.30 dBTP | PASS |
| music under voice | 13 … 15 LU under | 14.2 LU under (voice -14.4, music -28.6 LUFS) | PASS |
| SFX layer, first 5.5 s | 3–8 LU under the voice (about 5–6) | 7.3 LU under (voice -14.4, sfx -21.7 LUFS) | PASS |
| cues per second | ≈ 1 (warn under 0.8) | 1.36 (89 cues in 65.6 s) | PASS |
| cue files | every cue has a file and a kit.json entry | all 89 found | PASS |
| duplicates | 0 (content hash, each file once) | 0 | PASS |
| startle | every cue peak ≤ voice p99 peak (-2.5 dBFS) | loudest cue 0.5 dB under | PASS |
| alignment | every cue within 30 ms of its word time | max 1.3 ms | PASS |
| bass under the first blow | a bass hit within the first 1.8 s | cloth_move_point at 0.60 s (86 % under 160 Hz), bass_thump_soft at 1.26 s (70 % under 160 Hz) | PASS |
| hole | exists, -18 dB ± 2 | -18.0 dB from 47.12 to 49.00 s (1.88 s) | PASS |
| length | 65.590 s (last word 64.240 + 1.35) | 65.590 s, 48 kHz stereo | PASS |

Notes:
- signature: brand/signature.wav is missing, skipped
- report only: loudness, true peak and length read from episodes\grossesse-dix-mois\audio\mix.wav
- voice -15.4 dBFS RMS (speaking), p99 peak -0.9 dBFS; master gain -1.60 dB, limiter max -2.1 dB; music_db -11.5, duck 2.5 dB
- still to do by hand: qc/sfx_sheet.jpg read cue by cue, and the transcript check on mix.wav (≥ 0.98)

RESULT: OK

- 2026-12-04 transcript check on mix.wav: every word of the script is heard (only differences: numbers written as digits, « leurs » heard « leur »).
- Not listened to by a person.
