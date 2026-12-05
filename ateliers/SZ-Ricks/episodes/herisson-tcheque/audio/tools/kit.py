# audio/tools/kit.py: cut audio/sfx_raw/*.wav into audio/sfx/<name>.wav as listed in audio/sfx/kit.json (48 kHz stereo, short fades); prints peak and RMS of each cut.
import json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = json.load(open(A + '/sfx/kit.json', encoding='utf-8')); cache = {}
for name, v in K.items():
    if name == '_': continue
    src, a, b = v
    if src not in cache:
        x, sr = sf.read(f'{A}/sfx_raw/{src}.wav', always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
        if sr != 48000: x = resample_poly(x, 48000, sr, axis=0)
        cache[src] = x
    y = cache[src][int(a * 48000):int(b * 48000)].copy(); fi, fo = min(240, len(y) // 4), min(1920, len(y) // 3)
    y[:fi] *= np.linspace(0, 1, fi)[:, None]; y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    sf.write(f'{A}/sfx/{name}.wav', y, 48000, subtype='PCM_24'); pk = np.abs(y).max(); k = int(np.abs(y).max(1).argmax())
    print(f'{name:14s} {len(y) / 48000:5.2f}s peak {20 * np.log10(pk + 1e-9):6.1f} dB @{k / 48000:.2f}  rms {20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9):6.1f}')
