import json, os, hashlib, glob, sys
import soundfile as sf, numpy as np
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = json.load(open(os.path.join(A, "events.json"), encoding="utf-8"))
kit = {k["name"]: k for k in json.load(open(os.path.join(A, "sfx", "kit.json"), encoding="utf-8"))}
tl = json.load(open(os.path.join(A, "..", "timeline.json"), encoding="utf-8"))
words = {w["i"]: w["w"] for w in tl["words"]}
bad = 0
hashes = {}; ids = {}
rows = []
for c in ev:
    n = c["sfx"]; p = os.path.join(A, "sfx", n + ".wav")
    if not os.path.exists(p) or n not in kit:
        print("MISSING", n); bad += 1; continue
    x, sr = sf.read(p)
    pk = 20 * np.log10(abs(x).max() + 1e-9)
    flag = " <-- SUSPICIOUS" if pk < -30 else ""
    if sr != 48000 or x.ndim != 2 or x.shape[1] != 2: flag += " BAD FORMAT"
    print("%-34s %6.2fs %6.1f dBFS%s" % (n, len(x) / sr, pk, flag))
    if flag: bad += 1
    h = hashlib.md5(open(p, "rb").read()).hexdigest(); hashes.setdefault(h, []).append(n)
    ids.setdefault(kit[n]["source"], []).append(n)
    rows.append("| %s | %s | Epidemic Sound, abonnement du directeur | %s | %s (mot %d) |" % (
        n, kit[n]["source"], c["event"], words.get(c["i"], "?"), c["i"]))
for h, l in hashes.items():
    if len(l) > 1: print("DUP CONTENT", l); bad += 1
for s, l in ids.items():
    if len(l) > 1: print("DUP ID", s, l); bad += 1
raw = {}
for f in glob.glob(os.path.join(A, "sfx_raw", "*.wav")):
    raw.setdefault(hashlib.md5(open(f, "rb").read()).hexdigest(), []).append(os.path.basename(f))
for h, l in raw.items():
    if len(l) > 1: print("DUP RAW", l); bad += 1
print("cues", len(ev), "kit", len(kit), "problems", bad)
open(os.path.join(A, "KIT_sfx.md"), "w", encoding="utf-8").write(
    "| name | source | licence | event | used at (word) |\n|---|---|---|---|---|\n" + "\n".join(rows) + "\n")
