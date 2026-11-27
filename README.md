# 🍊 CitDet Lab — Citrus Detection & Counting in Natural Orchards

> **YOLO11s × D-FINE-S Multi-Seed Research Demonstration & Benchmark Explorer**

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.116-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.x-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![YOLO11s](https://img.shields.io/badge/YOLO11s-Active-2F7D4A)](https://docs.ultralytics.com/)
[![D-FINE-S](https://img.shields.io/badge/D--FINE--S-Active-ED7A16)](https://github.com/Peterande/D-FINE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🍊 Project Overview

**CitDet Lab** is a local-first, bilingual (`EN` / `ID`) research web application for detecting and counting citrus fruits in natural orchard images. It brings both **YOLO11s** (CNN anchor-free + NMS) and **D-FINE-S** (Transformer end-to-end without NMS) into a single interactive inference and benchmark explorer.

Users can upload field images, switch across all three experiment seeds (**42**, **123**, **2026**), adjust per-model confidence thresholds, compare both paradigms **side-by-side on the exact same image**, and inspect the verified multi-seed research findings.

---

## 🔬 Research Context

CitDet Lab supports the undergraduate thesis:

> **"Perbandingan Kinerja Model YOLO11s dan D-FINE-S untuk Deteksi dan Penghitungan Buah Jeruk di Kebun Alami"**  
> *(Comparison of YOLO11s and D-FINE-S Performance for Citrus Fruit Detection and Counting in Natural Orchards)*
>
> - **Author:** Fredi Irawan (NIM `23201276`) — Informatics Engineering, Institut Teknologi dan Bisnis Asia Malang (2026)
> - **Advisor:** Dr. Puji Subekti, S.Si., M.Si.

### Dataset & Experimental Protocol

- **Dataset:** Raw **CitDet** (`579` images, `42,653` bounding boxes, `269` unique trees across 4 orchard cohorts)
- **Split Strategy:** **Stratified Plant-Level Split** (`402` train / `86` validation / `91` locked test images) eliminating the original `22.68%` (`61/269`) tree-level data leakage down to **`0.00%`**
- **Preprocessing & Evaluation:** `640×640` aspect-ratio-preserving LANCZOS letterbox, unified `pycocotools 2.0.10` evaluator, `maxDet = 300`, `IoU = 0.50`, and **14/14 Fairness Audit PASS**
- **Class Schema:**

```text
0 = Fruit on Ground   (Orange bounding box)
1 = Fruit on Tree     (Green bounding box · Primary counting target)
```

---

## ✨ Key Features

- 🖼️ **Validated Image Upload:** Drag-and-drop or browse JPEG/PNG images (up to 15 MB and 50 MP), with client- and server-side MIME/signature validation and EXIF orientation normalization.
- 🧠 **Dual-Paradigm Inference:** Run **YOLO11s** (Ultralytics) or **D-FINE-S** (native PyTorch `Peterande/D-FINE` HGNetv2-B0 + HybridEncoder + DFINETransformer) with `640×640` LANCZOS letterbox preprocessing and coordinate unpadding back to original image pixels.
- ⚖️ **Side-by-Side Model Comparison:** Run both YOLO11s and D-FINE-S on the exact same uploaded image via `POST /api/detect/compare` with **independent per-model confidence sliders** and tree-count delta display.
- 🌱 **3-Seed Selector (`42`, `123`, `2026`):** Switch checkpoints across all three experiment seeds; changing seeds automatically loads each model's validation-locked F1-optimal confidence threshold.
- 🎨 **2-Class SVG Overlay & Breakdown:** Responsive original-resolution bounding boxes distinguishing `Fruit on Tree` (`#2f7d4a`) from `Fruit on Ground` (`#ed7a16`), paired with dedicated count cards and total counts.
- 🌐 **Bilingual Interface (`EN` / `ID`):** Instant language switcher in the top header covering the entire Inference Lab and Research Benchmark views.
- 📊 **Built-in Research Benchmark Tab:** Interactive explorer presenting the verified 3-seed Mean ± SD comparison, per-seed consistency table, 4-condition robustness breakdown (density, COCO Small sub-scales, class separation, active-box illumination), Shapiro-Wilk + Wilcoxon signed-rank tests (`6/6` significant), and the 14/14 Fairness Audit checklist.

---

## 📸 Screenshots

### Inference Lab — Side-by-Side Model Comparison (`YOLO11s` vs `D-FINE-S`, Seed 42)

![CitDet Lab Inference Comparison](docs/screenshots/inference-compare.png)

### Research Benchmark — Verified 3-Seed Results & Metrics Table

![CitDet Lab Research Benchmark](docs/screenshots/research-benchmark.png)

---

## 📊 Verified 3-Seed Research Summary

Evaluated on the locked **91-image** test set (**39 independent trees**, **5,831 boxes**) across seeds `42`, `123`, and `2026`:

| Metric | YOLO11s (Mean ± SD) | D-FINE-S (Mean ± SD) | Delta (YOLO − D-FINE) |
| --- | --- | --- | --- |
| **mAP@50** | **0.8224 ± 0.0014** | 0.7360 ± 0.0007 | `+0.0863` (+8.63 pp) |
| **mAP@50:95** | **0.4963 ± 0.0044** | 0.3993 ± 0.0015 | `+0.0969` |
| **AP@50 Fruit on Tree** | **0.8358 ± 0.0029** | 0.7476 ± 0.0009 | `+0.0881` |
| **AP@50 Fruit on Ground** | **0.8090 ± 0.0055** | 0.7244 ± 0.0013 | `+0.0846` |
| **F1-score** | **0.7888 ± 0.0024** | 0.7257 ± 0.0012 | `+0.0631` |
| **Fruit on Tree MAE** *(lower is better)* | **4.201 ± 0.247** | 5.158 ± 0.170 | `-0.956` *(Wilcoxon p = 0.0011)* |
| **Fruit on Tree RMSE** *(lower is better)* | **6.543 ± 0.588** | 8.266 ± 0.504 | `-1.723` |
| **Parameters** | **9,413,574** | 10,177,431 | `-763,857` |
| **Inference-Only FP32 Size** | **37.71 MB** | 41.10 MB | `-3.39 MB` |
| **Inference Speed (NVIDIA L4 FP32)** | **89.73 FPS** (11.15 ms) | 46.57 FPS (21.50 ms) | `1.93×` faster |

### Validation-Locked Default Confidence Thresholds by Seed

| Seed | YOLO11s Default Conf | D-FINE-S Default Conf | Notes |
| --- | --- | --- | --- |
| **Seed 42** *(Default)* | `0.35` | `0.50` | Highest `mAP@50` for both models (`0.8237` / `0.7365`) |
| **Seed 123** | `0.30` | `0.50` | Lowest `Fruit on Tree MAE` for both models (`3.989` / `5.033`) |
| **Seed 2026** | `0.35` | `0.55` | Highest YOLO11s `mAP@50:95` (`0.4997`) |

---

## 🏗️ Architecture & Project Structure

```text
Image upload (JPEG / PNG)
   └─▶ React 19 + TypeScript (EN/ID UI)
         └─▶ multipart/form-data (+ seed + per-model confidence)
               └─▶ FastAPI validation (MIME, size ≤ 15 MB, EXIF → RGB)
                     ├─▶ YOLO11s adapter (Ultralytics, imgsz=640, max_det=300)
                     └─▶ D-FINE-S adapter (LANCZOS 640×640 letterbox → PyTorch DFINE → unpad)
                           └─▶ JSON (detections in original pixels + counts + latency)
                                 └─▶ 2-class SVG overlay & comparison dashboard
```

```text
citrus-detection-counting-web/
├── backend/
│   ├── app/
│   │   ├── api/routes/
│   │   │   ├── detection.py         # /api/detect/{yolo,dfine,compare} + upload checks
│   │   │   ├── health.py            # /api/health
│   │   │   └── models.py            # /api/models (per-seed readiness & default conf)
│   │   ├── schemas/
│   │   │   ├── detection.py         # 2-class DetectionResponse & ComparisonResponse
│   │   │   └── health.py
│   │   ├── services/
│   │   │   ├── dfine_arch/          # Vendored Peterande/D-FINE PyTorch inference modules
│   │   │   ├── common.py            # CitDet class names, LANCZOS letterbox, unpadding
│   │   │   ├── dfine_detector.py    # Thread-safe lazy loader & inference for D-FINE-S
│   │   │   └── yolo_detector.py     # Thread-safe lazy loader & schema check for YOLO11s
│   │   ├── config.py                # Settings & validation-locked seed thresholds
│   │   └── main.py                  # FastAPI app & CORS configuration
│   ├── models/                      # Local gitignored checkpoints (yolo11s & dfine_s)
│   ├── tests/                       # 45 pytest unit & API tests
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DetectionViewer.tsx  # 2-class responsive SVG bounding box renderer
│   │   │   ├── ImageUpload.tsx      # Drag-and-drop & file validation
│   │   │   ├── ModelSelector.tsx    # Model radio cards + 3-seed selector
│   │   │   ├── ResearchBenchmark.tsx# 3-seed, 4-condition, Wilcoxon & 14/14 Audit view
│   │   │   └── ResultsPanel.tsx     # Single-model & side-by-side comparison panels
│   │   ├── data/researchData.ts     # Verified CitDet thesis tables
│   │   ├── i18n/translations.ts     # EN / ID translations
│   │   ├── services/api.ts          # Multipart API client
│   │   ├── types/detection.ts       # Shared TypeScript contracts
│   │   └── App.tsx
│   ├── .env.example
│   └── package.json
├── docs/
│   └── screenshots/                 # Web UI screenshots embedded in README
├── LICENSE
└── README.md
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 8, TypeScript 6, Tailwind CSS 3, Lucide Icons
- **Backend:** Python 3.12, FastAPI 0.116, Uvicorn, Pydantic Settings, Pillow, PyTorch, Torchvision, Ultralytics (`8.3.195`)
- **Testing & Tooling:** Pytest, FastAPI `TestClient`, ESLint, `tsc`

---

## 🚀 Local Installation & Setup

### Prerequisites

- **Python** `3.11+` (`3.12` recommended)
- **Node.js** `20+`

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

<details>
<summary>macOS / Linux / uv alternative commands</summary>

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Or with [`uv`](https://docs.astral.sh/uv/):

```bash
cd backend
uv venv .venv --python 3.12
uv pip install --python .venv/Scripts/python.exe -r requirements.txt PyYAML
```

</details>

### 2. Local Model Weights (Gitignored)

Place the 3-seed checkpoints inside `backend/models/` (all `*.pt` and `*.pth` files are gitignored):

```text
backend/models/
├── yolo11s/
│   ├── yolo11s_seed42.pt
│   ├── yolo11s_seed123.pt
│   └── yolo11s_seed2026.pt
└── dfine_s/
    ├── dfine_s_seed42_inference_only_fp32.pt
    ├── dfine_s_seed123_inference_only_fp32.pt
    └── dfine_s_seed2026_inference_only_fp32.pt
```

### 3. Environment Variables (`backend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `DEFAULT_SEED` | `42` | Initial seed selected by `GET /api/models` (`42`, `123`, or `2026`) |
| `YOLO_MODEL_DIR` | `models/yolo11s` | Directory containing `yolo11s_seed{seed}.pt` |
| `YOLO_DEFAULT_CONFIDENCE` | `0.35` | Fallback confidence threshold (`0.05–0.90`) |
| `YOLO_MAX_DET` | `300` | Maximum detections per image (matches protocol `maxDet=300`) |
| `DFINE_MODEL_DIR` | `models/dfine_s` | Directory containing `dfine_s_seed{seed}_inference_only_fp32.pt` |
| `DFINE_DEFAULT_CONFIDENCE` | `0.50` | Fallback confidence threshold (`0.05–0.90`) |
| `DFINE_MAX_DET` | `300` | Maximum top queries/detections per image |
| `FRONTEND_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed CORS origins |

Start the API server from `backend/`:

```bash
uvicorn app.main:app --reload
```

Interactive OpenAPI docs are available at `http://127.0.0.1:8000/docs`.

### 4. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173` (configured via `VITE_API_BASE_URL=http://127.0.0.1:8000`).

---

## 🔌 API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/models` | Per-seed availability (`42`, `123`, `2026`) & val-locked default confidence |
| `POST` | `/api/detect/yolo` | Run YOLO11s (`file`, optional `confidence`, optional `seed`) |
| `POST` | `/api/detect/dfine` | Run D-FINE-S (`file`, optional `confidence`, optional `seed`) |
| `POST` | `/api/detect/compare` | Run both models on one image (`file`, optional `yolo_confidence`, `dfine_confidence`, `seed`) |

<details>
<summary>Example JSON Response — Single Model (<code>POST /api/detect/dfine</code>)</summary>

```json
{
  "model": "D-FINE-S",
  "seed": 42,
  "image_width": 2448,
  "image_height": 3264,
  "confidence_threshold": 0.5,
  "detections": [
    {
      "class_id": 1,
      "class_name": "Fruit on Tree",
      "confidence": 0.9142,
      "bbox": { "x1": 412.5, "y1": 620.1, "x2": 518.4, "y2": 731.8 }
    },
    {
      "class_id": 0,
      "class_name": "Fruit on Ground",
      "confidence": 0.8421,
      "bbox": { "x1": 902.0, "y1": 2710.4, "x2": 994.2, "y2": 2811.0 }
    }
  ],
  "counts": {
    "fruit_on_tree": 1,
    "fruit_on_ground": 1,
    "total": 2
  },
  "inference_time_ms": 48.32
}
```

</details>

<details>
<summary>Example JSON Response — Comparison (<code>POST /api/detect/compare</code>)</summary>

```json
{
  "seed": 42,
  "yolo11s": { "...": "DetectionResponse for YOLO11s" },
  "dfine_s": { "...": "DetectionResponse for D-FINE-S" }
}
```

</details>

### Error Status Codes

All API errors return `{ "detail": "..." }`:

- `400` — Empty image upload
- `413` — File exceeds 15 MB or 50,000,000 pixels
- `415` — Unsupported `Content-Type` (only `image/jpeg` and `image/png`)
- `422` — Corrupt/disguised image, invalid confidence (`0.05–0.90`), or unsupported seed (`42`, `123`, `2026`)
- `503` — Model checkpoint unavailable or incompatible schema
- `500` — Unexpected inference runtime failure

---

## 🧪 Validation & Testing

Run the backend test suite (45 tests covering endpoints, schemas, seed selection, LANCZOS letterbox unpadding, EXIF normalization, and security/size guards without requiring checkpoint files):

```bash
cd backend
python -m pytest -v
```

Run frontend typecheck, lint, and production build:

```bash
cd frontend
npm run typecheck
npm run lint
npm run build
```

*(Note for Windows PowerShell users with restricted script execution policy: use `npm.cmd run ...` instead of `npm run ...`.)*

---

## ⚠️ Research Disclaimer

Detection counts displayed in the **Inference Lab** are live model predictions on uploaded images. Official thesis metrics (`mAP`, `MAE`, `RMSE`, `FPS`, and Wilcoxon significance tests) are produced exclusively by the controlled 3-seed evaluation pipeline on the locked 91-image CitDet test set.

---

## 📄 License

Released under the [MIT License](LICENSE).
