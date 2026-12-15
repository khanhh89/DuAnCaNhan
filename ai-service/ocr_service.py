from __future__ import annotations

import re
import threading

import cv2
import numpy as np
from paddleocr import PaddleOCR


IDENTIFIER_PATTERN = re.compile(r"(?<![A-Z0-9])([A-Z0-9][A-Z0-9-]{5,19})(?![A-Z0-9])", re.IGNORECASE)
IMEI_PATTERN = re.compile(r"(?<!\d)\d{15}(?!\d)")
SERIAL_LABELS = ("imei", "serial", "s/n", "sn", "số máy", "serial no")


class OcrService:
    def __init__(self) -> None:
        self._engine = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
        self._lock = threading.Lock()

    def extract_identifiers(self, image_bytes: bytes) -> dict[str, object]:
        image_array = np.frombuffer(image_bytes, dtype=np.uint8)
        image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("The uploaded file is not a readable image.")
        if max(image.shape[:2]) > 4096:
            scale = 4096 / max(image.shape[:2])
            image = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)

        with self._lock:
            result = self._engine.ocr(image, cls=True)
        lines: list[dict[str, object]] = []
        candidates: dict[str, float] = {}
        for line in (result or [[]])[0] or []:
            text = str(line[1][0]).strip()
            confidence = float(line[1][1])
            if not text:
                continue
            lines.append({"text": text, "confidence": round(confidence, 4)})
            normalized = re.sub(r"\s+", "", text).upper()
            for candidate in IMEI_PATTERN.findall(normalized):
                candidates[candidate] = max(candidates.get(candidate, 0), confidence)
            for candidate in IDENTIFIER_PATTERN.findall(normalized):
                if candidate.isdigit() and len(candidate) != 15:
                    continue
                candidates[candidate] = max(candidates.get(candidate, 0), confidence)

        ordered = sorted(candidates.items(), key=lambda entry: (entry[1], len(entry[0]) == 15), reverse=True)
        imeis = [value for value, _ in ordered if IMEI_PATTERN.fullmatch(value)]
        serials = [value for value, _ in ordered if value not in imeis]
        text_block = " ".join(str(line["text"]).lower() for line in lines)
        label_detected = any(label in text_block for label in SERIAL_LABELS)
        return {
            "serial": serials[0] if serials else None,
            "imei": imeis[0] if imeis else None,
            "confidence": round(ordered[0][1], 4) if ordered else 0,
            "needs_review": not ordered or not label_detected,
            "candidates": [
                {"value": value, "confidence": round(confidence, 4)}
                for value, confidence in ordered[:10]
            ],
            "text_lines": lines,
        }
