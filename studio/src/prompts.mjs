// Les textes envoyes aux sessions. Ils ne contiennent que : la commande de l'utilisateur, ses decisions fixes,
// et la facon de parler au tableau de bord. La methode reste celle du kit (sz-start et les skills qu'il appelle).
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig } from './store.mjs';

const fwd = p => p.split(path.sep).join('/');

export function briefText(job) {
  const cfg = loadConfig();
  const inbox = fwd(job.inboxRel), sig = `${inbox}/studio/signal.json`;
  const camera = job.camera === 'coupes'
    ? "the kit's cheaper path FOR THE CAMERA ONLY: clean cuts, one shot per sentence (sz-visual → references/camera.md, \"Cheaper path: clean cuts\"; camera check with `--mode cheaper`). Everything else stays full quality."
    : "the kit's default: full quality, one continuous camera (sz-visual → references/camera.md).";
  const hasVo = fs.existsSync(path.join(job.channelDir, 'tools', 'vo.py'));
  return `# Studio SZ order: ${job.title} (${job.slug})

This Short was ordered by the channel owner in the Studio SZ dashboard. This session runs unattended in a terminal:
the owner does not read this conversation. They only see what the dashboard shows them at a stop (your \`message\`
and your \`previews\`), and they answer there.

## The order
- Channel workspace: this folder. Episode slug: \`${job.slug}\` (episodes/${job.slug}, qc/${job.slug}).
- Voice, FINAL: \`${inbox}/${job.voiceName}\`. The owner wrote the script and recorded the voice themselves. Never
  regenerate, re-time, stretch, trim or overwrite this file; work from a copy inside the episode. Never call a voice generator.
- Script, the owner's own text: \`${inbox}/${job.scriptName}\`.
- Word times: built locally on the final voice (faster-whisper aligned on the script)${hasVo ? ', with this workspace\'s `tools/vo.py`' : ''}.
  Working model: \`${fwd(cfg.timelineModel)}\`. Use \`py -3.13\` (the default \`py -3\` on this machine is a free-threaded build that breaks pip).
- Inspiration video: ${job.inspoName ? `\`${inbox}/${job.inspoName}\`: inspiration for rhythm and shot grammar only, never its content, characters, frames or sound.` : 'none.'}
- Camera: ${camera}
- Budget cap: ${job.budgetUsd} USD for reference images (route as stored in CHANNEL.md). Voice: 0. Nothing else paid.
  The owner's yes for paid image calls inside this cap is given here in advance. One \`tools/nb.mjs\` call per command
  (no loop), so the dashboard can count the spending; it refuses a call that would pass the cap.
- No upload, no scheduling, no visibility change. The work ends at the upload package (UPLOAD.md, thumbnail).
- Never delete anything outside episodes/${job.slug}, qc/${job.slug} and ${inbox}/studio.

## Process
Follow the kit exactly as written (sz-start routes you: sz-story for design, Gate A on the owner's text and the word
timeline; sz-visual; sz-sound; sz-publish), always with the kit's recommended option.
The owner keeps three approvals and delegates every other question, stop and gate of the kit to you: decide them with
the kit's recommended option and its checks, and write each one into STATUS.md as "approved by delegation <date>", with
the limits written, not hidden.

The owner's three stops:
1. \`look\`: the look frame next to the style anchor, with the camera plan and the focus stills, as sz-visual shows it.
2. \`animatic\`: the animatic of the whole film on the real voice.
3. \`final\`: the final film (Gate C).

At a stop: run the kit's checks and its owner's-eye review first, then write the signal file and end your turn. Do not go
further until the dashboard resumes you with the owner's approval or notes. Notes arrive in the owner's exact words:
handle them the kit's way (sz-visual → references/feedback.md), then show the same stop again.

## Talking to the dashboard: the signal file
The LAST thing you do in EVERY turn is to write \`${sig}\` (UTF-8 JSON), then end the turn.

\`\`\`json
{ "status": "stop", "stop": "look", "phase": "visual",
  "previews": ["qc/${job.slug}/look_r3/look_sheet.jpg", "qc/${job.slug}/look_r3/focus_sheet.jpg"],
  "message": "Voici le cadre de style à côté de l'image de style. …" }
\`\`\`
- \`status\`: \`"stop"\` (one of the owner's three stops) · \`"render"\` (you need a final-quality render, see below) ·
  \`"phase"\` (you move on to another step of the kit's model table, so the dashboard can switch the model the way the kit
  asks) · \`"done"\` (upload package ready) · \`"blocked"\` (you cannot go on without the owner; say why in \`message\`).
- \`phase\`: the kit step your NEXT turn will mainly work on: \`story\` | \`look\` | \`visual\` | \`sound\` | \`publish\`.
- \`previews\`: paths relative to the workspace (jpg, png, mp4), the most important first. For \`animatic\` and \`final\`
  the first one is the mp4 with the voice.
- \`message\`: for the owner, in French, plain words, short: what they are looking at, what was checked, what is open.
- With \`"done"\`: add \`"deliverables": { "final": "episodes/${job.slug}/out/final.mp4", "thumb": "…", "upload": "episodes/${job.slug}/UPLOAD.md" }\`.

## Final-quality renders go through the render queue
Several Shorts are built on this machine at the same time. Stills and light previews (s ≤ 1) you render yourself as the
kit says. Any video render in final quality (\`tools/render.mjs … --out\` with s ≥ 1.5: the hook for Gate B, the final
picture, a re-render after notes) is refused by the dashboard's guard: ask the queue instead. Write the signal

\`\`\`json
{ "status": "render", "phase": "publish", "message": "Rendu final de l'image.",
  "render": { "id": "final-v1", "page": "episodes/${job.slug}/index.html", "q": "s=2&mb=6&mbmax=32&sh=.7&sm=4096",
              "crf": 14, "fps": 30, "t0": 0, "t1": 63.95, "out": "episodes/${job.slug}/out/picture.mp4" } }
\`\`\`
and end your turn. \`q\` is the kit's quality string for this render, \`t0\`/\`t1\` are seconds (\`t1\` = the film's length
for the whole film). The queue renders it in 5-second chunks, checks every chunk and the joined file for black frames,
joins them without re-encoding into \`out\`, and resumes you with the result (frames, measured seconds per frame, black
ranges if any). Use the same \`id\` again only to resume the same, unchanged picture; after any change to the picture
use a new \`id\`.
`;
}

export function firstPrompt(job) {
  // Une ligne, sans guillemets ni caracteres speciaux : elle passe comme argument de la ligne de commande.
  return `/segment-zero-style:sz-start Read ${fwd(job.inboxRel)}/studio/BRIEF.md first. It is the owner's order for this Short and it says how this unattended session talks to the Studio SZ dashboard. Then start.`;
}
export function coldPrompt(job) {
  return `/segment-zero-style:sz-start Continue the Short ${job.slug}. A previous session worked on it. Read ${fwd(job.inboxRel)}/studio/BRIEF.md first, then episodes/${job.slug}/STATUS.md, and go on from there.`;
}

const today = () => new Date().toISOString().slice(0, 10);
const STOPS = { look: 'the look frame (stop 1)', animatic: 'the animatic of the whole film (stop 2)', final: 'the final film (stop 3, Gate C)' };

export function resumePrompt(job, input) {
  const tail = `\nAs always, finish the turn by writing ${fwd(job.inboxRel)}/studio/signal.json (BRIEF.md).`;
  switch (input.type) {
    case 'approve':
      return `The owner approved ${STOPS[input.stop] || input.stop} in the Studio SZ dashboard on ${today()}. Write it into STATUS.md as approved by the user, then continue with the kit's next step.` + tail;
    case 'notes':
      return `Notes from the owner on ${STOPS[input.stop] || input.stop}, sent from the Studio SZ dashboard on ${today()}. Their exact words are between the two lines:\n----------\n${input.text}\n----------\nHandle them the kit's way (sz-visual → references/feedback.md), then show the same stop again.` + tail;
    case 'answer':
      return `Answer from the owner (Studio SZ dashboard, ${today()}). Their exact words are between the two lines:\n----------\n${input.text}\n----------\nContinue.` + tail;
    case 'phase':
      return `Continue with the next step.` + tail;
    case 'render_done':
      return `The render queue finished your request "${input.id}": ${input.out} · ${input.frames} frames · ${input.secPerFrame} s per frame measured · black-frame check on every chunk and on the joined file: ${input.black}. Continue with the kit's next step.` + tail;
    case 'render_failed':
      return `The render queue could not finish your request "${input.id}": ${input.reason}. Logs: ${input.logs}. Find the cause in the film (do not render in final quality yourself), then ask the queue again or write a "blocked" signal.` + tail;
    case 'no_signal':
      return `Your last turn ended without ${fwd(job.inboxRel)}/studio/signal.json, so the dashboard cannot know where you are. If work is left, continue it. Then write the signal file as BRIEF.md says and end the turn.`;
    case 'continue':
      return `The previous turn was interrupted (${input.reason}). Read episodes/${job.slug}/STATUS.md if you need to, then go on where you stopped.` + tail;
    default:
      throw new Error('prompt inconnu ' + input.type);
  }
}
