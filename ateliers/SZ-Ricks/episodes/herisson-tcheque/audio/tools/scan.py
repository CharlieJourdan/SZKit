# audio/tools/scan.py: list the events inside each raw sound file (start, end, peak time, peak dBFS), to cut the kit by measurement.
import sys, soundfile as sf, numpy as np
for p in sys.argv[1:]:
    x, sr = sf.read(p, always_2d=True); m = np.abs(x).max(1); hop = sr // 100
    n = len(m) // hop; e = m[:n * hop].reshape(n, hop).max(1); db = 20 * np.log10(e + 1e-9); thr = max(db.max() - 30, -50)
    on = db > thr; ev = []; s = None; gap = 0
    for i, v in enumerate(on):
        if v:
            if s is None: s = i
            gap = 0
        elif s is not None:
            gap += 1
            if gap > 25: ev.append((s, i - gap)); s = None
    if s is not None: ev.append((s, n - 1))
    print(f'{p.split("/")[-1]}  dur {len(m) / sr:.2f}  peak {db.max():.1f} dB  events {len(ev)}')
    for a, b in ev[:14]:
        k = a + int(np.argmax(e[a:b + 1])); print(f'   {a / 100:.2f}-{b / 100:.2f}  peak@{k / 100:.2f} {db[k]:.1f}')
