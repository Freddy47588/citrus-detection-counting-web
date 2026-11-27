"""YOLO11s CitDet inference adapter with per-seed lazy loading and schema validation."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from threading import Lock
from time import perf_counter
from typing import Any

from PIL import Image

from app.config import SUPPORTED_SEEDS, get_settings
from app.schemas.detection import BoundingBox, DetectionItem, DetectionResponse, SeedType
from app.services.common import (
    CLASS_NAMES,
    InferenceError,
    ModelUnavailableError,
    build_counts,
    resolve_path,
)


class YoloDetector:
    """Thread-safe lazy loader and inference runner for a specific YOLO11s seed checkpoint."""

    def __init__(self, model_path: str | Path | None, seed: SeedType = 42, max_det: int = 300) -> None:
        self._seed: SeedType = seed
        self._model_path = (
            model_path.resolve() if isinstance(model_path, Path) else resolve_path(model_path)
        )
        self._max_det = max_det
        self._model: Any | None = None
        self._load_lock = Lock()
        self._inference_lock = Lock()

    @property
    def available(self) -> bool:
        return self.unavailable_reason is None

    @property
    def unavailable_reason(self) -> str | None:
        try:
            self._get_model()
        except ModelUnavailableError as exc:
            return str(exc)
        return None

    def _get_model(self) -> Any:
        if self._model_path is None or not self._model_path.is_file():
            raise ModelUnavailableError(
                f"YOLO11s (seed {self._seed}) model is unavailable. Verify the local weight file."
            )

        if self._model is None:
            with self._load_lock:
                if self._model is None:
                    try:
                        from ultralytics import YOLO

                        model = YOLO(str(self._model_path))
                        names = model.names
                        if isinstance(names, list):
                            names = dict(enumerate(names))
                        if names != CLASS_NAMES or model.task != "detect":
                            raise ModelUnavailableError(
                                "YOLO11s requires a CitDet detection checkpoint with "
                                '0 = "Fruit on Ground" and 1 = "Fruit on Tree".'
                            )
                        self._model = model
                    except ModelUnavailableError:
                        raise
                    except Exception as exc:
                        raise ModelUnavailableError(
                            f"YOLO11s (seed {self._seed}) model could not be loaded."
                        ) from exc
        return self._model

    def detect(self, image: Image.Image, confidence: float) -> DetectionResponse:
        model = self._get_model()
        width, height = image.size

        try:
            with self._inference_lock:
                started_at = perf_counter()
                results = model.predict(
                    source=image,
                    conf=confidence,
                    imgsz=640,
                    max_det=self._max_det,
                    verbose=False,
                )
                elapsed_ms = (perf_counter() - started_at) * 1000
        except Exception as exc:
            raise InferenceError("YOLO11s could not process this image.") from exc

        detections: list[DetectionItem] = []
        if results:
            boxes = results[0].boxes
            for raw_class_id, score, coordinates in zip(
                boxes.cls.cpu().tolist(),
                boxes.conf.cpu().tolist(),
                boxes.xyxy.cpu().tolist(),
                strict=True,
            ):
                class_id = int(raw_class_id)
                if class_id not in CLASS_NAMES:
                    raise ModelUnavailableError("YOLO11s returned a class outside the CitDet schema.")
                x1, y1, x2, y2 = coordinates
                detections.append(
                    DetectionItem(
                        class_id=class_id,  # type: ignore[arg-type]
                        class_name=CLASS_NAMES[class_id],  # type: ignore[arg-type]
                        confidence=round(float(score), 6),
                        bbox=BoundingBox(
                            x1=float(x1), y1=float(y1), x2=float(x2), y2=float(y2)
                        ),
                    )
                )

        return DetectionResponse(
            model="YOLO11s",
            seed=self._seed,
            image_width=width,
            image_height=height,
            confidence_threshold=confidence,
            detections=detections,
            counts=build_counts(detections),
            inference_time_ms=round(elapsed_ms, 2),
        )


def _resolve_yolo_seed_path(seed: SeedType) -> Path | None:
    settings = get_settings()
    if settings.yolo_model_path:
        return resolve_path(settings.yolo_model_path)
    model_dir = resolve_path(settings.yolo_model_dir)
    if model_dir is None:
        return None
    seed_file = model_dir / f"yolo11s_seed{seed}.pt"
    if seed_file.is_file():
        return seed_file
    if seed == 42 and (model_dir / "best.pt").is_file():
        return model_dir / "best.pt"
    return seed_file


@lru_cache(maxsize=len(SUPPORTED_SEEDS))
def get_yolo_detector(seed: SeedType = 42) -> YoloDetector:
    if seed not in SUPPORTED_SEEDS:
        raise ModelUnavailableError(f"Unsupported seed: {seed}. Choose from {SUPPORTED_SEEDS}.")
    settings = get_settings()
    return YoloDetector(_resolve_yolo_seed_path(seed), seed=seed, max_det=settings.yolo_max_det)
