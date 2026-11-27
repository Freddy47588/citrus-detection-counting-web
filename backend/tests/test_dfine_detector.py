from types import SimpleNamespace

import pytest
import torch
from PIL import Image

from app.services import dfine_arch
from app.services.common import ModelUnavailableError, letterbox_image, map_letterbox_box
from app.services.dfine_detector import DfineDetector


def test_letterbox_unpadding_portrait_and_landscape():
    portrait = Image.new("RGB", (2448, 3264))
    lb = letterbox_image(portrait, 640)
    assert lb.image.size == (640, 640)
    assert lb.pad_x == 80 and lb.pad_y == 0
    mapped = map_letterbox_box(80.0, 0.0, 560.0, 640.0, lb)
    assert mapped is not None
    assert mapped == pytest.approx((0.0, 0.0, 2448.0, 3264.0), abs=1e-3)

    landscape = Image.new("RGB", (1920, 1080))
    lb_land = letterbox_image(landscape, 640)
    assert lb_land.pad_x == 0 and lb_land.pad_y == 140
    mapped_land = map_letterbox_box(0.0, 140.0, 640.0, 500.0, lb_land)
    assert mapped_land is not None
    assert mapped_land == pytest.approx((0.0, 0.0, 1920.0, 1080.0), abs=1e-3)


def test_dfine_detector_filters_confidence_and_unpads_coordinates(monkeypatch, tmp_path):
    ckpt_path = tmp_path / "dfine_s_seed123.pt"
    ckpt_path.touch()

    class FakeModel:
        def load_state_dict(self, state_dict, strict=True):
            assert strict is True
            assert state_dict == {"weight": 1}

        def to(self, device):
            return self

        def eval(self):
            return self

        def __call__(self, tensor):
            assert tensor.shape == (1, 3, 640, 640)
            return {"pred_logits": torch.zeros(1, 2, 2), "pred_boxes": torch.zeros(1, 2, 4)}

    class FakePost:
        def eval(self):
            return self

        def __call__(self, outputs, orig_sizes):
            assert orig_sizes.tolist() == [[640.0, 640.0]]
            return [
                {
                    "labels": torch.tensor([1, 0, 1]),
                    "boxes": torch.tensor([
                        [80.0, 0.0, 320.0, 320.0],
                        [320.0, 320.0, 560.0, 640.0],
                        [100.0, 100.0, 200.0, 200.0],
                    ]),
                    "scores": torch.tensor([0.82, 0.55, 0.30]),
                }
            ]

    monkeypatch.setattr(torch, "load", lambda *args, **kwargs: {"model": {"weight": 1}})
    monkeypatch.setattr(dfine_arch, "build_dfine_s", lambda **kwargs: (FakeModel(), FakePost()))

    detector = DfineDetector(str(ckpt_path), seed=123, max_det=300)
    assert detector.available

    # Portrait 3:4 image (1200 x 1600) -> scale = 0.4, pad_x = 80, pad_y = 0
    result = detector.detect(Image.new("RGB", (1200, 1600)), confidence=0.50)
    assert result.model == "D-FINE-S"
    assert result.seed == 123
    assert result.counts.fruit_on_tree == 1
    assert result.counts.fruit_on_ground == 1
    assert result.counts.total == 2
    assert result.detections[0].class_name == "Fruit on Tree"
    assert result.detections[0].bbox.model_dump() == pytest.approx(dict(x1=0.0, y1=0.0, x2=600.0, y2=800.0))


def test_dfine_rejects_invalid_checkpoint_dict(monkeypatch, tmp_path):
    ckpt_path = tmp_path / "invalid.pt"
    ckpt_path.touch()
    monkeypatch.setattr(torch, "load", lambda *args, **kwargs: {"unexpected": {}})
    detector = DfineDetector(str(ckpt_path), seed=42)
    assert not detector.available
    with pytest.raises(ModelUnavailableError, match="state_dict"):
        detector.detect(Image.new("RGB", (640, 640)), 0.50)
