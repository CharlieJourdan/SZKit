#!/usr/bin/env python
"""mix.py - build and check the sound mix of one episode (sz-sound, references/mix.md).

Usage:
  python tools/mix.py <slug> [--hook] [--report-only] [--root <workspace>]

  (no flag)       build the whole film, write the files, print the report, exit 1 on a failed check
  --hook          mix only up to the end of the hook (Gate B): start of word "hook_end_i"
                  (default: first word of the second line, l2). Writes audio/mix_hook.wav
                  and qc/<slug>/sfx_hook.wav, music_hook.wav; never touches audio/mix.wav.
  --report-only   build in memory, write no audio; loudness / true peak / length are read
                  from the existing audio/mix.wav (a missing file is a failed check).

Inputs (all under episodes/<slug>/, read only; vo.wav is never changed or re-timed):
  audio/vo.wav            the final voice
  timeline.json           { "words": [ { "w", "t0", "t1", "line" } ], "dur" }
                          T(i) = start of word i (t0); Tend(i) = its end (t1)
  audio/music_plan.json   see the schema below
  audio/events.json       (+ audio/events_p*.json, all merged)
                          [ { "i", "dt", "sfx", "db", "kind": "hit"|"whoosh"|"bed", "event", "dur"?, "fade"? } ]
                          time = T(i) + dt.  hit / whoosh: the PEAK of the file lands on that time.
                          bed: the file STARTS at that time, plays "dur" seconds (default: whole
                          file), fades in/out over "fade" seconds (default 0.4).
                          "db" is relative to the voice (see LEVELS below).
  audio/sfx/kit.json      [ { "name", "source", "event", "start", "len" } ]; files audio/sfx/<name>.wav
  brand/signature.wav     (workspace root) optional; starts at the end card = end of the last word.

music_plan.json schema
  {
    "file": "music/track.mp3",      // path relative to episodes/<slug>/audio/ (or absolute)
    "music_start": 23.68,           // track second that plays at film t=0 (downbeat - T(key word))

    // optional: more than one section. Either the list form ...
    "sections": [                   // each plays the track from "from" starting at film time "at"
      { "from": 23.68, "at": 0.0 },                 // "to" (track s) optional: stop this section there
      { "from": 88.10, "at": 41.3, "to": 112.0 }    // "at_i": <word index> may replace "at" (= T(i))
    ],
    // ... or the A/B form (same thing, two sections):
    "A": { "from": 23.68 },                         // default from = music_start
    "B": { "from": 88.10, "at": 41.3 },             // B0 = final_hit - (T_last - T_B); "at_i" allowed
    "crossfade": 0.25,              // seconds, equal power, centred on each section change

    "hole":  { "i0": 180, "i1": 186, "db": -18 },   // twist hole: from the END of word i0 to the START of word i1
    "dips":  [ { "i0": 90, "i1": 97, "db": -10 } ], // quiet moments: from the START of word i0 to the END of word i1
                                    // hole and dips are volume envelopes on the music only; "db" is the
                                    // level inside, relative to the music's normal level; optional
                                    // "ramp" seconds (default 0.12 hole, 0.30 dips)
    "music_db": -16,                // gain applied to the track file (dB). Start at -16, read the report.
    "hook_boost_db": 2,             // extra music gain from 0 to the end of the hook
    "hook_end_i": 9,                // word index where the hook ends (default: first word of line l2)
    "duck_db": 2.5,                 // music ducking under the voice, clamped to <= 3
    "signature_db": -8              // level of brand/signature.wav relative to the voice
  }

LEVELS
  voice level  = RMS of the voice over its speaking frames.
  cue level    = hit / whoosh: loudest 300 ms of the file;  bed: RMS of its sounding frames.
  cue gain     = voice level + db - cue level.
  Master: one gain to -14 LUFS integrated, then a look-ahead true-peak limiter to <= -2 dBTP
  (measured with ffmpeg ebur128). Stems get the same gain, no limiter.

Outputs
  episodes/<slug>/audio/mix.wav       48 kHz stereo, length = end of the last word + 1.35 s
  qc/<slug>/sfx.wav, qc/<slug>/music.wav   stems
  qc/<slug>/mix_report.md             the report (also printed); qc/<slug>/sfx_peaks.json = peak cache
"""
import argparse
import glob
import hashlib
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy import ndimage, signal

SR = 48000
END_CARD_S = 1.35
TARGET_LUFS, LUFS_TOL = -14.0, 0.5
TP_MAX = -2.0
MUSIC_UNDER = (13.0, 15.0)      # LU under the voice, whole film
SFX_HOOK_WINDOW = 5.5           # seconds
SFX_HOOK_UNDER = (3.0, 8.0)     # LU under the voice: "about 5-6, not 14"
CUES_PER_S_WARN = 0.8
ALIGN_MS = 30.0
HOLE_TARGET, HOLE_TOL = -18.0, 2.0
BASS_WITHIN_S = 1.8
BASS_HZ = 160.0
BASS_SHARE = 0.25               # share of a cue's energy under BASS_HZ that makes it a bass hit
BASS_NAMES = re.compile(r"bass|boom|thump|sub|low", re.I)
MAX_DUCK_DB = 3.0


def db(x):
    return 20.0 * np.log10(max(float(x), 1e-12))


def lin(d):
    return 10.0 ** (d / 20.0)


# ------------------------------------------------------------------ audio io
def to_stereo(x):
    if x.ndim == 1:
        return np.stack([x, x], axis=1)
    if x.shape[1] == 1:
        return np.repeat(x, 2, axis=1)
    return x[:, :2]


def read_wav(path):
    x, sr = sf.read(path, dtype="float64", always_2d=True)
    if sr != SR:
        g = np.gcd(SR, sr)
        x = signal.resample_poly(x, SR // g, sr // g, axis=0)
    return to_stereo(x)


def decode(path):
    """Any audio file -> float stereo 48 kHz (ffmpeg)."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "pipe:1"],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("ffmpeg could not decode %s: %s" % (path, p.stderr.decode("utf-8", "replace")[-200:]))
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def ebur128(x):
    """(integrated LUFS, true peak dBTP) of a stereo float array, measured by ffmpeg ebur128."""
    if len(x) < int(0.5 * SR) or not np.any(x):
        return float("-inf"), (db(np.abs(x).max()) if len(x) and np.any(x) else float("-inf"))
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0",
                        "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    out = p.stderr.decode("utf-8", "replace")
    tail = out[out.rfind("Summary:"):] if "Summary:" in out else out
    i = re.search(r"I:\s*(-?[\d.]+|-?inf|nan) LUFS", tail)
    pk = re.search(r"Peak:\s*(-?[\d.]+|-?inf) dBFS", tail)
    if not i:
        raise RuntimeError("ffmpeg ebur128 gave no result: " + out[-300:])
    lufs = float(i.group(1))
    if lufs != lufs or lufs < -69.9:
        lufs = float("-inf")
    return lufs, (float(pk.group(1)) if pk else float("nan"))


def write_wav(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sf.write(path, np.clip(x, -1.0, 1.0), SR, subtype="PCM_24")


# ------------------------------------------------------------------ helpers
def frame_rms(mono, win_s=0.02):
    n = int(win_s * SR)
    m = len(mono) // n
    if m == 0:
        return np.zeros(0)
    return np.sqrt((mono[:m * n].reshape(m, n) ** 2).mean(axis=1))


def active_rms_db(x):
    """RMS over the sounding frames (20 ms frames within 30 dB of the loudest)."""
    r = frame_rms(x.mean(axis=1))
    if not len(r) or r.max() <= 0:
        return db(np.sqrt((x ** 2).mean())) if len(x) else -120.0
    act = r[r > r.max() * lin(-30)]
    return db(np.sqrt((act ** 2).mean()))


def loudest_window_db(x, win_s=0.3):
    mono2 = (x ** 2).mean(axis=1)
    n = min(len(mono2), int(win_s * SR))
    if n == 0:
        return -120.0
    c = np.concatenate([[0.0], np.cumsum(mono2)])
    return db(np.sqrt(((c[n:] - c[:-n]) / n).max()))


def ramp_env(n, segments):
    """Gain envelope (dB) made of flat dips: segments = [(t0, t1, depth_db, ramp_s)]; overlaps take the lowest."""
    env = np.zeros(n)
    t = np.arange(n) / SR
    for t0, t1, depth, ramp in segments:
        ramp = max(ramp, 1e-3)
        up = np.clip((t - (t0 - ramp / 2)) / ramp, 0, 1)
        down = np.clip(((t1 + ramp / 2) - t) / ramp, 0, 1)
        shape = np.minimum(up, down)
        shape = 0.5 - 0.5 * np.cos(np.pi * shape)
        env = np.minimum(env, depth * shape)
    return env


def fade_edges(x, fin, fout):
    n = len(x)
    a = min(int(fin * SR), n // 2)
    b = min(int(fout * SR), n // 2)
    if a > 0:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b > 0:
        x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def add_at(dst, src, start):
    """dst[start:start+len(src)] += src, clipped to dst. Returns the part of src that was used (i0, i1)."""
    i0 = max(0, -start)
    i1 = min(len(src), len(dst) - start)
    if i1 <= i0:
        return None
    dst[start + i0:start + i1] += src[i0:i1]
    return i0, i1


def limiter(x, ceiling_db, look_s=0.005):
    """Look-ahead limiter on the 4x oversampled peak (true peak)."""
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(axis=1)
    pk = pk[:len(x) * 4].reshape(len(x), 4).max(axis=1)
    c = lin(ceiling_db)
    need = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    if need.min() >= 1.0:
        return x, 0.0
    L = int(look_s * SR)
    g = ndimage.minimum_filter1d(need, size=2 * L + 1, mode="nearest")
    g = ndimage.uniform_filter1d(g, size=L, mode="nearest")
    g = np.minimum(g, need)
    return x * g[:, None], db(g.min())


def master(x):
    """One gain to TARGET_LUFS, limiter to TP_MAX; a few passes because the limiter costs a little loudness."""
    lufs0, _ = ebur128(x)
    if lufs0 == float("-inf"):
        return x, 0.0, 0.0
    gain = TARGET_LUFS - lufs0
    ceiling = TP_MAX - 0.3
    y, gr = x, 0.0
    for _ in range(5):
        y, gr = limiter(x * lin(gain), ceiling)
        lufs, tp = ebur128(y)
        if tp > TP_MAX - 0.05:
            ceiling -= (tp - (TP_MAX - 0.15))
            continue
        if abs(lufs - TARGET_LUFS) <= 0.1:
            break
        gain += TARGET_LUFS - lufs
    return y, gain, gr


# ------------------------------------------------------------------ the mix
class Report:
    def __init__(self):
        self.rows, self.notes, self.failed = [], [], False

    def check(self, name, target, value, ok):
        """ok: True = pass, False = fail, None = warning / not applicable."""
        state = "PASS" if ok is True else ("FAIL" if ok is False else "warn")
        if ok is False:
            self.failed = True
        self.rows.append((name, target, value, state))

    def na(self, name, target, why):
        self.rows.append((name, target, why, "n/a"))

    def note(self, s):
        self.notes.append(s)

    def text(self, title):
        out = ["# Mix report: " + title, "", "| check | target | measured | result |", "|---|---|---|---|"]
        out += ["| %s | %s | %s | %s |" % r for r in self.rows]
        if self.notes:
            out += ["", "Notes:"] + ["- " + n for n in self.notes]
        out += ["", "RESULT: " + ("FAILED" if self.failed else "OK")]
        return "\n".join(out)


def load_json(path, default=None):
    if not os.path.isfile(path):
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def build_music(plan, ep, n, T, hook_end, rep, hook_mode):
    """Returns (bed with gain + hook boost, hole/dip envelope in dB, list of hole segments)."""
    bed = np.zeros((n, 2))
    env_db = np.zeros(n)
    if not plan:
        return bed, env_db, None
    path = plan.get("file", "")
    if not os.path.isabs(path):
        path = os.path.join(ep, "audio", path)
    if not os.path.isfile(path):
        rep.check("music file", "exists", "missing: " + path, False)
        return bed, env_db, None
    track = decode(path)

    # sections
    secs = []
    if plan.get("sections"):
        secs = [dict(s) for s in plan["sections"]]
    else:
        a = dict(plan.get("A") or {})
        a.setdefault("from", plan.get("music_start", 0.0))
        a.setdefault("at", 0.0)
        secs = [a]
        if plan.get("B"):
            secs.append(dict(plan["B"]))
    for k, s in enumerate(secs):
        if "at" not in s:
            s["at"] = T(s["at_i"])[0] if "at_i" in s else 0.0
        if "from" not in s:
            s["from"] = plan.get("music_start", 0.0) if k == 0 else 0.0
    secs.sort(key=lambda s: s["at"])
    xf = float(plan.get("crossfade", 0.25))
    film = n / SR
    for k, s in enumerate(secs):
        a_t = s["at"] if k == 0 else s["at"] - xf / 2
        b_t = film if k + 1 == len(secs) else secs[k + 1]["at"] + xf / 2
        if "to" in s and s["to"] is not None:
            b_t = min(b_t, s["at"] + (s["to"] - s["from"]))
        a_t, b_t = max(0.0, a_t), min(film, b_t)
        if b_t <= a_t:
            continue
        i0, i1 = int(round(a_t * SR)), int(round(b_t * SR))
        src0 = int(round((s["from"] + (a_t - s["at"])) * SR))
        seg = np.zeros((i1 - i0, 2))
        lo, hi = max(0, src0), min(len(track), src0 + (i1 - i0))
        if hi > lo:
            seg[lo - src0:hi - src0] = track[lo:hi]
        if hi < src0 + (i1 - i0) or src0 < 0:
            rep.note("music: section %d runs outside the track (%.2f s of silence)" % (k + 1, ((i1 - i0) - max(0, hi - lo)) / SR))
        # equal-power crossfades at section changes, short fades elsewhere
        m = len(seg)
        g = np.ones(m)
        nin = min(m, int(xf * SR)) if k > 0 else min(m, int(0.01 * SR))
        last_sec = (k + 1 == len(secs)) and not ("to" in s and s["to"] is not None and s["at"] + s["to"] - s["from"] < film)
        nout = min(m, int(0.01 * SR)) if last_sec else min(m, int(xf * SR))
        if nin > 0:
            g[:nin] *= np.sin(np.linspace(0, np.pi / 2, nin))
        if nout > 0:
            g[-nout:] *= np.cos(np.linspace(0, np.pi / 2, nout))
        bed[i0:i1] += seg * g[:, None]

    gain = np.full(n, float(plan.get("music_db", -16.0)))
    boost = float(plan.get("hook_boost_db", 0.0))
    if boost:
        t = np.arange(n) / SR
        gain += boost * np.clip((hook_end + 0.25 - t) / 0.5, 0, 1)
    bed *= lin(gain)[:, None]
    if not hook_mode:   # the tail under the end card fades out over its last 0.3 s
        k = min(n, int(0.3 * SR))
        bed[-k:] *= np.linspace(1, 0, k)[:, None]

    segs, hole = [], None
    h = plan.get("hole")
    if h:
        t0, t1 = T(h["i0"])[1], T(h["i1"])[0]
        hole = (t0, t1, float(h.get("db", -18.0)))
        segs.append((t0, t1, hole[2], float(h.get("ramp", 0.12))))
    for d in plan.get("dips") or []:
        segs.append((T(d["i0"])[0], T(d["i1"])[1], float(d.get("db", -10.0)), float(d.get("ramp", 0.30))))
    if segs:
        env_db = ramp_env(n, segs)
    return bed, env_db, hole


def main():
    ap = argparse.ArgumentParser(description="Mix voice + music + sound effects and run the hard checks.")
    ap.add_argument("slug")
    ap.add_argument("--hook", action="store_true", help="mix only up to the end of the hook")
    ap.add_argument("--report-only", action="store_true", help="write no audio; check the existing mix.wav")
    ap.add_argument("--root", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                    help="workspace root (default: the folder above tools/)")
    a = ap.parse_args()

    root = a.root
    ep = os.path.join(root, "episodes", a.slug)
    au = os.path.join(ep, "audio")
    qc = os.path.join(root, "qc", a.slug)
    rep = Report()
    for need in (os.path.join(au, "vo.wav"), os.path.join(ep, "timeline.json")):
        if not os.path.isfile(need):
            print("missing input: " + need, file=sys.stderr)
            sys.exit(2)

    tl = load_json(os.path.join(ep, "timeline.json"))
    words = {int(w.get("i", k)): w for k, w in enumerate(tl["words"])}
    order = sorted(words)

    def T(i):
        w = words.get(int(i))
        if w is None:
            raise KeyError("word index %s is not in timeline.json (0..%d)" % (i, order[-1]))
        return float(w["t0"]), float(w["t1"])

    last_end = float(words[order[-1]]["t1"])
    plan = load_json(os.path.join(au, "music_plan.json"))
    if plan is None:
        rep.check("music plan", "audio/music_plan.json", "missing (no music in this mix)", False)
        plan = {}
    lines = []
    for i in order:
        if words[i].get("line") not in lines:
            lines.append(words[i].get("line"))
    if "hook_end_i" in plan:
        hook_end = T(plan["hook_end_i"])[0]
    elif len(lines) > 1:
        hook_end = min(float(words[i]["t0"]) for i in order if words[i].get("line") == lines[1])
    else:
        hook_end = min(last_end, 3.0)
    film = hook_end if a.hook else last_end + END_CARD_S
    n = int(round(film * SR))

    # ---- voice (read only)
    vo_full = read_wav(os.path.join(au, "vo.wav"))
    vo = np.zeros((n, 2))
    k = min(n, len(vo_full))
    vo[:k] = vo_full[:k]
    if a.hook:
        vo = fade_edges(vo, 0, 0.01)
    r = frame_rms(vo_full.mean(axis=1))
    speak = r > r.max() * lin(-30)
    voice_db = db(np.sqrt((r[speak] ** 2).mean()))
    m10 = int(0.01 * SR)
    fp = np.abs(vo_full[:len(vo_full) // m10 * m10]).max(axis=1).reshape(-1, m10).max(axis=1)
    fr = frame_rms(vo_full.mean(axis=1), 0.01)[:len(fp)]
    voice_p99 = float(np.percentile(fp[fr > fr.max() * lin(-30)], 99))

    # ---- music
    music, env_db, hole = build_music(plan, ep, n, T, hook_end, rep, a.hook)
    music_flat = music.copy()                       # before hole / dips / ducking
    duck = min(MAX_DUCK_DB, abs(float(plan.get("duck_db", 2.5))))
    win = int(0.05 * SR)
    venv = np.sqrt(ndimage.uniform_filter1d(vo.mean(axis=1) ** 2, size=win, mode="constant"))
    act = (venv > lin(voice_db - 25)).astype(float)
    act = ndimage.maximum_filter1d(act, size=int(0.12 * SR), mode="constant")       # hold over short gaps
    act = ndimage.uniform_filter1d(act, size=int(0.20 * SR), mode="constant")       # ~100 ms attack / release
    duck_db = -duck * act
    music = music * lin(env_db + duck_db)[:, None]

    # ---- cues
    events = []
    for f in [os.path.join(au, "events.json")] + sorted(glob.glob(os.path.join(au, "events_p*.json"))):
        ev = load_json(f)
        if ev is None:
            if f.endswith("events.json"):
                rep.note("audio/events.json is missing: no cues")
            continue
        for e in ev:
            e["_src"] = os.path.basename(f)
            events.append(e)
    kit = load_json(os.path.join(au, "sfx", "kit.json"), [])
    if not os.path.isfile(os.path.join(au, "sfx", "kit.json")):
        rep.note("audio/sfx/kit.json is missing")
    kit_names = {k_.get("name") for k_ in kit}
    cache_path = os.path.join(qc, "sfx_peaks.json")
    cache = load_json(cache_path, {}) or {}
    cache_dirty = False

    sfx = np.zeros((n, 2))
    not_in_kit, no_file, bad, placed = [], [], [], []
    files = {}
    for e in events:
        name, kind = e.get("sfx"), e.get("kind", "hit")
        if a.hook:
            try:
                if T(e["i"])[0] + float(e.get("dt", 0.0)) >= film:
                    continue
            except Exception:
                pass
        if name not in kit_names and name not in not_in_kit:
            not_in_kit.append(name)
        path = os.path.join(au, "sfx", "%s.wav" % name)
        if not os.path.isfile(path):
            if name not in no_file:
                no_file.append(name)
            continue
        try:
            t_cue = T(e["i"])[0] + float(e.get("dt", 0.0))
            if name not in files:
                raw = open(path, "rb").read()
                h = hashlib.sha1(raw).hexdigest()
                x = read_wav(path)
                c = cache.get(h)
                if not c:
                    c = {"name": name, "peak_s": float(np.argmax(np.abs(x).max(axis=1))) / SR,
                         "pcm_sha1": hashlib.sha1(np.round(x * 32767).astype(np.int16).tobytes()).hexdigest(),
                         "low_share": 0.0}
                    sos = signal.butter(4, BASS_HZ, "low", fs=SR, output="sos")
                    tot = float((x ** 2).sum())
                    c["low_share"] = float((signal.sosfilt(sos, x, axis=0) ** 2).sum() / tot) if tot > 0 else 0.0
                    cache[h] = c
                    cache_dirty = True
                files[name] = (x, c)
            x, c = files[name]
            x = x.copy()
            if kind == "bed":
                if e.get("dur"):
                    want = int(float(e["dur"]) * SR)
                    if want > len(x):
                        rep.note("bed %s: file is %.2f s, shorter than dur %.2f s" % (name, len(x) / SR, e["dur"]))
                    x = x[:want]
                fd = float(e.get("fade", 0.4))
                x = fade_edges(x, fd, fd)
                level = active_rms_db(x)
                start = int(round(t_cue * SR))
                ref = 0
            else:
                x = fade_edges(x, 0.008, 0.008)
                level = loudest_window_db(x)
                ref = int(round(c["peak_s"] * SR))      # cached peak of the cut file
                start = int(round(t_cue * SR)) - ref
            x *= lin(voice_db + float(e.get("db", -12.0)) - level)
            used = add_at(sfx, x, start)
            if used is None:
                rep.note("cue %s at %.2f s falls outside the mix" % (name, t_cue))
                continue
            part = x[used[0]:used[1]]
            if kind == "bed":
                got = (start + used[0]) / SR
            else:
                got = (start + used[0] + int(np.argmax(np.abs(part).max(axis=1)))) / SR
            err = (got - t_cue) * 1000
            placed.append({"name": name, "kind": kind, "i": e["i"], "t": t_cue, "err_ms": err,
                           "peak": float(np.abs(part).max()), "db": float(e.get("db", -12.0)),
                           "low_share": c["low_share"], "pcm": c["pcm_sha1"]})
        except Exception as ex:      # one bad cue must not stop the mix
            bad.append("%s (%s: %s)" % (name, type(ex).__name__, ex))
    if cache_dirty and not a.report_only:
        os.makedirs(qc, exist_ok=True)
        with open(cache_path, "w", encoding="utf-8") as f:
            json.dump(cache, f, indent=1)

    # ---- signature at the end card
    sig = np.zeros((n, 2))
    sig_path = os.path.join(root, "brand", "signature.wav")
    if a.hook:
        pass
    elif os.path.isfile(sig_path):
        x = fade_edges(read_wav(sig_path), 0.005, 0.01)
        x *= lin(voice_db + float(plan.get("signature_db", -8.0)) - loudest_window_db(x))
        add_at(sig, x, int(round(last_end * SR)))
        rep.note("signature: brand/signature.wav at %.2f s" % last_end)
    else:
        rep.note("signature: brand/signature.wav is missing, skipped")

    # ---- sum and master
    pre = vo + music + sfx + sig
    mix, gain, gr = master(pre)
    g = lin(gain)
    sfx_stem, music_stem = (sfx + sig) * g, music * g
    suffix = "_hook" if a.hook else ""
    mix_path = os.path.join(au, "mix%s.wav" % suffix)
    if not a.report_only:
        write_wav(mix_path, mix)
        write_wav(os.path.join(qc, "sfx%s.wav" % suffix), sfx_stem)
        write_wav(os.path.join(qc, "music%s.wav" % suffix), music_stem)

    # ---- checks
    if a.report_only:
        if os.path.isfile(mix_path):
            measured = read_wav(mix_path)
            rep.note("report only: loudness, true peak and length read from " + os.path.relpath(mix_path, root))
        else:
            measured = None
            rep.check("mix file", "exists", "missing: " + os.path.relpath(mix_path, root), False)
    else:
        measured = read_wav(mix_path)
    if measured is not None:
        lufs, tp = ebur128(measured)
        rep.check("integrated loudness", "%.0f LUFS ± %.1f" % (TARGET_LUFS, LUFS_TOL), "%.2f LUFS" % lufs,
                  abs(lufs - TARGET_LUFS) <= LUFS_TOL)
        rep.check("true peak", "≤ %.0f dBTP" % TP_MAX, "%.2f dBTP" % tp, tp <= TP_MAX + 0.05)

    v_lufs = ebur128(vo * g)[0]
    m_lufs = ebur128(music_stem)[0]
    under = v_lufs - m_lufs
    tgt = "%.0f … %.0f LU under" % MUSIC_UNDER
    if a.hook:
        rep.na("music under voice", tgt + " (whole film)", "hook only: %.1f LU under" % under)
    elif m_lufs == float("-inf"):
        rep.check("music under voice", tgt, "no music", False)
    else:
        ok = MUSIC_UNDER[0] <= under <= MUSIC_UNDER[1]
        hint = "" if ok else "  → set music_db to about %.1f" % (float(plan.get("music_db", -16.0)) + (under - 14.0))
        rep.check("music under voice", tgt, "%.1f LU under (voice %.1f, music %.1f LUFS)%s" % (under, v_lufs, m_lufs, hint), ok)

    w = min(n, int(SFX_HOOK_WINDOW * SR))
    s_l = ebur128(sfx_stem[:w])[0]
    v_l = ebur128((vo * g)[:w])[0]
    tgt = "%.0f–%.0f LU under the voice (about 5–6)" % SFX_HOOK_UNDER
    if s_l == float("-inf"):
        rep.check("SFX layer, first %.1f s" % SFX_HOOK_WINDOW, tgt, "silent", False)
    else:
        d = v_l - s_l
        rep.check("SFX layer, first %.1f s" % SFX_HOOK_WINDOW, tgt,
                  "%.1f LU under (voice %.1f, sfx %.1f LUFS)" % (d, v_l, s_l), SFX_HOOK_UNDER[0] <= d <= SFX_HOOK_UNDER[1])

    cps = len(placed) / film if film > 0 else 0.0
    rep.check("cues per second", "≈ 1 (warn under %.1f)" % CUES_PER_S_WARN, "%.2f (%d cues in %.1f s)" % (cps, len(placed), film),
              True if cps >= CUES_PER_S_WARN else None)

    missing = []
    if no_file:
        missing.append("no file audio/sfx/<name>.wav: " + ", ".join(map(str, no_file)))
    if not_in_kit:
        missing.append("not in kit.json: " + ", ".join(map(str, not_in_kit)))
    if bad:
        missing.append("could not be placed: " + "; ".join(bad))
    rep.check("cue files", "every cue has a file and a kit.json entry", "; ".join(missing) or "all %d found" % len(placed), not missing)

    by_pcm, by_name = {}, {}
    for p in placed:
        by_pcm.setdefault(p["pcm"], set()).add(p["name"])
        by_name[p["name"]] = by_name.get(p["name"], 0) + 1
    dup = ["same recording: " + " = ".join(sorted(v)) for v in by_pcm.values() if len(v) > 1]
    dup += ["%s used %d times" % (k_, c) for k_, c in by_name.items() if c > 1]
    rep.check("duplicates", "0 (content hash, each file once)", "; ".join(dup) or "0", not dup)

    loud = [p for p in placed if p["peak"] * g > voice_p99 * g * lin(0.1)]
    rep.check("startle", "every cue peak ≤ voice p99 peak (%.1f dBFS)" % db(voice_p99 * g),
              "; ".join("%s@%d %+.1f dB over (db %.0f → %.0f)" % (p["name"], p["i"], db(p["peak"] / voice_p99), p["db"],
                                                                p["db"] - np.ceil(db(p["peak"] / voice_p99)))
                        for p in loud) or ("loudest cue %.1f dB under" % -db(max([p["peak"] for p in placed] or [1e-9]) / voice_p99)
                                           if placed else "no cues"), not loud)

    off = [p for p in placed if abs(p["err_ms"]) > ALIGN_MS]
    rep.check("alignment", "every cue within %.0f ms of its word time" % ALIGN_MS,
              "; ".join("%s@%d %+.0f ms" % (p["name"], p["i"], p["err_ms"]) for p in off)
              or ("max %.1f ms" % max([abs(p["err_ms"]) for p in placed] or [0.0])), not off)

    blows = [p for p in placed if p["kind"] == "hit" and p["t"] < hook_end]
    if blows:
        bass = [p for p in blows if p["t"] <= BASS_WITHIN_S and (p["low_share"] >= BASS_SHARE or BASS_NAMES.search(str(p["name"])))]
        rep.check("bass under the first blow", "a bass hit within the first %.1f s" % BASS_WITHIN_S,
                  ", ".join("%s at %.2f s (%.0f %% under %d Hz)" % (p["name"], p["t"], 100 * p["low_share"], BASS_HZ) for p in bass)
                  or "none (first blow: %s at %.2f s)" % (blows[0]["name"], min(p["t"] for p in blows)), bool(bass))
    else:
        rep.na("bass under the first blow", "a bass hit within the first %.1f s" % BASS_WITHIN_S, "the hook has no hit cue")

    tgt = "exists, %.0f dB ± %.0f" % (HOLE_TARGET, HOLE_TOL)
    if a.hook:
        rep.na("hole", tgt, "hook only")
    elif not hole:
        rep.check("hole", tgt, "no hole in music_plan.json", False)
    else:
        t0, t1, _ = hole
        i0, i1 = int((t0 + 0.15) * SR), int((t1 - 0.15) * SR)
        if i1 - i0 < int(0.2 * SR):
            c = int((t0 + t1) / 2 * SR)
            i0, i1 = c - int(0.1 * SR), c + int(0.1 * SR)
        num = np.sqrt((((music_flat * lin(env_db)[:, None])[i0:i1]) ** 2).mean())
        den = np.sqrt((music_flat[i0:i1] ** 2).mean())
        depth = db(num / den) if den > 0 else float(np.median(env_db[i0:i1]))
        rep.check("hole", tgt, "%.1f dB from %.2f to %.2f s (%.2f s)" % (depth, t0, t1, t1 - t0),
                  abs(depth - HOLE_TARGET) <= HOLE_TOL and t1 > t0)

    if measured is not None:
        tgt_len = "%.3f s (%s)" % (film, "hook end" if a.hook else "last word %.3f + %.2f" % (last_end, END_CARD_S))
        rep.check("length", tgt_len, "%.3f s, 48 kHz stereo" % (len(measured) / SR), abs(len(measured) - n) <= 1)

    rep.note("voice %.1f dBFS RMS (speaking), p99 peak %.1f dBFS; master gain %+.2f dB, limiter max %.1f dB; music_db %s, duck %.1f dB"
             % (voice_db, db(voice_p99), gain, gr, plan.get("music_db", "-"), duck))
    if not a.report_only:
        rep.note("wrote %s, qc/%s/sfx%s.wav, qc/%s/music%s.wav" % (os.path.relpath(mix_path, root).replace("\\", "/"),
                                                                 a.slug, suffix, a.slug, suffix))
    rep.note("still to do by hand: qc/sfx_sheet.jpg read cue by cue, and the transcript check on mix.wav (≥ 0.98)")
    text = rep.text(a.slug + (" (hook)" if a.hook else "") + (" (report only)" if a.report_only else ""))
    try:
        print(text)
    except UnicodeEncodeError:
        sys.stdout.buffer.write(text.encode("utf-8", "replace") + b"\n")
    if not a.report_only:
        os.makedirs(qc, exist_ok=True)
        with open(os.path.join(qc, "mix_report%s.md" % suffix), "w", encoding="utf-8") as f:
            f.write(text + "\n")
    sys.exit(1 if rep.failed else 0)


if __name__ == "__main__":
    main()
