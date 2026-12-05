"""mix.py [--hook] [--report-only]   (run from the episode folder)
Kit spec: sz-sound/references/mix.md. Lives in the episode folder (workspace tools/ is not ours).
Inputs : audio/vo.wav, timeline.json, audio/music_plan.json, audio/events.json (+ events_p*.json),
         audio/sfx/kit.json (cut files in audio/sfx/<name>.wav)
Outputs: audio/mix.wav (48 kHz stereo, -14 LUFS, TP <= -2 dBTP), <qc>/sfx.wav, <qc>/music.wav, <qc>/report.txt
The voice is never processed on its own: it only receives the one master gain of the whole mix.
"""
import sys, json, glob, os, subprocess, hashlib, argparse
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import resample_poly

SR = 48000
QC = '../../qc/oeufs-crus/sound'


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def db(x): return 20 * np.log10(max(x, 1e-12))
def lin(d): return 10 ** (d / 20)


def env_points(n, pts, default=1.0):
    """pts: list of (t, gain_lin); linear interpolation, flat outside."""
    if not pts: return np.full(n, default)
    pts = sorted(pts)
    t = np.arange(n) / SR
    return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])


def fade(x, a, b):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    na, nb = min(na, len(x) // 2), min(nb, len(x) // 2)
    if na > 0: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb > 0: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x


def win_rms(x, w):
    m = (x ** 2).mean(axis=1)
    n = max(1, int(w * SR))
    if len(m) <= n: return np.sqrt(m.mean()), 0
    c = np.cumsum(np.concatenate([[0], m]))
    r = (c[n:] - c[:-n]) / n
    i = int(np.argmax(r))
    return float(np.sqrt(r[i])), i


def true_peak(x):
    return float(np.abs(resample_poly(x, 4, 1, axis=0)).max())


def limit(x, ceil_db=-2.0):
    """look-ahead peak limiter on the 4x oversampled detector."""
    c = lin(ceil_db - 0.15)
    for _ in range(6):
        up = np.abs(resample_poly(x, 4, 1, axis=0)).max(axis=1)
        pk = up[:len(x) * 4].reshape(-1, 4).max(axis=1)
        if pk.max() <= lin(ceil_db): break
        g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
        L = int(0.004 * SR)
        from scipy.ndimage import minimum_filter1d, uniform_filter1d
        g = minimum_filter1d(g, 2 * L + 1)
        g = uniform_filter1d(g, L)
        x = x * g[:, None]
    return x


def lufs(x, meter):
    if len(x) < SR: return -99.0
    v = meter.integrated_loudness(x)
    return v if np.isfinite(v) else -99.0


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--hook', action='store_true'); ap.add_argument('--report-only', action='store_true')
    a = ap.parse_args()
    os.makedirs(QC, exist_ok=True)
    tl = json.load(open('timeline.json')); W = tl['words']
    T = lambda i: W[i]['t0']
    plan = json.load(open('audio/music_plan.json'))
    film = float(plan.get('film_dur', tl['dur']))
    if a.hook: film = T(plan['hook_end_word']) if 'hook_end_word' in plan else plan['hook_end']
    N = int(round(film * SR))
    meter = pyln.Meter(SR)
    fails, warns, rep = [], [], []

    # voice
    vo = load('audio/vo.wav')
    v = np.zeros((N, 2)); n = min(N, len(vo)); v[:n] = vo[:n]
    act = np.sqrt((v ** 2).mean(axis=1)); frame = int(.05 * SR)
    fr = np.sqrt((act[:len(act) // frame * frame].reshape(-1, frame) ** 2).mean(axis=1))
    v_act = float(np.sqrt((fr[fr > fr.max() * 0.05] ** 2).mean()))        # speech-active RMS
    v_p99 = float(np.percentile(np.abs(v).max(axis=1)[act > 1e-4], 99.9))
    v_l = lufs(v, meter)

    # music bed
    mus = np.zeros((N, 2))
    src = load(plan['file'])
    xf = plan.get('xfade', 0.25)
    secs = plan['sections']
    for k, s in enumerate(secs):
        f0 = s['film_t0']; f1 = secs[k + 1]['film_t0'] if k + 1 < len(secs) else film + 0.01
        a0 = max(0.0, f0 - (xf if k else 0)); a1 = min(film, f1 + (xf if k + 1 < len(secs) else 0))
        tr0 = s['track_t0'] + (a0 - f0)
        seg = src[int(round(tr0 * SR)):int(round(tr0 * SR)) + int(round((a1 - a0) * SR))]
        seg = fade(seg, xf * 2 if k else 0.02, xf * 2 if k + 1 < len(secs) else 0.02)
        i0 = int(round(a0 * SR)); seg = seg[:N - i0]; mus[i0:i0 + len(seg)] += seg
    g = np.full(N, lin(plan['db']))
    pts = []
    for e in plan.get('env', []):      # {t0, t1, db, ramp}
        r = e.get('ramp', 0.15)
        pts += [(e['t0'] - r, 0.0), (e['t0'], e['db']), (e['t1'], e['db']), (e['t1'] + r, 0.0)]
    if pts:
        pts = sorted(pts); t = np.arange(N) / SR
        g *= 10 ** (np.interp(t, [p[0] for p in pts], [p[1] for p in pts]) / 20)
    # tail fade
    tf = plan.get('tail_fade', 0.0)
    if tf and not a.hook:
        k = int(tf * SR); g[-k:] *= np.linspace(1, 0, k)
    # duck <= 3 dB under the voice
    from scipy.ndimage import uniform_filter1d
    e = np.sqrt(uniform_filter1d((v ** 2).mean(axis=1), int(.12 * SR)))
    duck = np.clip(e / (v_act * 0.5 + 1e-9), 0, 1) * plan.get('duck_db', 2.5)
    duck = uniform_filter1d(duck, int(.2 * SR))
    g *= 10 ** (-duck / 20)
    mus *= g[:, None]

    # cues
    ev = []
    for f in ['audio/events.json'] + sorted(glob.glob('audio/events_p*.json')):
        if os.path.exists(f): ev += json.load(open(f, encoding='utf-8'))
    kit = {k['name']: k for k in json.load(open('audio/sfx/kit.json', encoding='utf-8'))}
    sfx = np.zeros((N, 2)); cache = {}; hashes = {}; rows = []; used = {}
    for c in ev:
        t = T(c['i']) + c.get('dt', 0.0)
        if t >= film: continue
        name = c['sfx']
        if name not in kit: fails.append(f"cue {name}: not in kit"); continue
        used[name] = used.get(name, 0) + 1
        if name not in cache:
            x = load(f"audio/sfx/{name}.wav")
            h = hashlib.md5(x.tobytes()).hexdigest()
            if h in hashes and hashes[h] != name: fails.append(f"duplicate content: {name} = {hashes[h]}")
            hashes[h] = name
            r, i = win_rms(x, 0.2)
            cache[name] = (x, r, i, float(np.sqrt((x ** 2).mean())), int(np.argmax(np.abs(x).max(axis=1))))
        x, r200, i200, rall, ipk = cache[name]
        kind = c['kind']
        if kind == 'bed':
            d = c.get('dur', len(x) / SR); fd = c.get('fade', 0.4)
            seg = x[:int(d * SR)]
            if len(seg) < int(d * SR):                      # loop with crossfade if the recording is short
                reps = int(np.ceil(d * SR / max(1, len(x)))) ; seg = np.concatenate([fade(x, .05, .05)] * reps)[:int(d * SR)]
            seg = fade(seg, fd, fd)
            gain = v_act * lin(c['db']) / max(float(np.sqrt((seg ** 2).mean())), 1e-9)
            i0 = int(round(t * SR)); when = t
        else:
            seg = fade(x, 0.006, 0.01)
            gain = v_act * lin(c['db']) / max(r200, 1e-9)
            i0 = int(round(t * SR)) - ipk; when = (i0 + ipk) / SR
        pk = float(np.abs(seg).max()) * gain
        note = ''
        if pk > v_p99:                                     # nothing may startle
            gain *= v_p99 / pk; note = f"capped {db(v_p99 / pk):.1f} dB"; pk = v_p99
        s0 = max(0, -i0); i0 = max(0, i0); seg = seg[s0:s0 + N - i0]
        sfx[i0:i0 + len(seg)] += seg * gain
        if kind != 'bed' and abs(when - t) > 0.03: fails.append(f"alignment {name}: {when - t:+.3f}s")
        rows.append((t, kind, name, c['db'], db(pk), note, c.get('event', '')))
    for k_, n_ in used.items():
        if n_ > 1: fails.append(f"{k_} used {n_} times (each file once)")

    # sum and master
    mix = v + mus + sfx
    l0 = lufs(mix, meter); gm = lin(-14 - l0)
    mix = limit(mix * gm)
    l1 = lufs(mix, meter)
    if abs(l1 + 14) > 0.15: mix = limit(mix * lin(-14 - l1)); l1 = lufs(mix, meter)
    tp = db(true_peak(mix))
    if not a.report_only:
        sf.write('audio/mix_hook.wav' if a.hook else 'audio/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
        sf.write(f'{QC}/sfx.wav', (sfx * gm).astype(np.float32), SR, subtype='PCM_16')
        sf.write(f'{QC}/music.wav', (mus * gm).astype(np.float32), SR, subtype='PCM_16')
        sf.write(f'{QC}/voice.wav', (v * gm).astype(np.float32), SR, subtype='PCM_16')

    # report
    m_l = lufs(mus, meter); s5 = lufs(sfx[:int(5.5 * SR)], meter); v5 = lufs(v[:int(5.5 * SR)], meter)
    ncue = len(rows); cps = ncue / film
    def chk(name, ok, val, target, warn=False):
        rep.append(f"{'ok  ' if ok else ('WARN' if warn else 'FAIL')} {name}: {val}   (target {target})")
        if not ok: (warns if warn else fails).append(name)
    chk('integrated loudness', abs(l1 + 14) <= 0.5, f"{l1:.2f} LUFS", '-14 ± 0.5')
    chk('true peak', tp <= -2.0, f"{tp:.2f} dBTP", '<= -2')
    if not a.hook: chk('music under voice', 13 <= v_l - m_l <= 15, f"{v_l - m_l:.1f} LU", '13..15')
    else: rep.append(f"info music under voice in the hook: {v_l - m_l:.1f} LU")
    chk('SFX layer first 5.5 s', 4 <= v5 - s5 <= 8, f"{v5 - s5:.1f} LU under the voice", 'about 5-6')
    chk('cues per second', cps >= 0.8, f"{cps:.2f} ({ncue} cues / {film:.1f} s)", '~1', warn=True)
    first_bass = [r for r in rows if r[0] <= 1.8 and ('bass' in r[2] or 'thump' in r[2] or 'boom' in r[2] or 'sub' in r[2])]
    chk('bass under the first blow', len(first_bass) > 0, f"{[r[2] for r in first_bass]}", 'a bass hit within 1.8 s')
    for h in plan.get('holes', []):
        if h['t0'] >= film: continue
        i0, i1 = int((h['t0'] + .1) * SR), int((h['t1'] - .1) * SR)
        ins = np.sqrt((mus[i0:i1] ** 2).mean()); j0 = int(max(0, h['t0'] - 3) * SR)
        out = np.sqrt((mus[j0:int((h['t0'] - .3) * SR)] ** 2).mean())
        d = db(g[(i0 + i1) // 2] / (lin(plan['db']))) if True else 0
        chk('twist hole', -20.5 <= d <= -15.5, f"{d:.1f} dB envelope ({db(ins / max(out, 1e-9)):.1f} dB measured vs before)", '-18 ± 2')
    chk('length', abs(len(mix) / SR - film) < 0.02, f"{len(mix) / SR:.2f} s", f"{film:.2f} s")
    rep.append(f"info voice {v_l:.1f} LUFS, music {m_l:.1f} LUFS, voice p99.9 peak {db(v_p99):.1f} dBFS, master gain {db(gm):+.1f} dB")
    rep.append('cues:')
    for r in sorted(rows): rep.append(f"  {r[0]:6.2f} {r[1]:6s} {r[2]:28s} {r[3]:+4.0f} dB  peak {r[4]:6.1f}  {r[5]:12s} {r[6]}")
    for f_ in fails: rep.append(f"FAIL {f_}")
    txt = '\n'.join(rep)
    open(f"{QC}/report{'_hook' if a.hook else ''}.txt", 'w', encoding='utf-8').write(txt)
    sys.stdout.reconfigure(encoding='utf-8'); print(txt)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
