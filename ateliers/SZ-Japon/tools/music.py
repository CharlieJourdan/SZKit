#!/usr/bin/env python
"""music.py - measure music candidates for a Short (sz-sound, references/music.md).

Usage:
  python tools/music.py measure <files...> --key <T(key word) s> --last <end of last word s>
                        [--json out.json] [--bpm name=168,other=124 | --bpm 120]
                        [--meter 3|4] [--tb <film s> ...] [--top 5]

Per file it prints: tempo, beat grid and downbeats, windows of full energy, quiet
holes, the main hits and the main final hit, then
  * music_start for the hook = downbeat_time_in_track - key, for the best
    full-energy downbeats (the film's t=0 plays the track from music_start, so the
    strong downbeat lands on the key word);
  * candidate starts of section B:  B0 = final_hit - (last - T_B), so that the
    track's final hit lands on --last. Listed for every B0 that is a downbeat
    (clean re-entry), and for each film time given with --tb.

Notes
  * All times are seconds. "track" times are positions in the music file,
    "film" times are positions in the Short.
  * Bars assume a constant tempo (a regular grid is fitted; the residual tells
    how far the real beats are from it). Meter is guessed between 3 and 4 unless
    --meter is given. --bpm is only a hint against half/double-tempo errors.
  * Uses librosa for the first tempo estimate if installed; everything else is
    numpy/scipy (onset envelope + autocorrelation + comb fit). ffmpeg decodes.
"""
import argparse
import json
import os
import re
import subprocess
import sys

import numpy as np
from scipy import signal

SR = 22050
HOP = 256
FPS = SR / HOP
FULL_DB = -4.0      # "full energy": bar-smoothed level within 4 dB of the track's loud level
FULL_MIN_S = 6.0    # ...for at least this long
HOLE_DB = -12.0     # "hole": 0.4 s level at least 12 dB under the loud level
HOLE_MIN_S = 0.6
HOOK_SPAN_S = 10.0  # the hook start must stay full for this long after the downbeat


def decode(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "pipe:1"]
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("ffmpeg could not decode %s: %s" % (path, p.stderr.decode("utf-8", "replace")[-300:]))
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)


def loudness(path):
    """Integrated LUFS of the file (ffmpeg ebur128), or None."""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    m = re.findall(r"I:\s*(-?[\d.]+) LUFS", p.stderr.decode("utf-8", "replace"))
    return float(m[-1]) if m else None


def onset_env(y, fmax=None):
    """Spectral-flux onset envelope (log magnitude, half-wave rectified), one value per HOP."""
    f, _, S = signal.stft(y, fs=SR, nperseg=1024, noverlap=1024 - HOP, boundary="zeros", padded=True)
    mag = np.log1p(100.0 * np.abs(S))
    if fmax:
        mag = mag[f <= fmax]
    flux = np.maximum(0.0, np.diff(mag, axis=1, prepend=mag[:, :1])).sum(axis=0)
    flux -= np.median(flux)
    flux = np.maximum(flux, 0.0)
    m = flux.max()
    return flux / m if m > 0 else flux


def rms_db(y, win_s, hop_s):
    win = max(1, int(win_s * SR))
    hop = max(1, int(hop_s * SR))
    c = np.concatenate([[0.0], np.cumsum(y * y)])
    starts = np.arange(0, max(1, len(y) - win + 1), hop)
    e = (c[starts + win] - c[starts]) / win
    t = (starts + win / 2) / SR
    return t, 10 * np.log10(e + 1e-12)


def tempo_estimate(env, hint=None):
    """BPM from the autocorrelation of the onset envelope, weighted towards the hint (or 120)."""
    e = env - env.mean()
    n = len(e)
    nfft = 1 << int(np.ceil(np.log2(2 * n)))
    F = np.fft.rfft(e, nfft)
    ac = np.fft.irfft(F * np.conj(F))[:n]
    bpms = np.arange(50.0, 220.0, 0.25)
    lags = 60.0 / bpms * FPS
    val = np.interp(lags, np.arange(n), ac) + 0.5 * np.interp(2 * lags, np.arange(n), ac)
    centre = hint or 120.0
    width = 0.12 if hint else 0.9
    val = val * np.exp(-0.5 * (np.log2(bpms / centre) / width) ** 2)
    return float(bpms[int(np.argmax(val))])


def comb_fit(env, period, span=0.03, steps=121):
    """Refine a constant beat period (s) and phase by maximising the envelope on a comb."""
    dur = len(env) / FPS
    x = np.arange(len(env)) / FPS
    sm = np.convolve(env, np.hanning(7) / np.hanning(7).sum(), mode="same")
    best = (-1.0, period, 0.0)
    for width, n in ((span, steps), (0.0015, 61), (0.0002, 41)):
        p_centre = best[1]
        for p in np.linspace(p_centre * (1 - width), p_centre * (1 + width), n):
            phases = np.linspace(0.0, p, 48, endpoint=False)
            k = np.arange(int(dur / p) - 1)
            tt = phases[:, None] + k[None, :] * p
            sc = np.interp(tt, x, sm).mean(axis=1)
            j = int(np.argmax(sc))
            if sc[j] > best[0]:
                best = (float(sc[j]), float(p), float(phases[j]))
    _, p, ph = best
    # fine phase
    phases = ph + np.linspace(-p / 48, p / 48, 41)
    k = np.arange(int(dur / p) - 1)
    sc = np.interp(phases[:, None] + k[None, :] * p, x, sm).mean(axis=1)
    ph = float(phases[int(np.argmax(sc))]) % p
    return p, ph


def runs(mask, t, min_s):
    out = []
    i = 0
    n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j + 1 < n and mask[j + 1]:
                j += 1
            step = t[1] - t[0] if n > 1 else 0.0
            a, b = float(t[i] - step / 2), float(t[j] + step / 2)
            if b - a >= min_s:
                out.append([round(max(0.0, a), 2), round(b, 2)])
            i = j + 1
        else:
            i += 1
    return out


def measure(path, key, last, bpm_hint=None, meter=None, tbs=(), top=5):
    y = decode(path)
    dur = len(y) / SR
    env = onset_env(y)
    env_lo = onset_env(y, fmax=160.0)
    x = np.arange(len(env)) / FPS

    # ---- tempo and beat grid
    src = "autocorrelation"
    bpm0 = None
    if bpm_hint is None:
        try:
            import librosa  # noqa
            bpm0 = float(np.atleast_1d(librosa.beat.beat_track(y=y.astype(np.float32), sr=SR, hop_length=HOP)[0])[0])
            src = "librosa"
        except Exception:
            bpm0 = None
    if not bpm0 or not (40 < bpm0 < 240):
        bpm0 = tempo_estimate(env, bpm_hint)
        src = "autocorrelation" + (" (hint %.0f)" % bpm_hint if bpm_hint else "")
    period, phase = comb_fit(env, 60.0 / bpm0)
    bpm = 60.0 / period
    beats = phase + np.arange(int((dur - phase) / period) + 1) * period
    beats = beats[beats < dur]
    # residual: distance of each strong local onset to the grid
    pk, _ = signal.find_peaks(env, height=0.25 * np.percentile(env, 99.5), distance=int(0.12 * FPS))
    d = (x[pk] - phase) / period
    near = np.abs(d - np.round(d)) < 0.2
    resid_ms = float(np.median(np.abs(d[near] - np.round(d[near]))) * period * 1000) if near.any() else None

    # ---- meter and downbeats
    b_full = np.interp(beats, x, np.convolve(env, np.ones(5) / 5, mode="same"))
    b_low = np.interp(beats, x, np.convolve(env_lo, np.ones(5) / 5, mode="same"))
    b_score = b_low / (b_low.mean() + 1e-9) + 0.5 * b_full / (b_full.mean() + 1e-9)
    guesses = {}
    for m in ([meter] if meter else [4, 3]):
        sc = np.array([b_score[o::m].mean() for o in range(m)])
        o = int(np.argmax(sc))
        contrast = float((sc[o] - np.delete(sc, o).mean()) / (sc.mean() + 1e-9))
        guesses[m] = (o, contrast)
    meter_used = max(guesses, key=lambda m: guesses[m][1])
    if not meter and guesses[3][1] < guesses[4][1] * 1.25:
        meter_used = 4  # 4/4 unless 3 is clearly better
    off, db_conf = guesses[meter_used]
    downbeats = beats[off::meter_used]
    bar = period * meter_used

    # ---- energy
    tb_, eb = rms_db(y, bar, period)            # bar-smoothed, one value per beat
    ts_, es = rms_db(y, 0.4, 0.1)               # short
    ref = float(np.percentile(eb, 90))
    full = runs(eb >= ref + FULL_DB, tb_, FULL_MIN_S)
    sound = np.where(es > ref - 45)[0]
    t_in = float(ts_[sound[0]] - 0.2) if len(sound) else 0.0
    t_out = float(ts_[sound[-1]] + 0.2) if len(sound) else dur
    holes = [h for h in runs(es <= ref + HOLE_DB, ts_, HOLE_MIN_S) if h[0] > t_in + 0.3 and h[1] < t_out - 0.3]
    intro_quiet_until = full[0][0] if full else None

    def level(a, b, short=False):
        tt, ee = (ts_, es) if short else (tb_, eb)
        m = (tt >= a) & (tt <= b)
        if not m.any():
            return -99.0
        return float(10 * np.log10(np.mean(10 ** (ee[m] / 10))) - ref)

    def in_full(t):
        return any(a <= t <= b for a, b in full)

    # ---- hits
    comb = env * (0.6 + 0.4 * env_lo)
    hp, _ = signal.find_peaks(comb, distance=int(1.5 * FPS))
    hp = hp[np.argsort(comb[hp])[::-1][:8]]
    med_beat = float(np.median(b_full)) + 1e-9
    hits = []
    for i in sorted(hp):
        t = float(x[i])
        dd = downbeats - t
        j = int(np.argmin(np.abs(dd))) if len(downbeats) else 0
        hits.append({"t": round(t, 3), "strength": round(float(env[i]) / med_beat, 2),
                     "to_downbeat_ms": round(float(-dd[j]) * 1000) if len(downbeats) else None})

    # final hit: the last strong onset followed by decay
    cand, _ = signal.find_peaks(env, distance=int(0.2 * FPS), height=0.3 * np.percentile(env, 99.5))
    final = None
    for i in cand[::-1]:
        t = float(x[i])
        if level(t, t + 0.3, short=True) >= -9.0:
            final = i
            break
    final_hit = None
    if final is not None:
        t = float(x[final])
        now = level(t, t + 0.3, short=True)
        later = level(t + 0.8, t + 1.8, short=True) if t + 0.8 < dur else -99.0
        strength = float(env[final]) / med_beat
        final_hit = {"t": round(t, 3), "strength": round(strength, 2), "tail_s": round(max(0.0, t_out - t), 2),
                     "decay_db": round(now - later, 1),
                     "clear": bool(strength >= 1.5 and now - later >= 6.0),
                     "to_downbeat_ms": round(float(t - downbeats[int(np.argmin(np.abs(downbeats - t)))]) * 1000)}

    # ---- hook: best full-energy downbeats  ->  music_start = downbeat - key
    hook = []
    db_strength = np.interp(downbeats, beats, b_score)
    med_db = float(np.median(db_strength)) + 1e-9
    for dbt, st in zip(downbeats, db_strength):
        ms = dbt - key
        if ms < 0 or dbt + HOOK_SPAN_S > dur:
            continue
        pre = level(ms, dbt, short=True)
        post = level(dbt, dbt + HOOK_SPAN_S)
        lowest = float(es[(ts_ >= ms) & (ts_ <= dbt + HOOK_SPAN_S)].min() - ref)
        ok = pre >= FULL_DB - 2 and post >= FULL_DB and lowest > HOLE_DB
        # how long the track stays full from music_start (the usable run of section A)
        end = final_hit["t"] if final_hit else dur
        drop = np.where((tb_ > dbt) & (eb < ref + FULL_DB - 2.0))[0]
        run = float(min(end, tb_[drop[0]] if len(drop) else end) - ms)
        want = (last or 60.0)
        score = min(float(st / med_db), 3.0) + 3.0 * min(run, want) / want + 0.15 * min(pre, 0.0)
        hook.append({"downbeat": round(float(dbt), 3), "music_start": round(float(ms), 3),
                     "strength": round(float(st / med_db), 2), "pre_db": round(pre, 1), "post_db": round(post, 1),
                     "full": bool(ok), "score": round(score, 2), "full_run_s": round(run, 1),
                     "left_to_final_hit_s": round(final_hit["t"] - ms, 2) if final_hit else None})
    ranked = sorted(hook, key=lambda h: (not h["full"], -h["score"]))[:top]

    # ---- section B
    sect = None
    if final_hit and last is not None:
        fh = final_hit["t"]
        single = fh - last                                   # one section, final hit on --last
        # with one section, where does the key word fall on the bar grid?
        e = ((single + key - downbeats[0] + bar / 2) % bar) - bar / 2
        eb_ = ((single + key - beats[0] + period / 2) % period) - period / 2
        nb = round((last - key) / bar)
        k_bars = round((fh - (single + key) + e) / bar)      # whole bars between the nearest downbeat and the final hit
        rate = (k_bars * bar + (fh - downbeats[int(np.argmin(np.abs(downbeats - fh)))])) / (last - key) if last > key else None
        cands = []
        for dbt in downbeats:
            length = fh - dbt
            tb = last - length
            if 6.0 <= length <= last - key - 4.0:
                cands.append({"B0": round(float(dbt), 3), "T_B": round(float(tb), 3), "bars": round(length / bar, 2),
                              "full": bool(level(dbt, min(dbt + 6.0, fh)) >= FULL_DB),
                              "level_db": round(level(dbt, fh), 1)})
        at = [{"T_B": float(tb), "B0": round(fh - (last - tb), 3),
               "to_downbeat_ms": round(float(((fh - (last - tb) - downbeats[0] + bar / 2) % bar) - bar / 2) * 1000)}
              for tb in tbs]
        sect = {"formula": "B0 = final_hit - (last - T_B)", "final_hit": fh, "last": last,
                "single_section_music_start": round(single, 3),
                "single_section_possible": bool(single >= 0),
                "key_word_off_downbeat_ms": round(float(e) * 1000), "key_word_off_beat_ms": round(float(eb_) * 1000),
                "tempo_fit_rate": round(float(rate), 4) if rate else None,
                "tempo_fit_ok": bool(rate and abs(rate - 1) <= 0.03),
                "bars_key_to_last": int(nb),
                "B_on_downbeat": cands, "B_at": at}

    return {
        "file": path, "name": os.path.splitext(os.path.basename(path))[0], "dur": round(dur, 2),
        "lufs": loudness(path),
        "tempo": round(bpm, 2), "tempo_source": src, "bpm_hint": bpm_hint,
        "beat_s": round(period, 5), "bar_s": round(bar, 4), "meter": meter_used,
        "meter_contrast": {str(m): round(v[1], 2) for m, v in guesses.items()},
        "grid_residual_ms": round(resid_ms, 1) if resid_ms is not None else None,
        "first_beat": round(float(beats[0]), 3), "n_beats": int(len(beats)),
        "first_downbeat": round(float(downbeats[0]), 3), "downbeat_confidence": round(db_conf, 2),
        "downbeats": [round(float(v), 3) for v in downbeats],
        "ref_db": round(ref, 1), "sound_from": round(t_in, 2), "sound_to": round(t_out, 2),
        "full_windows": full, "full_from": intro_quiet_until, "holes": holes,
        "full_total_s": round(sum(b - a for a, b in full), 1),
        "hits": hits, "final_hit": final_hit,
        "hook": ranked, "section_b": sect,
    }


def fmt_ranges(r, n=6):
    s = ", ".join("%.1f-%.1f" % (a, b) for a, b in r[:n])
    return (s + (" (+%d)" % (len(r) - n) if len(r) > n else "")) or "none"


def show(m, key, last):
    print("=" * 78)
    print("%s   %.1f s   %s LUFS" % (m["name"], m["dur"], m["lufs"]))
    hint = "  (hint %.0f)" % m["bpm_hint"] if m["bpm_hint"] else ""
    print("  tempo        %.2f bpm%s  [%s]  beat %.4f s  bar %.3f s  meter %d/4  grid residual %s ms"
          % (m["tempo"], hint, m["tempo_source"], m["beat_s"], m["bar_s"], m["meter"], m["grid_residual_ms"]))
    print("  beat grid    first beat %.3f, %d beats; downbeats from %.3f every %.3f s (confidence %.2f): %s ..."
          % (m["first_beat"], m["n_beats"], m["first_downbeat"], m["bar_s"], m["downbeat_confidence"],
             " ".join("%.2f" % v for v in m["downbeats"][:6])))
    print("  full energy  %s   (sound %.1f-%.1f)" % (fmt_ranges(m["full_windows"]), m["sound_from"], m["sound_to"]))
    print("  holes        %s" % fmt_ranges(m["holes"]))
    print("  main hits    %s" % "  ".join("%.2f(x%.1f)" % (h["t"], h["strength"]) for h in m["hits"]))
    f = m["final_hit"]
    if f:
        print("  final hit    %.3f s  strength x%.1f  decay %.1f dB  tail %.1f s  %s  (%+d ms from a downbeat)"
              % (f["t"], f["strength"], f["decay_db"], f["tail_s"], "CLEAR" if f["clear"] else "weak", f["to_downbeat_ms"]))
    else:
        print("  final hit    none found")
    print("  hook (key word at %.2f s): music_start = downbeat - key" % key)
    if not m["hook"]:
        print("     no downbeat qualifies")
    for h in m["hook"]:
        print("     music_start %7.3f  (downbeat %7.3f)  strength x%.1f  before %+.1f dB  after %+.1f dB  %s  stays full %.0f s  (%s s to final hit)"
              % (h["music_start"], h["downbeat"], h["strength"], h["pre_db"], h["post_db"],
                 "full" if h["full"] else "NOT full", h["full_run_s"], h["left_to_final_hit_s"]))
    s = m["section_b"]
    if s:
        print("  section B (final hit on %.2f s): B0 = %.3f - (%.2f - T_B)" % (last, s["final_hit"], last))
        print("     one section only: music_start %.3f %s; the key word then falls %+d ms from a downbeat (%+d ms from a beat)"
              % (s["single_section_music_start"], "" if s["single_section_possible"] else "(not possible, track too short)",
                 s["key_word_off_downbeat_ms"], s["key_word_off_beat_ms"]))
        print("     tempo fit for one section on the bar grid: rate x%s (%s)"
              % (s["tempo_fit_rate"], "within 3 %" if s["tempo_fit_ok"] else "outside 3 %"))
        c = s["B_on_downbeat"]
        pick = [v for v in c if v["full"]] or c
        step = max(1, len(pick) // 6)
        for v in pick[::step][:7]:
            print("     B0 %7.3f (downbeat)  ->  T_B %6.3f   %5.1f bars to the final hit   level %+.1f dB%s"
                  % (v["B0"], v["T_B"], v["bars"], v["level_db"], "" if v["full"] else "  NOT full"))
        for v in s["B_at"]:
            print("     T_B %6.3f (given)  ->  B0 %7.3f   %+d ms from a downbeat" % (v["T_B"], v["B0"], v["to_downbeat_ms"]))


def parse_bpm(s, names):
    if not s:
        return {}
    out = {}
    for part in s.split(","):
        if "=" in part:
            k, v = part.split("=", 1)
            out[k.strip()] = float(v)
        else:
            for n in names:
                out[n] = float(part)
    return out


def main():
    ap = argparse.ArgumentParser(description="Measure music candidates (tempo, grid, energy, hits, music_start, section B).")
    sub = ap.add_subparsers(dest="cmd", required=True)
    me = sub.add_parser("measure")
    me.add_argument("files", nargs="+")
    me.add_argument("--key", type=float, required=True, help="film time of the hook's key word (s)")
    me.add_argument("--last", type=float, required=True, help="film time where the final hit must land (end of the last word, s)")
    me.add_argument("--json", help="write all measurements to this file")
    me.add_argument("--bpm", help="tempo hint: one value, or name=bpm,name=bpm")
    me.add_argument("--meter", type=int, choices=[3, 4])
    me.add_argument("--tb", type=float, nargs="*", default=[], help="film times to compute B0 for")
    me.add_argument("--top", type=int, default=5)
    a = ap.parse_args()

    import glob
    files = []
    for f in a.files:
        g = sorted(glob.glob(f))
        files += g if g else [f]
    names = [os.path.splitext(os.path.basename(f))[0] for f in files]
    hints = parse_bpm(a.bpm, names)
    res, failed = [], []
    for f, n in zip(files, names):
        try:
            m = measure(f, a.key, a.last, hints.get(n), a.meter, a.tb, a.top)
        except Exception as e:  # keep going: one bad file must not hide the others
            failed.append((f, str(e)))
            print("FAILED %s: %s" % (f, e), file=sys.stderr)
            continue
        res.append(m)
        show(m, a.key, a.last)
    if res:
        print("=" * 78)
        print("| candidate | tempo | best music_start | stays full | full from | full total | final hit | clear | one-section start | LUFS |")
        print("|---|---|---|---|---|---|---|---|---|---|")
        for m in res:
            h = m["hook"][0] if m["hook"] else None
            f = m["final_hit"]
            print("| %s | %.1f | %s | %s | %s | %s | %s | %s | %s | %s |" % (
                m["name"], m["tempo"],
                ("%.3f%s" % (h["music_start"], "" if h["full"] else " (not full)")) if h else "-",
                ("%.0f s" % h["full_run_s"]) if h else "-",
                m["full_from"], "%.0f s" % m["full_total_s"], ("%.2f" % f["t"]) if f else "-", ("yes" if f["clear"] else "weak") if f else "-",
                m["section_b"]["single_section_music_start"] if m["section_b"] else "-", m["lufs"]))
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            json.dump({"key": a.key, "last": a.last, "tracks": res,
                       "failed": [{"file": f, "error": e} for f, e in failed]}, fh, indent=1)
        print("wrote", a.json)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
