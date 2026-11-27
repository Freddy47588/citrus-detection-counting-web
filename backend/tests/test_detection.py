from io import BytesIO
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from app.api.routes import detection
from app.main import app
from app.schemas.detection import (
    BoundingBox,
    DetectionCounts,
    DetectionItem,
    DetectionResponse,
)
from app.services.common import ModelUnavailableError

client = TestClient(app)


def image_bytes(format="PNG", mode="RGB", exif=None):
    buffer = BytesIO()
    options = {"exif": exif} if exif is not None else {}
    Image.new(mode, (8, 6)).save(buffer, format=format, **options)
    return buffer.getvalue()


def _sample_response(model: str, seed: int, confidence: float, tree_count: int, ground_count: int) -> DetectionResponse:
    items = [
        DetectionItem(
            class_id=1,
            class_name="Fruit on Tree",
            confidence=0.91,
            bbox=BoundingBox(x1=1, y1=1, x2=3, y2=4),
        )
        for _ in range(tree_count)
    ] + [
        DetectionItem(
            class_id=0,
            class_name="Fruit on Ground",
            confidence=0.84,
            bbox=BoundingBox(x1=4, y1=2, x2=6, y2=5),
        )
        for _ in range(ground_count)
    ]
    return DetectionResponse(
        model=model,  # type: ignore[arg-type]
        seed=seed,  # type: ignore[arg-type]
        image_width=8,
        image_height=6,
        confidence_threshold=confidence,
        detections=items,
        counts=DetectionCounts(
            fruit_on_tree=tree_count,
            fruit_on_ground=ground_count,
            total=tree_count + ground_count,
        ),
        inference_time_ms=1.5,
    )


@pytest.mark.parametrize("endpoint", ["/api/detect/yolo", "/api/detect/dfine", "/api/detect/compare"])
def test_rejects_non_image_upload(endpoint: str) -> None:
    response = client.post(
        endpoint,
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert response.status_code == 415
    assert response.json() == {"detail": "Only JPEG and PNG images are supported."}


def test_rejects_empty_image() -> None:
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("empty.jpg", b"", "image/jpeg")},
    )
    assert response.status_code == 400


def test_rejects_corrupt_image() -> None:
    response = client.post(
        "/api/detect/dfine",
        files={"file": ("broken.png", b"broken", "image/png")},
    )
    assert response.status_code == 422


def test_rejects_unsupported_seed() -> None:
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("citrus.png", image_bytes(), "image/png")},
        data={"seed": "999"},
    )
    assert response.status_code == 422


def test_returns_503_when_weight_is_unavailable(monkeypatch) -> None:
    class UnavailableDetector:
        def detect(self, image: Image.Image, confidence: float):
            raise ModelUnavailableError("YOLO11s (seed 42) model is unavailable for this test.")

    monkeypatch.setattr(detection, "get_yolo_detector", lambda seed=42: UnavailableDetector())
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("citrus.png", image_bytes(), "image/png")},
        data={"confidence": "0.35", "seed": "42"},
    )
    assert response.status_code == 503
    assert response.json()["detail"] == "YOLO11s (seed 42) model is unavailable for this test."


@pytest.mark.parametrize("format,mime", [("JPEG", "image/jpeg"), ("PNG", "image/png")])
@pytest.mark.parametrize("tree_count,ground_count", [(0, 0), (2, 1)])
def test_yolo_valid_upload_and_counts(monkeypatch, format, mime, tree_count, ground_count):
    def detect(image, confidence):
        assert image.size == (8, 6)
        assert image.mode == "RGB"
        return _sample_response("YOLO11s", 123, confidence, tree_count, ground_count)

    monkeypatch.setattr(detection, "get_yolo_detector", lambda seed=42: SimpleNamespace(detect=detect))
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("image", image_bytes(format), mime)},
        data={"seed": "123"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["seed"] == 123
    assert payload["confidence_threshold"] == 0.30
    assert payload["counts"] == {
        "fruit_on_tree": tree_count,
        "fruit_on_ground": ground_count,
        "total": tree_count + ground_count,
    }


def test_dfine_valid_upload_and_default_confidence(monkeypatch):
    def detect(image, confidence):
        assert confidence == 0.55
        return _sample_response("D-FINE-S", 2026, confidence, 3, 2)

    monkeypatch.setattr(detection, "get_dfine_detector", lambda seed=42: SimpleNamespace(detect=detect))
    response = client.post(
        "/api/detect/dfine",
        files={"file": ("image.png", image_bytes(), "image/png")},
        data={"seed": "2026"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["model"] == "D-FINE-S"
    assert payload["seed"] == 2026
    assert payload["confidence_threshold"] == 0.55
    assert payload["counts"] == {"fruit_on_tree": 3, "fruit_on_ground": 2, "total": 5}


def test_compare_runs_both_models_with_same_image_and_separate_thresholds(monkeypatch):
    seen_sizes: list[tuple[int, int]] = []

    def yolo_detect(image, confidence):
        seen_sizes.append(image.size)
        return _sample_response("YOLO11s", 42, confidence, 4, 1)

    def dfine_detect(image, confidence):
        seen_sizes.append(image.size)
        return _sample_response("D-FINE-S", 42, confidence, 3, 1)

    monkeypatch.setattr(detection, "get_yolo_detector", lambda seed=42: SimpleNamespace(detect=yolo_detect))
    monkeypatch.setattr(detection, "get_dfine_detector", lambda seed=42: SimpleNamespace(detect=dfine_detect))

    response = client.post(
        "/api/detect/compare",
        files={"file": ("tree.png", image_bytes(), "image/png")},
        data={"seed": "42", "yolo_confidence": "0.35", "dfine_confidence": "0.50"},
    )
    assert response.status_code == 200
    assert seen_sizes == [(8, 6), (8, 6)]
    payload = response.json()
    assert payload["seed"] == 42
    assert payload["yolo11s"]["confidence_threshold"] == 0.35
    assert payload["yolo11s"]["counts"]["fruit_on_tree"] == 4
    assert payload["dfine_s"]["confidence_threshold"] == 0.50
    assert payload["dfine_s"]["counts"]["fruit_on_tree"] == 3


@pytest.mark.parametrize("confidence,expected", [(0.04, 422), (0.91, 422), (0.05, 503), (0.90, 503)])
def test_confidence_boundaries(monkeypatch, confidence, expected):
    from app.services.yolo_detector import YoloDetector

    monkeypatch.setattr(detection, "get_yolo_detector", lambda seed=42: YoloDetector(None))
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("image.png", image_bytes(), "image/png")},
        data={"confidence": confidence},
    )
    assert response.status_code == expected


def test_oversized_upload():
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("large.png", b"x" * (detection.MAX_UPLOAD_BYTES + 1), "image/png")},
    )
    assert response.status_code == 413


def test_oversized_dimensions(monkeypatch):
    monkeypatch.setattr(detection, "MAX_IMAGE_PIXELS", 47)
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("large.png", image_bytes(), "image/png")},
    )
    assert response.status_code == 413


def test_rejects_disguised_format():
    response = client.post(
        "/api/detect/yolo",
        files={"file": ("fake.png", image_bytes("GIF"), "image/png")},
    )
    assert response.status_code == 422


def test_exif_normalization_and_rgb():
    exif = Image.Exif()
    exif[274] = 6
    image = detection._decode_image(image_bytes("JPEG", exif=exif))
    assert image.size == (6, 8)
    assert image.mode == "RGB"
    assert detection._decode_image(image_bytes(mode="RGBA")).mode == "RGB"
