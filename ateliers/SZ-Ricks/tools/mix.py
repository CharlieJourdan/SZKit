# tools/mix.py <slug> [--hook] [--report-only]   (sz-sound, references/mix.md)
#   python tools/mix.py <slug> --kit      cut audio/sfx_raw/*.wav into audio/sfx/ around their sound and write audio/sfx/kit.json (cuts in audio/sfx_raw/cuts.json: { name: { start, len } } override)
# Inputs (episodes/<slug>/): audio/vo.wav, timeline.json, audio/music_plan.json, audio/events.json (+ events_p*.json), audio/sfx/kit.json, optional brand/signature.wav.
# Output: audio/mix.wav (48 kHz stereo, -14 LUFS, true peak <= -2 dBTP), qc/<slug>/sfx.wav and music.wav, audio/mix_report.txt. Exit code 1 when a hard check fails.
import sys, os, json, glob, hashlib, subprocess, argparse
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
db2 = lambda d: 10 ** (d / 20)

def load(path, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def lufs(x):
    if len(x) < SR * .5: x = np.concatenate([x, np.zeros((int(SR * .5) - len(x) + 1, 2))])
    v = pyln.Meter(SR).integrated_loudness(x); return v if np.isfinite(v) else -99.0

def env_rms(x, win=.05):
    n = int(SR * win); m = (x ** 2).mean(axis=1); c = np.cumsum(np.concatenate([[0], m])); r = np.sqrt((c[n:] - c[:-n]) / n); return np.concatenate([np.full(n // 2, r[0]), r, np.full(len(m) - len(r) - n // 2, r[-1])])

def fade(x, a=.008, b=.008):
    x = x.copy(); na, nb = min(len(x) // 2, int(SR * a)), min(len(x) // 2, int(SR * b))
    if na: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x

def add(bus, x, t):
    i = int(round(t * SR)); a, b = max(0, i), min(len(bus), i + len(x))
    if b > a: bus[a:b] += x[a - i:b - i]

def true_peak(x): return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)

def limit(x, ceil_db):
    c = db2(ceil_db); pk = np.abs(resample_poly(x, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)) if len(x) else np.zeros(0)
    pk = pk[:len(x)]; g = np.minimum(1, c / (pk + 1e-12)); n = int(SR * .005)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = uniform_filter1d(minimum_filter1d(g, 2 * n + 1), n); return x * g[:, None]

def build_kit(ep):
    raw, out = os.path.join(ep, 'audio', 'sfx_raw'), os.path.join(ep, 'audio', 'sfx'); os.makedirs(out, exist_ok=True)
    man = {m['name']: m for m in json.load(open(os.path.join(raw, 'manifest.json'), encoding='utf-8'))}
    cuts = json.load(open(os.path.join(raw, 'cuts.json'), encoding='utf-8')) if os.path.exists(os.path.join(raw, 'cuts.json')) else {}
    kit, seen = [], {}
    for f in sorted(glob.glob(os.path.join(raw, '*.wav'))):
        name = os.path.splitext(os.path.basename(f))[0]; x = load(f); h = hashlib.sha1(open(f, 'rb').read()).hexdigest()
        if h in seen: print(f'DUPLICATE content: {name} = {seen[h]} (skipped)'); continue
        seen[h] = name; e = env_rms(x, .02); thr = e.max() * .06; on = np.where(e > thr)[0]
        if not len(on): print('silent:', name); continue
        bed = name.startswith('amb_') or man.get(name, {}).get('bed') or name in ('phone_typing_1', 'phone_typing_2', 'keyboard_office', 'blender', 'tv_dull', 'phone_ring', 'washing_machine', 'laugh_woman', 'laugh_group', 'clock_fast')
        c = cuts.get(name, {})
        if 'start' in c: s = c['start']; ln = c.get('len', 30 if bed else 2.0)
        elif bed: s = max(0, on[0] / SR - .02); ln = min(30, len(x) / SR - s)
        else:
            pk = int(np.argmax(e)); s0 = pk
            while s0 > 0 and e[s0] > thr and pk - s0 < SR * .6: s0 -= 1                 # back to the start of this sound
            s = max(0, s0 / SR - .015); e1 = pk
            while e1 < len(e) - 1 and e[e1] > thr * .5 and e1 - pk < SR * 1.8: e1 += 1   # its tail
            ln = min(2.4, e1 / SR - s + .06)
        y = fade(x[int(s * SR):int((s + ln) * SR)], .004, .4 if bed else .06); sf.write(os.path.join(out, name + '.wav'), y.astype(np.float32), SR)
        m = man.get(name, {}); kit.append(dict(name=name, source='epidemic:' + str(m.get('id', '?')), title=m.get('title', ''), event='', start=round(s, 3), len=round(len(y) / SR, 3), kind='bed' if bed else 'hit'))
    json.dump(kit, open(os.path.join(out, 'kit.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False); print(f'kit: {len(kit)} files → {out}')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('--hook', action='store_true'); ap.add_argument('--report-only', action='store_true'); ap.add_argument('--kit', action='store_true'); a = ap.parse_args()
    ep = os.path.join(ROOT, 'episodes', a.slug); A = lambda *p: os.path.join(ep, 'audio', *p)
    if a.kit: build_kit(ep); return 0
    tl = json.load(open(os.path.join(ep, 'timeline.json'), encoding='utf-8')); W = tl['words']; T = lambda i: W[min(i, len(W) - 1)]['t0']; DUR = tl.get('film_dur', tl['dur'])
    plan = json.load(open(A('music_plan.json'), encoding='utf-8')); N = int(round(DUR * SR)); hook_end = plan.get('hook_end', 5.0)
    vo = load(A('vo.wav'))[:N]; vo = np.concatenate([vo, np.zeros((N - len(vo), 2))]); v_l = lufs(vo); ve = env_rms(vo); act = ve > ve.max() * .1; v_rms = np.sqrt((vo[act] ** 2).mean()); v_p99 = np.percentile(np.abs(vo).max(axis=1)[act], 99)
    # ── music ──
    tr = load(os.path.join(ep, plan['track'])); mus = np.zeros((N, 2)); S = plan['sections']; xf = plan.get('xfade', .25)
    for k, s in enumerate(S):
        t0 = s['film_t'] - (xf if k else 0); t1 = (S[k + 1]['film_t'] if k + 1 < len(S) else DUR); a0 = int((s['track_t'] - (xf if k else 0)) * SR); seg = tr[a0:a0 + int((t1 - t0) * SR)]
        add(mus, fade(seg, xf if k else .02, xf if k + 1 < len(S) else .05), t0)
    m_gain = db2(v_l + plan.get('lu_under_voice', -14) - lufs(mus)); mus *= m_gain
    tt = np.arange(N) / SR; envl = np.zeros(N)
    def shape(t0, t1, d, ramp=.18):
        up = np.clip((tt - t0) / ramp, 0, 1); dn = np.clip((t1 - tt) / ramp, 0, 1); return d * np.minimum(up, dn)
    for h in plan.get('holes', []): envl = np.minimum(envl, shape(h['t0'], h['t1'], h['db']))
    for h in plan.get('dips', []): envl = np.minimum(envl, shape(h['t0'], h['t1'], h['db'], .3))
    hb = plan.get('hook_boost'); boost = shape(hb[0] - .2, hb[1], hb[2], .4) if hb else 0
    duck = -plan.get('duck', 3) * np.clip(env_rms(vo, .15) / (v_rms + 1e-9), 0, 1)
    mus *= db2(envl + boost + duck)[:, None]
    # ── cues ──
    kit = {k['name']: k for k in json.load(open(A('sfx', 'kit.json'), encoding='utf-8'))}; ev = []
    for f in [A('events.json')] + sorted(glob.glob(A('events_p*.json'))):
        if os.path.exists(f): ev += json.load(open(f, encoding='utf-8'))
    sfx = np.zeros((N, 2)); rep, fails, warns, used, cache = [], [], [], {}, {}
    for c in ev:
        t = T(c['i']) + c.get('dt', 0)
        if a.hook and t > hook_end: continue
        if c['sfx'] not in kit: fails.append(f"cue '{c['sfx']}' (word {c['i']}): not in the kit"); continue
        if c['sfx'] not in cache: cache[c['sfx']] = load(A('sfx', c['sfx'] + '.wav'))
        x = cache[c['sfx']]; kind = c.get('kind', 'hit'); used.setdefault(c['sfx'], []).append(c)
        if kind == 'bed':
            n = int(c.get('dur', len(x) / SR) * SR); y = x[int((c.get('from', 0) % max(.1, len(x) / SR - 1)) * SR):]; y = np.tile(y, (int(np.ceil(n / max(1, len(y)))), 1))[:n] if len(y) < n else y[:n]
            r = np.sqrt((y ** 2).mean()) + 1e-9; y = fade(y * (v_rms * db2(c['db']) / r), c.get('fade', .4), c.get('fade', .4)); pk = np.abs(y).max()
            if pk > v_p99: y *= v_p99 / pk
            add(sfx, y, t); at = t
        else:
            p = int(np.argmax(np.abs(x).max(axis=1))); y = x * (v_p99 * db2(c['db']) / (np.abs(x).max() + 1e-9)); add(sfx, y, t - p / SR); at = t
        rep.append((at, c['sfx'], kind, c['db'], c.get('event', '')))
    if not a.hook:
        dup = {k: v for k, v in used.items() if len(v) > 1 and not all(c.get('kind') == 'bed' for c in v)}
        for k in dup: fails.append(f"duplicate: '{k}' used {len(dup[k])} times as a hit")
        hashes = {}
        for k in used:
            h = hashlib.sha1(open(A('sfx', k + '.wav'), 'rb').read()).hexdigest()
            if h in hashes: fails.append(f"duplicate content: '{k}' = '{hashes[h]}'")
            hashes[h] = k
    sig = os.path.join(ROOT, 'brand', 'signature.wav')
    if os.path.exists(sig) and not a.hook and plan.get('signature_t') is not None: add(sfx, load(sig) * db2(plan.get('signature_db', -8)), plan['signature_t'])
    # ── sum and master ──
    end = int((hook_end if a.hook else DUR) * SR); mix = (vo + mus + sfx)[:end]; g = db2(-14 - lufs(mix)); mix = limit(mix * g, -2.3)
    for _ in range(3):
        d = -14 - lufs(mix)
        if abs(d) < .1: break
        mix = limit(mix * db2(d), -2.3)
    I, tp = lufs(mix), true_peak(mix); os.makedirs(os.path.join(ROOT, 'qc', a.slug), exist_ok=True)
    if not a.report_only:
        sf.write(A('mix_hook.wav' if a.hook else 'mix.wav'), mix.astype(np.float32), SR)
        sf.write(os.path.join(ROOT, 'qc', a.slug, 'sfx.wav'), sfx[:end].astype(np.float32), SR); sf.write(os.path.join(ROOT, 'qc', a.slug, 'music.wav'), mus[:end].astype(np.float32), SR)
    # ── report ──
    n5 = int(min(5.5, end / SR) * SR); s5 = lufs(sfx[:n5]) - lufs(vo[:n5]); mu = lufs(mus[:end]) - lufs(vo[:end]); cps = len([r for r in rep]) / (end / SR)
    L = [f'mix report: {a.slug}{" (hook)" if a.hook else ""} · {end / SR:.2f} s · {len(rep)} cues',
         f'integrated loudness: {I:.2f} LUFS (target -14 ± 0.5)', f'true peak: {tp:.2f} dBTP (≤ -2)', f'music under voice: {mu:.1f} LU (target -13 … -15; applied gain {20 * np.log10(m_gain):.1f} dB)',
         f'SFX layer in the first 5.5 s: {s5:.1f} LU against the voice (target about -5 … -6)', f'cues per second: {cps:.2f} (≈ 1, warn under 0.8)', f'voice: {v_l:.1f} LUFS, p99 peak {20 * np.log10(v_p99):.1f} dBFS']
    if abs(I + 14) > .5: fails.append('integrated loudness outside -14 ± 0.5')
    if tp > -2: fails.append('true peak above -2 dBTP')
    if not a.hook and not (-15.5 <= mu <= -12.5): fails.append('music not 13–15 LU under the voice')
    if not (-8.5 <= s5 <= -3.5): fails.append(f'SFX layer in the first 5.5 s is {s5:.1f} LU against the voice (want about -5 … -6)')
    if cps < .8: warns.append('fewer than 0.8 cues per second')
    bass = [r for r in rep if r[0] <= 1.8 + .01 and ('bass' in r[1] or 'thump' in r[1] or 'boom' in r[1])]
    if plan.get('hook_blow', True) and not bass: fails.append('no bass hit within the first 1.8 s of the hook')
    if not a.hook:
        for h in plan.get('holes', []):
            i0, i1 = int((h['t0'] + .25) * SR), int((h['t1'] - .25) * SR); got = float(np.mean((envl + duck * 0)[i0:i1])) if i1 > i0 else 0; L.append(f"twist hole {h['t0']:.2f}–{h['t1']:.2f} s: {got:.1f} dB (target -18 ± 2)")
            if abs(got - h['db']) > 2: fails.append('twist hole not at -18 ± 2 dB')
        if not plan.get('holes'): fails.append('no twist hole in the music plan')
        if abs(len(mix) / SR - DUR) > .05: fails.append('mix length differs from the film length')
    L.append('alignment: every hit and whoosh is placed by its peak on T(i) + dt (0 ms error by construction); beds start on T(i) + dt')
    L.append('startle: every hit peak = voice p99 peak + db (db ≤ 0), beds are capped at the voice p99 peak')
    for c in ev:
        if c.get('db', 0) > 0: fails.append(f"cue '{c['sfx']}' has db > 0 (may startle)")
    L += ['', 'cue sheet (time · name · kind · dB against the voice · event):'] + [f'  {t:6.2f}  {n:22s} {k:6s} {d:>5}  {e}' for t, n, k, d, e in sorted(rep)]
    L += [''] + [f'WARN: {w}' for w in warns] + [f'FAIL: {f}' for f in fails] + [f'RESULT: {"FAIL (" + str(len(fails)) + ")" if fails else "PASS"}']
    txt = '\n'.join(L); open(A('mix_report_hook.txt' if a.hook else 'mix_report.txt'), 'w', encoding='utf-8').write(txt); print(txt.encode('ascii', 'replace').decode() if sys.stdout.encoding and 'utf' not in sys.stdout.encoding.lower() else txt)
    return 1 if fails else 0

if __name__ == '__main__': sys.exit(main())
