"""Shared CitDet class schema, exceptions, letterbox helpers, and count aggregation."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from PIL import Image

from app.schemas.detection import DetectionCounts, DetectionItem

CLASS_NAMES: dict[int, str] = {
    0: "Fruit on Ground",
    1: "Fruit on Tree",
}

LETTERBOX_SIZE = 640
LETTERBOX_FILL = (114, 114, 114)


class ModelUnavailableError(RuntimeError):
    """Raised when a model checkpoint or runtime dependency is missing or invalid."""


class InferenceError(RuntimeError):
    """Raised when inference fails on an otherwise valid model and image."""


@dataclass(frozen=True)
class LetterboxResult:
    image: Image.Image
    scale: float
    pad_x: int
    pad_y: int
    orig_width: int
    orig_height: int


def resolve_path(path_value: str | None) -> Path | None:
    """Resolve a configured file or directory path relative to the backend root."""
    if not path_value or not path_value.strip():
        return None

    path = Path(path_value).expanduser()
    if path.is_absolute():
        return path.resolve()

    backend_root = Path(__file__).resolve().parents[2]
    return (backend_root / path).resolve()


def letterbox_image(image: Image.Image, target_size: int = LETTERBOX_SIZE) -> LetterboxResult:
    """Resize with LANCZOS while preserving aspect ratio inside a padded square canvas."""
    orig_width, orig_height = image.size
    scale = min(target_size / orig_width, target_size / orig_height)
    new_width = max(1, int(round(orig_width * scale)))
    new_height = max(1, int(round(orig_height * scale)))
    resized = image.resize((new_width, new_height), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (target_size, target_size), LETTERBOX_FILL)
    pad_x = (target_size - new_width) // 2
    pad_y = (target_size - new_height) // 2
    canvas.paste(resized, (pad_x, pad_y))
    return LetterboxResult(
        image=canvas,
        scale=scale,
        pad_x=pad_x,
        pad_y=pad_y,
        orig_width=orig_width,
        orig_height=orig_height,
    )


def map_letterbox_box(
    x1: float,
    y1: float,
    x2: float,
    y2: float,
    lb: LetterboxResult,
) -> tuple[float, float, float, float] | None:
    """Map letterboxed canvas coordinates back to original image pixel space."""
    ox1 = max(0.0, min(float(lb.orig_width), (x1 - lb.pad_x) / lb.scale))
    oy1 = max(0.0, min(float(lb.orig_height), (y1 - lb.pad_y) / lb.scale))
    ox2 = max(0.0, min(float(lb.orig_width), (x2 - lb.pad_x) / lb.scale))
    oy2 = max(0.0, min(float(lb.orig_height), (y2 - lb.pad_y) / lb.scale))
    if ox2 <= ox1 or oy2 <= oy1:
        return None
    return ox1, oy1, ox2, oy2


def build_counts(detections: list[DetectionItem]) -> DetectionCounts:
    """Compute per-class and total fruit counts from validated detections."""
    fruit_on_tree = sum(1 for item in detections if item.class_id == 1)
    fruit_on_ground = sum(1 for item in detections if item.class_id == 0)
    return DetectionCounts(
        fruit_on_tree=fruit_on_tree,
        fruit_on_ground=fruit_on_ground,
        total=len(detections),
    )
