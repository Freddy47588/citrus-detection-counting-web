"""Build the D-FINE-S (HGNetv2-B0) model and postprocessor matching the CitDet config."""

from .dfine import DFINE
from .dfine_decoder import DFINETransformer
from .hgnetv2 import HGNetv2
from .hybrid_encoder import HybridEncoder
from .postprocessor import DFINEPostProcessor


def build_dfine_s(
    num_classes: int = 2,
    num_top_queries: int = 300,
    eval_size: int = 640,
) -> tuple[DFINE, DFINEPostProcessor]:
    """Construct the D-FINE-S model and postprocessor for CitDet inference."""
    spatial_size = [eval_size, eval_size]
    backbone = HGNetv2(
        name="B0",
        return_idx=[1, 2, 3],
        freeze_at=-1,
        freeze_norm=False,
        use_lab=True,
        pretrained=False,
    )
    encoder = HybridEncoder(
        in_channels=[256, 512, 1024],
        feat_strides=[8, 16, 32],
        hidden_dim=256,
        use_encoder_idx=[2],
        num_encoder_layers=1,
        nhead=8,
        dim_feedforward=1024,
        dropout=0.0,
        enc_act="gelu",
        expansion=0.5,
        depth_mult=0.34,
        act="silu",
        eval_spatial_size=spatial_size,
    )
    decoder = DFINETransformer(
        num_classes=num_classes,
        hidden_dim=256,
        num_queries=300,
        feat_channels=[256, 256, 256],
        feat_strides=[8, 16, 32],
        num_levels=3,
        num_points=[3, 6, 3],
        nhead=8,
        num_layers=3,
        dim_feedforward=1024,
        dropout=0.0,
        activation="relu",
        num_denoising=100,
        label_noise_ratio=0.5,
        box_noise_scale=1.0,
        eval_spatial_size=spatial_size,
        eval_idx=-1,
        cross_attn_method="default",
        query_select_method="default",
        reg_max=32,
        reg_scale=4,
        layer_scale=1,
    )
    model = DFINE(backbone=backbone, encoder=encoder, decoder=decoder)
    postprocessor = DFINEPostProcessor(
        num_classes=num_classes,
        use_focal_loss=True,
        num_top_queries=num_top_queries,
        remap_mscoco_category=False,
    )
    return model, postprocessor
