# Bitcoin vs the "AI encryption crisis": NOTES

Made with the `kurzgesagt-style-explainer` skill workflow (style only: no characters, logos or footage; every shape is original SVG/React).
Output: `out/final.mp4`, 1920x1080, 30 fps, 59.7 s.

## Deviations from the skill
- **Voice:** generic local voice (espeak-ng), by the user's request. No ElevenLabs. Word timings are *estimated* (proportional to characters within each sentence), not measured, so cues can be off by a few frames.
- **Music/SFX:** all synthesized in `tools/build_audio.py` (pad + pluck, whooshes, pops, chimes). Nothing downloaded.
- **Render:** Remotion uses the preinstalled Chromium at `/opt/pw-browsers/chromium`, concurrency 2.

## Shot list
| # | time | content |
|---|---|---|
| 0 | 0.0-3.0 | Bitcoin coin vs AI chip: "Can AI break Bitcoin?" |
| 1 | 3.0-10.0 | AI pattern streams bounce off a lock: no pattern leaks out of the maths |
| 2 | 10.0-19.5 | Private key, public key, elliptic curve y²=x³+7 (real point arithmetic), one-way trap, time bars |
| 3 | 19.5-25.6 | Quantum computer, Shor's algorithm, "hours" |
| 4 | 25.6-31.0 | Hashes and mining: Grover halves 256 to ~128 bits, still 2¹²⁸ ≈ 3.4×10³⁸ steps |
| 5 | 31.0-42.0 | Log axis of qubits: ~1,000 noisy today vs hundreds of thousands to millions needed |
| 6 | 42.0-48.7 | 112-tile vault, 28 exposed (25%) |
| 7 | 48.7-59.7 | Move coins to post-quantum signatures before "Q-Day" |

## Science checks and simplifications
- **The honest framing:** AI does not break ECDSA or SHA-256. The real threat is a large fault-tolerant quantum computer running Shor's algorithm. The video says so up front.
- Bitcoin signatures: ECDSA/Schnorr on secp256k1 (y²=x³+7). Reversing the key by brute force is ~2¹²⁸ work, longer than the age of the universe.
- Grover gives only a quadratic speedup against hashes, so SHA-256 drops to ~128-bit effective security, which is still safe. (In practice Grover on mining is far less practical still.)
- Qubit numbers: ~1,000 physical qubits is the order of magnitude of the largest chips today. The "hundreds of thousands to millions" range for breaking 256-bit elliptic curves is a rough span of published resource estimates. Estimates keep changing, so treat it as an order of magnitude.
- "≈25% of bitcoin has an exposed public key" is a commonly cited estimate (early pay-to-pubkey outputs and reused addresses). Estimates vary, and the video says so on screen.
- "AI is helping engineers close the gap" is a broad claim (e.g. AI-assisted error-correction decoding and circuit optimisation), not a measured speedup.
- The fix: NIST has standardised post-quantum signature schemes (FIPS 204/205). Bitcoin has no activated upgrade yet, only proposals, and the video does not claim otherwise.
- Not to scale: the elliptic-curve panel uses real-number point addition for illustration. Bitcoin's curve lives over a finite field.

## QA (skill tools)
- `render_glitches.py`: no glitch frames.
- `style_metrics.py` + `similarity.py score`: **86.6** (real clips ≈ 87). Weakest parts: contrast `luma_std` 36.8, `change_area` 59.2, `cam_speed` 69.7. The video is darker and lower-contrast than the reference.
- Mix: voice ~13.5 dB above music+SFX during speech (target >= 6 dB). I could not listen to it, so this is measured only.

## What I'd improve
- Real word timestamps (a proper TTS with alignment, or forced alignment) for tighter sync.
- More contrast and larger moving elements to raise `luma_std` and `change_area`.
- A human listen to the music and SFX.
