from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

SUPPORTED_SEEDS: tuple[int, ...] = (42, 123, 2026)

# Validation-locked F1-optimal confidence thresholds per seed from the CitDet study
YOLO_SEED_CONFIDENCES: dict[int, float] = {42: 0.35, 123: 0.30, 2026: 0.35}
DFINE_SEED_CONFIDENCES: dict[int, float] = {42: 0.50, 123: 0.50, 2026: 0.55}


class Settings(BaseSettings):
    app_name: str = "CitDet Lab API"
    app_env: str = "development"
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    frontend_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    default_seed: int = 42
    yolo_model_dir: str = "models/yolo11s"
    yolo_model_path: str | None = None
    yolo_default_confidence: float = Field(0.35, ge=0.05, le=0.90)
    yolo_max_det: int = Field(300, gt=0)
    dfine_model_dir: str = "models/dfine_s"
    dfine_model_path: str | None = None
    dfine_default_confidence: float = Field(0.50, ge=0.05, le=0.90)
    dfine_max_det: int = Field(300, gt=0)

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
