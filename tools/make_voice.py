#!/usr/bin/env python3
"""Make audio files for the game's spoken lines.

Reads tools/lines.json and writes one file per line: <id>_<lang>.ogg is NOT used;
the game needs <out>/<lang>/<id>.ogg.  (Full run writes dist/voice/en/<id>.ogg
and dist/voice/ar/<id>.ogg.)

    python tools/make_voice.py --check      show what is missing and its size
    python tools/make_voice.py --sample     make 3 English + 3 Arabic samples
    python tools/make_voice.py              make every line into dist/voice/
    python tools/make_voice.py --lang=ar    one language only
    python tools/make_voice.py --ids=c1-open,chat-omar
    python tools/make_voice.py --force      ignore existing files

Models (CPU only, no keys):
  English: Kokoro-82M int8 ONNX                       Apache-2.0
  Arabic : tiny-voca-arabic v2.1 ONNX (8 MSA voices)  Apache-2.0

Arabic lines are spoken from tools/ar_diacritized.json (full tashkeel) using
different male/female voices per character; tools/lines.json keeps the display text.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
MODELS = TOOLS / "models"

SAMPLE_IDS = ["c1-open", "c1-answer", "chat-ilyas"]

# name: (url, local path under tools/models, size in bytes, label, license)
DOWNLOADS = {
    "kokoro_model": (
        "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx",
        "kokoro/kokoro-v1.0.int8.onnx", 92361271, "Kokoro-82M English (int8 ONNX)", "Apache-2.0",
    ),
    "kokoro_voices": (
        "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
        "kokoro/voices-v1.0.bin", 28214398, "Kokoro English voices", "Apache-2.0",
    ),
    "tv_model": (
        "https://huggingface.co/oddadmix/tiny-voca-arabic-v2.1/resolve/main/onnx/model.onnx",
        "tinyvoca/model.onnx", 21374796, "tiny-voca-arabic v2.1 (ONNX)", "Apache-2.0",
    ),
}

# One English voice per game character. Names are from Kokoro's voices-v1.0.bin.
EN_CAST = {
    "narrator": ("af_heart", 0.95),
    "zahra": ("bf_emma", 0.86),
    "omar": ("bm_george", 0.90),
    "naima": ("af_nova", 1.04),
    "ilyas": ("am_puck", 1.06),
    "amina": ("af_bella", 0.96),
    "youssef": ("am_michael", 0.98),
    "hiba": ("bf_isabella", 1.00),
    "rawiya": ("af_sky", 1.00),
    "salim": ("am_onyx", 0.90),
}
# Arabic voices in tiny-voca-arabic v2.1: 0 a000 F, 1 am6 M, 2 nf2 F, 3 nm2 M,
# 4 sf1 F, 5 sm3 M, 6 pf4 F, 7 pm2 M.  who: (voice id, speed, pitch shift)
AR_CAST = {
    "narrator": (2, 0.98, 0.0),
    "zahra": (6, 0.98, 0.0),
    "omar": (5, 0.98, 0.0),
    "naima": (4, 1.00, 0.0),
    "ilyas": (1, 1.05, 0.03),
    "amina": (0, 0.98, 0.0),
    "youssef": (7, 1.00, 0.0),
    "hiba": (6, 1.02, 0.0),
    "rawiya": (4, 1.00, 0.0),
    "salim": (3, 0.96, 0.0),
}


def human(n: int) -> str:
    return f"{n / 1048576:.1f} MiB"


def missing_models(langs: list[str]) -> list[str]:
    need = []
    if "en" in langs:
        need += ["kokoro_model", "kokoro_voices"]
    if "ar" in langs:
        need += ["tv_model"]
    out = []
    for key in need:
        url, rel, size, label, lic = DOWNLOADS[key]
        p = MODELS / rel
        if not p.exists() or p.stat().st_size != size:
            out.append(key)
    return out


def download(url: str, dest: Path, size: int, label: str) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    part = dest.with_suffix(dest.suffix + ".part")
    print(f"Downloading {label}: {human(size)} ...", flush=True)
    req = urllib.request.Request(url, headers={"User-Agent": "rawiya-voice-tool/1.0"})
    start = time.time()
    with urllib.request.urlopen(req, timeout=120) as r, open(part, "wb") as f:
        done = 0
        while True:
            chunk = r.read(1024 * 1024)
            if not chunk:
                break
            f.write(chunk)
            done += len(chunk)
            if done // (10 * 1048576) != (done - len(chunk)) // (10 * 1048576):
                print(f"  {human(done)} / {human(size)}", flush=True)
    got = part.stat().st_size
    if got != size:
        part.unlink(missing_ok=True)
        raise RuntimeError(f"Wrong size for {label}: got {got}, expected {size}")
    part.replace(dest)
    print(f"  saved in {time.time() - start:.0f}s -> {dest.relative_to(ROOT)}", flush=True)


def ensure_models(langs: list[str]) -> None:
    for key in missing_models(langs):
        url, rel, size, label, lic = DOWNLOADS[key]
        dest = MODELS / rel
        download(url, dest, size, label)


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def save_json(path: Path, data) -> None:
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


class EnglishEngine:
    def __init__(self) -> None:
        from kokoro_onnx import Kokoro
        self.kokoro = Kokoro(
            str(MODELS / "kokoro" / "kokoro-v1.0.int8.onnx"),
            str(MODELS / "kokoro" / "voices-v1.0.bin"),
        )

    def render(self, text: str, who: str):
        voice, speed = EN_CAST.get(who, EN_CAST["narrator"])
        lang = "en-gb" if voice.startswith("b") else "en-us"
        return self.kokoro.create(text, voice=voice, speed=speed, lang=lang)


class ArabicEngine:
    def __init__(self) -> None:
        import numpy as np
        import onnxruntime as ort
        from tiny_voca_ar import text as tv
        from tiny_voca_ar.numbers import expand_numbers
        self.tv = tv
        self.expand_numbers = expand_numbers
        self.np = np
        if tv._cache is None:
            tv._cache = {}
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 4
        self.session = ort.InferenceSession(
            str(MODELS / "tinyvoca" / "model.onnx"), opts, providers=["CPUExecutionProvider"]
        )

    def render(self, text: str, who: str):
        np = self.np
        voice, speed, pitch = AR_CAST.get(who, AR_CAST["narrator"])
        text = self.expand_numbers(text)
        for phrase, _ in self.tv.af.split_phrases(text):
            self.tv._cache[phrase] = phrase
        ph = self.tv.phonemize(text)
        one = lambda v: np.array([v], dtype=np.float32)
        audio = self.session.run(None, {
            "tokens": np.array([ph.ids], dtype=np.int64),
            "stress": np.array([ph.stress], dtype=np.int64),
            "voice": np.array([voice], dtype=np.int64),
            "speed": one(speed),
            "pitch_shift": one(pitch),
            "pitch_range": one(1.0),
        })[0][0]
        peak = float(np.abs(audio).max()) if len(audio) else 0.0
        if peak > 0:
            audio = audio * (0.85 / peak)
        return audio, 24000


def job_key(lang: str, line_id: str, text: str, who: str) -> str:
    if lang == "en":
        voice, speed = EN_CAST.get(who, EN_CAST["narrator"])
        voice_key = voice
    else:
        v, speed, pitch = AR_CAST.get(who, AR_CAST["narrator"])
        voice_key = f"tv-{v}-{speed}-{pitch}"
    raw = "|".join([line_id, lang, text, voice_key, str(speed), "ogg-vorbis-v1"])
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()


def update_voice_js() -> tuple[int, int]:
    """Tell dist/voice.js which lines have a recording (.ogg or .mp3)."""
    have = {}
    for lang in ("en", "ar"):
        d = ROOT / "dist" / "voice" / lang
        ids = set()
        if d.exists():
            for f in d.iterdir():
                if f.suffix in (".ogg", ".mp3"):
                    ids.add(f.stem)
        have[lang] = sorted(ids)
    js = ROOT / "dist" / "voice.js"
    game = js.read_text(encoding="utf-8")
    new = re.sub(r"^const voiceFiles=.*;$", "const voiceFiles=" + json.dumps(have, separators=(",", ":")) + ";", game, count=1, flags=re.M)
    if new != game:
        js.write_text(new, encoding="utf-8")
    return len(have["en"]), len(have["ar"])


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--check", action="store_true", help="show missing model downloads and sizes")
    ap.add_argument("--sample", action="store_true", help="make 3 English + 3 Arabic sample files only")
    ap.add_argument("--lang", choices=["en", "ar"], help="only one language")
    ap.add_argument("--ids", help="comma-separated line ids")
    ap.add_argument("--force", action="store_true", help="regenerate even if the file exists")
    args = ap.parse_args()

    all_lines = load_json(TOOLS / "lines.json", None)
    if not all_lines:
        print("tools/lines.json is missing. Run: node tools/extract-lines.mjs", file=sys.stderr)
        return 1
    cast = load_json(TOOLS / "cast.json", {})
    diacritized = load_json(TOOLS / "ar_diacritized.json", {})
    for x in all_lines:
        if x["language"] == "ar" and diacritized.get(x["id"]):
            x["text"] = diacritized[x["id"]]

    if args.ids:
        wanted_ids = {x.strip() for x in args.ids.split(",") if x.strip()}
    elif args.sample:
        wanted_ids = set(SAMPLE_IDS)
    else:
        wanted_ids = {x["id"] for x in all_lines}
    langs = [args.lang] if args.lang else (["en", "ar"] if args.sample else ["en", "ar"])

    jobs = [x for x in all_lines if x["language"] in langs and x["id"] in wanted_ids]
    if not jobs:
        print("No lines match the request.")
        return 1

    if args.check:
        print(f"{len(jobs)} lines to check ({', '.join(langs)})")
        keys = missing_models(langs)
        if not keys:
            print("All model files are already in tools/models.")
            return 0
        total = 0
        for k in keys:
            url, rel, size, label, lic = DOWNLOADS[k]
            total += size
            print(f"  {label}: {human(size)}  [{lic}]")
        print(f"Total download: {human(total)}")
        return 0

    ensure_models(langs)

    try:
        import soundfile as sf
    except ImportError:
        print("soundfile is missing. Run: pip install -r tools/requirements.txt", file=sys.stderr)
        return 1

    out_root = (TOOLS / "voice_samples") if args.sample else (ROOT / "dist" / "voice")
    manifest_path = (out_root / "manifest.json") if args.sample else (TOOLS / "voice-manifest.json")
    manifest = load_json(manifest_path, {})

    half = [x for x in jobs if x["language"] == "en"]
    arabic = [x for x in jobs if x["language"] == "ar"]

    def pending(items):
        out = []
        for x in items:
            who = cast.get(x["id"], "narrator")
            key = x["language"] + "/" + x["id"]
            h = job_key(x["language"], x["id"], x["text"], who)
            path = out_root / x["language"] / (x["id"] + ".ogg")
            old = manifest.get(key)
            if not args.force and old and old.get("hash") == h and path.exists():
                continue
            out.append((x, who, key, h, path))
        return out

    todo_en, todo_ar = pending(half), pending(arabic)
    print(f"{len(jobs)} lines selected: {len(todo_en) + len(todo_ar)} to make, {len(jobs) - len(todo_en) - len(todo_ar)} already up to date")

    engine = None
    failed = 0
    made = 0

    def run_lang(lang, todo):
        nonlocal engine, failed, made
        if not todo:
            return
        engine = EnglishEngine() if lang == "en" else ArabicEngine()
        total = len(todo)
        for n, (x, who, key, h, path) in enumerate(todo, 1):
            path.parent.mkdir(parents=True, exist_ok=True)
            try:
                samples, rate = engine.render(x["text"], who)
                tmp = path.with_suffix(".ogg.tmp")
                sf.write(str(tmp), samples, rate, format="OGG", subtype="VORBIS")
                tmp.replace(path)
                manifest[key] = {"hash": h, "file": path.name}
                save_json(manifest_path, manifest)
                made += 1
                if n == 1 or n % 10 == 0 or n == total:
                    print(f"  {lang}: {n} / {total}", flush=True)
            except Exception as e:  # keep going; report at the end
                failed += 1
                print(f"  FAILED {key}: {e}", file=sys.stderr, flush=True)

    run_lang("en", todo_en)
    engine = None
    run_lang("ar", todo_ar)

    if args.sample:
        print(f"\nSamples are in {out_root}")
        for f in sorted(out_root.glob("*/*.ogg")):
            print("  " + str(f.relative_to(ROOT)))
    else:
        # Remove old .ogg files for lines that no longer exist (only for processed languages).
        if not args.ids:
            keep_ids = {x["id"] for x in all_lines}
            for lang in langs:
                d = out_root / lang
                if not d.exists():
                    continue
                for f in d.glob("*.ogg"):
                    if f.stem not in keep_ids:
                        f.unlink()
                        manifest.pop(lang + "/" + f.stem, None)
            for key in list(manifest):
                lang, _, lid = key.partition("/")
                if lang in langs and (lid not in keep_ids or not (out_root / lang / (lid + ".ogg")).exists()):
                    manifest.pop(key, None)
            save_json(manifest_path, manifest)
        en_n, ar_n = update_voice_js()
        print(f"\nDone: {made} files made, {failed} failed.")
        print(f"dist/voice.js now lists {en_n} English and {ar_n} Arabic lines.")

    if failed:
        print("Some lines failed. Run the same command again to retry only those.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
