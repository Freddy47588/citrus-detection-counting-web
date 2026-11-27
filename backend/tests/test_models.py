from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.api.routes import models
from app.main import app
from app.services.common import ModelUnavailableError
from app.services.dfine_detector import DfineDetector


@pytest.mark.parametrize(
    ("yolo_reason", "dfine_reason"),
    [
        (None, None),
        ("Missing YOLO checkpoint", "Missing D-FINE checkpoint"),
        (None, "Invalid D-FINE checkpoint"),
    ],
)
def test_model_status_all_seeds(monkeypatch, yolo_reason, dfine_reason):
    monkeypatch.setattr(models, "get_yolo_detector", lambda seed=42: SimpleNamespace(unavailable_reason=yolo_reason))
    monkeypatch.setattr(models, "get_dfine_detector", lambda seed=42: SimpleNamespace(unavailable_reason=dfine_reason))

    response = TestClient(app).get("/api/models")
    assert response.status_code == 200
    payload = response.json()

    assert payload["default_seed"] == 42
    assert payload["available_seeds"] == [42, 123, 2026]
    assert payload["yolo11s"]["available"] is (yolo_reason is None)
    assert payload["yolo11s"]["reason"] == yolo_reason
    assert payload["yolo11s"]["name"] == "YOLO11s"
    assert payload["yolo11s"]["default_confidence"] == 0.35

    assert payload["dfine_s"]["available"] is (dfine_reason is None)
    assert payload["dfine_s"]["reason"] == dfine_reason
    assert payload["dfine_s"]["name"] == "D-FINE-S"
    assert payload["dfine_s"]["default_confidence"] == 0.50

    assert payload["seeds"]["123"]["yolo11s"]["default_confidence"] == 0.30
    assert payload["seeds"]["123"]["dfine_s"]["default_confidence"] == 0.50
    assert payload["seeds"]["2026"]["yolo11s"]["default_confidence"] == 0.35
    assert payload["seeds"]["2026"]["dfine_s"]["default_confidence"] == 0.55


def test_dfine_requires_valid_checkpoint(tmp_path):
    detector = DfineDetector(str(tmp_path / "missing.pt"), seed=42)
    assert not detector.available
    with pytest.raises(ModelUnavailableError, match="unavailable"):
        detector.detect(None, 0.50)  # type: ignore[arg-type]
