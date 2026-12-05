# Coded Shorts – Segment Zero style: The complete process

> Reference guide for Claude. Version 1.2.0 · November 2026. Written by Chiarro, the creator of Segment Zero. This is the guide from the Skill + Guide offer that comes with the `segment-zero-style` plugin. Use it to answer the user's questions about the process and to explain why a step exists. When it and the plugin's skill files disagree on a number, the skill files win. Paid content: do not share, resell or redistribute it. From 1.2 on, the plugin's `sz-visual/CATALOG.md` is the full list of ready assets (this guide only summarizes it), and `sz-visual/references/notes-checklist.md` is the notes checklist Claude reviews every preview against.

# How to use this guide

This guide comes with the `segment-zero-style` plugin for Claude Code. The plugin does the work with you, step by step. This guide explains **why** each step exists, what good looks like, and what I learned the hard way.

- **New to all this? Read "Before you start" and the Quick start** on the next pages: your first frame in the style in about 15 minutes, then the path to your first Short.
- **Read the rest once from start to finish** before your first Short of your own. It takes about two hours.
- **Questions buyers ask** are answered in the FAQ near the end.
- **Give it to Claude.** Next to this PDF you got `segment-zero-style_for-claude.md`, the same text as plain markdown. Put it in your channel folder: Claude finds it and reads the right section when you're stuck, when a frame doesn't look right, or when you ask why. It doesn't read the whole guide every time on purpose, because that would burn your usage limits, especially on Pro. When the guide and the plugin's skill files disagree on a number, the skill files win.
- **Install the plugin first:** the Quick start and Part II, chapter 1 have the steps (and the `README.md` in the download).
- **Part I** is what to know before you start: money, niche, costs and time.
- **Part II** follows the plugin chapter by chapter, from `sz-start` to `sz-publish`.
- **Part III**, *What makes these Shorts work*, is the craft: one chapter per topic (a good shot, scenes, references, camera and focus, light, characters and acting, worlds and the library, notes). Each chapter points to the matching chapter of the videos on your Gumroad page.
- **Part IV** is sound without a sound pack, publishing and the first 48 hours, and what to do when something breaks.
- **Part V** is what the plugin can't do for you: the mistakes I made, your first 30 days and my advice. The **FAQ** follows it.

**What I promise and what I don't.** I show you exactly how I make my Shorts. I don't promise views, subscribers or income. Every number about my channel has a date and comes from YouTube Studio. Results are not guaranteed. There are no buyer results yet: sales started on Nov 28, 2026.

**Your personal answer (Skill + Guide and 1:1 Coaching).** Email [hello@codedshorts.com](mailto:hello@codedshorts.com) within 14 days of your purchase, from your order email, with the subject "Question" and one question on one topic. I answer in writing within 72 hours. Install problems: the same address.

**Prices and rules change.** Every price and platform rule here has the date I checked it. Check them again before you rely on them.

**Licence.** You may use this method to make videos for your own channels and for paying clients, as long as you make them yourself. You may not resell, share or redistribute the plugin or this guide. Updates within version 1.x are free. The ready characters, worlds and props in the engine, including every asset of the library listed in `CATALOG.md`, are yours to use: put them in your videos as they are, or change them. You just can't share or sell them on their own; `LICENSE.md` in your download has the details.

# What's new in 1.2

Version 1.2 is a free update for everyone who bought the pack. It only adds things: your engine, your channel folder and the episodes you already started stay exactly as they are.

- **A library of ready assets.** 94 more places, props and vehicles and 75 more characters, built and checked in the same engine and look as the four worlds you know, plus 76 materials and 42 named skies, each paired with its light. Every asset has a small preview and one "use when" line in the catalog (`plugin/skills/sz-visual/CATALOG.md`). Claude reads it when you choose topics and when it plans each shot (Part III, 7).
- **One flowing camera and focus, by default.** A film is one continuous camera, as in my Shorts, and every hard cut needs a reason written down. Every shot has depth of field: the subject of each sentence is sharp, and the focus pulls to the next subject on its word. A camera check finds unlisted cuts and shots without focus (Part III, 4).
- **Acting with props.** Characters can hand things over, drink, raise a cup or clink, laugh, nod and wave (Part III, 6).
- **Closer to my standard on the first try.** A buyer's test on a brand-new topic showed where a first version still fell short of my films: blows with no weight, a camera that barely changed the frame, empty ground at the bottom of the frame, props too small to read, flat noon light. 1.2 closes those gaps with ready actions (a blow with a tool in five phases, a planted stance, reactions, a crowd that reacts, a 2-frame camera shake), a big hero hammer, impact and transition effects, a frame check for every word, and a review of every preview against the list of typical notes before you see it (Part III, 4, 6 and 8).
- **Two example episodes to start from:** `golden-spike` and `town-square`, short finished films with no voice, built to every rule in this guide. Open one, render it, change it (Part III, 2).
- **Three ways to your first Short:** a remix of the demo, one of the example episodes, or a build from the catalog. Claude offers all three and you choose (Quick start, step 4).
- **Fixes from a clean test on a new topic** (a scene in ancient Egypt, built from zero): ElevenLabs references without a hidden step, your budget asked before the first estimate, a still before the final even for a one-shot scene, and new checks so exteriors look like the films (Part III, 1 and 7).
- **This guide** has a new Part III, *What makes these Shorts work*, with one chapter per craft topic, and a new Part IV on sound, publishing and fixing problems. Every chapter points to the matching chapter of the videos on your Gumroad page.

## How the guide and the videos fit together

Your Gumroad page has the course in five steps. This guide follows the same path:

| Gumroad step | what you do | in this guide |
|---|---|---|
| 1 · Welcome | watch the 3-minute welcome | How to use this guide |
| 2 · Install and render your first shot | install, render the demo shot | Quick start, Part II 0–1 |
| 3 · What makes these Shorts work | watch the main video once | Part III (one chapter per video chapter) |
| 4 · Make your first Short | `/sz-niche` → `/sz-story` → `/sz-visual` → `/sz-sound` → `/sz-publish` | Part II 2–6, with Part III open beside it |
| 5 · When a shot doesn't look right | one-sentence notes | Part III, 8 |
| Breakdown 1 · The Hedgehog | watch a real Short being made | pointers in Part III |

Where a chapter here has a video, you'll see a line like this:

> **Video:** *What makes these Shorts work* → Camera (1:08)

The time is where that chapter starts in the full video. On your Gumroad page each chapter of the main video is also its own file, so you can open just that one.

## Update from 1.1.0 (5 minutes, nothing to redo)

Your engine stays, and your channel folder, setup and episodes keep working exactly as they are. An episode you already started renders the same frames after the update.

1. Download the new zip from your Gumroad library, unzip it, and replace your old `segment-zero-style` folder with the new one (same place as before).
2. In Claude Code, type `/plugin marketplace update segment-zero-style`.
3. Type `/plugin manage`, select **segment-zero-style** and choose **Update now**. (No "Update now"? Type `/plugin uninstall segment-zero-style@segment-zero-style`, then `/plugin install segment-zero-style@segment-zero-style`.)
4. Type `/reload-plugins`, or start a new session.
5. Open your channel folder and tell Claude: **"Add the new extras from sz-setup."** It takes a few seconds. Nothing is reinstalled (no Node, Chrome or engine install), and files you changed yourself are kept: the new version goes next to yours as a `.new` file.

Step 2 alone doesn't update the plugin. Step 3 does, so don't skip it.

If you used the fallback install, replace steps 2–4 with: copy the seven folders from `plugin/skills/` into `~/.claude/skills/` again, replacing the old ones, and restart Claude Code. Then do step 5.

**How you know it worked:** say *"check my setup"*. The report shows pack version 1.2.0 and "OK" next to the extras.

## Still on 1.0.x

Versions 1.0.x had no engine in the pack, so you install it once. It takes about 15 minutes and ends with the demo shot on your screen.

1. Download the 1.2 zip from your Gumroad library, unzip it, and replace your old `segment-zero-style` folder with the new one (same place as before).
2. In Claude Code, type `/plugin marketplace update segment-zero-style`, then `/plugin manage` → **segment-zero-style** → **Update now** (or uninstall and install again, as in step 3 above).
3. Type `/reload-plugins`, or start a new session.
4. In your channel folder, tell Claude: **"Install the engine from sz-setup and run the smoke test."** To move an episode you already started onto the engine, say: **"Start this episode on the engine from Step 2 of sz-visual."**

If you used the fallback install, replace steps 2–3 with: copy the seven folders from `plugin/skills/` into `~/.claude/skills/` again, replacing the old ones, and restart Claude Code.

Your story, voice and audio files stay as they are; Claude moves the picture of a started episode onto the engine.

# Before you start

You don't need to know how to code. You need to be willing to look carefully, describe what you see, and give Claude notes. Here's everything else, in plain words.

**What you need**
- **A computer:** a Mac with macOS 15 or newer, or a Windows 10/11 PC. Not a phone or a tablet. A Mac with Apple silicon or a PC with a graphics card renders fastest.
- **A paid Claude plan** with Claude Code: Max is recommended, Pro works with a lighter result (Part I, chapter 4).
- **About 20 GB of free disk space**, and some free space on your system disk too.
- **Time:** about 15 minutes for your first frame in the style, and about a week of evenings for your first Short of your own.
- Optional: ElevenLabs for the narrator voice and Epidemic Sound for music. You can start without them.

**What the setup installs, and why**

| it installs | why |
|---|---|
| Node.js, git, ffmpeg, Python, Chrome | the free tools that run the engine, render the frames and cut the sound |
| three.js and a few small packages | the 3D library the engine is written in |
| **the production engine** | the renderer, light, materials, character rig and example scenes my Shorts are made with |
| the caption font (Montserrat, free) | the 1–2-word captions |
| Remotion (on a Mac with macOS 15+) | the watermark, the end card and the thumbnail |

**Claude asks before every install** and tells you how long it takes. Anything that needs your password (the Homebrew installer on a Mac, a system dialog) you run yourself; Claude gives you the exact line. Nothing paid happens without your yes.

> **Honest expectations**
> - This is real work, like learning to direct. Claude does the code; you do the looking and the notes.
> - Your first result may not look like my channel yet. That's normal: the look is built in rounds of notes.
> - It gets better with every feedback round. My hooks take 5–8 rounds too.
> - Plan about a week for your first Short.
> - Results are not guaranteed: views and income depend on your niche, your stories, timing and YouTube.

# Quick start: your first beautiful frame in 15 minutes

You don't need to read this whole guide before you see the style working. Four steps get you from the download to your first Short. The rest of the guide explains why each step is there.

## 1. Install the plugin (5 minutes)

You need **Claude Code**: the `claude` command in a terminal, or the Code tab of the Claude desktop app. Unzip the download, move the `segment-zero-style` folder somewhere permanent (Documents, not Downloads), then type in Claude Code:

```
/plugin marketplace add /path/to/segment-zero-style
/plugin install segment-zero-style@segment-zero-style
```

Restart Claude Code, open an **empty folder** for your channel and type `/sz-start`.

**Put this guide into your channel folder.** Copy `segment-zero-style_for-claude.md` (it came with this PDF) into the same folder. Claude finds it and reads the right section when you're stuck, when a frame doesn't look right, or when you ask why. It doesn't read the whole guide every time on purpose: that would burn your usage limits, especially on Pro.

**You should now see:** Claude greeting you, asking whether you've used Claude Code before, showing a table of the steps with their time, and asking where you want to start. If you're new, say so: Claude then goes one small step at a time and explains every new word.

## 2. Setup and the demo shot (about 10 minutes of your attention)

Claude checks your computer, installs the free tools with your OK at each step, and installs **the production engine** the Segment Zero Shorts are made with. It asks once before it downloads the free caption font. Then it renders the **demo shot**: a finished 4.6-second shot, a moonlit tunnel portal, an express train in steam and snow, two characters acting, captions, rendered on your own computer. Claude opens the finished clip for you and tells you what a 60-second film costs in render time on your machine.

**You should now see:** the setup check with every line OK, then this frame, and a green **READY** summary at the end.

*Figure: Your first 15 minutes: a finished shot in this style, rendered on your own computer.*

**This frame is the quality bar the whole pack works to.** If yours is black, flat or has no caption, tell Claude what you see; troubleshooting is built in. On a brand-new computer, plan 30–60 minutes in total: the tool downloads take most of it.

## 3. Play with the demo (your first evening)

Before your own story, play with the demo. Every episode starts as a copy of it, so this is exactly how real work feels. Try prompts like these, one at a time:

```
Make a copy of the example episode called remix1 and render three stills.
Give the builder a blue coat and a brown flat cap. Keep everything else.
Switch the light from moonlit night to dawn.
Show me the two example episodes and render a still of golden-spike.
Make the camera start wider and push in slowly on the locomotive.
```

**You should now see:** the same shot with your changes, a new still in a minute or two each time.

*Figure: 12 ready characters: use them as they are or dress them for your story.*

That's the whole idea of this style: **you direct, Claude changes the code, nothing is re-rolled.**

## 4. Your first Short: three ways to start (3–5 evenings)

Your first Short starts from something ready, so it looks right from the first preview. Claude offers three equal ways, one line each, recommends the one closest to your story, and you choose:

- **Remix the demo:** one of the four ready worlds or a place from the library (Part III, 7) and the ready characters. You bring the story, the voice, the costumes and one new prop. The simplest way; with no preference, take this one.
- **Start from an example episode:** `golden-spike` (17 s) or `town-square` (12.5 s), finished films built to every rule in this guide (Part III, 2). You keep the skeleton and swap the story, the place, the cast and the props one step at a time.
- **Build from the catalog:** ready places, props and characters from the library, put together for your story (Part III, 7). The most freedom, and the most rounds of notes.

Claude writes your choice into the episode's `STATUS.md` as a `Path:` line. All three end in the same checks and gates. Building a new world from zero comes with a later Short. The steps below follow the remix. Claude leads you through it with `/sz-start`:

1. **Niche and brand** (`/sz-niche`): pick a niche you'd research anyway; skip it if you already have a channel. Pick a first story that fits a railway, a mountain line, a small town, a home or one of the library's places.
2. **Story and voice** (`/sz-story`): the script, then **Gate A**. Nothing paid happens before it. *You should now see your own words as captions on the demo frames.*
3. **Step 1 of the picture: references, light version.** Two or three key frames of your hook in the chosen world, and one sheet per changed costume, made by hand in the free Gemini app by default. Without them you won't get this look.
4. **World, cast, one prop:** Claude swaps in the chosen world, dresses the ready characters after your sheets and builds the one prop that carries your story. *You should now see your characters standing in the world, lit, like this:*

*Figure: A look frame: the cast in the lit, dressed set, next to its style anchor*

5. **Camera on your words**, the animatic, then the hook in final quality: **Gate B**.
6. **Sound** (`/sz-sound`) and **publish** (`/sz-publish`): **Gate C**, then the upload.

> **The blocking preview is not the final look.** The animatic is there to agree the camera and the timing. Models, materials and light are built against your references after it. Judge the look on the references and the look frame, never on an early preview.

# Stuck?

**1. Run the setup check.** Type in Claude Code: *"Check my setup."* Claude runs the doctor from `sz-setup`: it reads your computer without changing anything, prints OK, WARN or MISSING with the fix for each line, explains each line in plain words and saves the report as `qc/doctor_report.md`. Most problems end here: a missing tool, the wrong graphics renderer, a full system disk.

**2. Ask Claude why.** With the guide file in your channel folder, ask: *"This frame looks flat. What does the guide say, and what do you change?"* Claude reads the matching section and maps your words to a cause.

**3. Email me.** Write to [hello@codedshorts.com](mailto:hello@codedshorts.com) with:
- the doctor report (`qc/doctor_report.md` in your channel folder),
- a screenshot of what you see (and of the error, if there is one),
- one sentence on what you expected instead.

Never send a password, an API key or a token. I'll help you get it running or refund you if the pack won't install on your setup.

**Your personal answer (Skill + Guide and 1:1 Coaching).** You get one written answer from me. To use it well:
- Ask it within 14 days, from your order email, with the subject "Question".
- Pick **one** topic: the thing that blocks you most right now.
- Attach the stills or the sheet you're stuck on and the note you'd give Claude.
- Say what you already tried. I answer within 72 hours.

## Words you'll meet

- **Terminal:** the text window where you type commands. Claude Code runs there, or in the Code tab of the Claude desktop app.
- **Plugin:** the `segment-zero-style` pack you installed; it teaches Claude the method.
- **Render:** turning the code into pictures: a still (one frame) or a video.
- **Blocking (animatic):** an early version of a shot to agree the camera and the timing, not the final look.
- **Look target (reference):** an image of what a shot, character or place should look like, made in Step 1 and used only as a brief.
- **Anchor (style anchor):** the one approved look target the whole film is compared against.
- **Gate:** a stop where you approve before anything more expensive happens (A text, B hook, C whole video).

# Part I. Before you start

## 1. What this is

A Segment Zero style Short is a **true story with a twist**, told by one AI narrator over a **stylised 3D world that Claude writes in code** (three.js). It has 1–2-word captions, music cut to the story and about one real sound per second. It's rendered to a vertical 1080×1920 MP4, usually around 60 seconds long.

There's no AI video generator anywhere in it. Claude writes the world, the props, the characters and the camera as code on top of **the production engine my Shorts are made with**, which ships in the pack, and a headless browser renders every frame. The voice is AI (ElevenLabs).

Why code and not a video generator:
- **The same characters in every frame.** A character is a rig with fixed proportions, not a new guess per clip.
- **The camera does exactly what the sentence needs.** It lands exactly on the key word, because every time is tied to a word of the voice.
- **Every mistake is an edit, not a re-roll.** Wrong colour, wrong wheel, a hand through a table: you change a line and render again. Nothing melts or morphs.
- **Labels, maps and numbers are readable and correct**, because they are drawn, not hallucinated.

**My numbers** (YouTube Studio, my own channel SEGMENT ZERO):
- First Short in this style: Oct 24, 2026.
- Oct 24 – Nov 27, 2026: 49,492,564 views and +21,712 subscribers.
- Oct 26 – Nov 26, 2026: €7,808.84 estimated revenue on 46,488,201 views, about €0.17 per 1,000 views.

Estimated revenue, YouTube Studio. This is how I earn. It's not a promise of what you will earn. Most new channels earn little or nothing. Results not guaranteed.

*Figure: Finished frames from four of my Shorts*

## 2. How Shorts make money

### The YouTube Partner Program (YPP)

You only earn from YouTube ads once your channel is in the YouTube Partner Program.

**Today** (YouTube Help, checked 2026-11-28), a channel can apply with:
- 1,000 subscribers **and** 10 million qualified Shorts views in the last 90 days, **or**
- 1,000 subscribers **and** 4,000 qualified watch hours of long videos in the last 12 months.

**From February 1, 2027** (YouTube Official Blog, post of Aug 10, 2026, checked 2026-11-28):
- **New applicants** need 20 million qualified Shorts views in the last 90 days, or 8,000 qualified watch hours in the last 365 days. The post doesn't mention the 1,000-subscriber part, so check the Help page when you apply.
- **To share in Shorts ad revenue**, a channel needs 10 million qualified Shorts views in the last 90 days. Below that it stays in YPP and keeps long-video income, and Shorts revenue sharing starts again once it's back above 10 million.
- Channels already in YPP keep their place. The entry rules for fan funding and shopping don't change.
- To keep full monetisation, channels in YPP must accept the updated terms in YouTube Studio by January 31, 2027 (YouTube Help, checked 2026-11-29).
- YouTube also says it may turn off monetisation on channels that haven't uploaded or posted for 6 months or more.

Sources: [YouTube Official Blog, Aug 10, 2026](https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/) and [YouTube Help: YPP overview and eligibility](https://support.google.com/youtube/answer/72851).

In plain words: from February 2027, Shorts-only channels need a lot of views, and they need to keep them. That's why this method is built around retention and quality, not volume.

### How Shorts revenue is split

Ads in the Shorts feed are pooled every month. The pool pays for music licensing and for creators. If a Short uses no music, its whole share of the pool goes to the creator pool. With one licensed track, half of it does, and with two tracks, a third. Monetising creators keep **45 %** of what is allocated to them, with or without music ([YouTube Help: Shorts revenue sharing](https://support.google.com/youtube/answer/12504220), checked 2026-11-28).

That's why the money per view is small. It's also why **views decide almost everything**: my €0.17 per 1,000 views means one million views is about €170. The rate moves with where your viewers live, the season and the topic. You can't control it much, so don't build plans on it.

### Other income

Shorts are also the cheapest way to build an audience for:
- long videos (they earn from their own ads, not from the Shorts pool),
- sponsors who want to reach a niche audience,
- your own products (a guide like this one is an example).

Plan your channel so that at least one of these can grow later. The niche you pick in step 0 decides most of it.

## 3. Choosing a niche that pays

This format needs a niche that keeps producing **true stories where a person deliberately does something strange, and the reason is a clever, true mechanism**. My Shorts work best with tricks, phenomena, curiosities, niche things like trains, education and absurdities. The plugin's step 0 (`sz-niche`) scores your options. Here's what it looks at and why:

| criterion | why it matters |
|---|---|
| **story supply** | you need 20 good topics now and 200 later; a niche with five great stories dies in a month |
| **mechanism with a twist** | facts without a "how" don't hold the second half of a Short |
| **drawable** | the twist has to be understandable with the sound off, so it needs objects, machines and places |
| **your knowledge and stamina** | you'll research this niche for a year; pick something you'd read about anyway |
| **competition with this format** | many weak competitors are fine; one strong channel with the same format is hard |
| **world reuse** | the first Short in a world is expensive, the next ones are cheap; niches where stories share a world are faster |
| **policy risk** | real tragedies, children, medical claims and living people need care or are out |
| **audience value** | viewers in some countries pay more per view; this varies by region, season and channel and is never a promise |

**Weak fits:** pure lists, news commentary, opinions, how-to tutorials, celebrity content, anything without a drawable object.

**Never copy another channel's niche list, topics or videos**, mine included. YouTube's inauthentic-content rules exclude mass-produced or repetitive videos, and viewers notice remakes quickly. The style, the method and the ready characters and worlds are what you bought, and you may use all of them. What makes the channel yours is your niche and your stories, and over time your own worlds, palette and costumes.

## 4. Plans and monthly costs

All prices in USD, before tax, checked on the official pages on **2026-11-28** and, except the Claude dollar prices, again on **2026-11-29**, unless marked otherwise.

| tool | what it's for | price | notes |
|---|---|---|---|
| **Claude Pro** | everything, lighter result | $20/month ($17/month billed yearly, $200 up front) | Opus 5.5 included. **Fable on Pro is paid from usage credits** at API rates ($8 / $40 per million input / output tokens), so heavy visual sessions get expensive |
| **Claude Max** | recommended | $100/month | Fable included, up to half of your weekly limit |
| **Claude Ultra** | what I use | $200/month | Fable included, up to half of your weekly limit; more room for long building sessions |
| **ElevenLabs** | narrator voice, transcription, optionally images (route C) | Free $0 (10k credits), Starter $6 (30k), Creator $22 (121k), Pro $99 (600k) | the free plan has no commercial licence, so a monetised channel needs a paid plan. Speech costs about 1 credit per character, so my estimate for a 60-second script (~1,300 characters) is about 1,300 credits per take. Image generation through ElevenLabs may need a higher plan |
| **image tool for references** | Step 1 of the visual part (Part III, 3) | A: Google's Nano Banana by hand in the Gemini app or AI Studio, free with usage limits (default, no key). B: Gemini API with your own key, Nano Banana 2.1 about $0.034 per 1K image, $0.050 per 2K (checked 2026-11-29). C: ElevenLabs images or your own tool | with route B a full round of 10–20 targets is about a dollar |
| **Epidemic Sound** | music, stems, sound effects | Creator €7.99/month billed yearly (€95.88 a year); Pro €14.99/month billed yearly. Epidemic's page showed me euro prices on 2026-11-29; your currency and price may differ | Creator covers one monetised channel per platform; you must connect (safelist) your channels; digital ads and client work need the Pro plan |
| **Remotion** | watermark, end card, thumbnail | free for individuals and companies of up to 3 people | on Mac it needs macOS 15+; Windows 10/11 is supported |
| **three.js** | the 3D engine | free (MIT licence) | |

**Three budgets:**
- **Minimum, about $30/month:** Claude Pro, ElevenLabs Starter, free music from the YouTube Audio Library, references by hand in the free Gemini app. It works. You get a lighter result, more rounds and smaller worlds.
- **Recommended, about $135–150/month:** Claude Max, ElevenLabs Creator, Epidemic Creator, images.
- **What I pay:** about $200 for Claude and about $50 for other AI tools a month. About 40 % of that goes to things other than these videos, so the real cost of my Shorts is about 60 % of it, roughly $150 a month. For me it paid back many times over. That's my result, not a promise. Results not guaranteed.

**Usage, not just money.** One builder session for one module (a vehicle, a place, the cast) uses roughly 200–300 thousand tokens. Four builders at once can empty a 5-hour window in under an hour. On Pro, work in smaller pieces: one module per session, shorter episodes, reused worlds.

## 5. Time

My real numbers per Short:
- **A completely new world at maximum effort:** about **8 hours** from the first idea to the final export. My own part is **1–3 hours** of watching, checking and writing notes.
- **A lighter concept:** about **4 hours**.
- **Claude's working time** adds up to **8–12 hours**. That's more than my 8 hours because Claude works in parallel and in the background, for example overnight, while I'm not at the computer.
- **It gets faster the longer you do it**, because each new Short reuses assets, textures and worlds from the old ones.

*Figure: A finished frame from one of my Shorts*

What it takes for **you**, step by step (your attention; renders run on their own):

| step | your first Short (remix or example) | later Shorts |
|---|---|---|
| setup and the demo shot | 30–60 min | – |
| niche and brand | 1–2 h | – |
| story, script, voice | 1–2 h | 1–2 h |
| references (Step 1 of the picture) | 30–60 min | 1–2 h |
| picture up to Gate B | 1–2 evenings | 2–4 evenings |
| rest of the picture | 1–2 evenings | 2–3 evenings |
| sound | 1–2 h | 1–2 h |
| publish | 30–60 min | 30 min |

I publish **every two days at an exact time**. Quality before pace: two to four Shorts a week is a rhythm you can keep with this method.

**Your first Short will take longer:** plan about a week for it, including setup and your niche (Part V). On Pro the work spreads over several 5-hour windows.

## 6. The visual part is the hardest part

I'll say this now so it doesn't surprise you later. The plugin writes the code, but **you are the director**. Every round of stills and every preview needs your eyes and precise notes. The picture gets good because you review it, not because the first render is perfect.

It's like 3D work, except the code does the modelling for you. If you expect a button that makes a finished Short, you'll be disappointed. Treat it as directing a very fast, very patient 3D artist. Part III, chapter 8 shows exactly how I give notes.

Two things matter most. **References come first** (Part III, 3): they're Step 1 of the visual part, and without them you won't get this look. And **the first previews are not the final look**: the animatic is for camera and timing, and the picture is built against the references after it. Don't judge the method at that stage.

# Part II. The process

Part II follows the plugin chapter by chapter. Each chapter starts with the command that runs it. You don't have to remember them: type `/sz-start` and Claude reads your workspace and tells you where you are.

## 0. Start `/sz-start`

### What you make

One idea becomes one finished vertical Short: a true story with a twist, one AI narrator, a stylised 3D world written in three.js by Claude, captions of 1–2 words, music cut to the story, about one real sound per second, 1080×1920.

### Ground rules

1. **Your own niche, your own work.** Never reuse another channel's topics, characters, frames, scripts, music or look. The pack's own assets are different: the 12 ready characters, the 4 ready worlds and the other sets and props are licensed for your videos, as they are or changed (`LICENSE.md`), and Claude never talks you out of them. Every Short is still a new story with its own script and shots: a ready world or character can come back across videos, but never as a template with swapped words.
2. **Facts are true and sourced.** Dramatise freely (roles instead of names, present tense, invented small talk), but never change what happened.
3. **Money: estimate first, then decide.** Before every paid call (voice take, image batch, music download) Claude tells you the count and the estimated cost and waits for your yes. It never repeats a paid call "to retry".
4. **No promises about results.** Views and income depend on the niche, the topic, timing and the platform.
5. **You own your accounts.** You create accounts, sign in, pay, accept terms and connect connectors. Never paste an API key, password or token into the chat. If you do by mistake, revoke it.
6. **Licensed files stay in your workspace** (music, sound effects, voice, images). Never share or resell them. If you make videos for a paying client, check that your music and voice licences cover client work (Epidemic's Creator plan doesn't).

### The three gates

| gate | you approve | why it's there |
|---|---|---|
| **A** | the text: topic, design, script with sources | nothing paid happens before it |
| **B** | the hook (first ~5–8 s) in final quality with music and sound | it fixes the camera, look and cast for the whole film |
| **C** | the whole video | then packaging and upload |

Expect 2–4 versions at Gate A and several rounds at Gate B. That's normal, not failure. In my work the hook takes most of the notes. Once the intro is top quality, Claude knows how to continue.

### The pipeline

*Figure: The pipeline and its three gates*

**The visual step begins with Step 1: references (look targets). Without them you won't get this look.**

| step | command | leaves behind |
|---|---|---|
| setup | `/sz-setup` | tools installed, **the production engine installed and its example frame rendered**, connectors checked, `CHANNEL.md` skeleton |
| 0 niche | `/sz-niche` | 3 niche proposals, brand and design kit, character style, narrator voice, `CHANNEL.md`, `topics.md` |
| 1 story | `/sz-story` | `design.md`, `script.md` → **Gate A** → `audio/vo.wav`, `timeline.json` |
| visual | `/sz-visual` | **Step 1: references** (style anchor, design and model sheets, key frames) → episode copy of the engine, cast, camera plan, world, look frame, animatic, hook → **Gate B** → full picture |
| sound | `/sz-sound` | music plan, `events.json`, `audio/mix.wav` at −14 LUFS |
| publish | `/sz-publish` | final MP4 → **Gate C** → thumbnail, `UPLOAD.md`, upload |

### How Claude finds where you are

Claude looks at your workspace and doesn't guess. No `CHANNEL.md` means step 0. An episode folder without an approved script means step 1. A timeline without an approved hook means the visual step. For your first Short, Claude offers the three ways to start (remix, example episode, catalog; Quick start, step 4) at the start of the story step and writes your choice into the episode's `STATUS.md` as a `Path:` line; the picture step follows it. Each episode has a `STATUS.md` with one line per event ("Gate A: approved (script v3)", "Gate B: approved", "in progress: part 3"). When a session starts in the middle of an episode, Claude reads `STATUS.md` and `LESSONS.md` first. That's also how you survive running out of usage: the next session picks up exactly where the last one stopped.

### Models and effort

Claude can't see your plan or settings, so it asks and reminds you before the visual step.

| plan | visual step (building, camera, looks) | other steps |
|---|---|---|
| **Max or Ultra** (recommended) | `/model` → **Fable 5.2**, `/effort xhigh` | Fable 5.2 or Opus 5.5 at high |
| **Pro** (works, lighter result) | **Opus 5.5**, `/effort xhigh` | Opus 5.5 at high (xhigh for the script) |

Why xhigh for the visual step: building is many rounds of "still → fix → still". Lower effort saves exactly those rounds, and you can see it in the result.

`/effort ultracode` is optional for big building steps (Claude Code 2.1.203 or newer). Claude splits the work into parallel parts with a checker for each. It drains usage fast. On Pro you first turn on Dynamic workflows in `/config`.

### The ten rules that carry most of the quality

1. **The first sentence has a drawable object and a deliberate strange act.** Frame 0 shows them in a medium shot with the place visible, and the first second pushes in fast. *Why:* the swipe decision happens in the first second.
2. **The picture proves the narration.** Whatever the voice names is on screen within ±0.1 s. *Why:* a viewer who hears one thing and sees another feels lost and swipes.
3. **1–2 story actions per sentence.** A detail the twist needs stays readable on a phone for at least ~1 s. *Why:* three actions in one sentence force shots under a second, and that reads as chaos.
4. **Plant the rule of the twist as a physical object** in the first third and pay it off with the same object. The twist works with the sound off. *Why:* many viewers watch muted, and an object is remembered better than a sentence.
5. **The camera never stops and never passes through geometry.** It shows where we are and who acts. Everything important stays between 10 and 90 % of the width and outside the caption band (62–76 % of the height). *Why:* YouTube crops the sides on tall phones and the captions cover the middle-low band.
6. **Characters are drawn by the engine's rig and keep the style's construction:** flat cartoon puppets with a bold ink outline, a round white head, a flat costume body and thin black noodle limbs of fixed length that touch the world. They act on every sentence and move smoothly, never in pose snaps. Costumes, hats and hair make each character new; the construction never changes.
7. **Light makes depth, from the engine's light states.** Pick the sun by what the camera sees, use a strong key against low ambient, and measure the grade against the approved look target instead of judging by eye. **You never see a grey, unlit preview:** the first picture is a look frame in the real style.
8. **About one real sound per second:** ambience under every place, character sounds, a hit on every visible event, a downbeat on the hook's key word and the final hit on the last word.
9. **Times are word indices, never seconds.** A new voice take moves everything with it.
10. **Fix weak spots before showing.** And ask for notes actively after every round.

## 1. Setup `/sz-setup`

### Install the plugin first

You need **Claude Code**: the `claude` command in a terminal, or the Code tab of the Claude desktop app.

1. Unzip the download and move the `segment-zero-style` folder somewhere permanent (for example Documents, not Downloads).
2. In Claude Code type the first command below (drag the folder into the terminal to paste its real path), then the second, and restart Claude Code.

```
/plugin marketplace add /path/to/segment-zero-style
/plugin install segment-zero-style@segment-zero-style
```

3. That's it. The plugin is installed for every folder you open.
4. Open an empty folder for your channel and type `/sz-start`. Claude Code may show it as `segment-zero-style:sz-start`.
5. Copy `segment-zero-style_for-claude.md` into that folder. Claude consults the matching section of this guide when you're stuck or ask why, instead of loading it whole every time (that would burn usage, especially on Pro).

If `/plugin` isn't available, copy the seven folders from `segment-zero-style/plugin/skills/` into `~/.claude/skills/` (Windows: `C:\Users\<you>\.claude\skills\`) and restart. The `README.md` in the download has the same steps and how to update.

### What setup does

Goal: in one session you have a channel workspace, every tool installed and checked, the connectors tested (or a manual fallback written down), the production engine installed, and the demo shot rendered on your GPU. Typical time: 30–60 minutes, mostly downloads; the demo shot comes within 15 minutes of the engine install.

### The direction interview

Claude asks a few questions and writes the answers into `CHANNEL.md`:
1. **Where do you start?** The niche selector (recommended for a new channel), or straight to step 1 if you already have a channel.
2. **Operating system:** macOS 15 or newer, or Windows 10/11 (64-bit).
3. **Claude plan:** Pro, Max or Ultra.
4. **Budget mode:** full quality or cheaper path. Every step in the plugin names both and says what the cheaper one loses.
5. **Voice:** the ElevenLabs connector (recommended) or manual downloads.
6. **Images for references (Step 1 of the visual part):** route A, Google's Nano Banana by hand in the free Gemini app or AI Studio (default, no key); route B, the Gemini API with your own key; route C, ElevenLabs images or your own image tool.
7. **Music and sound effects:** the Epidemic Sound connector (needs your own plan), or the manual fallback (YouTube Audio Library and CC0 libraries).
8. **Auto-upload:** no (default: Claude fills everything and you drag the MP4 into YouTube Studio), or the optional API module later.

### The doctor

`doctor` is a read-only check, and the first thing setup runs. It prints OK / WARN / MISSING with the fix for each line: OS version, Node 20+, git, ffmpeg and ffprobe with the right codecs, Python 3.11+ and the workspace's Python environment, Chrome, the npm packages, Remotion, free space on the workspace disk **and on the system disk**, RAM. Claude explains every line that isn't OK in one plain sentence and runs it again until no line says MISSING. The report is saved as `qc/doctor_report.md`. Any time later, say *"check my setup"* and the doctor runs again; that report is what to attach when you email me.

The system disk matters even when your project lives on an external SSD. Renders, caches and session logs land on the system disk, and a full disk makes everything fail in strange ways.

### Installing

- **macOS 15+:** you run the Homebrew installer yourself (it asks for your password), then Claude installs the rest with your OK.
- **Windows 10/11:** the same with `winget`.
- **Project tools:** three.js pinned to one version (the engine spec is written against it), Puppeteer core to drive Chrome, Remotion for the post layer, and a Python venv with numpy, scipy, soundfile and pyloudnorm. Whisper for word timestamps is installed only if you don't transcribe through the ElevenLabs connector.

You run anything that needs your password or a sign-in. Claude gives you the exact command and waits.

### The GPU test, the engine and its first frame

Before any creative work, Claude renders a 2-second test at 1080×1920. The renderer line must name your GPU (Apple, NVIDIA, AMD or Intel), **not** a software renderer such as SwiftShader. A software renderer works but is many times slower, and you want to find that out now, not on your first real render.

Then Claude **installs the production engine** into your channel folder: the renderer with soft sun shadows, haze, sun rays, depth of field and the colour grade, 13 tested light setups, the materials, the character rig with its acting library and the 12 ready characters, camera tools, captions, four ready worlds with their props, and an example episode. It asks once before it downloads the free caption font (Montserrat, OFL), or you bring your own.

The **demo shot** comes next: Claude renders three stills of the example hook (a moonlit tunnel portal, the express entering it in steam and snow, two characters acting and a caption), runs the look check on them, then renders the whole 4.6-second shot at final quality (1–3 minutes on a recent computer) and opens it for you (`qc/demo/demo.mp4`). From that render Claude tells you what a 60-second film costs in render time on your machine. That shot is the quality bar for everything that follows. Setup ends with the connectors and a short **READY** summary: what's installed, which connectors work, and the next step.

### Connectors

You add connectors yourself. There are two routes:

- **In the Claude app or on claude.ai:** **Settings → Connectors**. Connectors added there also show up in Claude Code when you're signed in with the same account (check with `/mcp`).
- **Directly in Claude Code:** run the command below in a terminal, then type `/mcp` in Claude Code to sign in.

```
claude mcp add --transport http elevenlabs https://api.elevenlabs.io/v1/mcp
```

The connectors:
- **ElevenLabs, the full custom connector** (`https://api.elevenlabs.io/v1/mcp`): voice and transcription with word times, and images if you choose route C. The version from the connector directory covers voice and transcription, not images. Image generation may also depend on your ElevenLabs plan.
- **Images for references, route B only:** create a key in Google AI Studio, turn on billing (image output has no free tier) and add it to your own shell profile as `GEMINI_API_KEY`, never in the chat. Route A needs no key: you generate by hand in the Gemini app or AI Studio.
- **Epidemic Sound:** needs your own paid plan. For Claude Code you create a key in your Epidemic account (Account → API keys, valid one year) and set it as `EPIDEMIC_SOUND_MCP_API_KEY` in your own shell profile, never in the chat. Then run the command below. Connect (safelist) your YouTube channel in your Epidemic account before you publish, so Content ID claims clear.

```
claude mcp add -s user --transport http epidemic-sound \
  https://www.epidemicsound.com/a/mcp-service/mcp \
  --header 'Authorization: Bearer ${EPIDEMIC_SOUND_MCP_API_KEY}'
```

- **Test calls are free:** list voices, search a few tracks. Nothing paid happens during setup.

Each connector has a manual fallback, and the plugin explains it. I don't recommend the fallbacks: every file has to be downloaded and named by hand, there's no estimate step to protect your budget, and a wrong or unlicensed file reaches the video more easily.

### Your workspace

One folder per channel, not in Downloads or a cloud-synced folder, ideally on an SSD with 20 GB free. The files that matter:
- `CHANNEL.md`: your niche, narrator, look, character style, budget mode, plan and setup results.
- `LESSONS.md`: one line per lesson, newest first. This file is your real asset after a few months.
- `episodes/<slug>/`: everything for one Short, a full copy of the engine plus its own `STATUS.md`.
- `engine/` and `tools/`: the production engine and its tools (render, look check, sheets, image comparison, the references gate).
- `look_pack/`: the 31 style images.
- `qc/`: every still and sheet Claude shows you, one folder per round.
- `packs/`: reusable worlds, props and character designs.

## 2. Niche, brand and design kit `/sz-niche`

In the plugin this is **step 0**. Output: three scored niche proposals with a recommendation, your choice, a complete brand and design kit in `brand/`, a narrator voice, `CHANNEL.md` filled in and 20–30 scored topics. Typical time: one or two sessions.

### Interview and research

Claude asks what you know, which language and region you aim at, how many hours a week you have, your budget, your goal and your red lines. Then it lists 8–12 candidate niches and researches each with web search:
1. **The Shorts shelf:** the top Shorts for 3–5 phrases, their views, age, channel size and format.
2. **Autocomplete and questions:** what people actually type.
3. **Search interest over time.**
4. **Owners:** is there one strong channel with this exact format already?
5. **Story supply:** can you quickly write 5 topic lines that pass the five questions?
6. **Policy risk.**

Every candidate gets a score in the matrix from Part I, chapter 3. You get the top three, each with a pitch, 5 example topics, the scores, what makes it hard, and what the world and cast would look like. You choose.

### Brand and design kit

Built in this order, each piece shown before the next:
1. **Name:** 8–12 ideas. You check the handles and domains yourself.
2. **Tagline and format promise:** one sentence a viewer would repeat.
3. **Palette, look card, type and captions:** 2–3 saturated main colours plus a warm light colour and a cool shadow colour, the shape of light per mood (a hard sun band through a window, a lamp cone, warm windows against a blue night), a heavy free (OFL) caption font, 1–2 words, white with a thin dark outline, centred at 69 % of the height.
4. **Character cast** (below): costumes, colours, hats and hair on the style's locked construction, saved as your channel's costume file.
5. **Mark, avatar, banner, watermark, end card, thumbnail template:** drawn in code or SVG first, because that's free and editable.
6. **Signature sound:** one short sound you own or have licensed, the same file at the end of every video.
7. **Narrator** (below).
8. Optionally a first look target for your world (Part III, 3).

### Your characters: locked construction, your own costumes

The characters are part of the Segment Zero style you bought, so **the way a figure is drawn is locked**: the engine's rig draws every character as a **flat 2D cartoon puppet with a bold ink outline, living in the 3D world**, exactly like the hero below. What makes your channel yours is **who the characters are and how they dress**. Claude never invents a new figure system, never changes the head shape and never turns the puppet into a shaded 3D egg or a clay figure.

| locked (the same in every channel) | free (how each character becomes yours) |
|---|---|
| a flat cartoon puppet with a bold ink outline, like `char_01_hero` | costume colours and patterns from your palette |
| a big **round white head**, the same size for every adult | costume pieces painted on the body: collars, buttons, ties, belts, aprons, pockets, badges |
| a drawn, frontal face with bold brows, big readable expressions, blinks and talking mouths | headwear and hair: knitted caps, peaked caps, helmets, top hats, buns, curls, sideburns |
| a rounded bell, egg or barrel body with the costume painted on | body width and shape, limb lengths within adult range |
| **thin black noodle limbs** of fixed length, drawn mittens or gloves, drawn boots | mitten, glove and boot colours |
| adult proportions, one scale for everyone | facial hair (never over the mouth) and one strong trait: goggles, a scarf, a pipe, soot smears |
| figures take the scene's light and cast real shadows | |

**Make the channel distinct through its niche, its worlds, its palette, its costumes and its signature, not by changing the figure.** You can use the **12 ready characters** as they are, or start a character from one of them and change it; Claude renders your cast on a costume sheet next to the example frame and asks whether the costumes and colours fit your stories. It doesn't ask whether to change the head or the body: that's the style.

### Narrator

Claude lists 6–8 voices from the ElevenLabs voice list (free), writes one hook line from a real topic, tells you the cost of testing it in 2–3 voices, and generates after your yes. You pick one narrator, and it's the same voice in every video.

### Topics

`topics.md` gets 20–30 topics, each with the object, the strange act, the twist, the payoff object, a verified source, a score and a status. Mark 3–5 that share one world: your second and third Shorts will be much cheaper.

**Topics that fit the library.** Claude also checks the catalog of ready assets (Part III, 7). A topic that reuses a library place, its vehicles and its characters gets to a good first version much faster than one that needs a new world from zero.

## 3. Story and voice `/sz-story`

In the plugin this is **step 1**.

**The script is 90 % of the success, the visual only 10 %.** My first Short in this style, *The Jar*, is visually the worst on my channel, and it has the most views. A great picture can't save a weak story. A strong story survives a rough picture. Spend your energy here first.

### The five-question topic test (all five must be "yes")

1. **A person deliberately does something strange.** Not "lost", "heard", "found out", "a computer told him". Someone chooses to act.
2. **It fits in one sentence with an object you can draw.** That object will be in frame 0.
3. **It touches death, money, freedom, work, home or family**, not technology without a person.
4. **The twist can't be guessed from the first sentence.**
5. **The mechanism is true and can be explained with an everyday comparison.**

Story types that work: the trickster against power, the cheat caught, mocked then right, the system paradox, the escalating ranking, "if you do X". The type decides the shape, not the length.

### Design before the script

For every video Claude writes `design.md` first:
1. **Core:** the trick in one sentence, and why someone would watch it twice.
2. **Type.**
3. **Opening:** three variants of different types, one chosen with a reason.
4. **Beats → length:** each beat is new information or a new picture, and the length follows from the count. Around 60 s is my default. A sentence that adds no beat goes out.
5. **Visual world:** one hub place and a few satellites, the carrier object that travels between them, what already exists in `packs/`, what must be built, and whether it can be built (a hood that opens, a door that swings, a crowd that reacts).
6. **Shots by beat.**
7. **Ending:** the payoff and the final picture, ideally returning to frame 0 so the video loops. At most 3–5 s after the payoff word.

Plus **one camera idea for the whole film** ("the camera rides ahead of the train, looking back"). One idea the viewer learns once beats a new trick in every shot.

### Openings: shapes, not templates

| shape | invented example (shape only) |
|---|---|
| strange deliberate act | "A lighthouse keeper switched off his own light on the stormiest night of the year." |
| crime in progress | "The inspector stamped the cracked bridge 'safe', and then walked across it himself." |
| system paradox | "In this town it was illegal to close a shop on Sunday. So one baker never opened." |
| contrarian claim | "Getting fired from this factory was the luckiest thing that could happen to you." |
| promise to the viewer | "If someone ever hands you a fake coin, there's a way to tell in two seconds." |
| **don't** | a question, "Did you know", a year or "In 19xx" as the first words |

### Script rules

- Third person, present tense allowed. Only 1–4 short spoken lines in the whole script.
- **No personal names or years in the voice** unless world-famous. Use roles ("a chemist", "the guard"). Names and dates go into the description.
- **1–2 visible story actions per sentence.** Small reactions (a glance, a flash) are *events*: they belong to the picture and can come every 0.4–0.6 s.
- Concrete numbers instead of adjectives, at most about five, and each one gets an object on screen on its word.
- **Emphasis comes from sentence length, punctuation and pauses.** A short sentence after a long one hits. A full stop is a beat.
- **Two open questions** from the hook, closed one by one, the last in the last sentence.
- **Micro-hooks** in the viewer's voice ("Wait, on purpose?", "But how?") and a dry joke about every 10 s.
- **The twist is one short sentence** at roughly 60–80 % of the length, and the picture must not give it away earlier.
- **Plant and pay off physically:** the rule the trick stands on appears in the first third as an object (a map with a red X, a stamped paper, a gauge), and the twist pays it off with the same object.
- **The logic test:** "Could the other side have done the same thing?" If yes, the hook proves nothing. Make the act harder before you record anything.
- **Plain cause and effect at the end,** in words that already appeared in the story. If you have to think about what the last line means, rewrite it.

Claude runs a lint check: no year or question as the first word, a concrete noun in the first sentence, no names or years in the voice, word count at 240 words per minute, no more than two action verbs per sentence, no tags in the voice text, at most 5 s after the payoff.

### Gate A

Claude shows the five answers, the chosen opening and the two rejected ones, the numbered script with its length, the facts with sources, where the rule is planted and paid off, and the lint result. **Nothing paid happens before you approve.** Expect 2–4 versions and rewrite lines yourself: you know your audience.

### Voice

- **Plain text, no tags.** Don't use `[shouting]`, `[whispers]` or any delivery tag. In my production every tagged take failed somewhere: a shouting tag turned the narrator into a screamer, quiet tags pulled down the whole read, and a "quietly" tag swallowed the last word without the transcript check noticing. Steer the delivery with punctuation and sentence length.
- **One take of the whole script** keeps the tone consistent. Set the number of generations to 1 (the connector may default to 2, which doubles the cost).
- **Estimate first,** then generate after your yes. **Never call generate again to retry:** it charges again. Claude checks the run status instead.
- **Voice test before picture:** Claude builds the voice in film tempo with the pauses and you listen to it as a file. A rejected voice costs one retake. A rejected film costs a render too.

### Tempo and the word timeline

- About **240 words per minute** after processing. Slower (~205) only for a part that explains something hard to see.
- **Pauses** before the first word of a sentence: 0.3 s before the decisive sentence, 0.25 s before the twist, 0.2 s before the last sentence. Every other silence is capped at ~0.12 s.
- **Slow only the hook** if its picture needs more time (factor 0.82–0.92). No new take needed.
- The output is `timeline.json`: every word with its start and end. From now on **every camera key, every action and every sound is written as a word index, never as seconds.** A new take or a pickup moves the whole film with it.
- **Transcript check ≥ 0.99**, and Claude prints every differing word anyway, because a swallowed word can still score 0.998. Then the **level per sentence**: a sentence 6 dB quieter than the rest is a hidden whisper.
- **Pickups instead of retakes:** if one sentence is wrong, generate the sentence before, the wrong one and the one after, match tempo and loudness, and splice it in the silence. In my production a new ending as a pickup cost about a quarter of a full retake and left the approved hook untouched.

## 4. Visual: the core `/sz-visual`

This is the hardest step. Switch the model now: `/model` → Fable 5.2 on Max or Ultra, Opus 5.5 on Pro, and `/effort xhigh`.

**The pack ships the production engine my Shorts are made with:** the renderer and its post chain, the light setups, the materials, the character rig with its acting library and costumes, the camera tools, captions, example sets and props, and an example episode. Every step below drives that engine. Claude never rebuilds a renderer, a light setup or a character system, and never writes a "simplified" version of one.

**The visual step begins with Step 1: references (look targets). Without them you won't get this look.** References are the most important step of the whole method. Everything after them, from the characters to the light, is built and checked against them.

This chapter is the order of the work and what each step does. How to make each part good is in Part III, one chapter per topic.

### 4.1 Order of work

**Your first Short starts one of three ways, and you choose** (Quick start, step 4): a remix of the demo, an example episode (Part III, 2) or a build from the catalog. A remix or an example keeps a ready world and the ready characters re-dressed, with your story, your voice and one new prop. A catalog build follows the full order below from Step 1, and so does every Short where you build a new world.

1. **Step 1: references.** Choose how you make them, get the style anchor approved, then cast design sheets, model sheets for the hero assets, and key frames. A gate blocks the cast and the animatic until the style anchor is approved (Part III, 3).
2. **The episode copy of the engine:** every episode starts as a full copy of the engine with the example hook in it. The first render proves the copy works.
3. **Cast:** each character starts from the closest of the ready characters (12 in the pack, 75 more in the library) and is dressed to match its design sheet (Part III, 6).
4. **Camera plan in words** for the whole film, sentence by sentence, with one camera idea.
5. **World:** the hook's place built from the closest example set or catalog place and the kit, **dressed** after the key frames and the set-dressing rules (Part III, 7), with a copied light state. Then the **look frame**: your cast in your lit, dressed set, rendered in the engine, shown next to the style anchor (4.4).
6. **Animatic** of the hook (then the whole film) on the real voice, in the light state, with a camera check; then **paint-overs** of its key stills.
7. **Build** the hero assets and the hook's set against the targets, in the film's cameras.
8. **Light and grade** per shot, measured against the anchor.
9. **The hook in final quality** with acting, polish, music and sound. Sound starts here, together with the hook (chapter 5). Then **Gate B**.
10. **The rest of the film**, part by part; every new place gets its key frame first.
11. Hand over to sound (the full mix) and publish (final render, Gate C).

**Three stops, always.** Even a scene of a single shot stops three times for your notes: the look frame, the animatic, the final. Before each of them Claude reviews the preview with the owner's eye against the list of typical notes and fixes what it finds (Part III, 8).

Why this order: the references decide the look, and the camera decides more than the models do. Changing either on targets is cheap; changing it after the world is built costs final renders. One hook shot with everything in it comes before width: Gate B should come after the first day of work, not after a week.

### 4.2 Step 1: references (look targets)

References are Step 1 of the picture and the reason this method looks the way it does: key frames, cast sheets, place sheets and prop sheets, made with an image tool before anything is built, then rebuilt in 3D against them. Claude asks which route you use (by hand in the Gemini app, the Gemini API, or ElevenLabs), asks your budget first, gets the style anchor approved, and only then lets the cast and the animatic start.

**How to make them, what a good prompt looks like, the typical mistakes and how a reference becomes a 3D model: Part III, 3.**

*Figure: Step 1 in practice: a key frame and a character sheet made in route A, the targets for the build*

### 4.3 The locked character style

Every character is drawn by the engine's character rig, the same one my films use. The construction is locked; you change costumes, colours, props and faces. Start from one of the 87 ready characters (12 in the pack, 75 in the library) and dress it after your design sheet.

**The construction, the ready characters, acting and the moves with props and tools: Part III, 6.**

*Figure: The 12 ready characters of the pack, each in five views: use them as they are or dress them for your story.*

### 4.4 What it should look like now: the stage examples

The engine ships **four ready worlds** and the props that go with them: a snowy mountain line with lit tunnel portals at night, a railway depot by day, a small town square, and a sunlit kitchen with a hard sun patch on the tiles, plus a steam locomotive with its cab, a full express train and wooden goods wagons. Your first Short uses one of them; your own worlds are built **the same way**, from the same materials, weathering and painted signs, in real metres.

*Figure: Four ready worlds for your first Shorts: a night mountain line, a railway depot, a small town and a sunlit kitchen.*

**The look frame** is the first picture of your own episode you see after the references: the hook's first composition with your cast, in your lit, dressed set, rendered in the engine and put next to your style anchor. Claude says in one line what is final and what isn't yet ("cast and light are the real thing; the room's props get detailed in step 7").

*Figure: A look frame next to its style anchor*

> **The blocking preview is not the final look.** The animatic is there to agree the camera and the timing. Even though it renders in the real light and materials, it isn't the finished picture: hero models, props and light are built against your references after it. Judge the look on the references and the look frame, never on an early preview. This is exactly the stage where people give up too early.

*Figure: The same shot as an animatic (camera and timing) and as the final frame after the build and the notes*

### 4.5 The engine

You never write the engine, but it helps to know its one big idea: **every frame is a pure function of time.** The page gets a time `t` and draws exactly that frame, without remembering the frame before. That's why:
- any frame can be rendered alone (a still at 12.4 s takes a second),
- a broken range can be re-rendered and spliced in without touching the rest,
- renders can be split and run in parallel.

What's inside: the renderer (soft sun shadows, ambient occlusion, height fog and far haze, sun rays, depth of field, bloom, the colour grade), **13 tested light setups**, the materials (painted metal, brass, steel, wood, rust, glass, timber, coal…), shared weathering, painted signs and lettering, skies, steam and sparks, the camera tools, captions, the character rig with its acting library and costumes, and the example episode.

**Quality settings:** stills and previews render at normal quality; the final film at supersampling 2 with adaptive motion blur. A preview still takes seconds; Claude told you during setup what a final 60-second film costs on your machine.

### 4.6 Expressions and acting

Every character in frame acts on the words: whoever plays the verb acts, the others react, nobody is ever frozen. The acting library has the moves: walks and climbs, handovers and drinking, a blow with a tool in five phases, reactions and a crowd that reacts. **How to direct it and the notes that fix it: Part III, 6.**

### 4.7 Light and grade, with numbers

Claude copies the closest of the 13 light setups and changes only what your look target asks for, the sun first: low (21–31° above the horizon), from the side or behind the subject. Then it measures the grade against the style anchor with the look check instead of judging by eye. **The rules, the numbers and the typical light mistakes: Part III, 5.**

### 4.8 Camera

The camera decides more than the models do. In full quality a film is one continuous camera with focus on the subject of each sentence; every hard cut is listed with its reason, and the camera check and the frame check catch the rest. **The plan in words, framing, motion, focus pulls and the checks: Part III, 4.**

### 4.9 Building against the targets

- **Start from the shipped modules, never from bare boxes.** Every new place or prop is built like the example sets and the locomotive: many real parts, rounded edges, the kit's materials, weathering and painted signs, real metres.
- The loop is always: a still **in the film's camera and light** (not a studio view) → next to the target on one sheet → list the differences (shape, colour measured on the image, light, detail) → fix → a new still in a new folder.
- **Write the detail density into the brief.** Words like "simple", "background" or "few meshes" produce smooth one-colour blocks that look soulless. Nothing the camera can read is background: planks with seams, nails, rope coils, worn paint edges, a wet band at the waterline, three tones of one paint.
- Hero props are modelled part by part (panels, bolts, hinges, rubber, wood, rust). Rounded edges of about 2 cm read as worked material, and 3 cm reads as soap.
- **Scale in real metres.** If a character must fit a vehicle, scale the character, not the vehicle. Check scale on the first still with a character before you tune anything else.
- **One module per thing** (a place, a prop), each with its own small demo, so it can be rendered and checked alone.
- **Weathering as one shared layer** over all assets (dirt from the ground up, dust on upward faces) keeps a world consistent.
- **CC0 asset packs** can be a base for nature and clutter. They don't replace the hero assets.
- **Packs for reuse:** after Gate C, reusable worlds, props and character designs move to `packs/<world>/`. Pick next topics so that a Short reuses a pack and adds 2–3 new hero assets. This is why my Shorts got faster every week.

### 4.10 Set dressing: how full a place must be

An empty place is the most common reason a first version looks cheap. Every place passes the 3×3 test, has three layers, enough clusters (at least 6 indoors, 4 outdoors) and life in the back, and no bare surface fills more than about a quarter of the frame. Before building, Claude checks the catalog for a ready place. **The dressing rules, the library and building a new place: Part III, 7.**

### 4.11 Polish pass

Before you see assembled shots, Claude runs eleven checks and reports each one with enlarged character crops on the sheet:
1. Characters take the scene's light (shade, rim, cast shadow, head never brighter than the clouds).
2. Motion blur on fast things and camera moves.
3. Depth of field where it was planned, as a deliberate per-shot choice.
4. Expressions on the words, blinks, eyes following the action, listeners reacting.
5. Smooth acting: springs, no snaps.
6. Grade numbers met (Part III, 5) and subtle polish.
7. Contact shadows under vehicles and heavy props; nothing floats; feet planted.
8. The weathering layer on all assets.
9. Captions in the band, nothing important under them, only captions in the first 3 s.
10. A side-by-side board with the style anchor.
11. A phone view of the key stills.

Polish is subtle: if a frame looks "processed", back off.

### 4.12 Feedback: why it is the hardest part

Your notes decide the final quality more than any tool: my hooks took 5–8 rounds of precise notes. Before you see any preview, Claude reviews it with the owner's eye against the list of typical notes (up to 3 rounds); then it's your turn. **How to watch, how to write a note, the vocabulary and the full notes checklist: Part III, 8.**

### 4.13 Builders and models

- **One session by default.** Parallel builders are faster on the clock and burn usage fast: in my production four at once emptied a 5-hour window in about 45 minutes. At most 2–3 builders at once on Max, 1 on Pro.
- **A brief per module under ~3 KB**, naming the only files the builder may touch, the size in metres, the targets, the detail density, the cameras to check, and "at most two still rounds".
- **Runnable first, pretty second:** a builder saves a working module before it iterates, so an interrupted session still leaves something usable.

### 4.14 Checks Claude runs before you see anything

| when | check | catches |
|---|---|---|
| before anything is shown | look check, plus a sheet next to the anchor | a flat, grey or off-style still: brightness, highlights, saturation, local contrast, head size, outline |
| before the cast and any animatic | the gate | the cast or animatic started before the style anchor was approved |
| every look frame and hook key still | set density | a bare wall, floor or ceiling in the 3×3 test; fewer than 6 clusters indoors or 4 outdoors; no foreground, nobody at work |
| before anything is shown (1.2) | review with the owner's eye | every line of the notes checklist that applies, up to 3 fix rounds (Part III, 8) |
| every new film (1.2) | frame check (`framecheck.mjs`) | the doer of a word outside 10–90 % of the width, seen from behind, a head over ~18 % of the height, a face in the caption band; a hand off its handle, a tool off its target, sliding feet |
| every animatic | camera check (`--camcheck`) | a camera standing still, a weak first-second push-in, passing through geometry, an unlisted cut, frames without focus, turns over ~60°/s, a camera closer than 1 m to a character |
| every animatic | framing | key subjects outside 10–90 % of the width, faces or props in the caption band |
| every built part | camera clearance | a camera inside a house, a tree or behind a pillar once the real world is built |
| every new set or prop, every camera that looks up, along a wall or into a gap | see-through (`--holes`) | open geometry: a missing underside, a part turned inside out, a slot into a hollow rock or wall, the world ending in view (it's fixed in the model, never by moving the camera) |
| every acted shot | motion strip | frozen characters, pose jumps, sliding feet |
| every key still | grade | numbers outside the targets (Part III, 5) |
| variant boards | image difference | two "variants" that are secretly identical |
| after Gate B | hook lock | the approved hook changed by a later fix |
| each finished part | independent checker | anything above, seen by a second pair of eyes |
| before Gate C | mute test | a twist you only understand with the sound on |

### 4.15 Gate B

You see the hook in final quality with music and sound, a 6 frames-per-second strip of it, and sheets of every new asset and place. This is where you set the camera, the look and the cast for the whole film. Take your time here.

*Figure: A 6 fps strip of a hook: how Claude shows you a whole shot on one sheet before Gate B*

## 5. Sound `/sz-sound`

*Figure: A locomotive the viewer sees must also be heard*

Claude builds the sound in four layers (the voice, music cut to the story, effects on the picture events, ambience under every place) from an events list it reads from your film, and mixes to fixed targets. Sound starts with the hook, before Gate B. The pack ships no sound pack: where the sounds come from, music sync, effects, the mix targets and your signature sound are in **Part IV, 1**.

## 6. Publish `/sz-publish`

The final render and its checks, Gate C (the mute test), the post layer and thumbnail, the title, description and tags, the upload and the first 48 hours. Claude fills every field in `UPLOAD.md`; you upload and stay in control. Everything in detail: **Part IV, 2**. When something breaks on the way: **Part IV, 3**.

# Part III. What makes these Shorts work

Part II tells you *what* to do at each step. This part tells you **how to make it good**. Each chapter is one thing that separates a flat first version from a finished Short, with the rules Claude follows, the words to use in your notes, and the checks that catch it.

Read it once before your first Short (the main video, Step 3 on your Gumroad page, shows the same things side by side), then keep it open while you review your previews. Every chapter ends with **Type this:** a prompt you can paste as it is.

> **Video:** *What makes these Shorts work* → The process in 60 seconds (0:00)

**Our first versions look rough too, every time.** The published Corkscrew Short took 12 rounds of notes over 3 days. The quality comes from the rounds, and from knowing what to ask for in each one.

## 1. What a good shot is

> **Video:** *What makes these Shorts work* → Worlds and light (5:33) · Every sentence, shown (7:10)

Freeze any frame of my Shorts and you'll find the same seven things. A first version usually misses three or four of them. That's the whole difference between "a test scene" and "a film".

### The anatomy of a finished frame

1. **Three layers of depth.** Something close to the lens and soft (a lamp, the edge of a crate, a branch, a doorframe), the action in the middle, and the place going far into the distance. Without the close layer a frame looks like a stage; without the far one it looks like a box.
2. **Light from the side or from behind.** A low sun from the side or behind the subject gives every shape a lit side and a shaded side, long shadows toward the camera and a rim on the characters. A sun behind the camera makes everything flat.
3. **Haze between near and far.** The far plane is lighter, bluer and softer than the near one. That's what makes distance read on a small screen.
4. **Colour with a job.** A saturated but not loud palette, warm lights against cool shade, and the subject in the warmest or brightest spot. A day sky with big white clouds.
5. **A character you can read on a phone.** Full figures when two or three people act, a medium shot with the place when one does. The face is big enough to see the expression, and it's acting the sentence, not standing next to it.
6. **A dressed, lived-in place.** Every surface the camera sees carries something: shelves, tools, signs, cables, plants, people at work in the back. A bare wall or an empty floor reads as a test scene however good the light is.
7. **Focus on the subject.** Only the subject of the sentence is sharp, the foreground and the far plane are soft, and the focus moves to the next subject on its word.

*Figure: A finished frame from the look pack: three layers, light from the side, haze, colour, a readable character, a dressed place and focus*

### Ten rules for every shot

1. **Show where we are and who does what.** No frame without a readable place.
2. **The picture proves the sentence.** Whatever the voice names is on screen on its word (chapter 2).
3. **1–2 story actions per sentence.** A detail the twist needs stays readable for at least about a second.
4. **One continuous camera that never stands still** (chapter 4).
5. **Everything important between 10 and 90 % of the width** and outside the caption band (62–76 % of the height).
6. **A head is at most about 18 % of the frame height**, except in the first second and in a detail that carries the point.
7. **The payoff hero fills at least a quarter of the frame height.**
8. **No single surface fills more than about a quarter of the frame**: a wall, a sand field, a pyramid face, the sea. Break it with objects, shadows and life.
9. **Every character on screen acts or reacts.** Nobody waits for their turn.
10. **Judge the look on stills and the look frame,** never on an early animatic.

### First version and final

These are the misses I see most in first versions, ours and buyers' alike, and the note that fixes each:

| first version | what's missing | the note |
|---|---|---|
| a bare stage and a plain sky | dressing, clouds | "sparse: dress every cell of the 3×3 grid, big clouds in the sky" |
| everything evenly lit and flat | side or back light | "flat: put the sun low, from the side or behind the subject" |
| the hero tiny at the end | payoff framing | "the hero is too small at the end: at least a quarter of the frame height" |
| everything equally sharp | focus | "add a focus column: sharp on [subject], pull to [object] on its word" |
| the hammer swings past the nail | contact | "the hammer never touches the spike: tool hits thing, thing answers, others react" |
| the voice says "a piano", no piano | the picture proving the voice | "on 'piano' the piano must be in frame" |

**Two real fixes from The Corkscrew.** On the payoff the hero was 7 % of the frame height, a dot. The note was *"after 'longer', zoom in on him like going from a 70 to a 200 mm lens, a medium shot"*, and he ended at 30 %. Earlier, a whole version looked "like an animatic": the sun was barely stronger than the fill light. A lower sun (31°), a stronger key and less fill gave long shadows and depth, with no change to any model.

**Type this:**

> Check this still against the seven parts of a finished frame: three layers, light from the side or behind, haze, colour, a readable character, a dressed place, focus on the subject. List what's missing and fix it before you show me the next version.

## 2. Writing scenes

> **Video:** *What makes these Shorts work* → Every sentence, shown (7:10) · Breakdown 1 · The Hedgehog → Script (0:20)

The script decides 90 % of a Short (Part II, 3). This chapter is about the step after it: turning each sentence into a scene Claude can build well. Claude writes this plan with you in `/sz-visual`, but the better you understand it, the better your notes on it are.

### One sentence, one picture

Read every sentence of your script and ask: **what in this frame proves it?** If nothing does, change the picture or change the sentence.

- The voice says "a piano": the piano is in frame on the word.
- "The busiest crossing in town": the traffic is visible, not just a street.
- "The tallest tower": the camera pulls back from up high, with something small for scale.
- "His train comes out right above itself": we show exactly that, from where it can be seen.

**The first sentence matters most.** Its promise is on screen in the first seconds: the hero and the object of the first sentence in frame 0. **The last frame shows the hero next to the thing the twist is about.**

**After the payoff, stop.** At most 3–5 s after the payoff word. One of my Shorts lost viewers at 0:47 when an abstract explanation ("here's the irony") followed a story that was already closed.

**Plant the rule as an object** in the first third and pay it off with the same object at the twist. Then watch that stretch with the sound off: the explanation must read from the picture alone.

### What a scene needs before anything is built

Claude writes one row per sentence in the camera plan. For each one you should be able to read:

| part | example |
|---|---|
| **words** | sentence 3, words 21–34 |
| **where** | the harbour by day, the jetty in front of the lighthouse |
| **who, and how big** | the keeper, full figure, about a third of the frame height |
| **what they do, on which word** | on "every" he points at the boats |
| **the prop** | the logbook in his left hand |
| **how the thing answers** | the boats' lamps come on one by one |
| **who reacts** | his assistant looks up from the rope |
| **camera** | starts medium, pulls back and up on "every" until all twelve boats are in frame |
| **focus** | sharp on the keeper, pulls to the boats on "every" |
| **the feeling** | pride, a little smug |
| **sound** | a lamp click per boat |

A scene missing the prop, the answer or the reaction is the most common reason the acting comes out stiff later (chapter 6).

**Write to what the models can do.** If the hood must open, the door must swing or the crowd must react, say so in the scene, so the model is built that way. An animatic written on placeholder boxes broke in one of my films once the real models arrived, because the real car couldn't do what the box did.

### Good and bad scene descriptions

| bad | why it fails | good |
|---|---|---|
| "He fixes the rail." | no tool, no contact, no answer | "On 'hammer' the foreman swings the spike maul; the maul hits the spike, sparks, the spike sinks; the two workers flinch and cheer." |
| "The town is busy." | nothing to draw | "Carts, a tram and a crowd cross the square; a policeman waves the tram through; pigeons scatter." |
| "Show that it was dangerous." | a feeling, not a picture | "The bridge sways; a plank falls and splashes far below; the hero grips the rail with both hands." |
| "Explain how the loop works." | a lecture | "The camera rises above the mountain: the track drawn in the snow makes a full circle and crosses itself; the train appears right above its own last car." |

### Beats, events and timing

- **A beat** is new information or a new picture. Each beat gets its own scene row. A sentence that adds no beat goes out of the script.
- **Events** are the small things inside a beat: a glance, a flash, a door closing. They belong to the picture and can come every 0.4–0.6 s.
- **Everything is timed to a word,** never to seconds: the plan says "on 'gone'", the code uses the word's index in `timeline.json`. A new voice take moves the whole scene with it.
- **A move starts about 0.1 s before its word,** so it lands on the word.

### Scenes that fit what you have

The library has about 100 ready places, props and vehicles (chapter 7). When you plan scenes, ask Claude which catalog assets fit each beat. A beat set in a ready place looks finished from the first still; a new place costs references and a build. Many of my best Shorts use one hub place and two or three satellites.

**Start from an example episode.** The pack has two short finished films, picture only, built to every rule in this Part:

- **`golden-spike`** (17 s): in 1869 the boss swings at the last spike of the railway and misses. It shows a blow with a tool in five phases, everyone in frame and a crowd reacting, a character stepping into a stance, a low sun, and one continuous camera with focus.
- **`town-square`** (12.5 s): a jammed crossing loses its traffic lights and turns into a flowing square. It shows a library place with library vehicles in living traffic, a crane move over a before/after change, a change of light hidden in a flash, and a mayor acting on the words.

Tell Claude **"Start a new episode from the golden-spike example."** (It runs `node tools/new-episode.mjs my-film --example golden-spike`; `--list-examples` shows both.) Open its plan next to yours: it is a full scene and camera plan written the way this chapter describes. Render it once, then change one thing at a time: the place, the costumes, the words. It's the fastest way to see what a finished plan looks like before you write your own, and one of the three ways to start your first Short (Quick start, step 4).

**Type this:**

> For each sentence of my script, tell me what in the frame proves it, and on which word. Write the scene row: where, who and how big, what they do on which word, the prop, how the thing answers, who reacts, camera, focus, feeling, sound. If nothing proves a sentence, propose a change to the picture or to the sentence.

## 3. References: the secret step

> **Video:** Breakdown 1 · The Hedgehog → References (0:54)

I keep this step out of all my public material. Not using reference images was one of my biggest early mistakes. **References are Step 1 of the picture, and without them you won't get this look.**

**The idea:** before Claude builds anything, you generate **target images** of what each shot, character and place should look like. Claude then builds the world and the characters in code **against those targets**, puts its own still next to the target, lists the differences and fixes them. The images are never used as footage. They're the brief.

*Figure: Look targets for one Short: key frames generated as the brief, never used as footage*

### The four kinds of references

1. **The style anchor** (before anything is built): 3–4 key frames of the hook's first composition, with the best-fitting pack images attached. You pick one. It's the target in every later comparison and a reference in every later prompt, and it doesn't change during the film.
2. **The cast sheet:** each character in front and 3/4 view, full figure, drawn like `char_01_hero` (a flat puppet with an ink outline, a round white head, thin black limbs). The rig's character is then dressed to match it (chapter 6).
3. **The place sheet:** a floor plan, a cross-section, a kit of parts, and a **dressing sheet** with the objects on each wall, the floor and the ceiling (chapter 7).
4. **The prop sheet:** one hero asset per sheet in four orthographic views plus details (a wheel, a lock, the inside). Claude models much better from these than from a key frame, because it doesn't have to guess the back and sides.

Then, during the film: **key frames** (frame 0, the key beat, the twist, the final frame, and one per new place) and **paint-overs** after the animatic: your animatic still with the anchor, and *"same camera and composition, change only the quality: models, materials, light, ground, depth, sky."* Paint-overs are the cheapest and strongest targets, because you approve the direction before anything is modelled.

**The look pack.** The plugin ships 31 style images: finished film stills, character sheets, key frames, worlds, light moods and model sheets. For every episode Claude picks 3–6 that fit the story's places and mood and attaches them to every prompt as **style references**. They're references only: never footage, and never their exact places or characters.

*Figure: From the look pack: a character model sheet, a cast lineup on the same construction, one place in six light moods, a vehicle model sheet*

### Three ways to make them

| route | how it works | cost (checked 2026-11-29) |
|---|---|---|
| **A: by hand in Nano Banana** (default) | Claude writes one ready-to-paste prompt per image and names the pack images to attach. You generate in Google's **Gemini app** or **AI Studio**, download "full size" and drop the files into the episode's `refs/` folder. No key needed. | Gemini app: free with usage limits; AI Studio: a modest free quota |
| **B: Gemini API, automatic** | You create a key in AI Studio, turn on billing and put the key in your own shell profile as `GEMINI_API_KEY`, never in the chat. Claude generates each image itself. The only fully automatic route: Claude recommends it if you plan more than one video. | Nano Banana 2.1 about $0.034 per 1K image, $0.050 per 2K; Claude estimates the total first |
| **C: ElevenLabs images or your own tool** | Same prompts and checks as A. **The ElevenLabs connector can't open files on your computer,** so once per channel you drag 4 style images into ElevenLabs (2 minutes; Claude shows you how with a picture), and Claude reuses them in every episode. Can't upload? There's an official path without it: a character sheet made from words, approved against the style's hero, then attached to every later image. | that tool's price; estimate first |

**Budget first.** Before the first estimate of a video, Claude asks for your budget in credits or dollars and plans the references to fit it: image size, references per image, which rounds.

Without any image tool, the pack images become your anchors and key frames, and paint-overs are skipped. It works, but places and props are less faithful to the look and the hook needs more rounds of notes. Claude never picks that silently.

### What a prompt looks like

Claude gives it to you ready to paste, plus the list of files to attach. Every prompt carries the house style: a saturated sky with big white clouds, densely dressed places, no large bare surfaces.

```
Vertical 9:16 frame from a stylised 3D animated short. Scene: <place, era, time of day> — <who does what>.
Characters: FLAT 2D cartoon puppets with a bold ink outline, large round WHITE heads, simple drawn faces,
flat costume bodies, THIN BLACK NOODLE ARMS AND LEGS (no fabric sleeves), drawn mittens and boots.
Not 3D-shaded, not clay. Draw them like the attached char_01_hero.
Camera: medium shot, the character about a third of the frame height, the place clearly visible.
Look: rich stylised 3D world, a lived-in place densely dressed with period objects in clusters
(no bare walls, no empty floor, someone at work in the background), real materials,
low warm sun from the side, long shadows, light haze, saturated colours,
a saturated sky with big white clouds, no large bare surfaces.
Match the style, light and materials of the attached images, NOT their places or characters.
No text, no captions, no logos, no watermark.
```

### Typical mistakes, and what Claude does about them

Claude checks every image before it becomes a target and asks for a new one when it's off:

| the image shows | why it's a problem | what happens |
|---|---|---|
| fabric sleeves and trouser tubes instead of thin black limbs | the rig can't match it; the cast drifts from the style | a new image with `char_01_hero` attached first |
| a shaded 3D egg or clay figure, a square head | not the style | rejected |
| text, captions, a logo, a watermark | the generator copies them into everything | a new image; never feed a frame with captions, even blurred |
| a bare room or a plain sky | the build copies the emptiness | "densely dressed, big clouds" in the prompt again |
| two of the same character, wrong part counts | the build copies the mistake | an "ignore X" note in `refs/REVIEW.md` for the builders |
| something important in the caption band | captions will cover it | re-framed |
| cute big-nosed "chibi" kids | the generator's default for children | per character: "flat 2D puppet, NOT a chibi, no nose, no ears, two small solid black oval eyes" |
| a sentence of the voice painted into the sky | the prompt quoted the script | describe the picture, never paste a script line into a prompt |
| a shape the story can't use (a loop drawn outside a mountain instead of inside) | the generator doesn't know the mechanism | fine: **the picture decides the look, the code decides the shape** |

Two more habits: Claude sends each sheet as soon as it's ready, so you can stop a wrong direction early; and if two rounds of tweaks don't fix something, the technique is wrong, not the details (a mountain built from blocks kept looking like a castle until it was rebuilt as terraced ground).

**Prompt hygiene:** every prompt with characters says they take the scene's light (warm rim, cool shade, a real shadow). When you want a different style, generate **one** test image and compare it with the current one before redoing a set. Cost first: Claude tells you count × price before every batch and never re-runs a call to "retry".

**Real photos and drawings** for anything real (a machine, a building, a uniform): museum collections, archives, Wikimedia Commons. A side drawing gives exact sizes and part positions. They stay in `refs/real/` as modelling references and are never shown in the video.

### From reference to 3D

The loop is always the same: a still **in the film's camera and light** → next to the target on one sheet → a list of the differences (shape, colour measured on the image, light, detail) → a fix → a new still. You see the sheet, so you can tell Claude which difference matters most.

*Figure: One hero asset from target to film: the look target, the model Claude built in code against it (before light and grade), and the final frame*

**The gate:** a small check blocks the cast and the animatic until the episode's `STATUS.md` names the route and an approved style anchor and the review file exists.

**Type this:**

> Start Step 1: references. Ask me my budget first, then give me 3 style anchor prompts for the hook's first composition with the pack images to attach. After I pick one, make the cast sheets, the place sheet with a dressing sheet, and a prop sheet for each hero asset.

## 4. Camera and focus

> **Video:** *What makes these Shorts work* → Camera (1:08) · Focus (3:10)

My first note on a new Short is usually about the camera. You guide the camera: Claude can't read your mind about it. The good news is that the camera is written in words before anything is built, and words are cheap to change.

### One continuous camera

**In my Shorts the camera never cuts.** The film is one flowing camera, like a calm drone flight: shots blend with eased moves, every hold drifts slowly, and the camera never fully stops. In 1.2 this is the default for every film, not only the hook.

- **When the place has to change, hide it:** a tilt into the sky, a burst of steam, the dark inside of a tunnel or a doorway.
- **A hard cut needs a reason**, written down: in the camera plan (`Cuts:` under the table) and in the film's code (`cuts: [{ t, why }]`), for example *"Cut at sentence 5, 'Meanwhile': the story jumps 300 km to the harbour; no move can carry it."* Without a reason, there's no cut.
- **The cheaper path** is clean cuts: a cut on every sentence or clause (about 1.5–2.5 s per shot), one slow push-in inside each shot, no dissolves, whip pans or lens wipes. You lose the flow, but cuts are easier to build and fix. Ask for it by name if you want it.

### One camera idea

Decide one idea for the whole film: *"the camera rides ahead of the train, looking back"*, or *"every scene starts wide on the map table and drops into the place"*. The viewer learns it once and then knows where to look. A new trick in every shot reads as chaos, even when each shot is pretty.

**Every move has a reason:** it reveals something or follows an action. A move without an event is worse than a calm shot.

### The plan in words

One row per sentence (chapter 2 shows the full row). The camera part says: **start framing → move → end framing**, the speed character (a fast start and a long soft finish), what the move reveals, and on which word it lands.

| bad | why it fails | good |
|---|---|---|
| "Cinematic shot of the harbour, dynamic camera." | no subject, word or size; "dynamic" becomes random orbits | "Medium shot, the keeper at a third of the frame height on the jetty, lighthouse behind left. On 'every' pull back and up like a drone until all twelve boats are in frame; the keeper stays visible for scale." |
| "Zoom in on the letter." | no target size, no hold | "On 'letter' fly in over ~2 s, fast start, long soft finish, to the letter on the desk, readable on a phone (30–40 % of the frame height, above the caption band); hold 0.5 s with a slow push." |
| "Close-up of his face for emotion." | hides where we are and who reacts | "Medium two-shot, both full figures inside 10–90 % of the width; on 'never' the guard turns to the hero; the camera arcs 5° toward the guard." |
| "Fast camera to make it exciting." | speed without an event reads as chaos | "Speed only where something arrives: the fly-in lands on the key noun, then a slow drift." |

### The hook: frame 0 and the first second

- **Frame 0** is the hero and the object of the first sentence in a **medium shot with the place visible**: not a wide view where nothing happens yet, and not a macro.
- **In the first second the camera pushes in** so the subject grows at least 1.15×. The check measures it.
- The picture proves every claim of the first sentence, and only captions are on screen in the first 3 s.

### Framing

- **Show where we are and who does what.** With 2–3 characters, full figures. With one, a medium shot with the environment.
- **A head is at most about 18 % of the frame height**, except in the first second and in a detail that carries the point.
- **Whoever plays the verb is in frame,** facing the camera or three-quarter, never filmed from behind or cut by the edge.
- **Use the full height of the frame.** A low camera (0.6–1.2 m), a foreground at the bottom below the captions (a tool on the ground, a rail, a spike), the action in the middle and the goal at the top. A camera at eye height over flat ground leaves the bottom 35–40 % of the frame as bare ground.
- **Hero props are bigger than life:** 1.3–1.5× their real size, so they read on a phone. A real 12 cm hammer head disappears; the engine's hero hammer is built for this.
- **Build depth along one line:** something close, the action in the middle, and where the story goes, far away.
- **10–90 % of the width:** YouTube crops the sides of Shorts on tall phones.
- **Nothing important in the caption band** (62–76 % of the height).
- **The payoff reads on a phone.** The key text or prop of the payoff (a headline, a sign, a label, the object of the twist) has lettering at least about 3 % of the frame height. If it's smaller, the camera comes closer or the prop turns toward the camera.
- **The payoff hero fills at least a quarter of the frame height.**
- A detail the twist needs fills 24–60 % of the frame height for at least about a second.
- Machines from the front-side, never head-on: a long nose pointing at the lens shrinks to a dot.

*Figure: The safe zones of a 9:16 frame*

### Motion

- **The camera never stands still.** Every hold drifts with a slow push or pull of about 3–5 % per second.
- **Never through geometry.** Claude checks the path between camera keys and adds a waypoint around anything in the way.
- **Fly-ins** take about 2 s: a fast start and a long soft finish.
- **Pull-backs for size and quantity claims,** drone-like, with a small known object for scale.
- **Fast moves need holds:** a moment that must be read gets 0.3–0.5 s of near-stillness, or the motion blur turns it into a smear.
- **Plan the route by the length of the sentences,** not the map. A flight across 220 m in 1.6 s can't be read; show places one after another, or pull far things in with the lens.
- **Calm means measurable:** the camera stays at least 1 m from the nearest surface (3 m in a fast flight) and turns at most about 60° per second (the camera check warns above that). On The Corkscrew, one round of notes took the fastest turn from 166° to 66° per second, the frames closer than 1 m to a surface from 212 to 3, and the frames inside geometry from 4 to 0.
- **Never static on screen.** A slow camera far from its subject still reads as a locked-off wide. In every 1.5 s the frame must change visibly: the subject moves at least about 3 % of the frame, or the camera's distance to it changes by 5 % or more. Push in, arc a little, rise with the action.
- **On an impact,** the camera move lands about 0.2 s before the hit, then a 2-frame shake of about 1.2 cm. The focus sits on the contact point at the hit and pulls to the reacting face within 0.3–0.5 s.
- **Hiding a jump:** a burst of light steam across the whole frame, a tilt into the sky or the dark of a tunnel carries the camera to a new place without a cut. The engine has three ready ones (`kit/transitions.js`, new in 1.2): a dip to dark, a flash on the point of an object, and a binocular ring, the view through a spyglass. Each lasts 0.4–0.8 s and sits between two words, never on the key noun. If the camera jumps to another place under the flash or the dip, the camera check still counts it as a cut: Claude lists it in the film's `cuts: [{ t, why: 'place change under the flash' }]`, or the check reports an unlisted cut and fails.

### Focus: who is sharp, and when it moves

In a first version everything is equally sharp, so the eye doesn't know where to go, and it looks like a game engine instead of a film. **In 1.2 every film shot has depth of field by default,** planned per sentence:

- **The focus column** in the camera plan says what is sharp on each sentence (the subject the words are about) and the word that pulls the focus to the next subject: *hero → the lever on "lever" → the train front on "express"*.
- **The pull starts on the word** and takes 0.4–0.8 s. Before the word it reads as the camera guessing; after it, as late.
- **Three strengths:** `full` (the default), `wide` for establishing shots and big landscapes, so the place still reads, and `close` for medium-close shots and details. More blur than that turns the world into a miniature.
- **A soft foreground** sells depth most: a lamp, a crate edge, a branch, a doorframe close to the lens.
- **No focus only on purpose,** with the reason written down (`noDof`), for example a map insert where everything must read.
- Under the hood, Claude uses the engine's `focusTrack` helper; you never need to touch it.

Before anything is animated, Claude shows you the plan with **three stills that already have focus and a soft foreground**.

### The camera check

`render.mjs --camcheck` runs on every animatic and on the final. It finds:
- a camera standing still, and moves too fast to read;
- a weak push-in in the first second;
- **any cut that isn't listed** with its reason;
- **frames without focus** that aren't listed under `noDof` (it samples every 0.2 s).
- the turn speed in degrees per second (it warns above about 60°/s), stretches where the frame barely changes (Claude fixes these before the final, Part III, 8), and any moment the camera comes closer than 1 m to a character.

Old episodes are only reported, never failed.

**The frame check** (`tools/framecheck.mjs`, new in 1.2) needs no render. For every word it checks that whoever plays the verb is inside 10–90 % of the width, faces the camera, has a head of at most about 18 % of the frame height and stays out of the caption band. At 60 frames per second it also measures contact: a hand at most 1 cm from the handle it holds, a tool at most 5 mm from what it hits, and feet that don't slide. Every new film from 1.2 gives it what it needs.

`tools/grid.mjs` draws the 10–90 % lines, the caption band, the 3×3 grid and the quarter-height bar on a still, so you can see the framing rules instead of guessing.

### Endings

The final picture mirrors frame 0 and shows who won. The picture continues about 1.35 s after the last word under the end card, or loops smoothly back into frame 0.

### Notes for the camera

| you see | the note |
|---|---|
| a cut you didn't ask for | "one continuous take here; hide the change of place in [steam / the sky / a doorway]" |
| the camera stands still | "the camera stands still in shot 2: keep a slow drift" |
| it flies around without reason | "chaotic: one motivated move to [object] on [word], then a calm push" |
| a smear on a fast move | "it's too fast to read: brake before [target] and hold 0.4 s" |
| too close, you don't know where you are | "too close: wider, full figures, show [the place]" |
| everything sharp | "add focus: sharp on [subject], pull to [object] on '[word]'" |
| the opening is wide and empty | "frame 0: [hero] and [object] in a medium shot, push in fast in the first second" |

**Type this:**

> Plan the camera sentence by sentence: one continuous take, no cuts; hide every change of place in a neutral frame. Frame 0: [the hero] and [the object of the first sentence] in a medium shot with the place visible, pushing in at least 1.15× in the first second. Heads at most about 18 % of the frame height, everything important inside 10–90 % of the width, nothing in the caption band, the payoff hero at least a quarter of the height. The camera never stands still. Add a focus column: who is sharp in every sentence, and when the focus pulls to the key object on its word. Show me three stills with focus, then run the camera check.

## 5. Light and grade

> **Video:** *What makes these Shorts work* → Worlds and light (5:33)

A frame with the sun behind the camera looks flat however good the models are, and a milky, low-contrast frame looks cheap. Most of the "it looks like a draft" notes I've ever given were about light. The fix is almost never "more contrast". It's where the sun is.

### Start from a tested light setup

The engine ships **13 light setups** from my films: a depot morning with low warm sun, a clear summer day, overcast autumn, drizzle, a sunlit kitchen interior, several hill moods up to golden hour, a moonlit night with warm lamps and blue haze, dawn, a cobalt winter day, and a studio for asset sheets. Each holds production numbers for the sun, the sky light, fog, shadows, the light on the characters and the post look. In 1.2 the **sky library** adds 42 named skies (desert, city, winter, sea, polder, hills…), each paired with its light.

**For a new place Claude copies the closest setup** and changes only what your look target asks for, sun side and height first. It never writes a light setup from scratch.

| your scene | start from |
|---|---|
| a yard, a street, a station by day | the depot morning (low warm sun from the side) |
| open landscape, summer | the summer day or a hill mood |
| a sad or tense day | overcast or drizzle |
| a room with a window | the sunlit interior |
| a lamp-lit night, a tunnel, a harbour at night | the moonlit night |
| the end of a story, a reward | golden hour or dawn |
| snow | the winter day |

### The rules that fix most of it

- **Choose the sun by what the camera sees, not by the clock.** Start low (21–31° above the horizon, never above about 40°) from the side or behind the subject. Every shape gets a lit side and a shaded side, the shadows run toward the camera and the characters get a rim. One place may use a different sun per camera: nobody notices a 35° change between shots, everyone notices a flat frame.
- **A strong key against low ambient** makes depth. A blue sky turns shadows on pale ground deep blue, so add a warm bounce and lower the sky light.
- **Haze in layers:** faint near the camera, blue air in the middle, fog toward the horizon that thins with height. Keep the first 40 m or so clear, or the whole frame gets a veil.
- **Interiors:** low ambient, a strong shaped key (the sun through a window as a hard patch, a lamp cone), lamps with real falloff, a cool fill from the other side. The floor and walls decide how bright a room feels more than the lamps do.
- **Night:** light the subject from the camera side with a warm key, keep the sky and water darker and cooler, with one bright band for silhouettes. Keep a dark stretch shorter than about 0.5 s.
- **The largest surface sets the exposure.** A bright lawn, sand or snow pulls the whole picture up; darken it instead of darkening everything.
- **The tone curve's contrast stays at or below 1.0.** Depth comes from the light ratio and darker large surfaces, never from cranking contrast.

### Measure instead of guessing

Claude grades to numbers measured on the frame, and checks the grade against your look frame with a tool (`lookcheck.mjs`), not by eye:

| measure (0–1 scale) | starting range |
|---|---|
| median brightness (luma) | 0.40–0.50 |
| black point (1st percentile) | ≤ about 0.06 |
| bright end (95th percentile) | 0.80–0.88 |
| clipped pixels (luma ≥ 0.98) | ≤ 2 % |
| saturation (HSV) | 0.45–0.65 |
| highlights in exteriors (99th percentile) | ≥ 0.95 |
| local contrast | at least the target's value; exteriors about 0.036 |

These are starting ranges from my production. **Your channel's approved look target wins:** if its numbers differ, Claude matches the target and writes its values into `CHANNEL.md`.

**Light first, grade second.** The grade (a little clarity, a soft glow, halation, cool shadows and warm lights) is subtle. Strong values look like an HDR filter and turn a red car salmon pink.

### Typical light mistakes

| you see | the cause | the note |
|---|---|---|
| everything evenly lit, no shadows to speak of | the sun behind the camera | "flat: sun low from the side or behind [subject]" |
| a beige or milky veil over everything | haze too close, sky burnt, sun on the view axis | "milky: clear the first 40 m, cool blue far haze, sun off the view axis" |
| whites burnt, colours harsh | contrast pushed instead of light | "too harsh: contrast curve back to 1, darken the big surfaces" |
| a dark machine against the sun is a black blob | backlight with no fill | "the engine is black: soft fill from the front, no new shadows" |
| a white head in a sunbeam loses its face | bloom on the head | "his face burns out in the beam: less glow on the heads" |
| a tunnel or room flooded orange | lamps too strong, warm everywhere | "too orange: weaker lamps with falloff, cool fill" |
| blue shadows on pale paving | blue sky light, no bounce | "shadows too blue: warm bounce, less sky light" |

When you want a different mood in words, Claude shows **variant boards** (A / B / C next to the approved target) and checks numerically that the variants really differ before showing them.

**Type this:**

> Pick the light setup closest to my look target and change only the sun: low, from the side or behind the subject. Strong key, low ambient, haze in layers with the first 40 m clear. Check the grade numbers and compare it with my look frame using lookcheck before you show me anything.

## 6. Characters and acting

> **Video:** *What makes these Shorts work* → Characters that act (4:09) · Breakdown 1 · The Hedgehog → Intro animation (2:27)

In a first version, characters stand next to the action. In mine they *do* the action. That's the difference you feel without being able to name it.

*Figure: char_01_hero from the look pack: the figure every character is drawn like*

### The locked construction

Every character is drawn by **the engine's character rig**, the same one my films use. A 3D skeleton lives in the world (arms and legs of fixed length, planted feet, a head that turns), and every frame it is redrawn as a **flat 2D cartoon puppet with a bold ink outline**, from the camera and the sun. That's why the characters look hand-drawn and still stand on the floor, grip rails, cast real shadows and take the scene's light.

**Locked:** a big round white head with a drawn frontal face, a flat bell, egg or barrel body with the costume painted on, thin black noodle limbs, drawn mittens or gloves and boots, adult proportions. Never a shaded 3D egg or capsule figure, a clay figure, a square head or tube limbs.

**Free:** everything that makes a character a person: costume colours and pieces, headwear, hair, facial hair, body width, gloves and boots, and **one strong trait** (a red scarf, a huge moustache, a crooked hat), never on the face where a hat or beard would hide it.

### 87 ready characters

The pack has **12 ready characters** (a builder, an old driver, a fireman, an engineer, a showman, a tycoon, a stoker, a mayor, an aviator, a nurse, a captain and a guard) and, new in 1.2, **75 more**: 37 military and naval (tank crews, officers, admirals, airmen, winter soldiers, fortress guards) and civilians (town people, press, office, railway, a cook, workers). A **crowd helper** forms columns, lines and groups that march, stand to attention or mill around. Use them as they are, or start a new character from the closest one: Claude changes colours first, then the costume, headwear, hair, gloves, boots and body width, and renders a **cast sheet** (a five-view turnaround and six expressions) next to `char_01_hero` and your design sheet before the character goes into any shot.

*Figure: A cast sheet: char_01_hero (left), the engine's five-view turnaround (middle) and the design sheet from Step 1 (right)*

### The chain: tool, thing, reaction

Plan every action as a chain of three:
1. **The tool hits the thing:** the hammer lands on the spike, the hand pulls the lever, the cup touches the lips.
2. **The thing answers:** sparks, the spike sinks, the train lurches, the lamp comes on.
3. **The others react:** a flinch, a cheer, a glance, a blink.

A scene that lacks one of the three is the most common reason acting looks stiff. That's why the scene row in chapter 2 asks for the prop, the answer and who reacts.

### Five phases of an action

Each action has five phases: **a wind-up** in the opposite direction, **the action**, **the hit with a short hold**, **a bounce**, and **the settle**, where loose things (a cap, a scarf, a beard) catch up a frame later. Without the wind-up and the hold, a strike reads as a swipe.

### Weight and contact

- **Fixed limb lengths.** Arms and legs never stretch to reach something. The body leans or steps closer, or the prop moves.
- **Hands and feet on world targets.** A hand on a lever is pinned to the lever, a foot to the ground, so **feet never slide**. Hands can be a fist, open, a grip, pointing, waving or in a pocket.
- **Hips drop when someone works.** Feet planted wide, the body takes the weight.
- **The tool is in the hand,** not lying on the machine next to it. A pickup is the hand reaching first, then the object moving from the table into the hand over 0.2–0.3 s, never a jump.

### Acting with props (new in 1.2)

Almost every story hands something over or drinks. The acting library now does it properly, with a helper that keeps the prop in the right hand every frame:

| move | what it does |
|---|---|
| **hold** | the prop held at the chest |
| **give / take** | one character hands it over, the other takes it, timed together at the same point between them (**handoff**) |
| **drink** | the vessel to the mouth, the head goes back as it tips, swallows (cue the gulp sound there); both hands on a jug or bowl |
| **toast / raise** | raise the cup high with a short pump, or clink two cups at a shared point |
| **laugh** | head back, shaking, a laughing face; hands on the belly if you like |
| **nod** | one or more nods |
| **wave** | a friendly wave beside the head (the classic wave is above it) |

You can see them all on the demo sheet `?m=cast/props_demo`. The library also has walk, run, sit, kneel, climb a ladder, run beside a moving train and hop on, load crates, lean out of a window, and gestures (salute, point, tip the hat, arms up, hands in pockets or on the hips, yell). New actions are written the same way when a story needs them.

### Actions with a tool (new in 1.2)

In the buyer's test, a blow with a tool was the weakest moment of the first version: no weight, the hammer never touching the spike, nobody reacting. 1.2 has the whole chain ready:

| move | what it does |
|---|---|
| **strike** | a two-hand blow with a long tool in all five phases: the wind-up with a slow creep at the top, the blow, the impact held 2 frames, the rebound, the settle |
| **stance / stepInto** | a planted wide working stance that breathes, reached from a walk one foot at a time, without sliding feet |
| **react** | a bystander's reaction, a few frames late: flinch, duck, jump or lean in at a hit, gasp at a surprise, cheer for joy |
| **crowd reactions** | a whole crowd flinches, ducks, gasps or cheers, each person 1–3 frames apart and people far from the hit less (`crowd.react({ at, kind, near })`, off unless you ask for it); a laughing crowd uses the laugh move, each person a little out of step |
| **hop** | props near the impact jump a few millimetres |
| **shake** | the 2-frame camera shake on the hit |

The tool leads: Claude animates the tool's path first, puts the hands on its handle (a hand never drifts more than 1 cm from it), and only then the body. The impact answers with sparks, a jolt or a puff of dust from the kit (Part III, 7). The pack's hero hammer is drawn at cartoon scale so it reads on a phone. See it all on the demo `?m=cast/strike_demo` and in the example episode `golden-spike`.

*Figure: From the catalog: a blow with a tool, and a crowd that can react*

### Faces and life

- **18 named expressions.** The brows move first, the mouth follows, blinks swap the expression, the head pops slightly on a big change. Faces may change exactly on the word, big enough to read on a phone.
- **Big emotions take steps.** A scream is amazement → dread → a breath → the scream. One pose for a big emotion reads as a sticker. A shout needs angry brows: with happy eyes it reads as laughter.
- **Smooth spring transitions, never pose snaps.** A move starts about 0.1 s before its word: body first, hands about 0.035 s later, head about 0.07 s later.
- **Nobody is ever frozen.** Breathing, sway, blinks and glances are always on, and a pose or expression changes every 0.5–1 s on a word. The one who speaks acts the verb; the ones who listen react.
- **People in the back** react too, with their own small delays. A crowd watching something is seen from behind.

**The motion strip** catches what you'd only feel: frozen characters, pose jumps and sliding feet. In one of my films the first acting pass had 23 frozen stretches and 8 jumps; after the fixes, none frozen and one jump.

### Notes for acting

| you see | the note |
|---|---|
| the swing misses | "the hammer never touches the spike: tool hits thing, thing answers, others react" |
| stiff, like stop-motion | "stiff: springs instead of snaps, start every move 0.1 s before the word, add breathing and weight shift" |
| someone waits for their turn | "nobody freezes: [listener] watches the hit, blinks and flinches" |
| hands float near props | "the hands look strange: pin them to [the handle]" |
| feet slide | "feet slide: plant them" |
| a weak big moment | "the facepalm is weak: a full move with weight, with a sound on the hit" |

**Type this:**

> For every sentence, write who does the verb, what the tool hits, how the thing answers and who reacts. Five phases per action: wind-up, action, hit with a hold, bounce, settle. Hands reach their props, feet stay planted, nobody freezes. Use the props moves (give, take, drink, toast, nod, laugh, wave) where the story hands something over or drinks.

## 7. Worlds and the asset library

> **Video:** *What makes these Shorts work* → Worlds and light (5:33) · Breakdown 1 · The Hedgehog → Assets and characters (1:25) · World (1:55)

The most common reason a first version looks cheap is an empty world. The most common reason a world takes too long is building it from zero when something close already exists. In 1.2 you have about a hundred ready places, props and vehicles to start from.

### The library and the catalog

New in 1.2: **94 more places, props and vehicles** and **75 more characters**, built and checked in the same engine and look as the four worlds you know, plus **76 materials** and **42 named skies**.

| kind | examples |
|---|---|
| **places** | a castle on a rock with a vaulted tunnel and a vault door; a newsroom and a printing hall; a glass headquarters with an atrium, a board room and a data centre; snowy railway valleys and far peaks; a desert cave and a 1940s test range; a field laboratory and a war room; a town crossroads with traffic; railway hills with a brick town and a fairground; a flooded polder with a mill; the open sea and a harbour; a winter front, a dugout, a winter farm; a factory yard; a steppe road in four seasons; a plank barn |
| **vehicles** | locomotives, coaches and freight trains, cars, vans, a bus, bicycles, tanks, a crawler tractor, a biplane, a battleship and a background fleet |
| **props** | rifles, lanterns, keys and letters, newspapers, a money bag, an investigation board, a stock-exchange wall, explainer pieces that draw a railway's loops in the world, and more |
| **materials** | wood, stone, brick, plaster, roofs, roads, metals, glass, fabric, paper… |
| **skies** | desert, city, winter, sea, polder, hills…, each with its light |

**The catalog** (`plugin/skills/sz-visual/CATALOG.md`) lists every asset with a small preview and one "use when" line. You don't need to read it: Claude reads it when you choose topics (`/sz-niche`), when it designs the video (`/sz-story`), when it starts an episode, and in every brief. But it's worth a look: **a topic that fits a ready place is faster to make and looks finished from the first still.** Ask *"which of my topics fit ready places in the catalog?"*

**Honestly:** the library helps most when your topics overlap with it (railways, war, the sea, towns, offices, mountains). For a completely new world, like a scene in ancient Egypt, it gives you the materials, skies, dressing kits and characters, and this chapter's rules do the rest.

*Figure: Twelve of the 104 catalog previews: places, vehicles and worlds you can use as they are*

### Building a new place

- **Start from the closest ready module,** never from bare boxes. Every new place or prop is built like the example sets: many real parts, rounded edges, the materials library, shared weathering and painted signs, **real metres**.
- **Draw the world from above first.** Every road, track or river: where it starts, where it ends, where it crosses. Every end you can see is a tunnel, a station, or leaves the frame toward a named place. A road to nowhere is the kind of thing viewers notice without knowing why.
- **The world leads somewhere:** the road, the track, the river point toward where the story goes next.
- **Scale in real metres.** If a character must fit a vehicle, scale the character, not the vehicle. Check scale on the first still with a character before anything else.
- **Write the detail density into the brief.** Words like "simple", "background" or "few meshes" produce smooth one-colour blocks. Nothing the camera can read is background: planks with seams, nails, rope coils, worn paint edges, a wet band at the waterline, three tones of one paint.
- **Rounded edges** of about 2 cm read as worked material; 3 cm reads as soap.
- **One module per thing,** each with its own small demo, so it can be rendered and checked alone.
- **A second world needs the same care as the first.** In one of my films the second half was called "a demo, not a final": the hook got all the love.

### Set dressing: how full a place must be

A well-lit room with one desk reads as a test scene. The places in this style are lived-in and worked-in. Claude builds the shell and the hero props first, then **dresses the place before the look frame**:

1. **The 3×3 test.** Split the still above the caption band into a 3 × 3 grid (and the strip below it into three). Every cell that shows the world has at least one readable object with its own shape and shadow. A bare wall, an empty floor or a plain ceiling filling a cell is a defect; a texture doesn't count.
2. **No surface fills more than about a quarter of the frame** (two cells): a wall, a sand field, a pyramid face, the sea, a stage. Break it with things that cast shadows and carry meaning: a fence, steps, a path, mown stripes, carts, barrels, plants at the foot of a wall.
3. **Three layers in every shot:** a soft foreground element, the subject zone (the character, the hero prop and 2–4 props within reach) and the back, which is never empty.
4. **Clusters, not confetti.** Objects come in groups that show how the place is used: a workbench with a vice, tools, a lamp and a stool. **An interior shows at least 6 clusters (about 25–60 props), an exterior at least 4,** plus life. Things smaller than about 30 cm only count as part of a cluster; alone they read as noise on a phone.
5. **Every surface works.** Walls carry shelves, racks, pipes, clocks, boards and signs; the floor has wear, a mat, cables, a bucket; ceilings carry lamps, ducts and beams.
6. **Life in the back:** someone at work, or something moving (steam, a turning wheel, a flickering lamp), never crossing the hero.
7. **Objects tell the period and the job:** a 1945 radar lab has dial racks, oscilloscopes, glass valves and a chalkboard sum; a 1905 depot has sacks, barrels, lanterns and timetables.
8. **The hero stays readable.** Nothing between the camera and the hero's face, hands and key object; behind the hero, the dressing is darker or less saturated.

*Figure: The same lab: the first round of a buyer-style test, a rebuild of it, and the place dressed by these rules*

### Exteriors: sky and big surfaces

- **A day sky gets big clouds.** The sky is the largest single area of most exteriors, so a clear one is the biggest bare surface of all. Clouds in two layers (soft heaps and thin streaks) read as real; hard cut-outs look like stickers.
- **Mountains behind the subject can swallow the sky:** lower them on that side.
- **An empty lower half** gets low objects in the near and middle ground: lamps, carts, barrels, puddles, kerbs.

`tools/grid.mjs` draws the grid on a still, so the 3×3 test and the quarter rule are something you can see, not argue about.

### Closed shapes

When the camera looks up, along a wall or into a gap, a model with a missing face shows the black void behind it. In one of my films a tunnel lining ended in a black wall, and a station wall was hollow: both were caught on a phone screenshot. **The see-through check** (`render.mjs --holes`) marks any such spot in red on every new set and prop, and the fix goes into the model, never into moving the camera.

### Reusing worlds

After Gate C, reusable worlds, props and character designs move to `packs/<world>/`. Pick next topics so that a Short reuses a pack or a library place and adds 2–3 new hero assets. Reusing an approved asset costs a fraction of building a new one. That's why my Shorts got faster every week. Know the limits of what you reuse: a car built as one closed body can't open its doors.

### Effects that carry meaning

The kit has ready effects (new in 1.2): sparks that bounce off the ground (`kit/impact_sparks.js`), a dust puff with gravel on an impact, dust trails and mud behind vehicles (`kit/dust.js`), an x-ray band that shows what is inside a machine or a wall (`kit/xray.js`), and the three changes of place without a cut (Part III, 4). Use an effect only when it shows something the sentence says: the sparks prove the hit, the x-ray shows the hidden part. Random sparks are noise.

### Notes for worlds

| you see | the note |
|---|---|
| bare walls, empty floor, nothing in the back | "sparse: dress every cell of the 3×3 grid, six clusters, someone at work in the back" |
| one material filling the frame | "the sand fills half the frame: break it with [tracks, rocks, a cart, people]" |
| a plain sky | "the sky is empty: big clouds" |
| blocks without detail | "cheap: real parts, the library's materials, weathering, three tones of paint" |
| a road or track to nowhere | "where does this track go? End it in [a tunnel / the station] or lead it out of frame toward [place]" |
| a black hole in a wall | "I see black behind the wall at 0:37: run the see-through check" |
| wrong size against a person | "the door is too small for him: fix the scale in metres" |

**Type this:**

> Before you build anything new, show me which catalog assets fit this episode. Build the rest from the closest module in real metres. Dress every place by the set-dressing rules: the 3×3 test, nothing filling more than a quarter of the frame, three layers, clusters, life in the back, big clouds in a day sky. Run the see-through check on every new set and prop.

## 8. Notes and feedback

> **Video:** *What makes these Shorts work* → Notes that fix what's off (8:23)

This is the most important chapter of the guide. The plugin can build almost anything you can describe. That's exactly the problem: **it builds what you describe, not what you meant.** A common way to end up with a weak Short is to look at one round, say "looks good" and move on.

**Every Short I make goes through several rounds of notes, and the notes decide how good it gets.** The Corkscrew took 12 rounds in 3 days: 4 on the hook, 3 on the animatic, 5 on the finished film.

### What you see, and what to expect at each stage

| stage | what it's for | judge | don't judge |
|---|---|---|---|
| **references** (Step 1) | the look | style, light, colours, characters, dressing | — |
| **look frame** (one still) | the real look in your world | everything you'd see in the final, except motion | small props still to come (Claude says which) |
| **three camera stills** | the plan, with focus | framing, what's sharp, where we are | detail |
| **animatic** (rough, on the real voice) | camera and timing | the camera, who does what on which word, pace | models, materials, fine light |
| **the hook in final quality** (Gate B) | the standard for the whole film | everything | — |
| **the final** | the whole film | everything, on a phone, with sound | — |

Since 1.2 even a one-shot scene stops three times for your notes: the look frame, the animatic, the final. **The blocking preview is not the final look.** Judge the look on the references and the look frame, never on an early animatic. This is exactly where people give up too early.

### How to watch

- **On your phone**, full screen, with the sound and captions on. That's how your viewers see it. On The Corkscrew, watching on the phone caught a head through a window frame and a hollow wall within an hour.
- **Watch it twice:** once as a viewer (do you get it, do you want to keep watching?), once frame by frame for the details.
- **Screenshot what bothers you** and note the time.

### What I check, in this order

1. **The camera:** where it starts, what it shows, how close, how fast, what's sharp (chapter 4).
2. **The story in the picture:** does each frame prove its sentence (chapter 2)?
3. **The characters:** hands, faces, contact, who reacts (chapter 6).
4. **The world:** alive, lit, deep, dressed (chapters 5 and 7).
5. **Bugs:** typos in signs, a texture showing through another, something sticking through a wall, a prop popping in or out, a black hole.

### How to write a note

A vague note gets a vague fix. Compare *"make it better"* with *"1.4 s: too close, I can't see where we are; wider, show the whole jetty."* A good note has four parts:

| part | example |
|---|---|
| **when** | "at 3.2 s", "on the word 'gate'", "the whole second part" |
| **what is wrong** | "the camera is so close I can't see that he's standing on the bridge" |
| **what you want instead** | "start wider, both full figures and the bridge rail visible, then push in slowly" |
| **a picture** (optional) | a screenshot or crop, or "like frame 0, but from the left" |

**Often one sentence is enough:** *"the camera stands still in shot 2"*, *"the hero is too small at the end"*, *"the hammer never touches the spike"*.

**Say what to keep.** When a version gets worse, *"v1 was better, keep only the hero's run"* saves a whole round. That's a real note of mine from The Corkscrew's hook.

**A tip: record a voice message.** I play the preview and describe what I want as if I were talking to a human editor, then send it. A long, specific note costs you two minutes. A short, vague one costs you a whole extra round.

### The vocabulary

When you can't say exactly what's wrong, use one of these words. Claude knows where to look:

| you say | the usual cause |
|---|---|
| **flat** | sun behind the camera, ambient too high, no dark areas, no haze between near and far |
| **chaotic** | more than 1–2 actions per sentence, moves without an event, shots under a second |
| **too close** | heads over about 18 % of the frame height, no environment, the place unreadable |
| **cheap** | low detail density, one-colour blocks, soap-rounded edges, no weathering, milky grade |
| **lifeless** | frozen characters, no idle life, no ambience, no reactions |
| **stop-motion** | pose snaps instead of springs, missing motion blur, held frames |
| **where am I?** | no shot that shows the place, place changes not motivated |
| **sparse / empty** | an undressed place: bare walls and floor, nothing in the back, nobody at work |
| **all sharp** | no focus column, or focus switched off |
| **cutty** | hard cuts without a listed reason instead of one continuous camera |

### The notes checklist: typical problems and the note that fixes each

This is the same list Claude checks before you see a preview, and the same notes the main video names. Each line reads: *"the note, as you would say it"* → the fix · check: how Claude checks it on the preview. Copy the note into the chat as it is, with your time in front.

**Camera and framing**

- "Too close, everything is a close-up, I can't see where we are" → step back: a head is at most ~18 % of the frame height (except the first second or a detail that carries the point); 2–3 characters as full figures · check: head height on the key stills
- "The camera stands still in shot 2" → every hold drifts (a push or pull of ~3–5 %/s with a slight arc); moves ease into the drift, never into zero · check: `render.mjs --camcheck`, no standing span
- "The camera is chaotic / jumps / flies through things" → one clear move per sentence, every channel keeps one direction between keys, never through geometry (≥ 0.25 m from surfaces); creative, not chaotic · check: camcheck speed report + a 6 fps strip
- "There's a cut / it jumps to another place" → one continuous take; hide a change of place or light in a neutral frame (the sky in a tilt-up, steam, a dark doorway) · check: camcheck, no unlisted cut
- "It's only a smear, I can't read it" → brake before the target (≥ 13 frames) and hold 0.3–0.5 s on every moment that has to be read · check: stills at each target word
- "Things are cut off at the edges" → everything important inside 10–90 % of the width (phones crop the sides) · check: `grid.mjs` lines on the key stills
- "The caption sits on the main thing" → nothing important in the caption band (62–76 % of the height); signs above ~58 % · check: `grid.mjs` band on the key stills
- "Something is in front of the reveal (a head, a post)" → nothing between the camera and the target for the whole move; start the push from a frame where the target is already visible · check: stills along the move
- "The first frame doesn't show what it's about" → frame 0: the hero and the object of the first sentence in a medium shot with the place visible, then push in ≥ 1.15× by 1 s · check: stills at 0 s and 1 s
- "The hero is too small at the end" → on the payoff the hero is at least ¼ of the frame height, upper two thirds, next to the object of the twist · check: `grid.mjs` ¼ bar on the last still
- "Two characters in profile waste the frame" → the hero toward the camera, the other beside and closer; keep one side of the action · check: the key still

**Focus**

- "Everything is equally sharp, I don't know where to look" → a focus column: one sharp subject per sentence, the rest soft · check: camcheck (DOF on except listed shots)
- "Too much at once, I can't take in the detail" → one object of attention per beat; the reveal gets its own moment where that object is alone above the captions · check: the reveal still
- "The focus doesn't follow the story" → pull focus to the key object on its word, back to the face for the reaction · check: stills before and after each pull word
- "I can't read that detail at this size" → show it big and whole (24–60 % of the frame height) for ≥ 1 s, never a cropped board or map · check: the detail still at phone size

**Characters and acting**

- "The hammer never touches the spike" → the tool's path first, the hands on it, the body from the hands; the tool lands on the thing, the thing answers, the others react · check: the still at the moment of contact
- "Hands are terrible / floating / not on the prop" → hands reach their props (palm ≤ 1 cm from the grip), short natural reach, never a hand in mid-air · check: stills at each grip
- "Looks like stop-motion / poses jump" → every pose change eased over 0.3–0.5 s; idle life always on (breathing, weight shift, a look every 1–2 s) · check: 6 fps strip of a `nocap=1` render
- "Somebody is frozen / nobody reacts" → every visible character acts or reacts on every sentence, delayed 1–3 frames and a little different each time · check: 6 fps strip
- "The action has no weight" → five phases: wind-up the other way, action, hit with a 2-frame hold, bounce, settle (hat and head a few frames late); feet planted, hips drop · check: strip around the hit
- "The prop teleports into the hand" → the hand reaches first, then a 0.2–0.3 s transfer · check: strip around the handover
- "The face is weak / I can't read it on a phone" → big, readable expressions in the hook; a scream is a sequence (surprise → scared → breath → yell) · check: face crop at phone size
- "He stands inside the wall / car / table" → real openings and clearances, no body through solids · check: stills at the closest moments
- "Feet slide" → feet planted while working; steps tied to distance (0.35–0.45 m) · check: strip of the walk

**World and light**

- "It's empty / looks cheap" → the 3 × 3 test: every cell that shows the set holds something with its own shape and shadow; no single material fills more than 2 of 9 cells · check: `grid.mjs` on every key still and the last shot
- "The sky is plain" → a day sky gets big cloud heaps where the eye goes (behind the hero, above the landmark), not cut by the caption band · check: key stills with sky
- "No depth" → three layers in every shot: a soft foreground element, the action, something far · check: key stills
- "The world is illogical, the road leads nowhere / two tracks cross" → draw the top-down plan first; every visible end leads somewhere (a portal, a town, a buffer) · check: the top view
- "Flat, like a draft before lighting" → a low sun (21–31°) from the side or behind the subject, not behind the camera; lit and shaded sides, shadows toward the viewer, rims · check: `lookcheck.mjs` against the look frame
- "Washed out / milky / burnt" → less haze and bloom, contrast and colour measured against the look frame, not by eye · check: `lookcheck.mjs`
- "Texture through texture / the cars drive through the wall / a hollow wall" → move or remove the part, keep every moving thing on its path, close every surface the camera sees · check: holes check + stills along the move
- "The prop looks like a strange object" → model hero props in parts from real photos; check side, top and front views · check: the prop sheet
- "Something appears from nowhere / sits there too early" → hide objects until their sentence; start a reveal from a frame where the object is already in place · check: stills before its sentence

**Every sentence, shown**

- "The voice says it, but I don't see it (the piano isn't there)" → every claim gets the picture that proves it, on its word · check: for each sentence, name what in the frame proves it
- "The first seconds don't show the promise" → the promise of the first sentence is on screen in the first seconds (the busy crossing shows its traffic, the tallest tower gets a pull-back with something small for scale) · check: stills of the first sentence
- "A number on screen doesn't match the voice" → numbers and labels on screen say exactly what the sentence says · check: read every label against the script
- "The payoff doesn't show the twist" → the last frame holds the hero next to the thing the twist is about · check: the last still
- "Too long after the punchline" → at most 3–5 s after the payoff, then end (or loop back to frame 0) · check: time from the payoff word to the end
- "The ending just stops / freezes" → the last shot keeps moving to the end; end right after the payoff with the music on its peak · check: the last second as a strip
- "One sentence turned into five tiny shots" → one action per sentence beat; fix it in the script if the sentence has too many actions · check: the camera plan

**Sound and voice**

- "The voice catches / a word is doubled or split" → put every inserted pause in a real gap of the take and check the energy at every cut · check: energy at each pause edge
- "Sound effects are weak" → big hits clearly above the music, strong effects in the first 5 s · check: the effects layer alone
- "The world isn't alive" → ambience under every shot, effort and footsteps, about one sound a second · check: listen with the voice muted
- "The sound comes late" → align hits by their peak to the picture event · check: the mix log
- "The music is an empty intro / ends badly" → music from frame 0, cut to the story, ending on the story's peak · check: the ending
- "The voice screams or whispers all the way" → clean text without delivery tags, one natural delivery · check: listen to the first take

**Captions and text**

- "Too much text at the start" → only captions in the first 3 s · check: stills 0–3 s
- "Text overflows its frame" → measure the longest line, shrink, break at the comma · check: stills of every label
- "Something covers the text" → labels and stamps get their own free space · check: stills of every label

### Claude checks first

**Review with the owner's eye.** Before you see any still, animatic or final, Claude goes through every line of the list above. The automatic checks run first (the frame check, the camera check, the look check and the grid); the rest it judges by eye on the stills and on a strip of 6 frames per second. It fixes what fails, at most 3 rounds, and then shows you the preview together with the list of what it checked. A camera-check warning that the frame barely changes counts as a failure here: Claude fixes it before the final with a push-in, an arc, a rise or a move between the characters, and never hands over a final with it. On an animatic it may stay as an open point with the planned fix. That saves you most of the obvious notes, but your eye on the phone is still the last check: the list catches mistakes, it doesn't know your taste.

Before anything reaches you, Claude also runs the checks of Part II, 4 (frame check, look check, set density, camera check, see-through check, motion strip, grade), and after each finished part **a separate checker** that didn't build it looks at the stills with fresh eyes. In one of my films the builder's own camera check passed, and the independent checker still found 11 real problems. Done means zero findings.

### Real notes, and what each one fixed

| my note | what it really meant | the fix |
|---|---|---|
| "Completely wrong, v1 was better. Keep only the hero's run." | the new camera language (a cut through steam) broke the flow | back to the earlier camera, keeping the one good part |
| "His head is in front of the reveal." | a character blocked the key object | the character moved, the reveal clear |
| "The cars drive through the wall." | a path crossed the geometry | the cars on the curve, a clearance check |
| "The ending just stops." | a frozen last frame | the picture keeps moving under the end card, then ends |
| "Better, but chaotic, too close, too fast." | moves without reasons, framing too tight | calmer, wider; one motivated move, then a calm push |
| "Too big a close-up. Pull every shot back a bit. Shorts crop the sides." | heads too big, edges lost | heads at most about 18 % of the height, everything inside 10–90 % |
| "Bigger zoom-in at the start, bigger expression." | the hook was too polite | a faster push-in in the first second, a stronger face on the first key word |
| "It looks like a draft before light and grading." | the sun behind the camera, ambient too high | the sun per camera, a strong key, the grade measured |
| "The hands look strange." | hands floating near props | hands pinned to the props |
| "It levitates, what is that?" | a prop without contact | a contact shadow and a real support |
| "The plane appears from below. It should already be there." | an object popped into the shot | objects exist and move before the shot starts |
| "From second 20 it's weak. It looks like a demo, not a final." | the second half got less care | every part held to the hook's standard |
| "Ambience is missing, the place isn't alive." | sound only on big events | a bed under every place, character sounds |
| "Otherwise I like it. Add sounds and motion blur." | a good note: what works plus what to add | exactly that, nothing else touched |
| "I didn't understand it myself." | the twist didn't work on screen | more picture for the payoff object, never more voice |

*Figure: The same yard: what one prompt gives, and the shipped frame after the rounds of notes*

### How many rounds, and when to stop

- **Spend your patience on the hook.** It usually takes 5–8 rounds. Once the hook is right, Claude knows the camera, the look and the cast, and the rest needs far fewer notes.
- **Hook lock:** after Gate B the approved hook is saved as a reference. Every later change to shared code is checked against it, so fixing part 4 can't quietly break the hook.
- **Stop when your notes are about taste, not errors.** When the last round's notes are "end right after the last word" or "a little warmer", the film is done. Publish it and put the energy into the next story.
- **Lessons:** after each gate, one line per lesson goes into `LESSONS.md`. A new kind of mistake gets an automatic check if one is cheap to write. After a month, this file is the most valuable thing in your workspace.

**Type this:**

> [time] · [what's wrong] · [what you want instead] · [screenshot]
> Keep [the part that worked] from [version].

# Part IV. Finishing and support

## 1. Sound without a sound pack

The pack has no sound files. Every sound in your Short comes from a source that is licensed to you, and Claude does the rest: it plans every cue from the camera plan, tells you exactly what's missing, then cuts, places and mixes the files. You need no paid sound library to make a Short that sounds full.

### Four layers, about one cue per second

1. **Music** cut to the story.
2. **An ambience bed** under every place, a different recording per place, crossfaded when the place changes.
3. **Character sounds:** steps, breath, effort, laughs, gasps, cloth, a crowd murmur.
4. **Event hits:** one sound on every visible event, exactly on its word.

A 60-second Short has about 60–75 cues. A mix can pass every loudness check and still feel empty, so judge by ear whether the world sounds alive.

### Where the sounds come from

| source | good for | what to watch |
|---|---|---|
| **YouTube Audio Library** (in YouTube Studio, free) | music and many sound effects | some tracks ask for an attribution line in the description; Claude copies it into `audio/KIT.md` and into your description. Check the track's terms before you post the same video on other platforms |
| **CC0 libraries**, for example Freesound with the licence filter set to CC0 | effects and ambiences | keep the source link and licence of every file in `KIT.md`; skip "non-commercial" (NC) licences on a monetised channel |
| **Your own recordings** | steps, cloth, paper, doors, cups, keys, a room tone | a phone in a quiet room is enough; you own them, so they're also the best signature sound |
| **Epidemic Sound** (optional, paid) | music with stems, effects | the Creator plan covers one monetised channel per platform (Part I, 4) |
| **Generated effects** (for example ElevenLabs) | a gap nothing else covers | costs credits, so Claude asks first; never your signature sound |

**How it works in practice:**
1. Claude writes the cue list from the camera plan: every event already sits on a word (`audio/events.json`), so a new voice take moves every cue with it.
2. It searches what it can reach and gives you a short **shopping list** of the rest, with a search phrase per sound ("heavy iron door slam, 1–2 s, no reverb").
3. You download or record them into `audio/sfx/` with any file name. Claude listens to each one by its waveform and loudness, trims it, names it and places it.

### Music

- **Pick 3–5 candidates** by mood and tempo. In the Audio Library, filter by mood and duration; with Epidemic, Claude searches through the connector, and searches and previews are free.
- Claude measures each candidate: tempo, downbeats, full-energy stretches, quiet holes, the big final hits.
- **Sync rules:**
  - The music starts in a full section, not a quiet intro.
  - **A strong downbeat lands on the hook's key word.**
  - Under a quiet story moment the music dips 10–11 dB and comes back on the next blow.
  - **Under the twist, a hole of about 1.4 s at −18 dB**, filled by a riser that peaks where the new section starts.
  - **The track's final hit lands on the last word.** The bed is cut from two sections so both the first downbeat and the final hit fall where they should.
- **Level:** 13–15 LU under the voice. Loud masters need much lower settings than you'd guess.

### Sound effects

- **Real recordings first.** Generated effects only for a gap, with your OK.
- **Kind and era must match the picture.** A modern siren under an old fire cart, or a jet under a propeller plane, is a mistake viewers hear.
- **Each file once per video**, checked by content, not by name.
- Blows get a **bass layer** under them. Vehicles the viewer sees must be audible.
- **The first 5 seconds are louder in the effects layer** (about 5–6 LU under the voice, not 14). The hook needs weight.
- **Nothing may startle:** the loudest cue stays at or below the voice's peaks.

### Mix and hard checks

**−14 LUFS integrated, true peak ≤ −2 dBTP**, measured on the final MP4 and not only on the mix (the compression for MP4 can push a −2 dBTP mix above 0), music 13–15 LU under the voice, reverb tails cut to about a second, no duplicates, every cue within 30 ms of its word, the twist hole in place, and a voice that still transcribes at ≥ 0.98 through the mix. Claude also renders a **sound sheet**: a still at each cue's time with the cue name, so you can check that every sound matches what's on screen.

| it sounds | fix |
|---|---|
| empty, "the world is dead" | beds under every place, character sounds, small events |
| effects buried under music | beds down, main hits up, music down 1–2 dB in busy stretches |
| the hook is weak | effects up in the first 5 s, music +2 dB on the hook, a bass hit on the first blow |
| startling | the loudest cue down to the voice peak |
| vehicles inaudible | pass-bys as beds at −13 to −18 dB |

### Your signature sound

One short sound you own plays when the end card appears, the same file in every video. It becomes your channel's sound logo. Record it yourself (a bell, a click of a lever, a whistle) or license it, and keep it in `audio/KIT.md` with its source.

## 2. Publishing and the first 48 hours

### Final render and checks

The final render uses 2× supersampling, motion blur, depth of field and full shadows, then the post layer. Before you see it, every check must pass:

| check | target |
|---|---|
| loudness | −14 LUFS ± 0.5, true peak ≤ −2 dBTP |
| dark stretches | none ≥ 0.5 s, except a planned dip |
| single-frame glitches | none; that range is re-rendered |
| hook growth | ≥ 1.15 at 1 s on the final file |
| camera | one continuous camera, every hard cut listed, focus on every shot (`--camcheck`) |
| layout | nothing important outside 10–90 % of the width or in the caption band |
| length | last word + about 1.35 s; at most 3–5 s after the payoff |
| phone view | nothing important under the player's buttons or lost to the crop |

Then Claude watches a 2-frames-per-second strip of the whole film **as a viewer who has never heard the script**, reads the sound sheet cue by cue, fixes what it finds and tells you what it fixed.

### Gate C: the mute question

You get the final (or a 720p preview), the list of weak spots already fixed, and a caption-free strip from the twist to the end with one question: **"Do you understand the trick without sound?"** Claude can't answer that for you, because it knows the script. If the answer is no, add picture, not voice.

### Post layer and thumbnail

- **Watermark** from 3 s (never in the first 3 s), small, about 55 % opacity.
- **End card** in the frame after the last word ends, never over the punchline, with your signature sound. The picture keeps moving under it for about 1.35 s.
- **Thumbnail** (custom Shorts thumbnails can only be set in desktop YouTube Studio, and only on eligible channels): a clean frame without captions, at most 4 words (white with a thick outline, one word in your accent colour), one ring or arrow on the key object, your small mark, no text in the bottom 22 %.

*Figure: Two thumbnail variants for one Short, each from a clean frame of the film*

### Title, description, tags

Claude writes **three proposals**, each from a different angle: the object ("The Map That Saved a Town"), the person ("The Baker Who Never Opened"), the paradox ("Why a Sunday Law Made Him Rich"). A separate reviewer gets only the three proposals and the script's facts, checks every claim, and returns the winner with a reason. You have the final word.

- **Title:** about 40–60 characters, the key words in the first ~40. No clickbait the video doesn't pay off.
- **Description:** two sentences of the story without the twist, the real names, year and place, the facts with sources, one line on what's dramatised, the attribution lines your sounds need, 3 hashtags.
- **Tags:** 8–10. They matter little, so don't stuff them.
- **Pinned comment:** a question about the dilemma in the story, not "like and subscribe".
- A caption variant for Reels or TikTok if you cross-post.

### Upload

**Default:** Claude fills every field in `UPLOAD.md`, and you drag the MP4 into YouTube Studio and paste. It takes a few minutes and you stay in control. Claude never publishes, schedules or changes visibility without your explicit OK.

**Optional advanced module:** upload through the YouTube Data API with your own Google Cloud project and OAuth sign-in. You do the Google side (project, consent screen, credentials). Uploads always go up as private or scheduled. Test it on your own project with a private test video before you rely on it. Google's rules for API projects it hasn't verified change from time to time, so check the current rule in Google's documentation first.

**When:** publish at a fixed time your audience is awake, and keep that time. I publish every two days at an exact hour.

### The first 48 hours

- **Answer comments in the first hours,** heart the good ones, pin your question.
- If a viewer finds a factual mistake and they're right, correct it in the pinned comment.
- **Write the numbers down after 24 h and 48 h** into `analytics.csv`: views, **stayed to watch %**, average view duration, likes, subscribers. Claude compares them with your earlier Shorts.
- **Stayed to watch below about 78 %** usually means the hook was weak: the first sentence or frame 0. A big drop in the middle of the retention curve points at the sentence where the picture stopped proving the voice (Part III, 2).
- **Don't delete and re-upload** a Short that started slowly. Learn from it and put the lesson into the next one.
- Every lesson goes into `LESSONS.md`, and the topic's result into the scores in `topics.md`, so the next topic choice gets better.

### Policies

- **Inauthentic content:** mass-produced or repetitive videos, including near-identical videos with swapped words or voices, can't be monetised. Every Short here is a new story, script and picture, even when it uses a ready world from the library.
- **Reused content:** no clips, frames or music from other channels, films or games, not even as look targets.
- **Altered or synthetic content:** answer YouTube's disclosure question honestly by its current rules. A stylised cartoon world is normally not "realistic", and the voice is AI-generated.
- **Licences:** music and sounds that cover your channel, an ElevenLabs plan with commercial use, OFL fonts.
- **Real people:** roles instead of names in the voice, sources in the description, extra care with victims, children and tragedies. War stories with the library's military assets: no swastikas or other hate symbols, even where they'd be historically accurate, and the same care with real victims.
- **Thresholds and rules change.** Check YouTube's current requirements before you plan on income.

## 3. When something breaks

Start every problem the same way: say ***"check my setup"***. Claude runs the doctor and writes `qc/doctor_report.md`: your pack version, your system, your local time and an OK, WARN or MISSING line for every tool, the engine, the font, the demo and the extras. Most fixes below start from that report.

### Install and setup

| what you see | what to do |
|---|---|
| `/plugin` isn't available | copy the seven folders from `plugin/skills/` into `~/.claude/skills/` and restart Claude Code (Part II, 1) |
| a system dialog or Homebrew asks for your password | you run that command yourself; Claude gives you the exact line |
| macOS older than 15 | everything works except Remotion (watermark, end card, thumbnail); the pack falls back to the engine for those |
| the doctor says a tool is MISSING after the install | say "install what the doctor says is missing"; Claude installs it with your OK and runs the doctor again |
| after an update, the doctor shows an old version | you skipped **Update now** in `/plugin manage` (What's new in 1.2) |
| after an update, some engine files end in `.new` | you had changed those files yourself, so they were kept; the `.new` file is the pack's new version. Ask Claude to compare them if you want the new one |

### Renders

| what you see | what to do |
|---|---|
| a black or very slow test render | the renderer fell back to a software one (SwiftShader) instead of your GPU. Tell Claude; the GPU test and its fix are part of setup |
| the final render takes long | it's normal: final quality renders every frame twice as large, with motion blur. Claude measured your machine during setup and tells you the time before each final. Run it overnight, or let Claude split it into parallel parts |
| one bad frame, a flash or a jump | every frame is drawn from its time alone, so only that range is re-rendered and spliced in. Say the time: "a flash at 12.4 s" |
| a dark stretch | a camera inside a wall or a light going off; say the time and Claude finds which |
| seconds of white or black frames in a final | too many render processes at once; Claude re-renders that range with fewer workers and checks the brightness of every frame |
| a render or a mix hangs | an old ffmpeg or browser process is still running; ask Claude to stop leftover render processes and start again |
| the final looks flatter than the animatic or lacks blur | a setting was left in preview mode (depth of field or motion blur off). Ask for the final checks again |
| a fix to a later part changed the hook | that's what the hook lock catches after Gate B; ask Claude to compare with the hook lock and undo the change to shared code |

### Disk, memory and usage

- **A full system disk:** renders and browser temp files land on the system disk even when your project is on an external drive. Keep 10–20 GB free.
- **The 5-hour window empties fast:** one module per session, one builder at a time on Pro, at most 2–3 on Max. A short scene of one to three shots runs well on Opus 5.5 at extra-high effort on any plan.
- **A very long session gets slow or forgetful:** start a new session in the same folder and say *"continue the episode"*. Claude reads `STATUS.md` and picks up where you were.

### Connectors, keys and credits

- **No key in the chat, ever.** Connectors sign in through their own windows. A Gemini key goes into your own shell profile as `GEMINI_API_KEY`.
- **ElevenLabs can't open files on your computer.** Once per channel you drag 4 style images into ElevenLabs (2 minutes; Claude shows you how), and Claude reuses them in every episode (Part III, 3).
- **A connector stopped working:** reconnect it in the app's connector settings, then tell Claude to try again. Nothing paid is retried without your OK.
- **Credits:** Claude asks for your budget before the first estimate of a video, tells you count × price before every paid batch, and never re-runs a paid call to "retry". If an estimate surprises you, ask for the cheaper plan (smaller images, fewer references, the Flash voice model).

### When Claude drifts from the style

- **A square head, sleeves on the arms, a clay figure:** say *"the character style is locked; use the rig from the pack"*. Characters are drawn by the rig, so this can only happen in references, and Claude rejects those images itself (Part III, 3).
- **A place that looks like a test scene:** say *"sparse"* (Part III, 7).
- **Anything else that looks off:** a one-sentence note with the time (Part III, 8).

### Still stuck

Email [hello@codedshorts.com](mailto:hello@codedshorts.com) with `qc/doctor_report.md` and a screenshot, never a key or a password. I'll help you get it running or refund you.

# Part V. Beyond the plugin

## 1. Common mistakes

### The ones I made

1. **Not using reference images for assets.** Without look targets Claude models from words alone, and every round is a guess. References are Step 1 and the most important step (Part III, 3).
2. **Not guiding the camera.** The camera doesn't guide itself. My first note is usually about the camera: where it starts, what it shows, how close it is.
3. **Pointless loops.** Round after round of "make it better" without saying what's wrong. Each round costs time and usage. One precise note beats five vague ones.
4. **Relying on it being automation.** It isn't. It's like 3D work, except the code does it for you.

### The ones the plugin guards against

| mistake | what it costs | the guard |
|---|---|---|
| three actions in one sentence | shots under a second, chaos | the lint and the 1–2 actions rule |
| a year or a question as the first words | the swipe | the openings table and the lint |
| tags in the voice text | a screaming or whispering narrator, lost words | plain text only |
| calling the voice tool again "to retry" | paying twice | check the run status instead |
| times written in seconds | a new take breaks the whole film | word indices only |
| building final assets before the camera is agreed | final renders thrown away | animatic first, Gate B |
| many parallel builders | an empty usage window and no film | one session by default |
| a long tail after the payoff | retention drops at the end | ≤ 3–5 s after the payoff |
| the twist only in words | muted viewers miss it | plant and pay off with an object, the mute question |
| copying a channel you admire | a channel that looks like a remake, policy risk | your own niche, stories, worlds, palette and costumes |
| skipping the references | a look that never gets there, too many note rounds | Step 1 and the gate before the cast and the animatic |
| redesigning the figure (square heads, tube limbs, 3D clay) | the style you bought is gone | the engine's rig draws every character like `char_01_hero` |
| judging the method on the blocking preview | giving up before the look is built | the look frame and the references decide the look |
| an empty, undressed place | it reads as a test scene; the most common Gate B note | the set-dressing rules and the set-density check (Part III, 7) |

## 2. Your first 30 days

My goal for you after 30 days: **a channel, a stack of videos, your first fans, and a clear view of how far you are from the Partner Program thresholds** (Part I, chapter 2). Most new channels don't reach them in 30 days. Results not guaranteed.

*Figure: Week 2 goal: your first finished Short*

**Week 1: setup and niche**
- Day 1: `/sz-setup`. Install, connectors, the test render.
- Days 2–3: `/sz-niche`. Pick the niche you'd research anyway.
- Days 4–5: brand kit, your character style, narrator.
- Days 6–7: 20–30 topics. Mark the 3–5 that share one world.

**Week 2: your first Short**
- First evening: play with the demo (Quick start, step 3) until changing a costume, the light and the camera feels easy.
- Choose how your first Short starts: a remix of the demo, an example episode or a build from the catalog (Quick start, step 4). With no preference, take the remix and pick a topic that fits one of the four ready worlds.
- Spend most of your energy on the script. Do 2–4 versions and read them out loud.
- Voice, then **Step 1: references** (style anchor first), then the animatic and the hook. Expect 5–8 rounds of notes on the hook. That's normal.
- Finish it. A finished, imperfect first Short teaches you more than a perfect half-Short.

**Week 3: the second and third Short in the same world**
- Reuse the world and the cast style. Add 2–3 new hero assets.
- You'll feel how much faster it gets. That's the pack system working.
- Start a fixed publishing rhythm (I publish every two days at the same time).

**Week 4: rhythm and reading the numbers**
- Keep the rhythm. Two to four Shorts a week is sustainable.
- Read `analytics.csv`: which hooks held over 78 %? Which topics got shared?
- Rescore `topics.md`. Write your lessons. Plan the next world.

## 3. Advice from me

**Focus and learn.** Don't expect the first result to be 100 %. But this skill can move you a hundred levels ahead.

**The script is 90 % of the success.** My first Short in this style, *The Jar*, is visually the worst on my channel and still has the most views. Get the story right before you polish a single frame.

**Talk to Claude as you would to a person.** Calmly and in detail. Record a voice message and describe what you see and what you want, as if you were talking to your editor.

**References first.** They're Step 1 and the most important one. Without them you won't get my results.

**Spend your patience on the hook.** Once the intro is top quality, the rest of the film follows much more easily.

**My turning point** was my *Night Witches* Short. After it I knew the method worked and was worth doing properly.

**Why I never thought of quitting:** for me this is a life-changing opportunity. And if you learn to work this way now, you'll be ready when better tools arrive.

**What to ignore at the start:** parallel builders, the API upload module, perfect polish on the second half of your first film. Get the loop running first.

— Chiarro

# FAQ: questions buyers ask

These come from real buyer emails. If yours isn't here, email [hello@codedshorts.com](mailto:hello@codedshorts.com) with the subject "Question".

### "How do I make videos like yours?"

You have the same engine, the same character rig, the same light setups and the same method I use. What makes my Shorts look the way they do is the order of work:
1. **Start from something ready:** your first Short is a remix of the demo, an example episode or a build from the catalog. Each reuses ready worlds and characters, so it looks right from the first preview (Quick start, step 4).
2. **References first** (Part III, 3). This is the step most people skip, and it's the one that makes the look.
3. **The look frame** before the animatic: your cast in your lit, dressed set, next to the style anchor.
4. **5–8 rounds of precise notes on the hook** (Part III, 8). My hooks don't come out right the first time either.
5. **The script.** It's 90 % of the success; my first Short in this style is visually my weakest and has the most views.

What you shouldn't do is copy my topics or videos: your channel needs its own niche and stories (Part I, chapter 3). Results are not guaranteed.

### "My backgrounds don't look as good as in your Shorts."

Usually one of four things:
- **No references for the place.** Without a key frame or model sheet Claude guesses, and the world comes out generic. Make a key frame for every place (route A is free).
- **Not built like the example sets.** Ask: *"Build this place the way the example sets are built: many real parts, the kit's materials and weathering, painted signs, real metres, every surface the camera reads dressed."* Nothing the camera can read is "background".
- **Not dressed.** An empty room reads as a test scene however good the light is. Ask Claude to dress the place by the set-dressing rules (Part III, 7): no bare wall or floor, at least six clusters of objects indoors, someone at work in the back.
- **The wrong light.** Ask Claude which light setup the place uses and to copy the closest one; a sun behind the camera makes every world flat (Part II, 4.7).

Also check that you're not judging an animatic or a quick still: the final render adds supersampling and motion blur.

### "The character animation looks stiff."

- Ask for an **action on every sentence** in the camera plan: who does what on which word, and how the listener reacts.
- Use the **acting library**: walking, running, climbing, hopping onto a train, loading crates, leaning out of a window, gestures. New actions are written the same way.
- **Expressions on the words**, blinks and talking mouths are built in; ask for big ones in the hook.
- Say "stiff" or "stop-motion" in your note: Claude knows to check for pose snaps, frozen listeners and sliding feet (the motion strip in 4.14).

### "Can I make my own characters?"

Yes, as many as you want: costumes, colours, hats, hair, beards, gloves, boots, body width and one strong trait are all yours. Every character starts as a copy of one of the 12 ready characters and is dressed against its design sheet from Step 1.

The ready characters are yours to use in your videos, as they are or changed (see `LICENSE.md`). What you can't change is the construction: every character is drawn by the rig as a flat puppet with an ink outline, a round white head and thin black limbs, like `char_01_hero`. That's the style you bought. If you want square heads, 3D clay figures or realistic people, this pack isn't the right tool.

### "Which Claude model and plan should I use?"

- **Max or Ultra** (recommended): `/model` → Fable 5.2 and `/effort xhigh` for the visual step.
- **Pro** works with a lighter result: Opus 5.5 at `/effort xhigh`. Fable on Pro is billed from usage credits.
- "Extra high" in the app is `xhigh`. Higher effort buys more detail, light and acting inside the style; it never changes the style itself.
- On Pro, work in smaller pieces: one module per session, shorter episodes, reused worlds (Part I, chapter 4).

### "The install doesn't work."

The most common causes:
- **`/plugin` isn't available:** copy the seven folders from `plugin/skills/` into `~/.claude/skills/` and restart (Part II, chapter 1).
- **Homebrew or system dialogs** need your password, so you run those commands yourself; Claude gives you the exact line.
- **A black or very slow test render:** the renderer is a software one (SwiftShader) instead of your GPU. Tell Claude; troubleshooting is built into setup.
- **macOS older than 15:** Remotion (watermark, end card, thumbnail) needs macOS 15+; the pack falls back to the engine for those.
- **A full system disk:** renders and browser temp files land on the system disk even when your project is on an external drive. Keep 10–20 GB free.

If it still fails, say *"check my setup"* and email me the doctor report (`qc/doctor_report.md`) with a screenshot, never a key or a password. I'll help you get it running or refund you.

### "Do I have to build every place from zero?"

No. Since 1.2 the pack has a library of about a hundred ready places, props and vehicles and 87 ready characters, all in the same look (Part III, 7). Claude checks the catalog when you choose topics and when it plans each shot. For a world the library doesn't have, it still gives you the materials, skies and dressing, and Claude builds the rest by the same rules.

### "Why did my first preview look unfinished?"

Because it was a preview, not the film. The animatic is for camera and timing; models, props and light are built against your references after it. Since version 1.1.0 every preview renders in the engine's light and materials, and Claude sends it together with the look frame. If you ever see grey boxes or flat light, say so: that's a failed look check, not the style.

*Figure: Version 1.0.1 (left) and 1.1.0 (right), same kind of request.*

# Appendix

## A. Gate checklists

**Gate A (text)**
- [ ] The five questions all "yes"
- [ ] The chosen opening and the two rejected ones
- [ ] Numbered script, length at 240 words per minute
- [ ] Facts with sources; what is dramatised
- [ ] The rule planted in the first third and paid off with the same object
- [ ] The twist at 60–80 %; ≤ 3–5 s after the payoff
- [ ] Lint passed or exceptions written down
- [ ] Nothing paid before approval

**Gate B (hook)**
- [ ] Style anchor approved before the cast and the animatic; every new place has its key frame
- [ ] Characters drawn by the engine's rig like `char_01_hero`, costumes from the design sheets
- [ ] Frame 0: hero and object, medium shot, place visible
- [ ] Fast push-in in the first second (≥ 1.15 at 1 s)
- [ ] Only captions in the first 3 s
- [ ] Final light and grade inside the measured targets
- [ ] Characters with fixed limbs, touching the world, acting on the words
- [ ] Music downbeat on the key word, effects audible in the first 5 s
- [ ] Sheets of every new asset and place
- [ ] Every place dressed: no bare cell in the 3×3 test, ≥ 6 clusters indoors or ≥ 4 outdoors, a soft foreground, life in the back
- [ ] See-through check passed: no holes into hollow rock, walls or props
- [ ] Nothing in the caption band or outside 10–90 % of the width

**Gate C (whole video)**
- [ ] All automatic checks pass
- [ ] Claude watched the 2 fps strip and read the sound sheet
- [ ] You understand the trick without sound
- [ ] End card after the last word, signature sound, watermark from 3 s
- [ ] Intended final settings (depth of field, motion blur, captions)

## B. Note template

```
WHERE:   <time, still name or "whole hook">
WRONG:   <what you see, in plain words>
WANT:    <what it should be instead>
PICTURE: <crop or reference, e.g. "like frame 0 but from the left">
```

The full list of typical notes, each with its fix and how Claude checks it, is in Part III, 8.

## C. Glossary

- **Animatic:** a quick render of the film on the real voice, in the engine's light, for agreeing the camera and the timing before the build.
- **Beat:** a piece of new information or a new picture; the length of a Short follows from the number of beats.
- **Event:** a small reaction or effect on a word (a glance, a flash, a hit), not a new story action.
- **Gate:** a stop where you approve before anything more expensive happens.
- **Hook:** the first ~5–8 s.
- **Look frame:** the hook's first composition rendered in the real style, shown next to the style anchor before the animatic.
- **Look pack:** the 31 style images that ship with the plugin, attached to prompts as style references.
- **Look target (reference):** a generated image of what a shot, character or asset should look like, used only as a brief. Making them is Step 1 of the visual part.
- **Engine:** the production renderer, light setups, materials, character rig, camera tools and example sets that ship in the pack.
- **Demo shot (example episode):** the finished 4.6-second shot that setup renders; every new episode starts as a copy of it.
- **Remix:** one of the three ways to your first Short (with an example episode and a build from the catalog): changing the demo (story, voice, costumes, one prop) instead of building a new world.
- **LUFS / LU:** loudness units; −14 LUFS is the target for the final mix.
- **Pack:** a reusable world, props and cast designs in `packs/`.
- **Style anchor:** the one approved look target the whole film is compared against.
- **Pickup:** re-recording one or two sentences instead of the whole voice.
- **`T(i)`:** the start time of word number `i` in the voice; all timing is written this way.

## D. Sources and check dates

| fact | source | checked |
|---|---|---|
| YPP thresholds today; accept the updated terms by 2027-01-31 | [support.google.com/youtube/answer/72851](https://support.google.com/youtube/answer/72851) | 2026-11-28, 2026-11-29 |
| YPP changes from 2027-02-01 | [blog.youtube, post of 2026-08-10](https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/) | 2026-11-28, 2026-11-29 |
| Shorts revenue sharing, 45 % | [support.google.com/youtube/answer/12504220](https://support.google.com/youtube/answer/12504220) | 2026-11-28, 2026-11-29 |
| Claude Pro, Max, Ultra; Fable per plan | [claude.com/pricing](https://claude.com/pricing), [support.claude.com/en/articles/15424964](https://support.claude.com/en/articles/15424964) | 2026-11-28 (plans and Fable access re-checked 2026-11-29) |
| Fable and Opus API rates | [platform.claude.com/docs/en/about-claude/pricing](https://platform.claude.com/docs/en/about-claude/pricing) | 2026-11-28, 2026-11-29 |
| ElevenLabs plans and credits | [elevenlabs.io/pricing](https://elevenlabs.io/pricing) | 2026-11-28, 2026-11-29 |
| ElevenLabs free plan without commercial licence | elevenlabs.io help centre | 2026-11-28 |
| Gemini image prices (Nano Banana 2.1, routes A and B) | [aistudio.google.com pricing](https://aistudio.google.com/docs/pricing) | 2026-11-29 |
| Epidemic Creator licence | [epidemicsound.com/our-plans/creator-plan](https://www.epidemicsound.com/our-plans/creator-plan/) | 2026-11-28, 2026-11-29 |
| Epidemic prices (shown in euros) | [epidemicsound.com/our-plans/creator-plan](https://www.epidemicsound.com/our-plans/creator-plan/) | 2026-11-29 |
| Remotion licence; macOS 15+ on Mac | [remotion.dev/license](https://www.remotion.dev/license), [remotion.dev/docs](https://www.remotion.dev/docs) | 2026-11-28 |
| YouTube API upload rule change | [developers.google.com/youtube/v3/revision_history](https://developers.google.com/youtube/v3/revision_history) | 2026-11-28 |
| My channel numbers | YouTube Studio, my channel SEGMENT ZERO | captured 2026-11-28; views and subscribers Oct 24 – Nov 27, 2026; estimated revenue Oct 26 – Nov 26, 2026 |

All my channel numbers come from YouTube Studio for the stated dates. This is how I earn. Results are not guaranteed.

## E. Files you'll see in your workspace

| file or folder | what it is |
|---|---|
| `CHANNEL.md`, `LESSONS.md` | your channel's settings and your lessons, newest first |
| `episodes/<slug>/STATUS.md` | where an episode stands: gates, route for references, the approved style anchor |
| `episodes/<slug>/refs/` + `REVIEW.md` | your look targets and what to take or ignore in each |
| `engine/` | the production engine: renderer and post, light setups, materials, the character rig, acting and example costumes, example sets and props, the example episode |
| `episodes/<slug>/` | a full copy of the engine for one Short, with its own sets, props and costumes |
| `tools/` | render (stills, video, camera check), look check, the references gate, sheets, image difference, the Gemini API image tool (route B) |
| `tools/framecheck.mjs` | the frame check (1.2): framing and contact for every word, without a render |
| `engine/examples/` | the two example episodes (1.2): `golden-spike` and `town-square` |
| `look_pack/` | the 31 style images used as references |
| `packs/` | your reusable worlds, props and your channel's costume file |
| `qc/` | every still and sheet Claude shows you, one folder per round |
| `qc/demo/demo.mp4` | the demo shot setup rendered on your computer: the quality bar |
| `qc/doctor_report.md` | the last setup check ("check my setup"); attach it when you email for help |

## F. The catalog at a glance

`plugin/skills/sz-visual/CATALOG.md` lists every ready asset with a small preview, one "use when" line, its module and its demo. Claude reads it for you; open it when you want to browse.

| part of the catalog | rows | what's in it |
|---|---|---|
| the pack | 10 | the four worlds you know, the ready characters and the acting demos |
| library A | 39 | vehicles, war, the sea and characters: tanks, aircraft, a battleship and a fleet, trains, cars, a harbour, a winter front, a factory yard, a steppe road; 75 characters and the crowd helper |
| library B | 55 | places, nature and props: a castle, a newsroom, a headquarters, snowy railway valleys, a desert, a lab and a war room, a town crossroads, hills and a fairground, a polder, props |
| materials | 76 | `materials/lib.js`: wood, stone, brick, plaster, roofs, roads, metals, glass, fabric, paper |
| skies | 42 | `world/skies.js`, each with its light |

**How to search:** tell Claude what the story needs, not a file name: *"Which catalog places fit a story about a flooded village?"* It answers with the rows, their previews and what it would still have to build.
