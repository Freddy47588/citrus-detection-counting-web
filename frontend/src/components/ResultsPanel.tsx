import { Image as ImageIcon, LoaderCircle, ScanLine, Tag } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { ComparisonResponse, DetectionResponse, RequestState } from "../types/detection";
import { DetectionViewer } from "./DetectionViewer";

interface ResultsCopy {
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
}

interface ResultsPanelProps {
  imageUrl: string | null;
  result: DetectionResponse | null;
  comparison: ComparisonResponse | null;
  isCompareMode: boolean;
  requestState: RequestState;
  copy: ResultsCopy;
}

export function ResultsPanel({
  imageUrl,
  result,
  comparison,
  isCompareMode,
  requestState,
  copy,
}: ResultsPanelProps) {
  const [showLabels, setShowLabels] = useState(false);
  const hasOutput = Boolean(comparison || result);
  const statusLabel = requestState === "loading" ? copy.processing : hasOutput ? copy.complete : copy.awaiting;

  return (
    <div className="panel overflow-hidden border-ink/15 shadow-[0_22px_65px_rgba(25,49,42,0.11)]">
      <div className="border-b border-ink/10 bg-ink/[0.018] p-5 sm:p-7">
        <p className="eyebrow">{copy.eyebrow}</p>
        <div className="flex items-center justify-between gap-4">
          <h2 className="section-title">{isCompareMode ? copy.compareTitle : copy.title}</h2>
          <span className="shrink-0 rounded-full bg-ink/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-ink/60">
            {statusLabel}
          </span>
        </div>
      </div>

      {isCompareMode ? (
        <CompareView
          imageUrl={imageUrl}
          comparison={comparison}
          requestState={requestState}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((prev) => !prev)}
          copy={copy}
        />
      ) : (
        <SingleView
          imageUrl={imageUrl}
          result={result}
          requestState={requestState}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((prev) => !prev)}
          copy={copy}
        />
      )}
    </div>
  );
}

function SingleView({
  imageUrl,
  result,
  requestState,
  showLabels,
  onToggleLabels,
  copy,
}: {
  imageUrl: string | null;
  result: DetectionResponse | null;
  requestState: RequestState;
  showLabels: boolean;
  onToggleLabels: () => void;
  copy: ResultsCopy;
}) {
  return (
    <>
      <div className="grid gap-px bg-ink/10 sm:grid-cols-2">
        <ImageFrame title={copy.originalImage} imageUrl={imageUrl} emptyText={copy.noImage} />
        <div className="bg-white p-4">
          <FrameTitle title={copy.detectionResult} />
          {requestState === "loading" ? (
            <Placeholder icon={<LoaderCircle className="animate-spin" size={30} />} text={copy.runningInference} />
          ) : result && imageUrl ? (
            <DetectionViewer
              imageUrl={imageUrl}
              width={result.image_width}
              height={result.image_height}
              detections={result.detections}
              showLabels={showLabels}
            />
          ) : (
            <Placeholder text={copy.placeholderOutput} />
          )}
          <BoundingBoxLegend copy={copy} showLabels={showLabels} onToggleLabels={onToggleLabels} />
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <h3 className="mb-4 text-sm font-bold">{copy.countsHeading}</h3>
        <CountCards result={result} copy={copy} />
        <MetadataRow result={result} copy={copy} />
        {result?.detections.length === 0 && (
          <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">{copy.noDetections}</p>
        )}
      </div>
    </>
  );
}

function CompareView({
  imageUrl,
  comparison,
  requestState,
  showLabels,
  onToggleLabels,
  copy,
}: {
  imageUrl: string | null;
  comparison: ComparisonResponse | null;
  requestState: RequestState;
  showLabels: boolean;
  onToggleLabels: () => void;
  copy: ResultsCopy;
}) {
  const models: Array<{ label: string; data: DetectionResponse | null }> = [
    { label: "YOLO11s", data: comparison?.yolo11s ?? null },
    { label: "D-FINE-S", data: comparison?.dfine_s ?? null },
  ];
  const treeDelta = comparison
    ? comparison.yolo11s.counts.fruit_on_tree - comparison.dfine_s.counts.fruit_on_tree
    : null;

  return (
    <>
      <div className="grid gap-px bg-ink/10 sm:grid-cols-2">
        {models.map(({ label, data }) => (
          <div key={label} className="bg-white p-4">
            <FrameTitle title={`${label}${data ? ` · ${copy.confidenceLabel} ${data.confidence_threshold.toFixed(2)}` : ""}`} />
            {requestState === "loading" ? (
              <Placeholder icon={<LoaderCircle className="animate-spin" size={30} />} text={copy.runningInference} />
            ) : data && imageUrl ? (
              <DetectionViewer
                imageUrl={imageUrl}
                width={data.image_width}
                height={data.image_height}
                detections={data.detections}
                showLabels={showLabels}
              />
            ) : imageUrl ? (
              <div className="overflow-hidden rounded-lg bg-[#eef0ea]">
                <img src={imageUrl} alt={`${label} preview`} className="block h-auto w-full opacity-75" />
              </div>
            ) : (
              <Placeholder text={copy.placeholderOutput} />
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-ink/10 bg-white px-4 py-2.5">
        <BoundingBoxLegend copy={copy} showLabels={showLabels} onToggleLabels={onToggleLabels} />
      </div>

      <div className="space-y-5 p-5 sm:p-7">
        <p className="rounded-lg border border-ink/10 bg-canvas px-4 py-3 text-xs leading-5 text-ink/70">
          {copy.compareBanner}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {models.map(({ label, data }) => (
            <div key={label} className="rounded-xl border border-ink/10 bg-canvas/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <strong className="text-sm font-bold">{label}</strong>
                <span className="font-mono text-xs text-ink/60">
                  {data ? `${data.inference_time_ms.toFixed(2)} ms` : "–"}
                </span>
              </div>
              <CountCards result={data} copy={copy} compact />
            </div>
          ))}
        </div>

        {treeDelta !== null && (
          <div className="flex items-center justify-between rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm">
            <span className="font-medium text-ink/70">{copy.deltaLabel}</span>
            <strong className="font-mono text-base font-bold text-ink">
              {treeDelta > 0 ? `+${treeDelta}` : treeDelta}
            </strong>
          </div>
        )}
      </div>
    </>
  );
}

function CountCards({
  result,
  copy,
  compact = false,
}: {
  result: DetectionResponse | null;
  copy: ResultsCopy;
  compact?: boolean;
}) {
  const cards = [
    {
      label: copy.fruitOnTree,
      sub: copy.primaryTarget,
      value: result?.counts.fruit_on_tree ?? "–",
      highlight: true,
    },
    {
      label: copy.fruitOnGround,
      sub: null,
      value: result?.counts.fruit_on_ground ?? "–",
      highlight: false,
    },
    {
      label: copy.totalDetected,
      sub: null,
      value: result?.counts.total ?? "–",
      highlight: false,
    },
  ];

  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-3" : "grid-cols-3"}`}>
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-xl border ${compact ? "p-3" : "p-4"} ${card.highlight ? "border-leaf/35 bg-leaf/10" : "border-ink/10 bg-canvas/60"}`}
        >
          <span className={`block text-xs ${card.highlight ? "font-bold text-leaf" : "text-ink/60"}`}>
            {card.label}
          </span>
          {card.sub && !compact && (
            <span className="mt-0.5 block text-[11px] text-leaf/80">{card.sub}</span>
          )}
          <strong className={`mt-1.5 block font-mono ${compact ? "text-lg" : "text-xl sm:text-2xl"} ${card.highlight ? "text-leaf" : "text-ink"}`}>
            {card.value}
          </strong>
        </div>
      ))}
    </div>
  );
}

function MetadataRow({ result, copy }: { result: DetectionResponse | null; copy: ResultsCopy }) {
  const items = [
    [copy.modelLabel, result?.model ?? "–"],
    [copy.seedLabel, result ? `Seed ${result.seed}` : "–"],
    [copy.confidenceLabel, result ? result.confidence_threshold.toFixed(2) : "–"],
    [copy.inferenceTime, result ? `${result.inference_time_ms.toFixed(2)} ms` : "–"],
  ];

  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-xl border border-ink/10 bg-canvas/60 p-3">
          <span className="block text-[11px] text-ink/55">{label}</span>
          <strong className="mt-1 block font-mono text-sm text-ink">{value}</strong>
        </div>
      ))}
    </div>
  );
}

function FrameTitle({ title }: { title: string }) {
  return <div className="mb-3 flex items-center gap-2 text-xs font-bold text-ink/60"><ImageIcon size={14} /> {title}</div>;
}

function BoundingBoxLegend({
  copy,
  showLabels,
  onToggleLabels,
}: {
  copy: ResultsCopy;
  showLabels: boolean;
  onToggleLabels: () => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-ink/65" aria-label="Bounding box legend">
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#2f7d4a]" aria-hidden="true" />
          {copy.fruitOnTree}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#ed7a16]" aria-hidden="true" />
          {copy.fruitOnGround}
        </span>
      </div>
      <button
        type="button"
        onClick={onToggleLabels}
        aria-pressed={showLabels}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition ${showLabels ? "border-ink bg-ink text-white" : "border-ink/15 bg-canvas text-ink/75 hover:border-ink/30"}`}
      >
        <Tag size={11} aria-hidden="true" />
        {copy.showLabels}
      </button>
    </div>
  );
}

function Placeholder({ text, icon }: { text: string; icon?: ReactNode }) {
  return (
    <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border border-ink/10 bg-[#eef0ea]">
      <div className="px-4 text-center text-ink/55">
        {icon ?? <ScanLine className="mx-auto mb-3" size={30} strokeWidth={1.5} />}
        <p className="mt-3 text-xs font-medium">{text}</p>
      </div>
    </div>
  );
}

function ImageFrame({ title, imageUrl, emptyText }: { title: string; imageUrl: string | null; emptyText: string }) {
  return (
    <div className="bg-white p-4">
      <FrameTitle title={title} />
      {imageUrl ? (
        <div className="overflow-hidden rounded-lg bg-[#eef0ea]">
          <img src={imageUrl} alt="Original citrus upload" className="block h-auto w-full" />
        </div>
      ) : (
        <Placeholder text={emptyText} />
      )}
    </div>
  );
}
