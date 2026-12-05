# audio/tools/music.py (episode copy; the workspace has no tools/music.py and this session may not write in tools/)
# python music.py measure <files…> --key <s> --last <s>: tempo, downbeat-ish strong onsets, full-energy windows, quiet holes, final hit; prints music_start candidates.
import sys, subprocess, numpy as np
from scipy.signal import find_peaks
SR = 22050
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
def measure(p, key, last):
    x = load(p); hop = 512; n = len(x) // hop
    fr = x[:n * hop].reshape(n, hop); rms = np.sqrt((fr ** 2).mean(1) + 1e-12); t = np.arange(n) * hop / SR
    spec = np.abs(np.fft.rfft(fr * np.hanning(hop), axis=1)); flux = np.maximum(0, np.diff(spec, axis=0)).sum(1); flux = np.r_[0, flux]; flux /= flux.max() + 1e-9
    ac = np.correlate(flux - flux.mean(), flux - flux.mean(), 'full')[len(flux) - 1:]; lo, hi = int(60 / 200 * SR / hop), int(60 / 60 * SR / hop); lag = lo + np.argmax(ac[lo:hi]); bpm = 60 / (lag * hop / SR)
    db = 20 * np.log10(rms / rms.max() + 1e-9); k = int(1.0 * SR / hop); sm = np.convolve(db, np.ones(k) / k, 'same')
    full = sm > -9; holes = sm < -20
    def spans(m, mind):
        o = []; s = None
        for i, v in enumerate(m):
            if v and s is None: s = i
            if (not v or i == len(m) - 1) and s is not None:
                if t[i] - t[s] >= mind: o.append((round(float(t[s]), 2), round(float(t[i]), 2)))
                s = None
        return o
    pk, _ = find_peaks(flux, height=.35, distance=int(.25 * SR / hop)); hits = [(round(float(t[i]), 2), round(float(flux[i]), 2)) for i in pk]
    strong = sorted(hits, key=lambda h: -h[1])[:14]; strong.sort()
    tail = [h for h in hits if h[0] > t[-1] - 12]; final = max(tail, key=lambda h: h[1]) if tail else None
    print(f'== {p}\n  length {t[-1]:.1f} s  tempo ~{bpm:.0f} bpm (beat {60 / bpm:.3f} s)')
    print('  full-energy windows:', spans(full, 4)); print('  quiet holes:', spans(holes, .8)); print('  strongest hits:', strong); print('  final hit:', final)
    fw = spans(full, 4)
    if fw and key is not None:
        c = [h[0] for h in hits if any(a <= h[0] <= b - 20 for a, b in fw) and h[1] > .45][:5]
        print('  music_start candidates (strong hit in a full window − key word time):', [round(h - key, 2) for h in c])
    if final and last is not None: print(f'  section B start so the final hit lands on the last word: B0 = {final[0]:.2f} − (T_last − T_B)')
if __name__ == '__main__':
    a = sys.argv[2:]; key = last = None; files = []
    i = 0
    while i < len(a):
        if a[i] == '--key': key = float(a[i + 1]); i += 2
        elif a[i] == '--last': last = float(a[i + 1]); i += 2
        else: files.append(a[i]); i += 1
    for f in files: measure(f, key, last)
