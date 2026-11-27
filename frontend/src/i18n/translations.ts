import type { Lang } from "../types/detection";

export const TRANSLATIONS: Record<
  Lang,
  {
    nav: { lab: string; research: string };
    status: { ready: string; partial: string; unavailable: string };
    hero: {
      eyebrow: string;
      titlePrefix: string;
      titleAccent: string;
      subtitle: string;
      meta: string;
    };
    upload: {
      eyebrow: string;
      title: string;
      copy: string;
      dragPrompt: string;
      limits: string;
      browse: string;
      replace: string;
      invalidType: string;
      tooLarge: string;
    };
    settings: {
      eyebrow: string;
      title: string;
      modelLegend: string;
      seedLegend: string;
      seedHint: string;
      singleDetail: string;
      compareDetail: string;
      available: string;
      unavailable: string;
      confidenceLabel: string;
      yoloConfidenceLabel: string;
      dfineConfidenceLabel: string;
      thresholdNote: string;
      detectButton: string;
      compareButton: string;
      detectingButton: string;
      unexpectedError: string;
    };
    results: {
      eyebrow: string;
      title: string;
      compareTitle: string;
      awaiting: string;
      processing: string;
      complete: string;
      originalImage: string;
      detectionResult: string;
      runningInference: string;
      placeholderOutput: string;
      noImage: string;
      countsHeading: string;
      fruitOnTree: string;
      primaryTarget: string;
      fruitOnGround: string;
      totalDetected: string;
      inferenceTime: string;
      modelLabel: string;
      seedLabel: string;
      confidenceLabel: string;
      noDetections: string;
      compareBanner: string;
      deltaLabel: string;
      showLabels: string;
    };
    disclaimer: {
      eyebrow: string;
      title: string;
      body: string;
    };
    footer: {
      left: string;
      right: string;
    };
    research: {
      eyebrow: string;
      title: string;
      subtitle: string;
      subtabs: {
        overview: string;
        conditions: string;
        stats: string;
      };
      kpis: {
        map50: string;
        mae: string;
        fps: string;
        leakage: string;
      };
      mainTableTitle: string;
      mainTableDesc: string;
      perSeedTitle: string;
      perSeedDesc: string;
      conditionsTitle: string;
      conditionsDesc: string;
      conditionTabs: {
        density: string;
        scale: string;
        classes: string;
        illumination: string;
      };
      statsTitle: string;
      statsDesc: string;
      fairnessTitle: string;
      fairnessDesc: string;
      fairnessBadge: string;
    };
  }
> = {
  en: {
    nav: { lab: "Inference Lab", research: "Research Benchmark" },
    status: { ready: "Models ready", partial: "Partial ready", unavailable: "Models unavailable" },
    hero: {
      eyebrow: "Undergraduate Thesis · Informatics Engineering · ITB Asia Malang (2026)",
      titlePrefix: "Citrus Detection ",
      titleAccent: "Counting in Natural Orchards",
      subtitle: "YOLO11s × D-FINE-S Multi-Seed Comparison (CitDet Raw Plant-Level Protocol)",
      meta: "Dataset: CitDet (579 images · 42,653 boxes · 269 trees · 0% leakage) · Classes: Fruit on Tree (Primary Counting) & Fruit on Ground",
    },
    upload: {
      eyebrow: "Input 01",
      title: "Upload Orchard Image",
      copy: "Select a JPEG or PNG citrus orchard image for detection and counting.",
      dragPrompt: "Drag and drop an image here",
      limits: "JPG, JPEG, or PNG · max 15 MB",
      browse: "Browse file",
      replace: "Replace",
      invalidType: "Choose a JPG, JPEG, or PNG image.",
      tooLarge: "Image must be 15 MB or smaller.",
    },
    settings: {
      eyebrow: "Configuration 02",
      title: "Model, Seed & Threshold",
      modelLegend: "Model",
      seedLegend: "Experiment Seed",
      seedHint: "Switching seed updates each model to its validation-locked threshold.",
      singleDetail: "Single model",
      compareDetail: "Side by side",
      available: "Available",
      unavailable: "Unavailable",
      confidenceLabel: "Confidence Threshold",
      yoloConfidenceLabel: "YOLO11s Confidence Threshold",
      dfineConfidenceLabel: "D-FINE-S Confidence Threshold",
      thresholdNote: "Pre-filled from validation-set F1 optimization. Adjust freely for interactive exploration.",
      detectButton: "Detect Citrus",
      compareButton: "Compare Models",
      detectingButton: "Running inference…",
      unexpectedError: "Detection failed unexpectedly. Please try again.",
    },
    results: {
      eyebrow: "Output 03",
      title: "Detection Result",
      compareTitle: "Side-by-Side Comparison",
      awaiting: "Awaiting detection",
      processing: "Processing",
      complete: "Complete",
      originalImage: "Original Image",
      detectionResult: "Detection Result",
      runningInference: "Running model inference…",
      placeholderOutput: "Results will appear here",
      noImage: "No image selected",
      countsHeading: "Estimated Fruit Counts",
      fruitOnTree: "Fruit on Tree",
      primaryTarget: "Primary count target",
      fruitOnGround: "Fruit on Ground",
      totalDetected: "Total Detected",
      inferenceTime: "Inference Time",
      modelLabel: "Model",
      seedLabel: "Seed",
      confidenceLabel: "Threshold",
      noDetections: "No citrus fruit was detected above the selected confidence threshold.",
      compareBanner: "Both models ran on the exact same uploaded image using their respective thresholds. Single-image outputs do not determine an overall benchmark winner.",
      deltaLabel: "Tree Count Delta (YOLO11s − D-FINE-S)",
      showLabels: "Show box labels",
    },
    disclaimer: {
      eyebrow: "Research Protocol",
      title: "Controlled Evaluation vs. Live Demo",
      body: "Counts displayed in the Inference Lab are live model predictions on uploaded images. Official thesis metrics (mAP, MAE, RMSE, FPS, and Wilcoxon tests) were measured on the locked 91-image CitDet test set (39 independent plants) across seeds 42, 123, and 2026.",
    },
    footer: {
      left: "CitDet Lab — Fredi Irawan (NIM 23201276) · Informatics Engineering, ITB Asia Malang",
      right: "Advisor: Dr. Puji Subekti, S.Si., M.Si. · 0% Plant-Level Leakage · 14/14 Fairness Audit",
    },
    research: {
      eyebrow: "Verified 3-Seed Results",
      title: "CitDet Research Benchmark (YOLO11s vs. D-FINE-S)",
      subtitle: "Extracted from the controlled 3-seed evaluation (seeds 42, 123, 2026) on 91 test images (39 independent citrus trees, 5,831 ground-truth boxes).",
      subtabs: {
        overview: "Main Metrics & Per-Seed",
        conditions: "4 Orchard Conditions",
        stats: "Wilcoxon Tests & 14/14 Audit",
      },
      kpis: {
        map50: "mAP@50 (3-Seed Mean)",
        mae: "Fruit on Tree MAE",
        fps: "Inference Speed (L4 FP32)",
        leakage: "Plant-Level Data Leakage",
      },
      mainTableTitle: "Core Detection, Counting & Efficiency Metrics (3-Seed Mean ± SD)",
      mainTableDesc: "Unified pycocotools 2.0.10 evaluation at 640×640 letterbox, maxDet=300, IoU=0.50.",
      perSeedTitle: "Per-Seed Consistency Breakdown (Seeds 42, 123, 2026)",
      perSeedDesc: "Demonstrates tight cross-seed stability across all 6 training runs.",
      conditionsTitle: "Robustness Across 4 Natural Orchard Conditions",
      conditionsDesc: "Objective stratification by fruit density, COCO Small sub-scales, class separation, and active-box illumination.",
      conditionTabs: {
        density: "1. Fruit Density",
        scale: "2. Object Sub-Scale",
        classes: "3. Class Separation",
        illumination: "4. Illumination",
      },
      statsTitle: "Paired Statistical Significance Tests (6/6 Scenarios Significant, p < 0.05)",
      statsDesc: "Shapiro-Wilk normality tests rejected normality (p < 0.05), so two-sided Wilcoxon Signed-Rank tests with Rank-Biserial r and 95% Bootstrap CI were applied.",
      fairnessTitle: "Experimental Fairness Audit — 14 / 14 PASS",
      fairnessDesc: "Verifies identical dataset, split, batch size (16), seeds, GPU hardware, and evaluator across both paradigms.",
      fairnessBadge: "14/14 VERIFIED PASS",
    },
  },
  id: {
    nav: { lab: "Lab Inferensi", research: "Benchmark Riset" },
    status: { ready: "Model siap", partial: "Sebagian siap", unavailable: "Model tidak tersedia" },
    hero: {
      eyebrow: "Skripsi Teknik Informatika · ITB Asia Malang (2026)",
      titlePrefix: "Deteksi ",
      titleAccent: "Penghitungan Buah Jeruk di Kebun Alami",
      subtitle: "Komparasi Multi-Seed YOLO11s × D-FINE-S (Protokol CitDet Raw Plant-Level)",
      meta: "Dataset: CitDet (579 citra · 42.653 kotak · 269 pohon · 0% leakage) · Kelas: Fruit on Tree (Target Utama) & Fruit on Ground",
    },
    upload: {
      eyebrow: "Input 01",
      title: "Unggah Citra Kebun Jeruk",
      copy: "Pilih citra kebun jeruk berformat JPEG atau PNG untuk dideteksi dan dihitung.",
      dragPrompt: "Tarik dan letakkan citra di sini",
      limits: "JPG, JPEG, atau PNG · maks 15 MB",
      browse: "Pilih file",
      replace: "Ganti",
      invalidType: "Pilih gambar berformat JPG, JPEG, atau PNG.",
      tooLarge: "Ukuran gambar maksimal 15 MB.",
    },
    settings: {
      eyebrow: "Konfigurasi 02",
      title: "Model, Seed & Threshold",
      modelLegend: "Model",
      seedLegend: "Seed Eksperimen",
      seedHint: "Mengubah seed otomatis memperbarui threshold ke nilai optimal hasil validasi.",
      singleDetail: "Model tunggal",
      compareDetail: "Berdampingan",
      available: "Tersedia",
      unavailable: "Tidak tersedia",
      confidenceLabel: "Confidence Threshold",
      yoloConfidenceLabel: "Threshold YOLO11s",
      dfineConfidenceLabel: "Threshold D-FINE-S",
      thresholdNote: "Nilai awal dikunci dari optimasi F1 pada set validasi. Dapat digeser bebas untuk eksplorasi demo.",
      detectButton: "Deteksi Jeruk",
      compareButton: "Bandingkan Model",
      detectingButton: "Menjalankan inferensi…",
      unexpectedError: "Deteksi gagal secara tak terduga. Silakan coba lagi.",
    },
    results: {
      eyebrow: "Output 03",
      title: "Hasil Deteksi",
      compareTitle: "Perbandingan Berdampingan",
      awaiting: "Menunggu deteksi",
      processing: "Memproses",
      complete: "Selesai",
      originalImage: "Citra Asli",
      detectionResult: "Hasil Deteksi",
      runningInference: "Menjalankan inferensi model…",
      placeholderOutput: "Hasil akan muncul di sini",
      noImage: "Belum ada citra",
      countsHeading: "Estimasi Jumlah Buah",
      fruitOnTree: "Fruit on Tree",
      primaryTarget: "Target hitung utama",
      fruitOnGround: "Fruit on Ground",
      totalDetected: "Total Terdeteksi",
      inferenceTime: "Waktu Inferensi",
      modelLabel: "Model",
      seedLabel: "Seed",
      confidenceLabel: "Threshold",
      noDetections: "Tidak ada buah jeruk terdeteksi di atas ambang confidence yang dipilih.",
      compareBanner: "Kedua model memproses citra unggahan yang sama persis dengan threshold masing-masing. Hasil satu citra tidak menentukan pemenang benchmark resmi.",
      deltaLabel: "Selisih Hitung Pohon (YOLO11s − D-FINE-S)",
      showLabels: "Tampilkan label kotak",
    },
    disclaimer: {
      eyebrow: "Protokol Riset",
      title: "Evaluasi Terkontrol vs. Demo Langsung",
      body: "Jumlah yang tampil di Lab Inferensi adalah prediksi model pada citra unggahan. Metrik resmi skripsi (mAP, MAE, RMSE, FPS, dan uji Wilcoxon) diukur pada 91 citra uji CitDet terkunci (39 pohon independen) di 3 seed: 42, 123, dan 2026.",
    },
    footer: {
      left: "CitDet Lab — Fredi Irawan (NIM 23201276) · Teknik Informatika ITB Asia Malang",
      right: "Pembimbing: Dr. Puji Subekti, S.Si., M.Si. · 0% Plant-Level Leakage · Audit Keadilan 14/14",
    },
    research: {
      eyebrow: "Hasil Terverifikasi 3-Seed",
      title: "Benchmark Riset CitDet (YOLO11s vs. D-FINE-S)",
      subtitle: "Diekstrak langsung dari evaluasi terkontrol 3-seed (seed 42, 123, 2026) pada 91 citra uji (39 pohon independen, 5.831 ground-truth box).",
      subtabs: {
        overview: "Metrik Utama & Per-Seed",
        conditions: "4 Kondisi Kebun Alami",
        stats: "Uji Wilcoxon & Audit 14/14",
      },
      kpis: {
        map50: "mAP@50 (Rata-rata 3 Seed)",
        mae: "MAE Buah di Pohon",
        fps: "Kecepatan Inferensi (L4 FP32)",
        leakage: "Kebocoran Data Tingkat Pohon",
      },
      mainTableTitle: "Metrik Inti Deteksi, Penghitungan & Efisiensi (Mean ± SD 3 Seed)",
      mainTableDesc: "Evaluasi terpadu pycocotools 2.0.10 pada letterbox 640×640, maxDet=300, IoU=0.50.",
      perSeedTitle: "Konsistensi Lintas Seed (Seed 42, 123, 2026)",
      perSeedDesc: "Menunjukkan stabilitas antar-seed pada seluruh 6 sesi pelatihan.",
      conditionsTitle: "Ketangguhan pada 4 Kondisi Objektif Kebun Alami",
      conditionsDesc: "Stratifikasi objektif berdasarkan kepadatan buah, sub-skala COCO Small, pemisahan kelas, dan iluminasi active-box.",
      conditionTabs: {
        density: "1. Kepadatan Buah",
        scale: "2. Sub-Skala Ukuran",
        classes: "3. Pemisahan Kelas",
        illumination: "4. Iluminasi",
      },
      statsTitle: "Uji Signifikansi Statistik Berpasangan (6/6 Skenario Signifikan, p < 0,05)",
      statsDesc: "Uji normalitas Shapiro-Wilk menolak asumsi normal (p < 0,05), sehingga digunakan Wilcoxon Signed-Rank Test dua sisi beserta Rank-Biserial r dan 95% Bootstrap CI.",
      fairnessTitle: "Audit Keadilan Eksperimental — 14 / 14 PASS",
      fairnessDesc: "Membuktikan dataset, split, batch size (16), seed, hardware GPU, dan evaluator identik di kedua paradigma.",
      fairnessBadge: "14/14 VERIFIED PASS",
    },
  },
};
