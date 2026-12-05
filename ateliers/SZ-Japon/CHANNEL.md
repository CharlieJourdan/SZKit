# Channel: Instant Stories (faits curieux du Japon)

## Setup
- Date: 2026-12-04   OS: Windows 11 (build 22631)   Claude plan: Ultra   Budget mode: full quality (monthly budget: à fixer ; plafond demandé par épisode)
- Experience: some experience
- Start: straight to step 1 (la chaîne et sa niche existent déjà)
- GPU (test render): ANGLE (NVIDIA GeForce RTX 4080 SUPER, Direct3D11)   seconds per frame: test 0,027 · demo shot 0,807 (un film de 60 s ≈ 24 min de rendu final ; machine partagée avec une autre session)
- Engine: 1.2.0 installé, demo shot rendu (qc/demo/demo.mp4), look check pass
- Caption font: Montserrat (engine/core/Montserrat.ttf, déjà en place)
- Voice: manuel — le directeur écrit chaque script et enregistre chaque voix ElevenLabs lui-même ; les fichiers livrés sont définitifs (jamais régénérés, re-calés ni étirés ; aucun générateur de voix appelé). Mots calés avec Whisper local (tools/vo.py).
- Images: B, Gemini API (clé à poser par le directeur dans la variable Windows GEMINI_API_KEY ; pas encore posée le 2026-12-04)
- Music/SFX: Epidemic connector (testé : recherche OK ; chaîne reliée dans le compte Epidemic : à confirmer par le directeur)
- ElevenLabs connector: présent (liste des voix OK) ; non utilisé pour la voix
- Auto-upload: no
- Guide for Claude: segment-zero-style_for-claude.md (à la racine ; à consulter seulement en cas de blocage)
- Accepted warnings: Remotion pas installé (optionnel ; le moteur dessine lui-même la couche finale) — à décider

## Niche and audience
- Niche: faits curieux et vrais sur le Japon (règles, habitudes, objets du quotidien et leur raison)
- Language / first region: français / France
- Viewer in one sentence: quelqu'un de curieux du Japon qui veut une histoire courte, vraie, avec une explication claire.
- Never cover: —

## Format promise and tagline
- Story types we tell: paradoxe d'un système, « si tu fais X »

## Narrator
- Voice: voix ElevenLabs du directeur, enregistrée par lui (id non stocké) ; tempo livré ≈ 245 mots/min

## Look
- Approved look target(s): — (Step 1 de sz-visual, par épisode)

## Character style
- Bible: style du kit (cast/costumes.js) · personnages récurrents : —

## Captions
- Font: engine/core/Montserrat.ttf, size ~3 % of height, centre at 69 %

## Signature
- —

## Upload
- Auto-upload: no

## Budget mode
- full quality

## Decisions (dated)
- 2026-12-04: le kit est suivi tel que son auteur le prévoit. Seules exceptions, décidées par le directeur : (1) scripts et voix fournis, définitifs ; l'étape histoire ne sert qu'au design, à la Gate A sur le texte et à la timeline des mots ; (2) la niche existe, pas de recherche de niche.
- 2026-12-04: licence du kit = une personne ; ne jamais le copier dans un dépôt partagé.
