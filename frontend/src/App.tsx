import { useEffect, useState } from "react";
import { Activity, BarChart3, CircleDot, GitCompareArrows, Globe, LoaderCircle, ScanLine } from "lucide-react";
import { ImageUpload } from "./components/ImageUpload";
import { ModelSelector } from "./components/ModelSelector";
import { ResearchBenchmark } from "./components/ResearchBenchmark";
import { ResultsPanel } from "./components/ResultsPanel";
import { TRANSLATIONS } from "./i18n/translations";
import { ApiError, compareModels, detectWithDfine, detectWithYolo, getModels } from "./services/api";
import type {
  ActiveTab,
  ComparisonResponse,
  DetectionResponse,
  Lang,
  ModelOption,
  ModelsResponse,
  RequestState,
  SeedId,
} from "./types/detection";

function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("lab");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [model, setModel] = useState<ModelOption>("yolo11s");
  const [seed, setSeed] = useState<SeedId>(42);
  const [yoloConfidence, setYoloConfidence] = useState(0.35);
  const [dfineConfidence, setDfineConfidence] = useState(0.50);
  const [models, setModels] = useState<ModelsResponse | null>(null);
  const [requestState, setRequestState] = useState<RequestState>("idle");
  const [result, setResult] = useState<DetectionResponse | null>(null);
  const [comparison, setComparison] = useState<ComparisonResponse | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  useEffect(() => {
    let active = true;
    getModels()
      .then((payload) => {
        if (!active) return;
        setModels(payload);
        setSeed(payload.default_seed);
        const seedStatus = payload.seeds?.[String(payload.default_seed)];
        setYoloConfidence(seedStatus?.yolo11s.default_confidence ?? payload.yolo11s.default_confidence);
        setDfineConfidence(seedStatus?.dfine_s.default_confidence ?? payload.dfine_s.default_confidence);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load model status.");
      });
    return () => { active = false; };
  }, []);

  const currentSeedStatus = models?.seeds?.[String(seed)];
  const yoloAvailable = currentSeedStatus?.yolo11s.available ?? models?.yolo11s.available ?? false;
  const dfineAvailable = currentSeedStatus?.dfine_s.available ?? models?.dfine_s.available ?? false;
  const availableSeeds = models?.available_seeds ?? [42, 123, 2026];
  const isLoading = requestState === "loading";

  const canDetect = Boolean(
    imageFile &&
      !isLoading &&
      ((model === "yolo11s" && yoloAvailable) ||
        (model === "dfine-s" && dfineAvailable) ||
        (model === "compare" && yoloAvailable && dfineAvailable)),
  );

  function clearOutputs() {
    setResult(null);
    setComparison(null);
    setRequestState("idle");
    setMessage(null);
  }

  function handleImageChange(file: File, url: string) {
    setImageFile(file);
    setImageUrl(url);
    clearOutputs();
  }

  function handleModelChange(value: ModelOption) {
    setModel(value);
    clearOutputs();
  }

  function handleSeedChange(nextSeed: SeedId) {
    setSeed(nextSeed);
    const seedInfo = models?.seeds?.[String(nextSeed)];
    if (seedInfo) {
      setYoloConfidence(seedInfo.yolo11s.default_confidence);
      setDfineConfidence(seedInfo.dfine_s.default_confidence);
    }
    clearOutputs();
  }

  async function handleDetect() {
    if (!imageFile || !canDetect) return;
    setRequestState("loading");
    setResult(null);
    setComparison(null);
    setMessage(null);

    try {
      if (model === "compare") {
        const payload = await compareModels(imageFile, yoloConfidence, dfineConfidence, seed);
        setComparison(payload);
      } else if (model === "dfine-s") {
        const payload = await detectWithDfine(imageFile, dfineConfidence, seed);
        setResult(payload);
      } else {
        const payload = await detectWithYolo(imageFile, yoloConfidence, seed);
        setResult(payload);
      }
      setRequestState("success");
    } catch (error) {
      setRequestState("error");
      setMessage(error instanceof ApiError ? error.message : t.settings.unexpectedError);
    }
  }

  const statusBadge =
    yoloAvailable && dfineAvailable
      ? { cls: "border-leaf/25 bg-white text-leaf", dot: "bg-leaf", text: t.status.ready }
      : yoloAvailable || dfineAvailable
        ? { cls: "border-amber-200 bg-amber-50 text-amber-900", dot: "bg-citrus", text: t.status.partial }
        : { cls: "border-amber-200 bg-amber-50 text-amber-900", dot: "bg-ink/25", text: t.status.unavailable };

  const activeSingleConfidence = model === "dfine-s" ? dfineConfidence : yoloConfidence;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab("lab"); }}
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-citrus focus-visible:ring-offset-4"
            aria-label="CitDet Lab home"
          >
            <span className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-ink text-white shadow-sm">
              <ScanLine size={21} aria-hidden="true" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-citrus" />
            </span>
            <span className="text-xl font-bold tracking-tight">CitDet Lab</span>
          </a>

          <nav className="flex items-center gap-1 rounded-xl border border-ink/10 bg-white p-1" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => setActiveTab("lab")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${activeTab === "lab" ? "bg-ink text-white" : "text-ink/70 hover:text-ink"}`}
            >
              <ScanLine size={14} /> {t.nav.lab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("research")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${activeTab === "research" ? "bg-ink text-white" : "text-ink/70 hover:text-ink"}`}
            >
              <BarChart3 size={14} /> {t.nav.research}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "id" : "en"))}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-citrus"
              aria-label="Toggle language"
            >
              <Globe size={13} /> {lang.toUpperCase()}
            </button>

            <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${statusBadge.cls}`}>
              <span className={`h-2 w-2 rounded-full ${statusBadge.dot}`} />
              {statusBadge.text}
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-ink/10">
          <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.16em] text-leaf">
                <Activity size={15} aria-hidden="true" /> {t.hero.eyebrow}
              </div>
              <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.035em] sm:text-5xl">
                {t.hero.titlePrefix}<span className="text-citrus">&amp;</span> {t.hero.titleAccent}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-ink/70 sm:text-lg">{t.hero.subtitle}</p>
              <p className="mt-3 text-sm leading-6 text-ink/60">{t.hero.meta}</p>
            </div>
          </div>
        </section>

        {activeTab === "research" ? (
          <ResearchBenchmark copy={t.research} />
        ) : (
          <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div className="space-y-6">
                <div className="panel p-5 sm:p-7">
                  <div className="mb-5">
                    <p className="eyebrow">{t.upload.eyebrow}</p>
                    <h2 className="section-title">{t.upload.title}</h2>
                    <p className="section-copy">{t.upload.copy}</p>
                  </div>
                  <ImageUpload imageUrl={imageUrl} disabled={isLoading} copy={t.upload} onImageChange={handleImageChange} />
                </div>

                <div className="panel p-5 sm:p-7">
                  <div className="mb-5">
                    <p className="eyebrow">{t.settings.eyebrow}</p>
                    <h2 className="section-title">{t.settings.title}</h2>
                  </div>

                  <ModelSelector
                    value={model}
                    seed={seed}
                    availableSeeds={availableSeeds}
                    seedsMap={models?.seeds}
                    yoloAvailable={yoloAvailable}
                    dfineAvailable={dfineAvailable}
                    disabled={isLoading}
                    copy={t.settings}
                    onChange={handleModelChange}
                    onSeedChange={handleSeedChange}
                  />

                  <div className="mt-6 space-y-5 border-t border-ink/10 pt-5">
                    {model === "compare" ? (
                      <>
                        <ConfidenceSlider
                          id="yolo-confidence"
                          label={t.settings.yoloConfidenceLabel}
                          value={yoloConfidence}
                          disabled={isLoading || !models}
                          accent="#2f7d4a"
                          onChange={(next) => { setYoloConfidence(next); clearOutputs(); }}
                        />
                        <ConfidenceSlider
                          id="dfine-confidence"
                          label={t.settings.dfineConfidenceLabel}
                          value={dfineConfidence}
                          disabled={isLoading || !models}
                          accent="#ed7a16"
                          onChange={(next) => { setDfineConfidence(next); clearOutputs(); }}
                        />
                      </>
                    ) : (
                      <ConfidenceSlider
                        id="confidence"
                        label={t.settings.confidenceLabel}
                        value={activeSingleConfidence}
                        disabled={isLoading || !models}
                        accent="#ed7a16"
                        onChange={(next) => {
                          if (model === "dfine-s") setDfineConfidence(next);
                          else setYoloConfidence(next);
                          clearOutputs();
                        }}
                      />
                    )}
                    <p className="text-xs leading-5 text-ink/60">{t.settings.thresholdNote}</p>
                  </div>

                  {message && (
                    <p role="alert" className={`mt-5 rounded-lg px-4 py-3 text-sm ${requestState === "error" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-900"}`}>
                      {message}
                    </p>
                  )}

                  {!message && models && model === "yolo11s" && !yoloAvailable && (
                    <p role="status" className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                      {currentSeedStatus?.yolo11s.reason ?? models.yolo11s.reason}
                    </p>
                  )}
                  {!message && models && model === "dfine-s" && !dfineAvailable && (
                    <p role="status" className="mt-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
                      {currentSeedStatus?.dfine_s.reason ?? models.dfine_s.reason}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={!canDetect}
                    onClick={handleDetect}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3.5 text-sm font-bold text-white transition hover:bg-leaf disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-ink/45"
                  >
                    {isLoading ? (
                      <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
                    ) : model === "compare" ? (
                      <GitCompareArrows size={17} aria-hidden="true" />
                    ) : (
                      <CircleDot size={17} aria-hidden="true" />
                    )}
                    {isLoading
                      ? t.settings.detectingButton
                      : model === "compare"
                        ? t.settings.compareButton
                        : t.settings.detectButton}
                  </button>
                </div>
              </div>

              <ResultsPanel
                imageUrl={imageUrl}
                result={result}
                comparison={comparison}
                isCompareMode={model === "compare"}
                requestState={requestState}
                copy={t.results}
              />
            </div>
          </section>
        )}

        <section className="border-y border-ink/10 bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="eyebrow">{t.disclaimer.eyebrow}</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{t.disclaimer.title}</h2>
            </div>
            <p className="leading-7 text-ink/65">{t.disclaimer.body}</p>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs text-ink/55 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span>{t.footer.left}</span>
        <span className="flex items-center gap-2"><GitCompareArrows size={14} /> {t.footer.right}</span>
      </footer>
    </div>
  );
}

function ConfidenceSlider({
  id,
  label,
  value,
  disabled,
  accent,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  disabled: boolean;
  accent: string;
  onChange: (value: number) => void;
}) {
  const pct = ((value - 0.05) / 0.85) * 100;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-semibold">{label}</label>
        <output htmlFor={id} className="rounded-md bg-orange-50 px-2.5 py-1 font-mono text-sm font-bold text-citrus">
          {value.toFixed(2)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min="0.05"
        max="0.90"
        step="0.01"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="slider w-full disabled:cursor-not-allowed disabled:opacity-60"
        style={{ background: `linear-gradient(to right, ${accent} 0%, ${accent} ${pct}%, #e6e5df ${pct}%, #e6e5df 100%)` }}
      />
      <div className="mt-1.5 flex justify-between text-xs text-ink/45"><span>0.05</span><span>0.90</span></div>
    </div>
  );
}

export default App;
