# CitDet Lab — Citrus Detection & Counting in Natural Orchards

> YOLO11s × D-FINE-S Multi-Seed Research Demonstration

CitDet Lab supports the undergraduate thesis **"Perbandingan Kinerja Model YOLO11s dan D-FINE-S untuk Deteksi dan Penghitungan Buah Jeruk di Kebun Alami"** (*Comparison of YOLO11s and D-FINE-S Performance for Citrus Fruit Detection and Counting in Natural Orchards*) by **Fredi Irawan** (NIM `23201276`, Informatics Engineering, Institut Teknologi dan Bisnis Asia Malang, 2026), advised by **Dr. Puji Subekti, S.Si., M.Si.**

This repository provides a bilingual (`EN` / `ID`) interactive inference web application and verified research benchmark explorer for comparing **YOLO11s** and **D-FINE-S** across 3 experiment seeds (`42`, `123`, `2026`).

## Research scope and class schema

The controlled study uses the raw **CitDet** natural-orchard dataset (`579` images, `42,653` bounding boxes, `269` unique trees) with a **Stratified Plant-Level Split** (`402` train / `86` validation / `91` test images, `0.00%` tree-level data leakage):

```text
0 = Fruit on Ground
1 = Fruit on Tree   (Primary counting target)
```

Both classes are detected and visualized so models learn to separate harvestable fruit on the tree from fallen fruit on the ground. Official Precision, Recall, mAP@0.50, mAP@0.50:0.95, MAE, RMSE, Mean Count Bias, and Wilcoxon signed-rank statistics are computed in the controlled research notebooks using `pycocotools 2.0.10` (`640×640` LANCZOS letterbox, `maxDet=300`, `IoU=0.50`).

## Model readiness & multi-seed support

- **YOLO11s:** inference adapter implemented via Ultralytics; validates detection task metadata and exact 2-class CitDet schema (`0 = Fruit on Ground`, `1 = Fruit on Tree`). Supports seeds `42`, `123`, and `2026`.
- **D-FINE-S:** native PyTorch inference adapter using the vendored `Peterande/D-FINE` architecture (HGNetv2-B0 + HybridEncoder + DFINETransformer + DFINEPostProcessor) with `640×640` LANCZOS letterbox preprocessing and coordinate unpadding back to EXIF-oriented original dimensions. Supports seeds `42`, `123`, and `2026`.
- **Compare Models:** side-by-side inference on the exact same uploaded image, using independent validation-locked default confidence thresholds per seed:
  - **Seed 42:** YOLO11s `0.35`, D-FINE-S `0.50`
  - **Seed 123:** YOLO11s `0.30`, D-FINE-S `0.50`
  - **Seed 2026:** YOLO11s `0.35`, D-FINE-S `0.55`

## Stack and architecture

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, Lucide icons, bilingual `EN` / `ID` UI, Inference Lab + Research Benchmark tabs.
- **Backend:** Python 3.12, FastAPI, Ultralytics YOLO, PyTorch + Torchvision (D-FINE-S), Pillow, Pydantic Settings, Uvicorn.
- **Tests:** `pytest` and FastAPI `TestClient` with mocked model weights covering schema validation, seed switching, letterbox coordinate mapping, comparison inference, EXIF normalization, and upload limits.

```text
frontend/src/
  components/       Upload, Model & Seed selector, SVG 2-class overlay, Compare & Benchmark views
  data/             Verified 3-seed, 4-condition, Wilcoxon & 14/14 Fairness Audit tables
  i18n/             English / Indonesian translations
  services/api.ts   Multipart requests for YOLO11s, D-FINE-S, and Compare endpoints
  types/detection.ts
backend/app/
  api/routes/       Health, multi-seed model readiness, YOLO/D-FINE/Compare endpoints
  schemas/          2-class detection, counts, comparison, and seed status contracts
  services/
    dfine_arch/     Minimal vendored D-FINE-S PyTorch inference modules
    common.py       Shared CitDet schema, LANCZOS letterbox, unpadding, and count helpers
    yolo_detector.py
    dfine_detector.py
  config.py         Environment settings and validation-locked per-seed thresholds
```

Uploads are limited to JPEG/PNG, 15 MB, and 50 million pixels. EXIF orientation is normalized, images are converted to RGB, and bounding boxes are returned in EXIF-oriented original pixel coordinates with `max_det=300`.

## Local installation

Use Python 3.11+ (3.12 recommended) and Node.js 20+.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

On macOS/Linux, activate with `source .venv/bin/activate` and copy configuration with `cp .env.example .env`.

Expected local weights (gitignored):

```text
backend/models/yolo11s/
  yolo11s_seed42.pt
  yolo11s_seed123.pt
  yolo11s_seed2026.pt

backend/models/dfine_s/
  dfine_s_seed42_inference_only_fp32.pt
  dfine_s_seed123_inference_only_fp32.pt
  dfine_s_seed2026_inference_only_fp32.pt
```

Configure `backend/.env`:

```dotenv
DEFAULT_SEED=42
YOLO_MODEL_DIR=models/yolo11s
YOLO_DEFAULT_CONFIDENCE=0.35
YOLO_MAX_DET=300
DFINE_MODEL_DIR=models/dfine_s
DFINE_DEFAULT_CONFIDENCE=0.50
DFINE_MAX_DET=300
```

Start the backend from `backend/`:

```sh
uvicorn app.main:app --reload
```

In another terminal, start the frontend:

```sh
cd frontend
npm install
Copy-Item .env.example .env   # or: cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` and connects to `VITE_API_BASE_URL=http://127.0.0.1:8000`.

## Backend API

- `GET /api/health`: API health check.
- `GET /api/models`: per-seed readiness (`42`, `123`, `2026`) and validation-locked default confidence thresholds for YOLO11s and D-FINE-S.
- `POST /api/detect/yolo`: single-model YOLO11s inference (`file`, optional `confidence`, optional `seed`).
- `POST /api/detect/dfine`: single-model D-FINE-S inference (`file`, optional `confidence`, optional `seed`).
- `POST /api/detect/compare`: runs both YOLO11s and D-FINE-S on the same uploaded image (`file`, optional `yolo_confidence`, optional `dfine_confidence`, optional `seed`).
- `/docs`: interactive OpenAPI documentation.

## Validation

From `backend/` with `.venv` activated:

```sh
python -m pytest
```

From `frontend/`:

```sh
npm run typecheck
npm run lint
npm run build
```

## Research disclaimer

Detection counts shown in the Inference Lab are live model predictions on uploaded images. Official thesis metrics are produced through the controlled 3-seed CitDet evaluation pipeline on the locked 91-image test set.

## License

[MIT License](LICENSE).
