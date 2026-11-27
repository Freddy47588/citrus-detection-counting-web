"""D-FINE-S CitDet inference adapter using the vendored PyTorch architecture."""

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
    LETTERBOX_SIZE,
    InferenceError,
    ModelUnavailableError,
    build_counts,
    letterbox_image,
    map_letterbox_box,
    resolve_path,
)


class DfineDetector:
    """Thread-safe lazy loader and inference runner for a D-FINE-S seed checkpoint."""

    def __init__(self, model_path: str | Path | None, seed: SeedType = 42, max_det: int = 300) -> None:
        self._seed: SeedType = seed
        self._model_path = (
            model_path.resolve() if isinstance(model_path, Path) else resolve_path(model_path)
        )
        self._max_det = max_det
        self._bundle: tuple[Any, Any, Any] | None = None
        self._load_lock = Lock()
        self._inference_lock = Lock()

    @property
    def available(self) -> bool:
        return self.unavailable_reason is None

    @property
    def unavailable_reason(self) -> str | None:
        try:
            self._get_bundle()
        except ModelUnavailableError as exc:
            return str(exc)
        return None

    def _get_bundle(self) -> tuple[Any, Any, Any]:
        if self._model_path is None or not self._model_path.is_file():
            raise ModelUnavailableError(
                f"D-FINE-S (seed {self._seed}) model is unavailable. Verify the local weight file."
            )

        if self._bundle is None:
            with self._load_lock:
                if self._bundle is None:
                    try:
                        import torch

                        from app.services.dfine_arch import build_dfine_s

                        ckpt = torch.load(str(self._model_path), map_location="cpu", weights_only=False)
                        if not isinstance(ckpt, dict):
                            raise ModelUnavailableError("D-FINE-S checkpoint format is invalid.")

                        if "ema" in ckpt and isinstance(ckpt["ema"], dict) and "module" in ckpt["ema"]:
                            state_dict = ckpt["ema"]["module"]
                        elif "model" in ckpt and isinstance(ckpt["model"], dict):
                            state_dict = ckpt["model"]
                        else:
                            raise ModelUnavailableError(
                                "D-FINE-S checkpoint must contain 'model' or 'ema.module' state_dict."
                            )

                        model, postprocessor = build_dfine_s(
                            num_classes=len(CLASS_NAMES),
                            num_top_queries=self._max_det,
                            eval_size=LETTERBOX_SIZE,
                        )
                        if any("conv_bn_fused" in key for key in state_dict):
                            model.deploy()
                        model.load_state_dict(state_dict, strict=True)
                        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
                        model.to(device)
                        model.eval()
                        postprocessor.eval()
                        self._bundle = (model, postprocessor, device)
                    except ModelUnavailableError:
                        raise
                    except Exception as exc:
                        raise ModelUnavailableError(
                            f"D-FINE-S (seed {self._seed}) model could not be loaded."
                        ) from exc
        return self._bundle

    def detect(self, image: Image.Image, confidence: float) -> DetectionResponse:
        model, postprocessor, device = self._get_bundle()
        width, height = image.size

        try:
            import torch
            import torchvision.transforms.functional as TF

            lb = letterbox_image(image, LETTERBOX_SIZE)
            tensor = TF.to_tensor(lb.image).unsqueeze(0).to(device)
            orig_sizes = torch.tensor(
                [[LETTERBOX_SIZE, LETTERBOX_SIZE]],
                dtype=torch.float32,
                device=device,
            )

            with self._inference_lock, torch.inference_mode():
                started_at = perf_counter()
                outputs = model(tensor)
                results = postprocessor(outputs, orig_sizes)
                elapsed_ms = (perf_counter() - started_at) * 1000
        except Exception as exc:
            raise InferenceError("D-FINE-S could not process this image.") from exc

        detections: list[DetectionItem] = []
        if results:
            res = results[0]
            labels = res["labels"].detach().cpu().tolist()
            boxes = res["boxes"].detach().cpu().tolist()
            scores = res["scores"].detach().cpu().tolist()

            for raw_label, score, coords in zip(labels, scores, boxes, strict=True):
                if float(score) < confidence:
                    continue
                class_id = int(raw_label)
                if class_id not in CLASS_NAMES:
                    raise ModelUnavailableError("D-FINE-S returned a class outside the CitDet schema.")
                mapped = map_letterbox_box(coords[0], coords[1], coords[2], coords[3], lb)
                if mapped is None:
                    continue
                x1, y1, x2, y2 = mapped
                detections.append(
                    DetectionItem(
                        class_id=class_id,  # type: ignore[arg-type]
                        class_name=CLASS_NAMES[class_id],  # type: ignore[arg-type]
                        confidence=round(float(score), 6),
                        bbox=BoundingBox(x1=x1, y1=y1, x2=x2, y2=y2),
                    )
                )
                if len(detections) >= self._max_det:
                    break

        return DetectionResponse(
            model="D-FINE-S",
            seed=self._seed,
            image_width=width,
            image_height=height,
            confidence_threshold=confidence,
            detections=detections,
            counts=build_counts(detections),
            inference_time_ms=round(elapsed_ms, 2),
        )


def _resolve_dfine_seed_path(seed: SeedType) -> Path | None:
    settings = get_settings()
    if settings.dfine_model_path:
        return resolve_path(settings.dfine_model_path)
    model_dir = resolve_path(settings.dfine_model_dir)
    if model_dir is None:
        return None
    candidates = [
        model_dir / f"dfine_s_seed{seed}_inference_only_fp32.pt",
        model_dir / f"dfine_s_seed{seed}.pt",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    if seed == 42 and (model_dir / "best.pth").is_file():
        return model_dir / "best.pth"
    return candidates[0]


@lru_cache(maxsize=len(SUPPORTED_SEEDS))
def get_dfine_detector(seed: SeedType = 42) -> DfineDetector:
    if seed not in SUPPORTED_SEEDS:
        raise ModelUnavailableError(f"Unsupported seed: {seed}. Choose from {SUPPORTED_SEEDS}.")
    settings = get_settings()
    return DfineDetector(_resolve_dfine_seed_path(seed), seed=seed, max_det=settings.dfine_max_det)
