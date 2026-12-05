# Brief: cast/costumes_oeufs.js (only this file may be created/changed; plus stills under qc/oeufs-crus/cast/)

Workspace root: C:\Users\Spwonkey\Desktop\Pypelyne\SZ-Japon (run every command from there). Episode: episodes/oeufs-crus (its own copy of the engine).
Kit rules to read first (short): C:\Users\Spwonkey\Documents\segment-zero-style-1.2.0\segment-zero-style\plugin\skills\sz-visual\references\characters.md (the rig, "making a new character": copy a def, never start blank, never touch cast/figure.js).

Contract: `episodes/oeufs-crus/cast/costumes_oeufs.js` exports six character defs for the rig `cast/figure.js` and `CAST_OEUFS = { voyageur, serveur, ouvriere, salaryman, obasan, etudiant }` (also default export), plus `exOf` re-exported from `./costumes.js`. Each def is a COPY of the closest def in `cast/costumes.js` or `cast/costumes_civil.js` (import shared helpers from those files; do not edit them), with a new costume, headwear, hair, face. Usage must work as `R6.make(ctx, CAST_OEUFS.voyageur)`.

Characters (design sheets in episodes/oeufs-crus/refs/, take colours measured on the sheets, ignore fabric sleeves: the rig keeps thin black limbs):
1. voyageur — refs/C01_voyageur.jpg. Young European tourist, the film's hero. Messy chestnut hair (tufts on top, flat shape), teal zip windbreaker with a centre zip line, mustard hood/collar at the neck, mustard backpack straps over both shoulders (visible from the front; the backpack itself on the back view), a small dark camera hanging on the chest on a thin strap, white sneakers, white mittens. Slim (copy CYCLIST or HERO). Personal expressions: `calm` = slightly puzzled (one brow up), big readable `surprise` and `worry`.
2. serveur — refs/C02_serveur.jpg. Cook and waiter of a small Tokyo diner. Short black hair, a WHITE twisted headband (hachimaki) as the headwear with a knot and two short tails at the back/side, indigo crossed-collar work jacket (two lapel lines crossing left over right), cream waist apron from the waist down with a small bow knot at the front, a white towel over his left shoulder, black shoes, white mittens. Mid build. `calm` = a polite small smile.
3. ouvriere — refs/C03_ouvriere.jpg. Worker of an egg grading plant. Pale-blue puffy hygiene cap (bouffant, covers the top of the head), black fringe under it, white work coat with a pale-blue collar and a line of pale-blue buttons, pale-blue GLOVES (not mittens), white rubber boots. `calm` = concentrated (flat mouth).
4. salaryman — no sheet. A Tokyo office worker having breakfast: neat black side-parted hair, thin rectangular glasses, charcoal suit jacket with lapels, white shirt, a narrow red tie, black shoes. Copy ENGINEER or DRIVER_STACHE (without the moustache). `calm` = content, eyes half closed.
5. obasan — no sheet. An elderly Japanese lady: grey hair in a low bun, small round glasses, a plum-violet cardigan over a cream blouse, dark skirt (copy GRANNY, change colours and details so she is not the same character).
6. etudiant — no sheet. A student: black bowl-cut hair, navy school blazer with gold buttons and a white collar, grey trousers colour on the lower body, white sneakers (copy KID proportions scaled to a teenager or SHOPPER/CYCLIST slim).

Detail: three tones per colour (base, light, dark) like the pack defs; every costume piece placed by angle so it slides when the figure turns; draw the back of the head/hair (Hd.back) and the back of each costume (backpack on the voyageur, headband knot on the serveur, apron strings).

Check and deliver:
- The pack's sheet demo is `?m=cast/costumes_demo&who=…` and reads the pack CAST. If it cannot show your defs, write your own tiny demo module `cast/costumes_oeufs_demo.js` modelled on `cast/costumes_civil_demo.js` (this second file is allowed).
- Render: `node tools/render.mjs episodes/oeufs-crus/index.html --q "m=cast/costumes_oeufs_demo&s=1" --stills "0,1,2,…" --dir qc/oeufs-crus/cast/r1` (the GPU is shared with other sessions: renders may be slow; never run two renders at once).
- Sheets: `node tools/sheet.mjs qc/oeufs-crus/cast/r1/vs_voyageur.jpg look_pack/char_01_hero.jpg <turnaround still> episodes/oeufs-crus/refs/C01_voyageur.jpg` (same for serveur, ouvriere), and one line-up still of all six together: qc/oeufs-crus/cast/lineup.jpg.
- Look at your stills (downscaled) and fix: each must read like look_pack/char_01_hero.jpg (flat colours, bold dark outline, perfectly round white head, thin black limbs, drawn mittens/gloves and boots), costume matching the sheet. At most two still rounds (r1, r2).
- Runnable module first, then iterate.

Do not: edit cast/figure.js, cast/costumes.js, cast/costumes_civil.js, core/, film.js, any other episode, engine/, tools/, CHANNEL.md, STATUS.md. Do not read whole big files: read headers and the one or two defs you copy (use grep -n and sed -n ranges; cut long lines).
Report back (short): the file(s) written, the exact import line to use, which pack def each character copies, the sheet paths, and anything that does not match the design sheets.
