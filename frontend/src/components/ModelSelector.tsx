import { GitCompareArrows, ScanSearch } from "lucide-react";
import type { ModelOption, SeedId, SeedModelsStatus } from "../types/detection";

interface ModelSelectorCopy {
  modelLegend: string;
  seedLegend: string;
  seedHint: string;
  singleDetail: string;
  compareDetail: string;
  available: string;
  unavailable: string;
}

interface ModelSelectorProps {
  value: ModelOption;
  seed: SeedId;
  availableSeeds: SeedId[];
  seedsMap?: Record<string, SeedModelsStatus>;
  yoloAvailable: boolean;
  dfineAvailable: boolean;
  disabled?: boolean;
  copy: ModelSelectorCopy;
  onChange: (value: ModelOption) => void;
  onSeedChange: (seed: SeedId) => void;
}

const MODELS: Array<{ id: ModelOption; name: string }> = [
  { id: "yolo11s", name: "YOLO11s" },
  { id: "dfine-s", name: "D-FINE-S" },
  { id: "compare", name: "Compare Models" },
];

export function ModelSelector({
  value,
  seed,
  availableSeeds,
  seedsMap,
  yoloAvailable,
  dfineAvailable,
  disabled = false,
  copy,
  onChange,
  onSeedChange,
}: ModelSelectorProps) {
  const availability = {
    yolo11s: yoloAvailable,
    "dfine-s": dfineAvailable,
    compare: yoloAvailable && dfineAvailable,
  };

  return (
    <div className="space-y-6">
      <fieldset disabled={disabled}>
        <legend className="mb-3 text-sm font-semibold">{copy.modelLegend}</legend>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          {MODELS.map((model) => {
            const isAvailable = availability[model.id];
            const isSelected = value === model.id;
            const detail = model.id === "compare" ? copy.compareDetail : copy.singleDetail;
            return (
              <label
                key={model.id}
                className={`rounded-xl border p-3 transition ${disabled || !isAvailable ? "cursor-not-allowed opacity-70" : "cursor-pointer"} ${isSelected ? "border-citrus bg-orange-50 ring-1 ring-citrus/20" : "border-ink/10 bg-white hover:border-ink/25"}`}
              >
                <input
                  type="radio"
                  name="model"
                  value={model.id}
                  disabled={!isAvailable}
                  checked={isSelected && isAvailable}
                  onChange={() => onChange(model.id)}
                  className="sr-only"
                />
                <span className="mb-3 flex items-start justify-between">
                  {model.id === "compare" ? <GitCompareArrows size={18} /> : <ScanSearch size={18} />}
                  <span className={`h-2.5 w-2.5 rounded-full border ${isSelected ? "border-citrus bg-citrus" : "border-ink/25"}`} />
                </span>
                <span className="block text-sm font-bold">{model.name}</span>
                <span className="mt-0.5 block text-[12px] leading-5 text-ink/60">
                  {detail} · {isAvailable ? copy.available : copy.unavailable}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset disabled={disabled} className="border-t border-ink/10 pt-5">
        <legend className="mb-2 text-sm font-semibold">{copy.seedLegend}</legend>
        <div className="grid grid-cols-3 gap-2">
          {availableSeeds.map((seedOption) => {
            const seedEntry = seedsMap?.[String(seedOption)];
            const seedYolo = seedEntry?.yolo11s.default_confidence;
            const seedDfine = seedEntry?.dfine_s.default_confidence;
            const isSelected = seed === seedOption;
            return (
              <button
                key={seedOption}
                type="button"
                disabled={disabled}
                onClick={() => onSeedChange(seedOption)}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${isSelected ? "border-leaf bg-leaf/10 text-ink ring-1 ring-leaf/30" : "border-ink/10 bg-white text-ink/80 hover:border-ink/25"}`}
              >
                <span className="block font-mono text-xs font-bold">Seed {seedOption}</span>
                {seedYolo !== undefined && seedDfine !== undefined && (
                  <span className="mt-0.5 block font-mono text-[11px] text-ink/55">
                    {seedYolo.toFixed(2)} / {seedDfine.toFixed(2)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink/55">{copy.seedHint}</p>
      </fieldset>
    </div>
  );
}
