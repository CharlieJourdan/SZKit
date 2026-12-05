# word timestamps with faster-whisper: python tools/whisper_words.py <audio> <out.json> [lang]
import sys, json
from faster_whisper import WhisperModel
import subprocess, numpy as np
out = sys.argv[2]
# decode with ffmpeg (16 kHz mono float32): independent of the PyAV version
src = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout, dtype=np.float32)
lang = sys.argv[3] if len(sys.argv) > 3 else None
try:
    m = WhisperModel("large-v3", device="cuda", compute_type="float16")
    segs, info = m.transcribe(src, language=lang, word_timestamps=True, vad_filter=False)
    segs = list(segs)
except Exception as e:
    print("cuda failed:", e, file=sys.stderr)
    m = WhisperModel("large-v3", device="cpu", compute_type="int8")
    segs, info = m.transcribe(src, language=lang, word_timestamps=True, vad_filter=False)
    segs = list(segs)
words = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]
json.dump({"language": info.language, "segments": [{"t0": s.start, "t1": s.end, "text": s.text.strip()} for s in segs], "words": words}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for s in segs: print(f"{s.start:6.2f} {s.end:6.2f} {s.text.strip()}")
