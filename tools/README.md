# Voice audio tool

This folder makes the audio files for the game's spoken lines. The game only plays the files. Players never run a model and need no API key.

## Models and licenses

| Language | Model | Download | License | Commercial use |
| --- | --- | --- | --- | --- |
| English | Kokoro-82M (int8 ONNX) + voices | 115 MiB | Apache-2.0 | Yes |
| Arabic | tiny-voca-arabic v2.1 (ONNX, 8 MSA voices: 4 female, 4 male) | 21 MiB | Apache-2.0 | Yes |

The model files and Python libraries are used on this computer only to make the audio. The game's `dist/voice.js` still has the old device-voice fallback.

## One-time setup (CPU only)

```bash
python -m venv --system-site-packages tools/.venv
tools/.venv/Scripts/python.exe -m pip install -r tools/requirements.txt
```

## Add or change lines

1. Change the dialogue or story text in `dist/*.js` (or `src/*.ts`).
2. Extract all spoken lines to JSON:

   ```bash
   node tools/extract-lines.mjs
   ```

   This writes `tools/lines.json` (`id`, `language`, `text`) and `tools/cast.json` (line id to speaker).

3. Check which model files are missing (no download):

   ```bash
   tools/.venv/Scripts/python.exe tools/make_voice.py --check
   ```

   Arabic is spoken from `tools/ar_diacritized.json` (full tashkeel). `tools/lines.json` keeps the original display text. When you add or change an Arabic line, edit its vocalized form in `tools/ar_diacritized.json` too (same line id). The small Arabic front-end code from the model repo is in `tools/tiny_voca_ar/` (Apache-2.0, see its `LICENSE`).

4. Make the audio. The command downloads missing models, skips lines that already have a matching file, and makes only new or changed lines:

   ```bash
   tools/.venv/Scripts/python.exe tools/make_voice.py
   ```

   Files go to `dist/voice/en/<id>.ogg` and `dist/voice/ar/<id>.ogg`. The command also updates `const voiceFiles=...` in `dist/voice.js` and deletes old `.ogg` files for lines that no longer exist.

   Useful options:

   - `--sample` makes 3 English + 3 Arabic test files in `tools/voice_samples/`.
   - `--lang=en` or `--lang=ar` does one language.
   - `--ids=c1-open,chat-omar` does chosen lines.
   - `--force` makes files again even if they exist.

5. If you use the web build, run `npm run build` again so `web-build/` gets the new files. The single-file standalone build does not include audio files.

## Dynamic text

No spoken line is created during play. Every line the game can say comes from fixed data in `allLines()` in `dist/dialogue.js`. The settings "Try voice" button reuses line `c1-open`. If you later add dynamic speech (for example, a player name), do not send arbitrary text to a free public service. Use pre-recorded lines for known words, or add a server-side TTS function with the key on the server and keep the device-voice fallback.

## Disk space

You can delete these when you do not need to make audio:

- `tools/models/` (about 135 MB for English + Arabic, or about 21 MB for Arabic only) - model files; the script downloads them again when needed.
- `tools/.venv/` (about 100 MB) - Python packages; recreate it with the setup command.

Keep `tools/voice_samples/` only if you still want the test files. `tools/lines.json`, `tools/cast.json`, `tools/ar_diacritized.json`, `tools/tiny_voca_ar/`, `tools/make_voice.py`, `tools/extract-lines.mjs` and `tools/README.md` are small and should stay.

## Voice mapping

English (`EN_CAST` in `tools/make_voice.py`): narrator `af_heart`, zahra `bf_emma`, omar `bm_george`, naima `af_nova`, ilyas `am_puck`, amina `af_bella`, youssef `am_michael`, hiba `bf_isabella`, rawiya `af_sky`, salim `am_onyx`.

Arabic (`AR_CAST`): narrator `nf2` (F), zahra `pf4` (F), omar `sm3` (M), naima `sf1` (F), ilyas `am6` (M), amina `a000` (F), youssef `pm2` (M), hiba `pf4` (F), rawiya `sf1` (F), salim `nm2` (M).
