# Word timeline from a FINAL voice file (channel rule: the user's voice is never re-timed, stretched or trimmed).
#   python tools/vo.py <slug> [--words]
# Inputs : episodes/<slug>/audio/vo/take_v1.(wav|mp3), episodes/<slug>/lines.json
# Outputs: episodes/<slug>/audio/vo.wav (48 kHz, same samples in time, format conversion only), episodes/<slug>/timeline.json,
#          qc/transcripts/<slug>_words.json (Whisper words), a check report on stdout (similarity, every difference, level per sentence, wpm)
import sys, json, re, subprocess, difflib, unicodedata, pathlib
import numpy as np, soundfile as sf
slug = sys.argv[1]; EP = pathlib.Path('episodes') / slug
take = next(p for p in [EP/'audio/vo/take_v1.wav', EP/'audio/vo/take_v1.mp3'] if p.exists())
lines = json.load(open(EP/'lines.json', encoding='utf-8'))
sw = []
for l in lines:
    for w in l['text'].split():
        if sw and sw[-1][1] == l['id'] and not re.search(r'\w', w): sw[-1] = (sw[-1][0] + ' ' + w, l['id'])   # French ' ?' ' !' ' :' stay with their word
        else: sw.append((w, l['id']))
if '--words' in sys.argv:
    for i, (w, l) in enumerate(sw): print(i, l, w)
    sys.exit(0)
NUM = {'4':'quatre','5':'cinq','6':'six','7':'sept','8':'huit','9':'neuf','10':'dix','28':'vingt-huit','36':'trente-six','40':'quarante',
       '8ème':'huitième','7ème':'septième','10ème':'dixième','9ème':'neuvième','8e':'huitième','7e':'septième','10e':'dixième','9e':'neuvième','oeuf':'œuf','oeufs':'œufs'}
def norm(w):
    w = unicodedata.normalize('NFC', w.lower()).replace('’', "'")
    w = re.sub(r"[^\w'\-œ]", '', w).strip("-'")
    return NUM.get(w, w)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(take), '-ar', '48000', '-c:a', 'pcm_s16le', str(EP/'audio/vo.wav')], check=True)
wj = pathlib.Path('qc/transcripts') / f'{slug}_words.json'
subprocess.run([sys.executable, 'tools/whisper_words.py', str(EP/'audio/vo.wav'), str(wj), 'fr'], check=True, stdout=subprocess.DEVNULL)
hw = []
for w in json.load(open(wj, encoding='utf-8'))['words']:
    if hw and (w['w'][:1] in "'’-" or hw[-1]['w'][-1:] in "'’"): hw[-1] = {'w': hw[-1]['w'] + w['w'], 't0': hw[-1]['t0'], 't1': w['t1']}   # Whisper splits l 'une, Là -bas
    elif norm(w['w']): hw.append(w)
a = [norm(w) for w, _ in sw]; b = [norm(w['w']) for w in hw]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
t = [None] * len(a); diffs = []
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): t[i1 + k] = (hw[j1 + k]['t0'], hw[j1 + k]['t1'])
    else:
        diffs.append((' '.join(w for w, _ in sw[i1:i2]) or '-', ' '.join(w['w'] for w in hw[j1:j2]) or '-'))
        if i2 > i1 and j2 > j1:   # spread the heard span over the script words, by letter count
            s0, s1 = hw[j1]['t0'], hw[j2 - 1]['t1']; L = [max(1, len(x)) for x in a[i1:i2]]; c = 0
            for k in range(i2 - i1): t[i1 + k] = (s0 + (s1 - s0) * c / sum(L), s0 + (s1 - s0) * (c + L[k]) / sum(L)); c += L[k]
for i in range(len(t)):   # script words nobody heard: squeeze between neighbours
    if t[i] is None:
        p = t[i - 1][1] if i and t[i - 1] else 0.0
        n = next((t[k][0] for k in range(i + 1, len(t)) if t[k]), p + 0.2)
        t[i] = (p, n)
x, sr = sf.read(EP/'audio/vo.wav'); dur = len(x) / sr
words = [{'i': i, 'w': w, 't0': round(t[i][0], 3), 't1': round(t[i][1], 3), 'line': l} for i, (w, l) in enumerate(sw)]
json.dump({'dur': round(dur, 3), 'lines': lines, 'words': words}, open(EP/'timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'similarity {sm.ratio():.4f}   words {len(a)}   dur {dur:.2f} s   rate {len(a) / (words[-1]["t1"] - words[0]["t0"]) * 60:.0f} wpm (voice kept as delivered)')
print('differences (script | heard):'); [print('  ', d[0], '|', d[1]) for d in diffs] or print('   none')
rms = lambda s: 20 * np.log10(max(1e-9, float(np.sqrt(np.mean(s ** 2)))))
allr = rms(x[np.abs(x) > 1e-3]); print(f'level per sentence vs whole ({allr:.1f} dBFS):')
for l in lines:
    ws = [w for w in words if w['line'] == l['id']]; seg = x[int(ws[0]['t0'] * sr):int(ws[-1]['t1'] * sr)]; d = rms(seg) - allr
    print(f"   {l['id']:>4} {ws[0]['t0']:6.2f}-{ws[-1]['t1']:6.2f} {d:+5.1f} dB {'  <-- FLAG' if d < -6 or d > 4 else ''}")
