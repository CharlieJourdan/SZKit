"""Cut raw Epidemic recordings into the sfx kit.

usage: python cut_sfx.py [name ...]     (no names = every name in manifest.tsv)

Reads  tools/manifest.tsv   name <TAB> epidemic id <TAB> title
       tools/cut_params.json  optional per-name overrides:
          start (s into raw, absolute), len (s), pre (s before onset), max (s),
          peak_before (riser: seconds before peak), after (riser: s after peak),
          take (index of the take to keep), thr_db (take detection threshold)
Writes audio/sfx/<name>.wav (48 kHz stereo 24 bit) and updates audio/sfx/kit.json.
"""
import json, sys, os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from math import gcd

HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.dirname(HERE)
RAW = os.path.join(AUDIO, "sfx_raw")
OUT = os.path.join(AUDIO, "sfx")
SR = 48000

events = {c["sfx"]: c for c in json.load(open(os.path.join(AUDIO, "events.json"), encoding="utf-8"))}
params = {}
pp = os.path.join(HERE, "cut_params.json")
if os.path.exists(pp):
    params = json.load(open(pp, encoding="utf-8"))
manifest = {}
for line in open(os.path.join(HERE, "manifest.tsv"), encoding="utf-8"):
    p = line.rstrip("\n").split("\t")
    if len(p) >= 3:
        manifest[p[0]] = (p[1], p[2])


def load(path):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    x = x[:, :2]
    if sr != SR:
        g = gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g, axis=0).astype("float32")
    return x


def envelope(x, win=0.005):
    m = np.abs(x).max(axis=1)
    n = int(win * SR)
    k = np.ones(n) / n
    return np.sqrt(np.convolve(m ** 2, k, mode="same"))


def fade(seg, a, b):
    na, nb = int(a * SR), int(b * SR)
    if na:
        seg[:na] *= np.linspace(0, 1, na)[:, None]
    if nb:
        seg[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return seg


def find_take(env, thr_db, gap=0.25, take=None):
    pk = env.max()
    thr = pk * 10 ** (thr_db / 20)
    above = env > thr
    idx = np.flatnonzero(above)
    if len(idx) == 0:
        return 0, len(env)
    segs = []
    s = idx[0]; prev = idx[0]
    for i in idx[1:]:
        if i - prev > gap * SR:
            segs.append((s, prev)); s = i
        prev = i
    segs.append((s, prev))
    if take is not None:
        return segs[min(take, len(segs) - 1)]
    for a, b in segs:  # first take that reaches at least -8 dB of the global peak
        if env[a:b + 1].max() >= pk * 0.4:
            return a, b
    return segs[0]


def cut(name):
    ev = events[name]
    kind = ev["kind"]
    pr = params.get(name, {})
    x = load(os.path.join(RAW, name + ".wav"))
    total = len(x) / SR
    env = envelope(x)
    if kind == "bed":
        dur = ev["dur"] + 0.3
        if "start" in pr:
            st = pr["start"]
        else:
            # quietest-variance window among candidates, skipping the first 0.4 s
            cands = np.arange(0.4, max(0.4, total - dur), 0.5)
            if total <= dur + 0.4:
                st = 0.0
            elif dur < 4 and ev["dur"] < 4:
                # short textures: start at the first loud-ish part
                a, b = find_take(env, -25, 0.3)
                st = max(0, a / SR - 0.05)
            else:
                best = None
                for c in cands[:: max(1, int(len(cands) / 60))]:
                    w = env[int(c * SR):int((c + dur) * SR)]
                    sc = np.std(w) / (np.mean(w) + 1e-9)
                    if best is None or sc < best[0]:
                        best = (sc, c)
                st = best[1]
        ln = min(pr.get("len", dur), total - st)
        seg = x[int(st * SR):int((st + ln) * SR)].copy()
        seg = fade(seg, 0.02, 0.02)
    else:
        thr_db = pr.get("thr_db", -32)
        a, b = find_take(env, thr_db, pr.get("gap", 0.25), pr.get("take"))
        pre = pr.get("pre", 0.08)
        if name in ("riser_whoosh_into_egg", "riser_short_twist"):
            pk = a + int(np.argmax(env[a:b + 1])) if "peak" not in pr else int(pr["peak"] * SR)
            before = pr.get("peak_before", 1.3)
            after = pr.get("after", 0.2)
            st = max(0, pk / SR - before)
            en = min(total, pk / SR + after)
            seg = x[int(st * SR):int(en * SR)].copy()
            seg = fade(seg, 0.01, 0.06)
        else:
            if kind == "whoosh":
                mx = pr.get("max", 2.5)
            elif name.startswith("bass_") or name == "reveal_boom_soft":
                mx = pr.get("max", 1.0 if name == "bass_boom_final" else 1.2)
            else:
                mx = pr.get("max", 2.0)
            st = pr["start"] if "start" in pr else max(0, a / SR - pre)
            en = min(total, b / SR + 0.05, st + pr.get("len", mx))
            if "len" in pr:
                en = min(total, st + pr["len"])
            seg = x[int(st * SR):int(en * SR)].copy()
            seg = fade(seg, 0.005, 0.03 if (en - st) > 0.4 else 0.01)
            if name == "bass_boom_final" or name.startswith("bass_") or name == "reveal_boom_soft":
                seg = fade(seg, 0.005, min(0.25, len(seg) / SR / 3))
        ln = len(seg) / SR
    sf.write(os.path.join(OUT, name + ".wav"), seg, SR, subtype="PCM_24")
    return dict(name=name, source="epidemic:" + manifest[name][0], title=manifest[name][1],
                event=ev["event"], start=round(float(st), 3), len=round(len(seg) / SR, 3))


def main():
    names = sys.argv[1:] or list(manifest)
    kp = os.path.join(OUT, "kit.json")
    kit = json.load(open(kp, encoding="utf-8")) if os.path.exists(kp) else []
    kit = {k["name"]: k for k in kit}
    for n in names:
        e = cut(n)
        kit[n] = e
        print(n, e["start"], e["len"])
    order = [c["sfx"] for c in json.load(open(os.path.join(AUDIO, "events.json"), encoding="utf-8"))]
    out = [kit[n] for n in order if n in kit]
    json.dump(out, open(kp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


main()
