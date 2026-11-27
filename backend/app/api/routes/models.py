from fastapi import APIRouter

from app.config import (
    DFINE_SEED_CONFIDENCES,
    SUPPORTED_SEEDS,
    YOLO_SEED_CONFIDENCES,
    get_settings,
)
from app.schemas.detection import ModelsResponse, ModelStatus, SeedModelsStatus, SeedType
from app.services.dfine_detector import get_dfine_detector
from app.services.yolo_detector import get_yolo_detector

router = APIRouter(tags=["models"])


def _seed_status(seed: SeedType) -> SeedModelsStatus:
    yolo_reason = get_yolo_detector(seed).unavailable_reason
    dfine_reason = get_dfine_detector(seed).unavailable_reason
    return SeedModelsStatus(
        seed=seed,
        yolo11s=ModelStatus(
            available=yolo_reason is None,
            name="YOLO11s",
            default_confidence=YOLO_SEED_CONFIDENCES[seed],
            reason=yolo_reason,
        ),
        dfine_s=ModelStatus(
            available=dfine_reason is None,
            name="D-FINE-S",
            default_confidence=DFINE_SEED_CONFIDENCES[seed],
            reason=dfine_reason,
        ),
    )


@router.get("/models", response_model=ModelsResponse)
def model_status() -> ModelsResponse:
    settings = get_settings()
    default_seed: SeedType = settings.default_seed if settings.default_seed in SUPPORTED_SEEDS else 42  # type: ignore[assignment]
    seeds_map = {str(seed): _seed_status(seed) for seed in SUPPORTED_SEEDS}  # type: ignore[arg-type]
    default_entry = seeds_map[str(default_seed)]
    return ModelsResponse(
        default_seed=default_seed,
        available_seeds=list(SUPPORTED_SEEDS),  # type: ignore[arg-type]
        yolo11s=default_entry.yolo11s,
        dfine_s=default_entry.dfine_s,
        seeds=seeds_map,
    )
