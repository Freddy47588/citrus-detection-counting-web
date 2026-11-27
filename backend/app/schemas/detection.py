from typing import Literal

from pydantic import BaseModel, Field

SeedType = Literal[42, 123, 2026]


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectionItem(BaseModel):
    class_id: Literal[0, 1]
    class_name: Literal["Fruit on Ground", "Fruit on Tree"]
    confidence: float
    bbox: BoundingBox


class DetectionCounts(BaseModel):
    fruit_on_tree: int = Field(ge=0)
    fruit_on_ground: int = Field(ge=0)
    total: int = Field(ge=0)


class DetectionResponse(BaseModel):
    model: Literal["YOLO11s", "D-FINE-S"]
    seed: SeedType = 42
    image_width: int
    image_height: int
    confidence_threshold: float
    detections: list[DetectionItem]
    counts: DetectionCounts
    inference_time_ms: float


class ComparisonResponse(BaseModel):
    """Both model predictions are generated from the exact same uploaded image."""

    seed: SeedType = 42
    yolo11s: DetectionResponse
    dfine_s: DetectionResponse


class ModelStatus(BaseModel):
    available: bool
    name: str
    default_confidence: float
    reason: str | None = None


class SeedModelsStatus(BaseModel):
    seed: SeedType
    yolo11s: ModelStatus
    dfine_s: ModelStatus


class ModelsResponse(BaseModel):
    default_seed: SeedType = 42
    available_seeds: list[SeedType] = [42, 123, 2026]
    yolo11s: ModelStatus
    dfine_s: ModelStatus
    seeds: dict[str, SeedModelsStatus]


class ErrorResponse(BaseModel):
    detail: str = Field(description="A user-safe explanation of the error")
