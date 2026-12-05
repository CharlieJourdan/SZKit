# Lessons (newest first, one line each)
- 2026-12-04 setup: faster-whisper's own audio decoding clashes with the installed PyAV → tools/vo.py decodes with ffmpeg and passes samples; CUDA libs are missing for Whisper, CPU is fine (about 1 min per voice).
- 2026-12-04 setup: French punctuation stands alone (« : ? ») → tools/vo.py glues it to its word so no caption shows a lone sign; digits in the script are matched to spoken numbers.
