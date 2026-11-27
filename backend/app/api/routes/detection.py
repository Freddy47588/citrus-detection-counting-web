from collections.abc import Callable
from io import BytesIO
from typing import Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError

from app.config import DFINE_SEED_CONFIDENCES, SUPPORTED_SEEDS, YOLO_SEED_CONFIDENCES
from app.schemas.detection import (
    ComparisonResponse,
    DetectionResponse,
    ErrorResponse,
    SeedType,
)
from app.services.common import InferenceError, ModelUnavailableError
from app.services.dfine_detector import get_dfine_detector
from app.services.yolo_detector import get_yolo_detector

router = APIRouter(prefix="/detect", tags=["detection"])

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png"}
MAX_UPLOAD_BYTES = 15 * 1024 * 1024
MAX_IMAGE_PIXELS = 50_000_000
READ_CHUNK_BYTES = 1024 * 1024

COMMON_ERROR_RESPONSES = {
    400: {"model": ErrorResponse},
    413: {"model": ErrorResponse},
    415: {"model": ErrorResponse},
    422: {"model": ErrorResponse},
    503: {"model": ErrorResponse},
}


async def _read_upload(file: UploadFile) -> bytes:
    content = bytearray()
    while chunk := await file.read(READ_CHUNK_BYTES):
        content.extend(chunk)
        if len(content) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Image must be 15 MB or smaller.",
            )
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded image is empty.",
        )
    return bytes(content)


def _decode_image(content: bytes) -> Image.Image:
    try:
        with Image.open(BytesIO(content)) as source:
            if source.format not in {"JPEG", "PNG"}:
                raise ValueError("Unsupported image format")
            if source.width * source.height > MAX_IMAGE_PIXELS:
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail="Image dimensions are too large to process safely.",
                )
            source.verify()
        with Image.open(BytesIO(content)) as source:
            image = ImageOps.exif_transpose(source).convert("RGB")
            image.load()
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="The uploaded file is not a valid JPEG or PNG image.",
        ) from exc

    return image


async def _load_validated_image(file: UploadFile) -> Image.Image:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only JPEG and PNG images are supported.",
        )
    try:
        content = await _read_upload(file)
    finally:
        await file.close()
    return _decode_image(content)


def _run_detector(
    detector_factory: Callable[[SeedType], Any],
    seed: SeedType,
    image: Image.Image,
    confidence: float,
) -> DetectionResponse:
    try:
        return detector_factory(seed).detect(image, confidence)
    except ModelUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)
        ) from exc
    except InferenceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Inference failed. Please try another image or check the server logs.",
        ) from exc


def _validate_seed(seed: int) -> SeedType:
    if seed not in SUPPORTED_SEEDS:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Unsupported seed {seed}. Choose from {', '.join(map(str, SUPPORTED_SEEDS))}.",
        )
    return seed  # type: ignore[return-value]


@router.post("/yolo", response_model=DetectionResponse, responses=COMMON_ERROR_RESPONSES)
async def detect_yolo(
    file: UploadFile = File(...),
    confidence: float | None = Form(None, ge=0.05, le=0.90),
    seed: int = Form(42),
) -> DetectionResponse:
    valid_seed = _validate_seed(seed)
    image = await _load_validated_image(file)
    conf = confidence if confidence is not None else YOLO_SEED_CONFIDENCES[valid_seed]
    return _run_detector(get_yolo_detector, valid_seed, image, conf)


@router.post("/dfine", response_model=DetectionResponse, responses=COMMON_ERROR_RESPONSES)
async def detect_dfine(
    file: UploadFile = File(...),
    confidence: float | None = Form(None, ge=0.05, le=0.90),
    seed: int = Form(42),
) -> DetectionResponse:
    valid_seed = _validate_seed(seed)
    image = await _load_validated_image(file)
    conf = confidence if confidence is not None else DFINE_SEED_CONFIDENCES[valid_seed]
    return _run_detector(get_dfine_detector, valid_seed, image, conf)


@router.post("/compare", response_model=ComparisonResponse, responses=COMMON_ERROR_RESPONSES)
async def detect_compare(
    file: UploadFile = File(...),
    yolo_confidence: float | None = Form(None, ge=0.05, le=0.90),
    dfine_confidence: float | None = Form(None, ge=0.05, le=0.90),
    seed: int = Form(42),
) -> ComparisonResponse:
    valid_seed = _validate_seed(seed)
    image = await _load_validated_image(file)
    yolo_conf = yolo_confidence if yolo_confidence is not None else YOLO_SEED_CONFIDENCES[valid_seed]
    dfine_conf = dfine_confidence if dfine_confidence is not None else DFINE_SEED_CONFIDENCES[valid_seed]
    yolo_result = _run_detector(get_yolo_detector, valid_seed, image, yolo_conf)
    dfine_result = _run_detector(get_dfine_detector, valid_seed, image, dfine_conf)
    return ComparisonResponse(seed=valid_seed, yolo11s=yolo_result, dfine_s=dfine_result)
