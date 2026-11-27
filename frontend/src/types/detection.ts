export type SeedId = 42 | 123 | 2026;
export type Lang = "en" | "id";
export type ActiveTab = "lab" | "research";
export type ModelOption = "yolo11s" | "dfine-s" | "compare";

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DetectionItem {
  class_id: 0 | 1;
  class_name: "Fruit on Ground" | "Fruit on Tree";
  confidence: number;
  bbox: BoundingBox;
}

export interface DetectionCounts {
  fruit_on_tree: number;
  fruit_on_ground: number;
  total: number;
}

export interface DetectionResponse {
  model: "YOLO11s" | "D-FINE-S";
  seed: SeedId;
  image_width: number;
  image_height: number;
  confidence_threshold: number;
  detections: DetectionItem[];
  counts: DetectionCounts;
  inference_time_ms: number;
}

export interface ComparisonResponse {
  seed: SeedId;
  yolo11s: DetectionResponse;
  dfine_s: DetectionResponse;
}

export interface ModelStatus {
  available: boolean;
  name: string;
  default_confidence: number;
  reason: string | null;
}

export interface SeedModelsStatus {
  seed: SeedId;
  yolo11s: ModelStatus;
  dfine_s: ModelStatus;
}

export interface ModelsResponse {
  default_seed: SeedId;
  available_seeds: SeedId[];
  yolo11s: ModelStatus;
  dfine_s: ModelStatus;
  seeds: Record<string, SeedModelsStatus>;
}

export type RequestState = "idle" | "loading" | "success" | "error";
