"""Generate Partwise narration with Volcengine Seed-TTS 3.0 (cloned voice).
Usage:
  python record_seed.py --out <dir> --config <keyfile> topic [topic...]

Reads _source/voice/<topic>.txt lines: key|zh|en
Outputs <dir>/<topic>-zh.mp3/.json and <dir>/<topic>-en.mp3/.json
Timeline: 24kHz mono PCM, 100ms lead + 400ms tail silence per clip, same as record.py.
"""
from __future__ import annotations

import argparse
import os
import base64
import hashlib
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import numpy as np

VOICE_DIR = Path(__file__).resolve().parent

RATE = 24000
LEAD = 2400
TAIL = 9600
ENDPOINT = "https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice}/streaming"

INSTRUCTIONS = {
    "zh": ["自然、清晰、亲切的科普讲解语气，像老师在展厅里现场讲解；语速适中，重点词稍作停顿，不要播音腔，不要夸张。"],
    "en": ["Warm, clear, natural museum-educator narration; conversational but precise; moderate pace; slight pauses around key terms."],
}
SPEED = 1.0
VOLUME = 1.0
PITCH = 0
# Synthesis language code sent to Seed-TTS 3.0 (file suffix stays zh/en).
# Per the official language table: en = English (US), en-GB = English (UK); both support subtitle timestamps.
SYNTH_LANG = {"zh": "zh", "en": "en-GB"}


def read_config(path: Path):
    lines = [x.strip() for x in path.read_text(encoding="utf-8").splitlines() if x.strip()]
    if len(lines) < 2:
        raise SystemExit("config file must contain API key and voice id")
    return lines[0], lines[1]


def synth_one(api_key: str, voice: str, text: str, lang: str) -> bytes:
    body = {
        "text": text,
        "model_id": "doubao-seed-tts-3.0",
        "language_code": SYNTH_LANG.get(lang, lang),
        "output_format": {"format": "mp3", "sample_rate": 48000, "bit_rate": 160000},
        "voice_settings": {
            "speed": SPEED,
            "volume": VOLUME,
            "pitch": PITCH,
            "instructions": INSTRUCTIONS[lang],
            "similarity_boost": True,
            "fidelity_boost": True,
        },
        "enable_subtitle": True,
    }
    import urllib.request
    import urllib.error
    import urllib.parse

    url = ENDPOINT.format(voice=urllib.parse.quote(voice, safe=""))
    data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    last_err = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(
                url, data=data,
                headers={"X-Api-Key": api_key, "Content-Type": "application/json", "X-Request-Id": hashlib.md5(text.encode()).hexdigest()},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=120) as resp:
                raw = resp.read().decode("utf-8", "replace")
            audio_parts = []
            align = []
            err = None
            for line in raw.splitlines():
                line = line.strip()
                if not line:
                    continue
                try:
                    ev = json.loads(line)
                except Exception:
                    continue
                if ev.get("event") == "audio" and ev.get("audio"):
                    audio_parts.append(ev["audio"])
                elif ev.get("event") == "alignment":
                    words = [w for w in (ev.get("words") or []) if isinstance(w, dict)]
                    starts = [float(w.get("startTime", 0)) for w in words if w.get("startTime") is not None]
                    ends = [float(w.get("endTime", 0)) for w in words if w.get("endTime") is not None]
                    if starts and ends:
                        align.append({"text": (ev.get("text") or "").strip(), "start": min(starts), "end": max(ends)})
                elif ev.get("event") == "error":
                    err = ev.get("error") or ev
            if err:
                raise RuntimeError("Seed-TTS error: " + json.dumps(err, ensure_ascii=False)[:400])
            if not audio_parts:
                raise RuntimeError("Seed-TTS returned no audio")
            align.sort(key=lambda a: a["start"])
            return base64.b64decode("".join(audio_parts)), align
        except Exception as e:
            last_err = e
            if attempt < 3:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"TTS failed after retries: {last_err}")


def decode_24k(mp3: bytes) -> np.ndarray:
    proc = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "pipe:1"],
        input=mp3, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True,
    )
    x = np.frombuffer(proc.stdout, dtype="<i2").astype(np.float32) / 32768.0
    return x


def normalize(raw: np.ndarray):
    x = raw.astype(np.float32)
    assert np.isfinite(x).all()
    n = len(x)
    assert 0.25 < n / RATE < 40, f"unexpected clip length {n / RATE:.2f}s"
    edges = np.nonzero(np.abs(x) > 0.004)[0]
    if len(edges) == 0:
        raise ValueError("silent clip")
    start_i = max(0, edges[0] - 1500)
    end_i = min(len(x), edges[-1] + 4000)
    x = x[start_i:end_i]
    active = x[np.abs(x) > 0.008]
    rms = float(np.sqrt((active ** 2).mean())) if len(active) else 0.0
    # Target active RMS ~0.225 (about +5.6 dB vs before, ~2x amplitude), then soft-knee limit peaks near full scale
    gain = 0.225 / max(rms, 0.001)
    x = x * gain
    limit, knee = 0.78, 0.62
    ab = np.abs(x)
    over = ab > knee
    if over.any():
        x[over] = np.sign(x[over]) * (knee + (limit - knee) * np.tanh((ab[over] - knee) / (limit - knee)))
    fade = np.linspace(0, 1, 240, dtype=np.float32)
    if len(x) > 480:
        x[:240] *= fade
        x[-240:] *= fade[::-1]
    return (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), start_i / RATE, len(x) / RATE


def build_track(topic: str, lang_idx: int, lang_code: str, lines, api_key: str, voice: str, out_dir: Path, workers: int):
    out_name = f"{topic}-{lang_code}"
    cache = out_dir / ".cache"
    cache.mkdir(parents=True, exist_ok=True)

    tasks = []
    for line in lines:
        key, zh, en = line.split("|", 2)
        text = zh if lang_idx == 0 else en
        token = hashlib.sha256(f"seed-tts-3.0|{voice}|{SYNTH_LANG.get(lang_code, lang_code)}|{'|'.join(INSTRUCTIONS[lang_code])}|{text}".encode("utf-8")).hexdigest()[:16]
        tasks.append((key, text, token))

    def work(item):
        key, text, token = item
        cache_file = cache / f"{token}.sub.mp3"
        align_file = cache / f"{token}.sub.json"
        if cache_file.exists() and cache_file.stat().st_size > 500 and align_file.exists():
            return key, text, cache_file.read_bytes(), json.loads(align_file.read_text(encoding="utf-8"))
        audio, align = synth_one(api_key, voice, text, lang_code)
        cache_file.write_bytes(audio)
        align_file.write_text(json.dumps(align, ensure_ascii=False), encoding="utf-8")
        return key, text, audio, align

    results = {}
    done = 0
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = [ex.submit(work, t) for t in tasks]
        for fut in as_completed(futs):
            key, text, audio, align = fut.result()
            pcm, trim_start, clip_dur = normalize(decode_24k(audio))
            segs = []
            for a in align:
                st = max(0.0, float(a["start"]) - trim_start)
                en = min(clip_dur, float(a["end"]) - trim_start)
                s_text = (a.get("text") or "").strip()
                if s_text and en - st > 0.06:
                    if segs and st < segs[-1][2]:
                        st = segs[-1][2]
                    if en - st > 0.05:
                        segs.append([s_text, round(st, 3), round(en, 3)])
            results[key] = (pcm, segs)
            done += 1
            print(f"{out_name} {done}/{len(tasks)} {key} {len(pcm) / 2 / RATE:.2f}s segs={len(segs)}", flush=True)

    data = bytearray()
    records = {}
    for line in lines:
        key = line.split("|", 2)[0]
        pcm, segs = results[key]
        data.extend(bytes(LEAD))
        records[key] = [len(data) // 2, len(pcm) // 2, segs]
        data.extend(pcm)
        data.extend(bytes(TAIL))

    mp3_path = out_dir / (out_name + ".mp3")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
         "-codec:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", str(mp3_path)],
        input=bytes(data), check=True,
    )
    (out_dir / (out_name + ".json")).write_text(json.dumps(records, indent=1) + "\n", encoding="utf-8")
    print(f"built {mp3_path} ({mp3_path.stat().st_size // 1024}KB, {len(data) / 2 / RATE:.1f}s)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--config", default=os.environ.get("VOLC_TTS_CONFIG", str(Path(__file__).resolve().parents[2] / "volc-tts-key.txt")))
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("topics", nargs="+")
    args = ap.parse_args()
    api_key, voice = read_config(Path(args.config))
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    for topic in args.topics:
        src = VOICE_DIR / (topic + ".txt")
        if not src.exists():
            raise SystemExit(f"missing topic file: {src}")
        lines = [l for l in src.read_text(encoding="utf-8").splitlines() if l.strip()]
        for idx, code in enumerate(["zh", "en"]):
            build_track(topic, idx, code, lines, api_key, voice, out_dir, args.workers)


if __name__ == "__main__":
    main()
