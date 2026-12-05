"""music.py measure <files...> --key <T(key word)> --last <end of last word>
Kit spec (sz-sound/references/music.md). Lives in the episode folder because this
session may not write to the workspace tools/ folder. numpy/scipy only (no librosa).
Per file: tempo, beat grid, downbeats, full-energy windows, quiet holes, main hits,
main final hit, music_start for the hook, candidate starts of section B.
"""
import sys, subprocess, json, argparse
import numpy as np
from scipy.signal import find_peaks

SR = 22050
HOP = 256


def load(path, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def onset_env(y):
    n = 1024
    win = np.hanning(n)
    frames = 1 + (len(y) - n) // HOP
    idx = np.arange(n)[None, :] + HOP * np.arange(frames)[:, None]
    S = np.abs(np.fft.rfft(y[idx] * win, axis=1))
    S = np.log1p(30 * S)
    flux = np.maximum(0, np.diff(S, axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    # low band flux (bass hits)
    lo = np.maximum(0, np.diff(S[:, :12], axis=0)).sum(axis=1)
    lo = np.concatenate([[0], lo])
    rms = np.sqrt((y[idx] ** 2).mean(axis=1))
    return flux, lo, rms


def tempo_of(flux, hint=None):
    f = flux - flux.mean()
    fps = SR / HOP
    lo, hi = int(fps * 60 / 200), int(fps * 60 / 60)
    ac = np.correlate(f, f, 'full')[len(f) - 1:]
    lags = np.arange(lo, hi)
    bpm = 60 * fps / lags
    w = np.exp(-0.5 * (np.log2(bpm / (hint or 120)) / (0.25 if hint else 0.9)) ** 2)
    best = lags[np.argmax(ac[lo:hi] * w)]
    # refine with parabolic interpolation
    a, b, c = ac[best - 1], ac[best], ac[best + 1]
    d = 0.5 * (a - c) / (a - 2 * b + c + 1e-12)
    return 60 * fps / (best + d)


def beat_grid(flux, bpm):
    fps = SR / HOP
    period = fps * 60 / bpm
    best, bph = -1, 0
    for ph in np.linspace(0, period, 64, endpoint=False):
        t = np.arange(ph, len(flux) - 1, period)
        s = flux[np.round(t).astype(int)].sum()
        if s > best:
            best, bph = s, ph
    beats = np.arange(bph, len(flux) - 1, period) / fps
    return beats


def downbeats(beats, lo, flux):
    fps = SR / HOP
    v = []
    for k in range(4):
        b = beats[k::4]
        i = np.round(b * fps).astype(int)
        i = i[i < len(lo)]
        v.append(lo[i].mean() + 0.3 * flux[i].mean())
    k = int(np.argmax(v))
    return beats[k::4], k


def measure(path, key, last, hint=None):
    y = load(path)
    dur = len(y) / SR
    flux, lo, rms = onset_env(y)
    fps = SR / HOP
    bpm = tempo_of(flux, hint)
    beats = beat_grid(flux, bpm)
    db, phase = downbeats(beats, lo, flux)
    bar = 4 * 60 / bpm
    # energy per bar (dB rel. to track 90th percentile)
    ref = np.percentile(rms, 90) + 1e-9
    bars = []
    for t0 in db:
        a, b = int(t0 * fps), int(min(len(rms), (t0 + bar) * fps))
        if b > a:
            bars.append((t0, 20 * np.log10(np.sqrt((rms[a:b] ** 2).mean()) / ref + 1e-9)))
    full, holes = [], []

    def runs(mask):
        out, s = [], None
        for i, m in enumerate(mask):
            if m and s is None: s = i
            if not m and s is not None: out.append((s, i)); s = None
        if s is not None: out.append((s, len(mask)))
        return out
    e = np.array([x[1] for x in bars]); bt = np.array([x[0] for x in bars])
    for s, t in runs(e > -4.5):
        if t - s >= 4: full.append((round(float(bt[s]), 2), round(float(bt[t - 1] + bar), 2)))
    for s, t in runs(e < -12):
        holes.append((round(float(bt[s]), 2), round(float(bt[t - 1] + bar), 2)))
    # main hits = strongest onsets (flux + low)
    comb = flux / (flux.max() + 1e-9) + lo / (lo.max() + 1e-9)
    pk, _ = find_peaks(comb, distance=int(fps * 0.8), height=np.percentile(comb, 99.3))
    hits = sorted([(float(comb[p]), p / fps) for p in pk], reverse=True)[:12]
    hits_t = sorted(round(t, 2) for _, t in hits)
    # final hit: last strong onset followed by decay (energy afterwards well below)
    final = None
    for p in pk[::-1]:
        t = p / fps
        after = rms[int((t + 1.0) * fps):int((t + 4.0) * fps)]
        if t > dur * 0.5 and (len(after) == 0 or 20 * np.log10(after.mean() / ref + 1e-9) < -9):
            final = round(t, 2); break
    if final is None and len(pk): final = round(pk[-1] / fps, 2)
    # hook starts: downbeats inside a full window (or bar energy > -4.5) → music_start = downbeat − key
    starts = []
    for (t0, en) in bars:
        if en > -4.5 and t0 - key >= 0:
            starts.append(round(float(t0 - key), 2))
    # section B candidates: B0 = final − (last − T_B); report span needed
    need = last - key
    res = dict(file=path, dur=round(dur, 2), bpm=round(float(bpm), 2), bar=round(bar, 3),
               first_downbeat=round(float(db[0]), 3), downbeat_phase=phase,
               full=full, holes=holes, hits=hits_t, final_hit=final,
               music_start_candidates=starts[:10],
               whole_track_fit=[s for s in starts if final and abs((final - (s + key)) - need) < bar / 2][:4],
               bar_energy=[(round(float(a), 2), round(float(b), 1)) for a, b in bars])
    return res


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd'); ap.add_argument('files', nargs='+')
    ap.add_argument('--key', type=float, required=True); ap.add_argument('--last', type=float, required=True)
    ap.add_argument('--bpm', type=float, default=None); ap.add_argument('--json', default=None)
    ap.add_argument('--bars', action='store_true')
    a = ap.parse_args()
    out = []
    for f in a.files:
        r = measure(f, a.key, a.last, a.bpm)
        out.append(r)
        print(f"== {f}\n  dur {r['dur']}  bpm {r['bpm']}  bar {r['bar']}s  first downbeat {r['first_downbeat']}")
        print(f"  full windows {r['full']}\n  holes {r['holes']}\n  hits {r['hits']}\n  final hit {r['final_hit']}")
        print(f"  music_start candidates (downbeat - key) {r['music_start_candidates']}")
        if a.bars: print('  bars', r['bar_energy'])
    if a.json:
        json.dump(out, open(a.json, 'w'), indent=1)
