# audio/tools/mix.py (episode copy; the workspace has no tools/mix.py and this session may not write in tools/).
# python mix.py [--hook]  → audio/mix.wav (or mix_hook.wav), stems and report in qc/<slug>/sound/. Follows sz-sound/references/mix.md:
# voice untouched in time, music 13–15 LU under the voice with a duck of at most 3 dB and a hole before the twist, SFX from events.json
# (hits by peak on the word time, beds by start), master to -14 LUFS integrated and true peak <= -2 dBTP, then the checks.
import sys, os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP = os.path.dirname(A); SLUG = os.path.basename(EP); QC = os.path.join(EP, '..', '..', 'qc', SLUG, 'sound'); os.makedirs(QC, exist_ok=True)
SR = 48000; HOOK = '--hook' in sys.argv
TL = json.load(open(EP + '/timeline.json', encoding='utf-8')); W = TL['words']; T = lambda i: W[i]['t0']; DUR = TL.get('film_dur', TL['dur']) + .016
EV = json.load(open(A + '/events.json', encoding='utf-8')); N = int(DUR * SR)
def dec(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
db = lambda x: 20 * np.log10(max(x, 1e-9)); lin = lambda d: 10 ** (d / 20); rms = lambda x: np.sqrt((x ** 2).mean() + 1e-12)
meter = pyln.Meter(SR); lufs = lambda x: meter.integrated_loudness(x) if len(x) > SR * .5 else -99
def put(buf, y, t0):
    a = int(round(t0 * SR)); s = max(0, -a); a = max(a, 0); n = min(len(y) - s, len(buf) - a)
    if n > 0: buf[a:a + n] += y[s:s + n]
# voice: the user's final take, never re-timed
vo = np.zeros((N, 2)); v = dec(A + '/vo/take_v1.mp3'); vo[:min(N, len(v))] = v[:N]
fr = SR // 20; nf = N // fr; vpk = np.abs(vo[:nf * fr]).max(1).reshape(nf, fr).max(1); VP = np.percentile(vpk[vpk > 1e-3], 99); VR = rms(vo[np.abs(vo).max(1) > 1e-3]); LV = lufs(vo)
# sfx
sfx = np.zeros((N, 2)); sheet = []; used = set(); TR = EV.get('trim', {})   # global trims in dB per kind, set after the first mix report
for e in EV['events']:
    assert e['sfx'] not in used, 'file used twice: ' + e['sfx']; used.add(e['sfx'])
    y, sr = sf.read(f"{A}/sfx/{e['sfx']}.wav", always_2d=True); t = T(e['i']) + e['dt']
    if e['kind'] == 'bed':
        n = int(e['dur'] * SR); y = np.tile(y, (int(np.ceil(n / len(y))), 1))[:n].copy(); f = max(1, int(e.get('fade', .2) * SR)); f = min(f, n // 2)
        y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; g = VR * lin(e['db'] + TR.get('bed', 0)) / rms(y); y *= g; pk = np.abs(y).max()
        if pk > VP * .7: y *= VP * .7 / pk
        put(sfx, y, t); t0 = t
    else:
        assert e['db'] <= 0, 'cue above the voice peaks: ' + e['sfx']; k = int(np.abs(y).max(1).argmax()); g = VP * lin(e['db'] + TR.get('hit', 0)) / np.abs(y).max(); y = y * g; t0 = t - k / SR; put(sfx, y, t0)
    sheet.append((t, e['kind'], e['sfx'], e['db'], W[e['i']]['w'], e['event']))
# music
m = EV['music']; mu = dec(A + '/' + m['file']); s0 = int(m['start'] * SR); mus = np.zeros((N, 2)); seg = mu[s0:s0 + N]; mus[:len(seg)] = seg
mus *= lin(LV - m['lu_under_voice'] - lufs(mus))
env = np.sqrt(np.convolve((vo ** 2).mean(1), np.ones(fr * 3) / (fr * 3), 'same')); act = np.clip((db_arr := 20 * np.log10(env + 1e-9)) - (db(VR) - 22), 0, 12) / 12
g = -m['duck_db'] * act; h = m['hole']; ht = T(h['i']) + h['dt']; tt = np.arange(N) / SR
ramp = np.clip((tt - ht) / .12, 0, 1) * np.clip((ht + h['dur'] - tt) / .25, 0, 1); g = g + h['db'] * ramp
g += -60 * np.clip((tt - (DUR - m['end_fade'])) / m['end_fade'], 0, 1); g[:int(.02 * SR)] += np.linspace(-40, 0, int(.02 * SR))
mus *= lin(1) * (10 ** (g / 20))[:, None]
if HOOK: n = int((T(25) + .25) * SR); vo, sfx, mus = vo[:n], sfx[:n], mus[:n]; f = int(.2 * SR); fo = np.linspace(1, 0, f)[:, None]; sfx[-f:] *= fo; mus[-f:] *= fo
mix = vo + sfx + mus
def tp(x): return db(np.abs(resample_poly(x, 4, 1, axis=0)).max())
def limit(x, ceil_db):
    c = lin(ceil_db); pk = np.abs(resample_poly(x, 4, 1, axis=0)).reshape(len(x), 4, 2).max((1, 2)); gr = np.minimum(1, c / np.maximum(pk, 1e-9)); w = int(.005 * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    gr = uniform_filter1d(minimum_filter1d(gr, 2 * w + 1), w); return x * gr[:, None]
for _ in range(4):
    mix *= lin(-14 - lufs(mix)); mix = limit(mix, -2.3)
G = rms(mix) / rms(vo + sfx + mus)   # overall gain, for the stems
out = A + ('/mix_hook.wav' if HOOK else '/mix.wav'); sf.write(out, mix, SR, subtype='PCM_24')
if not HOOK: sf.write(QC + '/sfx.wav', sfx * G, SR, subtype='PCM_16'); sf.write(QC + '/music.wav', mus * G, SR, subtype='PCM_16')
# report
h5 = int(5.5 * SR); R = []
R.append(f'file: {out}   duration {len(mix) / SR:.2f} s')
R.append(f'integrated loudness: {lufs(mix):.2f} LUFS (target -14 ±0.5)   true peak: {tp(mix):.2f} dBTP (max -2)')
R.append(f'voice {LV:.1f} LUFS · music {lufs(mus):.1f} LUFS → music {LV - lufs(mus):.1f} LU under the voice (target 13–15, measured with duck and hole)')
R.append(f'first 5.5 s: voice {lufs(vo[:h5]):.1f} · sfx {lufs(sfx[:h5]):.1f} → sfx {lufs(vo[:h5]) - lufs(sfx[:h5]):.1f} LU under the voice (target about 5–6)')
R.append(f'whole film: sfx {lufs(sfx):.1f} LUFS → {LV - lufs(sfx):.1f} LU under the voice')
R.append(f'cues: {len(sheet)} in {DUR:.1f} s = {len(sheet) / DUR:.2f} per second · in the first 5.5 s: {sum(1 for s in sheet if s[0] < 5.5)}')
R.append(f'cue peaks above the voice peaks (p99 {db(VP):.1f} dBFS): {"none" if np.abs(sfx).max() <= VP else "summed beds and hits reach " + format(db(np.abs(sfx).max()), ".1f") + " dBFS"}')
R.append(f'music: start {m["start"]:.2f} s in the track · hole {ht:.2f}–{ht + h["dur"]:.2f} s at {h["db"]} dB · final hit of the track on {T(260) and W[260]["t1"]:.2f} s (end of the last word)')
gaps = []; ts = sorted(s[0] for s in sheet if s[1] != 'bed'); 
for a, b in zip(ts, ts[1:]):
    if b - a > 3: gaps.append(f'{a:.1f}–{b:.1f}')
R.append('stretches over 3 s without a hit or whoosh: ' + (', '.join(gaps) or 'none'))
txt = '\n'.join(R); print(txt)
if not HOOK:
    open(A + '/mix_report.txt', 'w', encoding='utf-8').write(txt + '\n\nCUE SHEET (time · kind · file · dB · word · event)\n' + '\n'.join(f'{s[0]:6.2f}  {s[1]:6s} {s[2]:14s} {s[3]:4d}  {s[4]:12s} {s[5]}' for s in sorted(sheet)))
