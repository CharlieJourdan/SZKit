"""tools/vo.py - voice file -> audio/vo.wav + timeline.json (kit spec: sz-story references/timeline.md).

CHANNEL RULE (user decision 2026-12-04): the voice files are FINAL. This tool never changes
tempo, never inserts or caps pauses, never trims inside the take. vo.wav is the take as it is
(only converted to 48 kHz WAV); word times come from local Whisper (faster-whisper).

  python tools/vo.py <slug> --transcribe          # whisper word times -> audio/vo/whisper_words.json + raw text
  python tools/vo.py <slug> --words               # print the indexed word list of lines.json
  python tools/vo.py <slug>                       # align lines.json to the whisper words -> timeline.json + checks
"""
import sys, json, re, subprocess, difflib, unicodedata, pathlib, argparse

ROOT = pathlib.Path(__file__).resolve().parent.parent


_U = ['zero', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize']
_T = {20: 'vingt', 30: 'trente', 40: 'quarante', 50: 'cinquante', 60: 'soixante'}


def fr_num(n):
    if n < 17: return _U[n]
    if n < 20: return 'dix' + _U[n - 10]
    if n < 70:
        t, u = n // 10 * 10, n % 10
        return _T[t] + ('etun' if u == 1 else _U[u] if u else '')
    if n < 80: return 'soixante' + ('etonze' if n == 71 else fr_num(n - 60))
    if n < 100: return 'quatrevingt' + (fr_num(n - 80) if n > 80 else 's')
    if n < 1000:
        h, r = n // 100, n % 100
        return ('' if h == 1 else _U[h]) + 'cent' + (fr_num(r) if r else ('s' if h > 1 else ''))
    if n < 1000000:
        k, r = n // 1000, n % 1000
        return ('' if k == 1 else fr_num(k)) + 'mille' + (fr_num(r) if r else '')
    return str(n)


def norm(w):
    w = w.lower().replace(' ', '').replace(' ', '')
    m = re.fullmatch(r'\W*(\d+)\s*h\W*', w)
    if m: return fr_num(int(m.group(1))) + 'heures'
    if re.fullmatch(r'\W*000\W*', w): return 'mille'
    m = re.fullmatch(r'\W*(\d+)\W*', w)
    if m: return fr_num(int(m.group(1)))
    w = unicodedata.normalize('NFKD', w)
    w = ''.join(c for c in w if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]', '', w)


def find_take(ep):
    takes = sorted((ep / 'audio' / 'vo').glob('take_v*.*'))
    takes = [t for t in takes if t.suffix.lower() in ('.wav', '.mp3', '.m4a', '.flac')]
    if not takes:
        sys.exit('no take in audio/vo/')
    return takes[-1]


def make_wav(ep):
    take = find_take(ep)
    out = ep / 'audio' / 'vo.wav'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(take), '-ar', '48000', '-c:a', 'pcm_s16le', str(out)], check=True)
    return out


def transcribe(ep, model='large-v3', lang='fr'):
    from faster_whisper import WhisperModel
    import numpy as np
    wav = make_wav(ep)
    # decode with ffmpeg ourselves (16 kHz mono float32): avoids the PyAV version clash in faster-whisper
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(wav), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    try:
        m = WhisperModel(model, device='cuda', compute_type='float16')
        segs, _ = m.transcribe(audio, language=lang, word_timestamps=True, vad_filter=False, beam_size=5)
        segs = list(segs)
    except Exception as e:  # no CUDA libs: CPU
        print('cuda failed (%s), using cpu' % str(e)[:80])
        m = WhisperModel(model, device='cpu', compute_type='int8')
        segs, _ = m.transcribe(audio, language=lang, word_timestamps=True, vad_filter=False, beam_size=5)
        segs = list(segs)
    words = [{'w': w.word.strip(), 't0': round(w.start, 3), 't1': round(w.end, 3)} for s in segs for w in (s.words or [])]
    (ep / 'audio' / 'vo' / 'whisper_words.json').write_text(json.dumps(words, ensure_ascii=False, indent=0), encoding='utf-8')
    text = ' '.join(s.text.strip() for s in segs)
    (ep / 'audio' / 'vo' / 'whisper_text.txt').write_text('\n'.join(s.text.strip() for s in segs), encoding='utf-8')
    print(text)
    return words


def script_words(ep):
    lines = json.loads((ep / 'lines.json').read_text(encoding='utf-8'))
    out = []
    for ln in lines:
        toks, pre = [], ''
        for w in ln['text'].split():          # French punctuation stands alone (« : ? ! »): glue it to its word
            if norm(w) == '':
                if w in ('«', '"', '(') or not toks:
                    pre += w + ' '
                else:
                    toks[-1] += ' ' + w
            else:
                toks.append(pre + w); pre = ''
        for w in toks:
            out.append({'w': w, 'line': ln['id']})
    return lines, out


def duration(wav):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)], capture_output=True, text=True)
    return float(r.stdout.strip())


def align(ep):
    import numpy as np, soundfile as sf
    lines, sw = script_words(ep)
    wav = ep / 'audio' / 'vo.wav'
    if not wav.exists():
        make_wav(ep)
    hw = json.loads((ep / 'audio' / 'vo' / 'whisper_words.json').read_text(encoding='utf-8'))
    # whisper tokens may hold several script words ("l'antifraude") or hyphens; compare on characters
    a = [norm(x['w']) for x in sw]
    b = [norm(x['w']) for x in hw]
    # character-level mapping: each script char -> time by interpolation inside the whisper word
    sa = ''.join(a); sb = ''.join(b)
    tb = []
    for x, n in zip(hw, b):
        L = max(len(n), 1)
        for k in range(len(n)):
            tb.append((x['t0'] + (x['t1'] - x['t0']) * k / L, x['t0'] + (x['t1'] - x['t0']) * (k + 1) / L))
    sm = difflib.SequenceMatcher(None, sa, sb, autojunk=False)
    ratio = sm.ratio()
    cmap = [None] * len(sa)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n):
            cmap[i + k] = tb[j + k]
    words = []
    pos = 0
    for idx, (x, n) in enumerate(zip(sw, a)):
        ts = [c for c in cmap[pos:pos + len(n)] if c]
        pos += len(n)
        words.append({'i': idx, 'w': x['w'], 't0': round(ts[0][0], 3) if ts else None, 't1': round(ts[-1][1], 3) if ts else None, 'line': x['line']})
    # fill words without a match (digits vs spelled numbers etc.) between neighbours
    for k, w in enumerate(words):
        if w['t0'] is None:
            prev = next((words[j]['t1'] for j in range(k - 1, -1, -1) if words[j]['t1'] is not None), 0.0)
            nxt = next((words[j]['t0'] for j in range(k + 1, len(words)) if words[j]['t0'] is not None), prev + 0.25)
            run = [j for j in range(k, len(words)) if words[j]['t0'] is None]
            run = [j for n_, j in enumerate(run) if j == k + n_]
            step = (nxt - prev) / len(run)
            for n_, j in enumerate(run):
                words[j]['t0'] = round(prev + step * n_, 3); words[j]['t1'] = round(prev + step * (n_ + 1), 3)
    for k in range(1, len(words)):
        if words[k]['t0'] < words[k - 1]['t0']:
            words[k]['t0'] = words[k - 1]['t0']
        words[k]['t1'] = max(words[k]['t1'], words[k]['t0'] + 0.02)
    dur = round(duration(wav), 3)
    tl = {'dur': dur, 'lines': lines, 'words': words}
    (ep / 'timeline.json').write_text(json.dumps(tl, ensure_ascii=False), encoding='utf-8')
    # ---- checks
    print('similarity (characters, normalised): %.4f' % ratio)
    wa = a; wb = b
    smw = difflib.SequenceMatcher(None, wa, wb, autojunk=False)
    nd = 0
    for tag, i1, i2, j1, j2 in smw.get_opcodes():
        if tag != 'equal':
            if ''.join(wa[i1:i2]) == ''.join(wb[j1:j2]):
                continue
            nd += 1
            print('  DIFF script[%d:%d]=%s | heard=%s @%.2fs' % (i1, i2, ' '.join(x['w'] for x in sw[i1:i2]), ' '.join(x['w'] for x in hw[j1:j2]), hw[min(j1, len(hw) - 1)]['t0']))
    print('differences: %d' % nd)
    x, sr = sf.read(str(wav)); x = x if x.ndim == 1 else x.mean(1)
    rms = lambda s: 20 * np.log10(max(np.sqrt(np.mean(s ** 2)), 1e-9))
    whole = rms(x[np.abs(x) > 10 ** (-50 / 20)])
    for ln in lines:
        ws = [w for w in words if w['line'] == ln['id']]
        seg = x[int(ws[0]['t0'] * sr):int(ws[-1]['t1'] * sr)]
        d = rms(seg) - whole if len(seg) else 0
        flag = '  <-- LEVEL' if d < -6 or d > 4 else ''
        print('  %-4s %6.2f-%6.2f  %+5.1f dB%s' % (ln['id'], ws[0]['t0'], ws[-1]['t1'], d, flag))
    sp = words[-1]['t1'] - words[0]['t0']
    print('dur %.2f s, %d words, %.0f wpm (voice is final: reported, not changed)' % (dur, len(words), len(words) / sp * 60))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('slug'); ap.add_argument('--transcribe', action='store_true'); ap.add_argument('--words', action='store_true')
    ap.add_argument('--lang', default='fr')
    a = ap.parse_args()
    ep = ROOT / 'episodes' / a.slug
    if a.transcribe:
        transcribe(ep, lang=a.lang)
    elif a.words:
        _, sw = script_words(ep)
        print(' '.join('%d:%s' % (i, w['w']) for i, w in enumerate(sw)))
    else:
        align(ep)
