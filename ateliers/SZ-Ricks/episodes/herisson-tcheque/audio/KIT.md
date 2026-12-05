# Sound kit: herisson-tcheque

All files come from the user's own Epidemic Sound plan (connector), downloaded on 2026-12-04. Raw files: `audio/sfx_raw/` (41 WAV), cut kit: `audio/sfx/` (84 files, list and cut points in `audio/sfx/kit.json`), music: `audio/music/`.
Tools (episode copies, because the workspace has no `tools/music.py` / `tools/mix.py` and this session does not write in `tools/`): `audio/tools/music.py` (measure candidates), `scan.py` (find the events inside a raw file), `kit.py` (cut the kit), `mix.py` (mix, master, report).

## 1. Music
| candidate | measured | verdict |
|---|---|---|
| **Hope They Don't See Us** (Stationary Sign), 124 bpm, sneaky cartoon comedy | strong hit at 1.30 s and the track's biggest hit at 66.66 s, then a natural stop (quiet from 67.8 s) | **chosen**: started 0.50 s into the track, its first accent falls on « étoile » (0.80 s) and its biggest hit lands on the end of the last word (66.16 s) with no edit in the track |
| Life on a String (Raymond Grouse), 172 bpm | steady, no hole, final hit at 94.9 s | second choice (downloaded): would need a cut to end on the last word |
| Concert Hall Hideout · It May Be June · Peculiar Clown · Winnipeg Sneak | previews measured only | rejected: many quiet holes (the voice would stand alone), or final hit far from a usable cut |

- Level: 14.3 LU under the voice (measured with the duck). Duck: at most 3 dB under speech.
- Twist hole: 41.71–43.11 s (end of « patte. » to « plancher ») at −18 dB with a riser, music back on « plancher » when the tank floors it.
- End: the track's final hit on 66.16 s, 0.18 s fade to the end of the film (66.37 s).

## 2. Layers
- **Ambience:** `amb_summer` (meadow, birds, insects) 0–24.3 s · `amb_autumn` (wind, dry leaves) from 23.6 s to the end.
- **Machines:** tank far (l1), idle (l5–l6, l11–l13, l15), drive-in (l10), charge (l14), floor it (l16), push and climb (l20), tracks in the air (l21–l24): 11 different cuts of two tank recordings.
- **Characters:** officer's laugh, crew laughs (2), gasps (2), victory shout, ouch, two yells, footsteps (6 cuts).
- **Hits on words:** star drop and ring (« posé »), piano (« piano »), concrete knocks (« bloc », « béton », « enfoncé »), balance slam (« 100 »), three hammer blows, hedgehog line, barrier, machine gun and five ricochets, ram, tip-over, jam under the belly, jack, giant jack, the tank dropping onto the hedgehog.

## 3. Numbers (audio/mix_report.txt)
83 cues in 66.4 s (1.25 per second), 12 in the first 5.5 s. Each kit file is used once. Master −14.0 LUFS, true peak −2.3 dBTP.

## 4. Decisions
- The kit's one question before downloads (« ~8 music tracks and ~40–70 sound effects into audio/ ») : approved by delegation (2026-12-04). Downloaded: 2 music tracks in full (6 previews for the measurement), 41 sound effects.
- No generated sound. No signature sound (not decided in CHANNEL.md).
- Limit of this pass: the mix was balanced by measurement, not by ear. The user should listen once on a phone.
