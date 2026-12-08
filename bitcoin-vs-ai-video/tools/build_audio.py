#!/usr/bin/env python3
"""Local generic TTS (espeak-ng) + synthesized music/SFX -> public/mix.wav, public/voice.wav, src/timing.json"""
import json, subprocess, wave, sys, os, re, tempfile
import numpy as np
SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPEED = int(os.environ.get("SPEED", 165))
GAP = 0.42; LEAD = 0.6; TAIL = 1.8
sents = [l.strip() for l in open(f"{ROOT}/narration.txt") if l.strip()]
tmp = tempfile.mkdtemp()

def read_wav(p):
    w = wave.open(p); n = w.getnframes(); d = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    return d
clips = []
for i, s in enumerate(sents):
    raw = f"{tmp}/s{i}.wav"; out = f"{tmp}/s{i}_44.wav"
    subprocess.run(["espeak-ng", "-v", "en-us+m3", "-s", str(SPEED), "-p", "38", "-g", "2", "-w", raw, s], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-ar", str(SR), "-ac", "1", out], check=True)
    d = read_wav(out)
    # trim leading/trailing silence
    idx = np.where(np.abs(d) > 0.01)[0]; d = d[idx[0]:idx[-1] + 1]
    clips.append(d)

# word timings (proportional to chars within each sentence, extra weight after punctuation)
t = LEAD; words = []; sent_info = []
for i, (s, d) in enumerate(zip(sents, clips)):
    dur = len(d) / SR
    toks = s.split()
    wts = [len(re.sub(r"\W", "", w)) + 2 + (3 if re.search(r"[,;:.?]$", w) else 0) for w in toks]
    tot = sum(wts); acc = 0; w0 = len(words)
    for w, wt in zip(toks, wts):
        a = t + dur * acc / tot; acc += wt; b = t + dur * acc / tot
        words.append({"w": w, "s": round(a, 3), "e": round(b, 3), "sent": i})
    sent_info.append({"text": s, "start": round(t, 3), "end": round(t + dur, 3), "word0": w0, "word1": len(words)})
    t += dur + GAP
total = t - GAP + TAIL
N = int(total * SR)
voice = np.zeros(N, np.float32)
for si, d in zip(sent_info, clips):
    a = int(si["start"] * SR); voice[a:a + len(d)] += d
np.save(f"{tmp}/v.npy", voice)

def wsave(path, x):
    x = np.clip(x, -1, 1); w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
wsave(f"{tmp}/voice_raw.wav", voice)
# voice polish: gentle EQ + compression + a touch of room
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{tmp}/voice_raw.wav", "-af",
    "highpass=f=110,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=5:release=120,aecho=0.8:0.6:38:0.14,loudnorm=I=-16:TP=-1.5",
    "-ar", str(SR), f"{ROOT}/public/voice.wav"], check=True)
voice = read_wav(f"{ROOT}/public/voice.wav")
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
vrms = np.sqrt(np.mean(voice[np.abs(voice) > 0.005] ** 2))

rng = np.random.default_rng(7)
tt = np.arange(N) / SR
# ---- music: dark pad Am-F-C-G, 8 s per chord + slow sparkle pluck line
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
pad = np.zeros(N, np.float32)
seg = 8.0
for ci in range(int(total // seg) + 2):
    ch = chords[ci % 4]; a = int(ci * seg * SR); b = min(N, int((ci + 1) * seg * SR + 2 * SR))
    if a >= N: break
    ts = np.arange(b - a) / SR
    env = np.minimum(1, ts / 2.5) * np.minimum(1, (seg + 2 - ts) / 2.5)
    for m in ch:
        for det in (-0.3, 0.0, 0.3):
            f = mf(m) * (1 + det * 0.004)
            sig = sum(np.sin(2 * np.pi * f * k * ts + k) / k ** 1.6 for k in (1, 2, 3, 4))
            pad[a:b] += (sig * env * 0.05).astype(np.float32)
    sub = np.sin(2 * np.pi * mf(ch[0] - 24) * ts) * env * 0.16
    pad[a:b] += sub.astype(np.float32)
pad *= (0.8 + 0.2 * np.sin(2 * np.pi * tt / 11)).astype(np.float32)
pluck = np.zeros(N, np.float32)
scale = [69, 72, 76, 79, 81, 76, 72, 79]
step = 60 / 78 / 2 * 3  # slow dotted
k = 0; tp = 1.0
while tp < total - 2:
    f = mf(scale[(k * 3) % 8] + 12 * (k % 5 == 4)); a = int(tp * SR); L = int(1.6 * SR); ts = np.arange(L) / SR
    pluck[a:a + L] += (np.sin(2 * np.pi * f * ts) * np.exp(-ts * 3.2) * 0.05)[: max(0, min(L, N - a))]
    tp += step; k += 1
music = pad + pluck
music = np.pad(music, (0, 0))
fade = np.minimum(1, tt / 2.0) * np.minimum(1, (total - tt) / 2.5)
music *= fade.astype(np.float32)
mrms = np.sqrt(np.mean(music ** 2)); music *= (vrms * 10 ** (-12 / 20)) / mrms  # ~12 dB under voice

# ---- SFX
def whoosh(dur=0.9, up=True):
    L = int(dur * SR); n = rng.standard_normal(L).astype(np.float32); out = np.zeros(L, np.float32); y = 0.0
    for i in range(L):
        p = i / L; fc = (0.02 + 0.5 * p * p) if up else (0.5 - 0.48 * p)
        y += fc * (n[i] - y); out[i] = y
    env = np.sin(np.pi * np.linspace(0, 1, L)) ** 1.5
    return out * env * 0.9
def pop(f0=700, dur=0.18):
    L = int(dur * SR); ts = np.arange(L) / SR
    return (np.sin(2 * np.pi * (f0 * ts - 2000 * ts * ts)) * np.exp(-ts * 28)).astype(np.float32) * 0.8
def tick():
    L = int(0.05 * SR); ts = np.arange(L) / SR
    return (np.sin(2 * np.pi * 1800 * ts) * np.exp(-ts * 120)).astype(np.float32) * 0.5
def rumble(dur=2.2):
    L = int(dur * SR); n = rng.standard_normal(L); y = 0; out = np.zeros(L)
    for i in range(L):
        y += 0.01 * (n[i] - y); out[i] = y
    return (out / np.abs(out).max() * np.sin(np.pi * np.linspace(0, 1, L)) * 0.9).astype(np.float32)
def chime(f=880, dur=1.6):
    L = int(dur * SR); ts = np.arange(L) / SR
    return sum(np.sin(2 * np.pi * f * k * ts) * np.exp(-ts * (2 + k)) / k for k in (1, 2, 3)).astype(np.float32) * 0.4
def thud():
    L = int(0.5 * SR); ts = np.arange(L) / SR
    return (np.sin(2 * np.pi * (90 * ts - 80 * ts * ts)) * np.exp(-ts * 9)).astype(np.float32) * 0.9
def buzz(dur=0.5):
    L = int(dur * SR); ts = np.arange(L) / SR
    return (np.sign(np.sin(2 * np.pi * 110 * ts)) * 0.25 * np.exp(-ts * 5)).astype(np.float32)

def wt(sent, text):  # start time of a word in a sentence (first match)
    for w in words:
        if w["sent"] == sent and re.sub(r"\W", "", w["w"]).lower() == text.lower(): return w["s"]
    raise KeyError((sent, text))
sfx = []  # (time, sound, gain)
for i, si in enumerate(sent_info):
    sfx.append((si["start"] - 0.12, whoosh(0.8, True), 0.5))
sfx += [
 (wt(0, "break"), pop(500), 0.7),
 (wt(1, "no"), thud(), 0.8), (wt(1, "pure"), pop(900), 0.5), (wt(1, "leaks"), buzz(0.4), 0.5),
 (wt(2, "private"), pop(600), 0.6), (wt(2, "public"), pop(900), 0.6), (wt(2, "Reversing"), whoosh(0.7, False), 0.5), (wt(2, "universe"), rumble(1.8), 0.6),
 (wt(3, "quantum"), chime(660), 0.6), (wt(3, "Shors"), pop(1200), 0.6), (wt(3, "hours"), chime(990, 1.8), 0.7),
 (wt(4, "Mining"), tick(), 0.8), (wt(4, "halves"), thud(), 0.7), (wt(4, "plenty"), chime(784), 0.5),
 (wt(5, "thousand"), pop(800), 0.6), (wt(5, "millions"), rumble(2.0), 0.7), (wt(5, "AI"), pop(1100), 0.6),
 (wt(6, "quarter"), pop(500), 0.7), (wt(6, "exposed"), buzz(0.5), 0.6), (wt(6, "targets"), thud(), 0.7),
 (wt(7, "fix"), chime(660), 0.6), (wt(7, "NIST"), pop(1000), 0.5), (wt(7, "arrives"), chime(880, 2.2), 0.7),
]
bed = np.zeros(N, np.float32)
for tm, snd, g in sfx:
    a = max(0, int(tm * SR)); b = min(N, a + len(snd))
    bed[a:b] += snd[: b - a] * g
bed *= (vrms * 10 ** (-14 / 20)) / max(1e-6, np.sqrt(np.mean(bed[np.abs(bed) > 1e-3] ** 2)))
# music ducks slightly under voice
duck = np.ones(N, np.float32)
env = np.convolve(np.abs(voice), np.ones(2205) / 2205, mode="same"); duck -= 0.3 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
mix = voice + music * duck + bed
pk = np.abs(mix).max(); mix *= 0.89 / pk
wsave(f"{ROOT}/public/mix.wav", mix)
bedonly = (music * duck + bed); wsave(f"{tmp}/bed.wav", bedonly * 0.89 / pk)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(voice) > 0.01] ** 2)) + 1e-9)
print(f"voice-vs-bed during speech: {rms(voice*0.89/pk) - rms(bedonly*0.89/pk):.1f} dB (want >= 6)")
fps = 30
timing = {"fps": fps, "duration": round(total, 3), "frames": int(np.ceil(total * fps)), "sentences": sent_info, "words": words}
json.dump(timing, open(f"{ROOT}/src/timing.json", "w"), indent=1)
print(f"total {total:.2f}s, {len(words)} words, {len(words)/ (sent_info[-1]['end']-LEAD):.2f} w/s")
for s in sent_info: print(f"  {s['start']:6.2f}-{s['end']:6.2f}  {s['text'][:60]}")
