# tools/music.py: measure music candidates for a Short (sz-sound, references/music.md).
#   python tools/music.py measure <files...> --key <T(key word) s> --last <end of the last word s>
# For each file: tempo, beat grid, downbeats (strongest phase of 4), windows of full energy, quiet holes, the main hits, the main final hit;
# prints music_start for the hook (a downbeat inside a full window minus T(key word)) and section B starts so the final hit lands on --last.
# Decoding goes through ffmpeg (mp3 or wav). numpy + scipy only.
import sys, subprocess, argparse, json
import numpy as np
from scipy.signal import find_peaks

SR = 22050

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def onset_env(x, hop=512, n=2048):
    win = np.hanning(n); frames = 1 + (len(x) - n) // hop
    S = np.empty((frames, n // 2 + 1), dtype=np.float32)
    for i in range(frames): S[i] = np.abs(np.fft.rfft(x[i * hop:i * hop + n] * win))
    L = np.log1p(30 * S); d = np.diff(L, axis=0); d[d < 0] = 0
    env = d.sum(axis=1); env = np.concatenate([[0], env]); rms = np.sqrt((S ** 2).mean(axis=1))
    low = np.sqrt((S[:, :12] ** 2).mean(axis=1))          # < ~130 Hz: weight of a hit
    return env / (env.max() + 1e-9), rms, low, hop / SR

def tempo(env, dt):
    e = env - env.mean(); ac = np.correlate(e, e, 'full')[len(e) - 1:]
    lo, hi = int(60 / 200 / dt), int(60 / 60 / dt); lag = lo + int(np.argmax(ac[lo:hi])); bpm = 60 / (lag * dt)
    while bpm > 160: bpm /= 2
    while bpm < 80: bpm *= 2
    return bpm

def beats(env, dt, bpm, dur):
    per = 60 / bpm; best, off = -1, 0
    for o in np.arange(0, per, dt):
        idx = ((o + np.arange(0, dur - o - per, per)) / dt).astype(int); idx = idx[idx < len(env)]; s = env[idx].sum()
        if s > best: best, off = s, o
    grid = off + np.arange(0, dur - off, per)
    # local snap (±40 ms) to the envelope peak
    out = []
    for g in grid:
        a, b = max(0, int((g - .04) / dt)), min(len(env), int((g + .04) / dt) + 1); out.append((a + int(np.argmax(env[a:b]))) * dt if b > a else g)
    return np.array(out)

def measure(path, key, last):
    x = load(path); dur = len(x) / SR; env, rms, low, dt = onset_env(x); bpm = tempo(env, dt); bt = beats(env, dt, bpm, dur)
    # downbeats: the phase of 4 with the most low-band energy
    lb = np.array([low[min(len(low) - 1, int(b / dt))] for b in bt]); ph = int(np.argmax([lb[p::4].sum() for p in range(4)])); down = bt[ph::4]
    # energy per second, full windows and holes relative to the track's 80th percentile
    sec = int(dur); e = np.array([rms[int(s / dt):int((s + 1) / dt)].mean() for s in range(sec)]); ref = np.percentile(e, 80) + 1e-9; db = 20 * np.log10(e / ref + 1e-9)
    def spans(mask):
        out, s = [], None
        for i, m in enumerate(list(mask) + [False]):
            if m and s is None: s = i
            if not m and s is not None:
                if i - s >= 3: out.append((s, i))
                s = None
        return out
    full, holes = spans(db > -3.5), spans(db < -10)
    w = env * (low / (low.max() + 1e-9) + .3); pk, _ = find_peaks(w, distance=int(.8 / dt), height=np.percentile(w, 99)); hits = sorted(pk, key=lambda i: -w[i])[:8]; hits_t = sorted(round(i * dt, 2) for i in hits)
    tail = [i for i in pk if i * dt > dur * .6]; final = round(max(tail, key=lambda i: w[i]) * dt, 2) if tail else None
    # the last strong onset before the fade: the track's real ending hit
    endz = [i for i in range(len(env)) if env[i] > .35 and i * dt > dur - 25]; ending = round(endz[-1] * dt, 2) if endz else final
    starts = [round(float(d - key), 2) for d in down if any(a <= d <= b - 8 for a, b in full) and d - key >= 0][:6]
    lufs = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = [l for l in lufs.splitlines() if l.strip().startswith('I:')]; I = I[-1].split()[1] if I else '?'
    r = dict(file=path.replace('\\', '/').split('/')[-1], dur=round(dur, 1), bpm=round(bpm, 1), bar=round(4 * 60 / bpm, 3), lufs=I, full=full, holes=holes, hits=hits_t, final_hit=final, ending=ending,
             music_start=starts, downbeats=[round(float(d), 2) for d in down[:60]])
    if last is not None and ending: r['B_for_ending'] = round(ending - last, 2)
    return r

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('cmd'); ap.add_argument('files', nargs='+'); ap.add_argument('--key', type=float, default=0); ap.add_argument('--last', type=float); ap.add_argument('--json')
    a = ap.parse_args(); res = []
    for f in a.files:
        r = measure(f, a.key, a.last); res.append(r)
        print(f"\n{r['file']}: {r['dur']} s · {r['bpm']} bpm (bar {r['bar']} s) · {r['lufs']} LUFS")
        print('  full-energy windows (s):', r['full']); print('  quiet holes (s):', r['holes']); print('  main hits (s):', r['hits'], '· final hit', r['final_hit'], '· ending', r['ending'])
        print('  music_start candidates (downbeat − key word):', r['music_start'], '· track position that must sit at the last word for the ending to land:', r.get('B_for_ending'))
    if a.json: json.dump(res, open(a.json, 'w'), indent=1)
