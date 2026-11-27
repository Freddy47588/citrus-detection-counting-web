export interface MainMetricRow {
  metric: string;
  yolo: string;
  dfine: string;
  delta: string;
  winner: "yolo" | "dfine";
}

export interface PerSeedRow {
  model: "YOLO11s" | "D-FINE-S";
  seed: 42 | 123 | 2026;
  bestEpoch: string;
  conf: string;
  mAP50: string;
  mAP5095: string;
  precision: string;
  recall: string;
  f1: string;
  mae: string;
  rmse: string;
  fps: string;
}

export interface ConditionRow {
  group: string;
  model: "YOLO11s" | "D-FINE-S";
  sample: string;
  primaryMetric: string;
  secondaryMetric: string;
  countingMetric: string;
}

export interface StatTestRow {
  scenario: string;
  n: number;
  yoloMean: string;
  dfineMean: string;
  meanDiff: string;
  ci95: string;
  wilcoxonP: string;
  rankBiserial: string;
  significant: boolean;
}

export const MAIN_METRICS: MainMetricRow[] = [
  { metric: "mAP@50", yolo: "0.8224 ± 0.0014", dfine: "0.7360 ± 0.0007", delta: "+0.0863", winner: "yolo" },
  { metric: "mAP@75", yolo: "0.5347 ± 0.0041", dfine: "0.3912 ± 0.0022", delta: "+0.1435", winner: "yolo" },
  { metric: "mAP@50:95", yolo: "0.4963 ± 0.0044", dfine: "0.3993 ± 0.0015", delta: "+0.0969", winner: "yolo" },
  { metric: "AP@50 Fruit on Tree", yolo: "0.8358 ± 0.0029", dfine: "0.7476 ± 0.0009", delta: "+0.0881", winner: "yolo" },
  { metric: "AP@50 Fruit on Ground", yolo: "0.8090 ± 0.0055", dfine: "0.7244 ± 0.0013", delta: "+0.0846", winner: "yolo" },
  { metric: "Precision", yolo: "0.8323 ± 0.0161", dfine: "0.7914 ± 0.0207", delta: "+0.0410", winner: "yolo" },
  { metric: "Recall", yolo: "0.7498 ± 0.0093", dfine: "0.6706 ± 0.0129", delta: "+0.0793", winner: "yolo" },
  { metric: "F1-score", yolo: "0.7888 ± 0.0024", dfine: "0.7257 ± 0.0012", delta: "+0.0631", winner: "yolo" },
  { metric: "Fruit on Tree MAE (lower is better)", yolo: "4.201 ± 0.247", dfine: "5.158 ± 0.170", delta: "-0.956", winner: "yolo" },
  { metric: "Fruit on Tree RMSE (lower is better)", yolo: "6.543 ± 0.588", dfine: "8.266 ± 0.504", delta: "-1.723", winner: "yolo" },
  { metric: "Fruit on Tree Bias", yolo: "-1.615 ± 1.301", dfine: "-3.150 ± 0.635", delta: "+1.535", winner: "yolo" },
  { metric: "Exact Match Rate", yolo: "14.29% ± 2.20%", dfine: "9.16% ± 1.27%", delta: "+5.13 pp", winner: "yolo" },
  { metric: "Per-Tree MAE (lower is better)", yolo: "7.564 ± 1.029", dfine: "10.427 ± 0.462", delta: "-2.863", winner: "yolo" },
  { metric: "Parameters", yolo: "9,413,574", dfine: "10,177,431", delta: "-763,857", winner: "yolo" },
  { metric: "Inference-Only FP32 Size (MB)", yolo: "37.71 MB", dfine: "41.10 MB", delta: "-3.39 MB", winner: "yolo" },
  { metric: "Mean Latency (ms/image)", yolo: "11.15 ± 0.37", dfine: "21.50 ± 0.84", delta: "-10.34 ms", winner: "yolo" },
  { metric: "FPS (NVIDIA L4 FP32)", yolo: "89.73 ± 3.03", dfine: "46.57 ± 1.79", delta: "+43.16 FPS", winner: "yolo" },
];

export const PER_SEED_METRICS: PerSeedRow[] = [
  { model: "YOLO11s", seed: 42, bestEpoch: "88 / 100", conf: "0.35", mAP50: "0.8237", mAP5095: "0.4912", precision: "0.8365", recall: "0.7493", f1: "0.7905", mae: "4.143", rmse: "6.665", fps: "93.18" },
  { model: "YOLO11s", seed: 123, bestEpoch: "93 / 100", conf: "0.30", mAP50: "0.8208", mAP5095: "0.4978", precision: "0.8146", recall: "0.7594", f1: "0.7860", mae: "3.989", rmse: "5.903", fps: "87.50" },
  { model: "YOLO11s", seed: 2026, bestEpoch: "83 / 100", conf: "0.35", mAP50: "0.8226", mAP5095: "0.4997", precision: "0.8459", recall: "0.7409", f1: "0.7899", mae: "4.473", rmse: "7.059", fps: "88.51" },
  { model: "D-FINE-S", seed: 42, bestEpoch: "200 / 220", conf: "0.50", mAP50: "0.7365", mAP5095: "0.4011", precision: "0.7782", recall: "0.6800", f1: "0.7258", mae: "5.088", rmse: "7.854", fps: "47.72" },
  { model: "D-FINE-S", seed: 123, bestEpoch: "199 / 220", conf: "0.50", mAP50: "0.7352", mAP5095: "0.3988", precision: "0.7807", recall: "0.6759", f1: "0.7245", mae: "5.033", rmse: "8.116", fps: "44.51" },
  { model: "D-FINE-S", seed: 2026, bestEpoch: "197 / 220", conf: "0.55", mAP50: "0.7363", mAP5095: "0.3982", precision: "0.8152", recall: "0.6558", f1: "0.7269", mae: "5.352", rmse: "8.827", fps: "47.47" },
];

export const CONDITIONS_DATA: Record<"density" | "scale" | "classes" | "illumination", ConditionRow[]> = {
  density: [
    { group: "Low (<= 13)", model: "YOLO11s", sample: "31 imgs · 180 GT", primaryMetric: "mAP@50: 0.8244", secondaryMetric: "F1: 0.7732", countingMetric: "MAE: 1.495" },
    { group: "Low (<= 13)", model: "D-FINE-S", sample: "31 imgs · 180 GT", primaryMetric: "mAP@50: 0.7525", secondaryMetric: "F1: 0.7128", countingMetric: "MAE: 1.452" },
    { group: "Medium (14–33)", model: "YOLO11s", sample: "30 imgs · 670 GT", primaryMetric: "mAP@50: 0.8204", secondaryMetric: "F1: 0.7763", countingMetric: "MAE: 3.522" },
    { group: "Medium (14–33)", model: "D-FINE-S", sample: "30 imgs · 670 GT", primaryMetric: "mAP@50: 0.7393", secondaryMetric: "F1: 0.7186", countingMetric: "MAE: 5.389" },
    { group: "High (> 33)", model: "YOLO11s", sample: "30 imgs · 1,723 GT", primaryMetric: "mAP@50: 0.8276", secondaryMetric: "F1: 0.8004", countingMetric: "MAE: 7.678" },
    { group: "High (> 33)", model: "D-FINE-S", sample: "30 imgs · 1,723 GT", primaryMetric: "mAP@50: 0.7336", secondaryMetric: "F1: 0.7335", countingMetric: "MAE: 8.756" },
  ],
  scale: [
    { group: "Tiny (< 64 px²)", model: "YOLO11s", sample: "1,851 boxes (31.7%)", primaryMetric: "AP@50: 0.6390", secondaryMetric: "AP@50:95: 0.3468", countingMetric: "+11.18 pp vs D-FINE-S" },
    { group: "Tiny (< 64 px²)", model: "D-FINE-S", sample: "1,851 boxes (31.7%)", primaryMetric: "AP@50: 0.5272", secondaryMetric: "AP@50:95: 0.2445", countingMetric: "Baseline" },
    { group: "Very Small (64–144 px²)", model: "YOLO11s", sample: "2,671 boxes (45.8%)", primaryMetric: "AP@50: 0.8627", secondaryMetric: "AP@50:95: 0.5446", countingMetric: "+8.27 pp vs D-FINE-S" },
    { group: "Very Small (64–144 px²)", model: "D-FINE-S", sample: "2,671 boxes (45.8%)", primaryMetric: "AP@50: 0.7800", secondaryMetric: "AP@50:95: 0.4369", countingMetric: "Baseline" },
    { group: "Moderate Small (144–256 px²)", model: "YOLO11s", sample: "849 boxes (14.6%)", primaryMetric: "AP@50: 0.8809", secondaryMetric: "AP@50:95: 0.5558", countingMetric: "+3.93 pp vs D-FINE-S" },
    { group: "Moderate Small (144–256 px²)", model: "D-FINE-S", sample: "849 boxes (14.6%)", primaryMetric: "AP@50: 0.8416", secondaryMetric: "AP@50:95: 0.4960", countingMetric: "Baseline" },
    { group: "Upper Small & Medium (≥ 256 px²)", model: "YOLO11s", sample: "460 boxes (7.9%)", primaryMetric: "AP@50: 0.9030", secondaryMetric: "AP@50:95: 0.5565", countingMetric: "+3.78 pp vs D-FINE-S" },
    { group: "Upper Small & Medium (≥ 256 px²)", model: "D-FINE-S", sample: "460 boxes (7.9%)", primaryMetric: "AP@50: 0.8652", secondaryMetric: "AP@50:95: 0.5236", countingMetric: "Baseline" },
  ],
  classes: [
    { group: "Fruit on Tree", model: "YOLO11s", sample: "2,573 test boxes", primaryMetric: "AP@50: 0.8358", secondaryMetric: "P 0.8308 / R 0.7826", countingMetric: "F1: 0.8057" },
    { group: "Fruit on Tree", model: "D-FINE-S", sample: "2,573 test boxes", primaryMetric: "AP@50: 0.7476", secondaryMetric: "P 0.7872 / R 0.6993", countingMetric: "F1: 0.7406" },
    { group: "Fruit on Ground", model: "YOLO11s", sample: "3,258 test boxes", primaryMetric: "AP@50: 0.8090", secondaryMetric: "P 0.8338 / R 0.7240", countingMetric: "F1: 0.7750" },
    { group: "Fruit on Ground", model: "D-FINE-S", sample: "3,258 test boxes", primaryMetric: "AP@50: 0.7244", secondaryMetric: "P 0.7952 / R 0.6478", countingMetric: "F1: 0.7135" },
  ],
  illumination: [
    { group: "Shaded / Dark (< 122.3)", model: "YOLO11s", sample: "45 imgs · 1,090 GT", primaryMetric: "mAP@50: 0.8347", secondaryMetric: "F1: 0.7949", countingMetric: "MAE: 3.422" },
    { group: "Shaded / Dark (< 122.3)", model: "D-FINE-S", sample: "45 imgs · 1,090 GT", primaryMetric: "mAP@50: 0.7551", secondaryMetric: "F1: 0.7325", countingMetric: "MAE: 3.644" },
    { group: "Bright / Sunlit (≥ 122.3)", model: "YOLO11s", sample: "46 imgs · 1,483 GT", primaryMetric: "mAP@50: 0.8148", secondaryMetric: "F1: 0.7832", countingMetric: "MAE: 4.964" },
    { group: "Bright / Sunlit (≥ 122.3)", model: "D-FINE-S", sample: "46 imgs · 1,483 GT", primaryMetric: "mAP@50: 0.7217", secondaryMetric: "F1: 0.7194", countingMetric: "MAE: 6.638" },
  ],
};

export const STATISTICAL_TESTS: StatTestRow[] = [
  { scenario: "Primary: Per-Image 3-Seed Mean Abs Error", n: 91, yoloMean: "4.201", dfineMean: "5.158", meanDiff: "-0.956", ci95: "[-1.714, -0.234]", wilcoxonP: "0.0011", rankBiserial: "-0.411", significant: true },
  { scenario: "Seed 42 (Per-Image)", n: 91, yoloMean: "4.143", dfineMean: "5.088", meanDiff: "-0.945", ci95: "[-1.693, -0.198]", wilcoxonP: "0.0054", rankBiserial: "-0.358", significant: true },
  { scenario: "Seed 123 (Per-Image)", n: 91, yoloMean: "3.989", dfineMean: "5.033", meanDiff: "-1.044", ci95: "[-2.066, -0.044]", wilcoxonP: "0.0458", rankBiserial: "-0.257", significant: true },
  { scenario: "Seed 2026 (Per-Image)", n: 91, yoloMean: "4.473", dfineMean: "5.352", meanDiff: "-0.879", ci95: "[-1.736, -0.099]", wilcoxonP: "0.0218", rankBiserial: "-0.302", significant: true },
  { scenario: "Sensitivity A: Per-Tree Mean Image Abs Error", n: 39, yoloMean: "3.930", dfineMean: "4.712", meanDiff: "-0.782", ci95: "[-1.519, -0.046]", wilcoxonP: "0.0033", rankBiserial: "-0.540", significant: true },
  { scenario: "Sensitivity B: Per-Tree Aggregated Total Abs Error", n: 39, yoloMean: "7.085", dfineMean: "10.274", meanDiff: "-3.188", ci95: "[-5.786, -0.855]", wilcoxonP: "0.0126", rankBiserial: "-0.464", significant: true },
];

export const FAIRNESS_AUDIT: Array<{ check: string; mandatory: boolean; status: "PASS" }> = [
  { check: "0% Plant-Level Data Leakage across splits", mandatory: true, status: "PASS" },
  { check: "Identical Dataset Fingerprint across all 6 runs", mandatory: true, status: "PASS" },
  { check: "Identical Split Counts (402 / 86 / 91) across all 6 runs", mandatory: true, status: "PASS" },
  { check: "Identical Common Evaluator SHA256 across all 6 runs", mandatory: true, status: "PASS" },
  { check: "Identical Seeds Set [42, 123, 2026] for both models", mandatory: true, status: "PASS" },
  { check: "Matched Batch Size (batch=16)", mandatory: true, status: "PASS" },
  { check: "Identical Summary Schema across all 6 runs", mandatory: true, status: "PASS" },
  { check: "Test Set Strictly Isolated from Tuning & Checkpoint Selection", mandatory: true, status: "PASS" },
  { check: "Confidence Threshold Locked on Validation Only", mandatory: true, status: "PASS" },
  { check: "Identical maxDet=300 & IoU=0.50", mandatory: true, status: "PASS" },
  { check: "Inference-Only FP32 Weights Recorded for all 6 runs", mandatory: true, status: "PASS" },
  { check: "Identical Latency Timing Boundary (FP32, batch=1, 20 warmups)", mandatory: true, status: "PASS" },
  { check: "Same GPU Hardware across all 6 runs", mandatory: true, status: "PASS" },
  { check: "Target GPU is NVIDIA L4 (24 GB)", mandatory: false, status: "PASS" },
];
