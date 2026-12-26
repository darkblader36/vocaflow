"""Graba la voz en inglés de la app (public/voice/en/*.mp3) con Kokoro-82M (licencia Apache 2.0, uso comercial libre).
Uso: python make-voice.py <carpeta> <salida> <parte> <de cuántas> [tipos, p. ej. w0,s0]
<carpeta>: texts.json = [{ "t": texto, "k": tipo }] y dl/ con kokoro.onnx, voices.bin (github.com/thewh1teagle/kokoro-onnx,
"model-files-v1.0") y opcional asr/ (whisper small.en de k2-fsa/sherpa-onnx) para comprobar que cada palabra se entiende.
Requiere: pip install kokoro-onnx sherpa-onnx numpy; ffmpeg. El nombre del archivo es voice_name(texto), igual que en src/lib/voice.js.
"""
import json, os, re, subprocess, sys
import numpy as np
import onnxruntime as rt
from kokoro_onnx import Kokoro

VOICE = os.environ.get("VOICE", "af_heart")
# Palabras que se escriben igual y suenan distinto, o que la voz dice mal: texto que se le da en su lugar (o "/fonemas/").
FIX = json.load(open(os.path.join(sys.argv[1], "fix.json"))) if os.path.exists(os.path.join(sys.argv[1], "fix.json")) else {}


def voice_name(text):  # FNV-1a de 32 bits sobre UTF-16, dos vueltas
    def h(seed):
        x = seed
        for c in np.frombuffer(text.encode("utf-16-le"), dtype="<u2"):
            x = ((x ^ int(c)) * 0x01000193) & 0xFFFFFFFF
        return f"{x:08x}"
    return h(0x811C9DC5) + h(0x1234567)[:4]


def trim(a, sr):  # quita silencio, deja 40 ms antes y 90 ms después, e iguala el volumen
    e = np.convolve(np.abs(a), np.ones(240) / 240, "same")
    on = np.where(e > 0.008)[0]
    a = a[max(0, on[0] - int(sr * .04)): on[-1] + int(sr * .09)] if len(on) else a
    n = int(sr * .008)
    a = a.copy(); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    loud = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) if (np.abs(a) > .02).any() else 1
    return np.concatenate([a * min(.16 / loud, .95 / np.abs(a).max()), np.zeros(int(sr * .05))]).astype(np.float32)


# espeak escribe los sonidos de otra forma que la que aprendió Kokoro (sin esto, "boy" suena casi como "bye").
SOUNDS = [("ʔn", "tᵊn"), ("eɪ", "A"), ("aɪ", "I"), ("oʊ", "O"), ("ɔɪ", "Y"), ("aʊ", "W"), ("tʃ", "ʧ"), ("dʒ", "ʤ"), ("ɜːɹ", "ɜɹ"), ("ɜː", "ɜɹ"),
          ("ɪə", "iə"), ("ɚ", "əɹ"), ("ɐ", "ə"), ("əl", "ᵊl"), ("ɬ", "l"), ("ʲ", ""), ("̩", ""), ("ː", ""), ("r", "ɹ"), ("x", "k"), ("ç", "k"), ("e", "A"), ("ᵻ", "ɪ")]


def kokoro_sounds(ph):
    for a, b in SOUNDS:
        ph = ph.replace(a, b)
    return ph


def after_pause(a, sr):  # lo que sigue a la pausa más larga ("The word is: … water")
    e = np.convolve(np.abs(a), np.ones(480) / 480, "same") > 0.01
    on = np.where(e)[0]; gaps = np.diff(on)
    return a[on[np.argmax(gaps) + 1] - int(sr * .06):] if len(gaps) and gaps.max() > sr * .06 else a


def main():
    root, out, part, parts = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    kinds = sys.argv[5].split(",") if len(sys.argv) > 5 else None
    os.makedirs(out, exist_ok=True)
    opt = rt.SessionOptions(); opt.intra_op_num_threads = max(1, (os.cpu_count() or 2) // parts)
    tts = Kokoro.from_session(rt.InferenceSession(f"{root}/dl/kokoro.onnx", opt), f"{root}/dl/voices.bin")
    asr = None
    d = f"{root}/dl/asr/sherpa-onnx-whisper-small.en/small.en-"
    if os.path.exists(d + "tokens.txt"):
        import sherpa_onnx
        asr = sherpa_onnx.OfflineRecognizer.from_whisper(d + "encoder.int8.onnx", d + "decoder.int8.onnx", d + "tokens.txt", num_threads=opt.intra_op_num_threads)
    sounds = lambda s: re.sub(r"[ˈˌ .,!?]", "", tts.tokenizer.phonemize(re.sub(r"[.,!?]", "", s).lower(), "en-us"))  # son = sun, meat = meet
    norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

    def hear(a, sr):
        st = asr.create_stream(); st.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, np.float32), a, np.zeros(sr // 2, np.float32)])); asr.decode_stream(st)
        return st.result.text.strip()

    log = open(f"{root}/log{part}.jsonl", "a")
    for item in [x for x in json.load(open(f"{root}/texts.json")) if not kinds or x["k"] in kinds][part::parts]:
        text, word = item["t"], item["k"][0] == "w"
        path = f"{out}/{voice_name(text)}.mp3"
        if os.path.exists(path):
            continue
        say, heard, best = FIX.get(text, text), None, None
        # Si el reconocedor no la entiende, se intenta de otras formas y queda la primera que sí.
        cut = f"The word is: {say}."  # con contexto y recortada: evita el "a" que a veces mete delante de palabras muy cortas
        tries = ([(say, .9), (say, 1), (say + ".", .85), (say + ".", 1), (cut, .85), (cut, .95), (say + "!", .85), (say, .75)] if not say.startswith("/")
                 else [(say, .9), (say, 1), (say, .8)]) if word else [(say, .92), (say, 1), (say, .85), (say, .8)]
        for n, (t, speed) in enumerate(tries):
            ph = t.startswith("/")
            a, sr = tts.create(kokoro_sounds(t.strip("/") if ph else tts.tokenizer.phonemize(t, "en-us")), voice=VOICE, speed=speed, is_phonemes=True)
            a = trim(after_pause(a, sr) if t == cut else a, sr)
            best = best if best is not None else a
            if not asr:
                break
            got = hear(a, sr); heard = heard or got
            if norm(got) == norm(text) or (got and sounds(got) == sounds(say)):
                best, heard = a, None
                break
        tmp = path + ".part"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "40k", "-map_metadata", "-1", "-f", "mp3", tmp], input=best.tobytes(), check=True)
        os.replace(tmp, path)
        log.write(json.dumps({"t": text, "k": item["k"], "s": round(len(best) / sr, 2), "heard": heard, "try": n}) + "\n"); log.flush()


if __name__ == "__main__":
    main()
