"""Pause-based chunked STT with overlap on forced cuts (ported from stt_chunked_v2)."""

from __future__ import annotations

import re
from typing import Optional, Tuple
import time
from dataclasses import dataclass, field
from typing import Any

import numpy as np

SR = 16_000
MIN_CHUNK_SECONDS = 12
MAX_CHUNK_SECONDS = 27
MIN_CUT_CENTER_SECONDS = 8
PAUSE_SECONDS = 0.4
OVERLAP_SECONDS = 1.5
FRAME = int(0.02 * SR)

DEFAULT_PROMPT = (
    "Technical interview about JavaScript, event loop, microtask queue, "
    "macrotask queue, React, Node.js, databases, APIs."
)


def to_16k_mono(data: np.ndarray, sr: int) -> np.ndarray:
    audio = np.asarray(data)
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    audio = (
        audio.astype(np.float32) / 32768.0 if audio.dtype.kind == "i" else audio.astype(np.float32)
    )
    if sr == SR:
        return audio
    if sr % SR == 0:
        k = sr // SR
        usable = (len(audio) // k) * k
        return audio[:usable].reshape(-1, k).mean(axis=1)
    n_out = int(len(audio) * SR / sr)
    return np.interp(
        np.linspace(0, len(audio) - 1, n_out),
        np.arange(len(audio)),
        audio,
    ).astype(np.float32)


def frame_energy(audio: np.ndarray) -> np.ndarray:
    n = len(audio) // FRAME
    if n == 0:
        return np.zeros(0, dtype=np.float32)
    frames = audio[: n * FRAME].reshape(n, FRAME)
    return np.sqrt((frames**2).mean(axis=1))


def find_cut(audio: np.ndarray) -> Optional[Tuple[int, bool]]:
    seconds = len(audio) / SR
    if seconds < MIN_CHUNK_SECONDS:
        return None
    rms = frame_energy(audio)
    if len(rms) == 0:
        return None
    threshold = max(0.004, 0.1 * float(np.percentile(rms, 90)))
    silent = rms < threshold
    need = int(PAUSE_SECONDS / 0.02)

    best = None
    i = 0
    while i < len(silent):
        if silent[i]:
            j = i
            while j < len(silent) and silent[j]:
                j += 1
            if j - i >= need:
                center = (i + j) // 2
                if center * 0.02 >= MIN_CUT_CENTER_SECONDS:
                    best = center
            i = j
        else:
            i += 1
    if best is not None:
        return best * FRAME, False

    if seconds >= MAX_CHUNK_SECONDS:
        lo = int((MAX_CHUNK_SECONDS - 6) / 0.02)
        hi = min(len(rms), int(MAX_CHUNK_SECONDS / 0.02))
        smooth = np.convolve(rms[lo:hi], np.ones(10) / 10, mode="same")
        return (lo + int(np.argmin(smooth))) * FRAME, True
    return None


def norm(word: str) -> str:
    return re.sub(r"[^\w']", "", word.lower())


def merge_text(prev: str, new: str, dedupe: bool) -> str:
    if not prev:
        return new
    if not new:
        return prev
    if not dedupe:
        return f"{prev} {new}"

    pw, nw = prev.split(), new.split()
    pn, nn = [norm(w) for w in pw], [norm(w) for w in nw]
    for drop_last in (0, 1):
        base = len(pw) - drop_last
        if base <= 0:
            continue
        for k in range(min(10, base, len(nw)), 0, -1):
            same = pn[base - k : base] == nn[:k]
            safe = k >= 2 or len(nn[0]) >= 5
            if same and safe:
                return " ".join(pw[: base - k] + nw)
    return f"{prev} {new}"


@dataclass
class SttMetricsState:
    total_samples: int = 0
    chunks: int = 0
    forced: int = 0
    compute: float = 0.0
    last_pass: float = 0.0

    def format(self, final_delay: Optional[float] = None) -> str:
        audio_sec = self.total_samples / SR
        lines = [
            f"Audio recorded: {audio_sec:.1f}s",
            f"Chunks transcribed: {self.chunks}  (forced cuts: {self.forced})",
            f"Last chunk took: {self.last_pass:.2f}s",
            (
                f"Total compute: {self.compute:.2f}s  "
                f"(RTF {self.compute / max(audio_sec, 0.1):.2f}x)"
            ),
        ]
        if final_delay is not None:
            lines.append(f"FINAL ready {final_delay:.2f}s after stop")
        return "\n".join(lines)


@dataclass
class ChunkedSttSession:
    transcribe_fn: Any
    prompt: str = DEFAULT_PROMPT
    pending: np.ndarray = field(default_factory=lambda: np.zeros(0, dtype=np.float32))
    text: str = ""
    dedupe_next: bool = False
    metrics: SttMetricsState = field(default_factory=SttMetricsState)

    def reset(self) -> None:
        self.pending = np.zeros(0, dtype=np.float32)
        self.text = ""
        self.dedupe_next = False
        self.metrics = SttMetricsState()

    def ingest_pcm(self, audio: np.ndarray, source_sr: int = SR) -> list[dict[str, str]]:
        """Append audio; return update payloads when a chunk was transcribed."""
        pcm = to_16k_mono(audio, source_sr)
        self.pending = np.concatenate([self.pending, pcm])
        self.metrics.total_samples += len(pcm)
        updates: list[dict[str, str]] = []

        while True:
            cut = find_cut(self.pending)
            if cut is None:
                break
            idx, forced = cut
            head = self.pending[:idx]
            keep_from = max(0, idx - int(OVERLAP_SECONDS * SR)) if forced else idx
            self.pending = self.pending[keep_from:]
            if forced:
                self.metrics.forced += 1
            self._process_chunk(head, forced)
            updates.append(self.snapshot())
        return updates

    def finalize(self) -> dict[str, str]:
        t_stop = time.perf_counter()
        if len(self.pending) >= SR * 0.3:
            self._process_chunk(self.pending, forced=False)
            self.pending = np.zeros(0, dtype=np.float32)
        delay = time.perf_counter() - t_stop
        return self.snapshot(final_delay=delay)

    def _process_chunk(self, audio: np.ndarray, forced: bool) -> None:
        text, took = self._transcribe(audio)
        self.metrics.compute += took
        self.metrics.last_pass = took
        self.metrics.chunks += 1
        self.text = merge_text(self.text, text, self.dedupe_next)
        self.dedupe_next = forced

    def _transcribe(self, audio: np.ndarray) -> tuple[str, float]:
        context = (self.prompt + " " + self.text[-200:]).strip()
        t0 = time.perf_counter()
        text = self.transcribe_fn(audio, context)
        return text, time.perf_counter() - t0

    def snapshot(self, final_delay: Optional[float] = None) -> dict[str, str]:
        return {
            "text": self.text,
            "metrics": self.metrics.format(final_delay),
        }