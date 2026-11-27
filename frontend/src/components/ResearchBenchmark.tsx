import { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import {
  CONDITIONS_DATA,
  FAIRNESS_AUDIT,
  MAIN_METRICS,
  PER_SEED_METRICS,
  STATISTICAL_TESTS,
} from "../data/researchData";

interface ResearchCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  subtabs: { overview: string; conditions: string; stats: string };
  kpis: { map50: string; mae: string; fps: string; leakage: string };
  mainTableTitle: string;
  mainTableDesc: string;
  perSeedTitle: string;
  perSeedDesc: string;
  conditionsTitle: string;
  conditionsDesc: string;
  conditionTabs: { density: string; scale: string; classes: string; illumination: string };
  statsTitle: string;
  statsDesc: string;
  fairnessTitle: string;
  fairnessDesc: string;
  fairnessBadge: string;
}

type ResearchSubtab = "overview" | "conditions" | "stats";
type ConditionKey = "density" | "scale" | "classes" | "illumination";

export function ResearchBenchmark({ copy }: { copy: ResearchCopy }) {
  const [subtab, setSubtab] = useState<ResearchSubtab>("overview");
  const [conditionKey, setConditionKey] = useState<ConditionKey>("density");

  const kpis = [
    { label: copy.kpis.map50, primary: "0.8224", sub: "YOLO11s vs 0.7360 D-FINE-S (+8.63 pp)" },
    { label: copy.kpis.mae, primary: "4.201", sub: "YOLO11s vs 5.158 D-FINE-S (p = 0.0011)" },
    { label: copy.kpis.fps, primary: "89.73 FPS", sub: "YOLO11s vs 46.57 FPS D-FINE-S (1.93×)" },
    { label: copy.kpis.leakage, primary: "0.00%", sub: "Reduced from 22.68% (61 / 269 trees)" },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <div className="panel p-6 sm:p-8">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{copy.title}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-ink/65">{copy.subtitle}</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
              <span className="block text-xs font-medium text-ink/60">{kpi.label}</span>
              <strong className="mt-1.5 block font-mono text-2xl font-bold text-ink">{kpi.primary}</strong>
              <span className="mt-1 block text-xs text-leaf">{kpi.sub}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-ink/10 pt-5">
          {(["overview", "conditions", "stats"] as const).map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setSubtab(tabKey)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${subtab === tabKey ? "bg-ink text-white" : "border border-ink/15 bg-white text-ink/75 hover:border-ink/30"}`}
            >
              {copy.subtabs[tabKey]}
            </button>
          ))}
        </div>
      </div>

      {subtab === "overview" && (
        <div className="space-y-6">
          <div className="panel overflow-hidden p-5 sm:p-7">
            <h3 className="text-base font-bold">{copy.mainTableTitle}</h3>
            <p className="mt-1 text-xs text-ink/60">{copy.mainTableDesc}</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-xs uppercase tracking-wider text-ink/55">
                    <th className="py-2.5 pr-4">Metric</th>
                    <th className="py-2.5 pr-4">YOLO11s</th>
                    <th className="py-2.5 pr-4">D-FINE-S</th>
                    <th className="py-2.5">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {MAIN_METRICS.map((row) => (
                    <tr key={row.metric} className="hover:bg-canvas/50">
                      <td className="py-2.5 pr-4 font-medium">{row.metric}</td>
                      <td className="py-2.5 pr-4 font-mono font-semibold text-leaf">{row.yolo}</td>
                      <td className="py-2.5 pr-4 font-mono text-ink/80">{row.dfine}</td>
                      <td className="py-2.5 font-mono text-xs text-citrus">{row.delta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel overflow-hidden p-5 sm:p-7">
            <h3 className="text-base font-bold">{copy.perSeedTitle}</h3>
            <p className="mt-1 text-xs text-ink/60">{copy.perSeedDesc}</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-xs uppercase tracking-wider text-ink/55">
                    <th className="py-2.5 pr-3">Model</th>
                    <th className="py-2.5 pr-3">Seed</th>
                    <th className="py-2.5 pr-3">Best Epoch</th>
                    <th className="py-2.5 pr-3">Val Conf</th>
                    <th className="py-2.5 pr-3">mAP@50</th>
                    <th className="py-2.5 pr-3">mAP@50:95</th>
                    <th className="py-2.5 pr-3">F1</th>
                    <th className="py-2.5 pr-3">Tree MAE</th>
                    <th className="py-2.5">FPS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 font-mono">
                  {PER_SEED_METRICS.map((row) => (
                    <tr key={`${row.model}-${row.seed}`} className="hover:bg-canvas/50">
                      <td className="py-2.5 pr-3 font-sans font-semibold">{row.model}</td>
                      <td className="py-2.5 pr-3">{row.seed}</td>
                      <td className="py-2.5 pr-3 text-ink/70">{row.bestEpoch}</td>
                      <td className="py-2.5 pr-3 text-citrus">{row.conf}</td>
                      <td className="py-2.5 pr-3 font-semibold">{row.mAP50}</td>
                      <td className="py-2.5 pr-3">{row.mAP5095}</td>
                      <td className="py-2.5 pr-3">{row.f1}</td>
                      <td className="py-2.5 pr-3">{row.mae}</td>
                      <td className="py-2.5">{row.fps}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subtab === "conditions" && (
        <div className="panel p-5 sm:p-7">
          <h3 className="text-base font-bold">{copy.conditionsTitle}</h3>
          <p className="mt-1 text-xs text-ink/60">{copy.conditionsDesc}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {(["density", "scale", "classes", "illumination"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setConditionKey(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${conditionKey === key ? "bg-citrus text-white" : "border border-ink/15 bg-canvas text-ink/75 hover:border-ink/30"}`}
              >
                {copy.conditionTabs[key]}
              </button>
            ))}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/15 text-xs uppercase tracking-wider text-ink/55">
                  <th className="py-2.5 pr-4">Condition Stratum</th>
                  <th className="py-2.5 pr-4">Model</th>
                  <th className="py-2.5 pr-4">Sample</th>
                  <th className="py-2.5 pr-4">Detection</th>
                  <th className="py-2.5 pr-4">Secondary</th>
                  <th className="py-2.5">Counting / Gap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {CONDITIONS_DATA[conditionKey].map((row) => (
                  <tr key={`${row.group}-${row.model}`} className="hover:bg-canvas/50">
                    <td className="py-2.5 pr-4 font-medium">{row.group}</td>
                    <td className="py-2.5 pr-4 font-semibold">{row.model}</td>
                    <td className="py-2.5 pr-4 text-xs text-ink/65">{row.sample}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs">{row.primaryMetric}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs">{row.secondaryMetric}</td>
                    <td className="py-2.5 font-mono text-xs text-leaf">{row.countingMetric}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subtab === "stats" && (
        <div className="space-y-6">
          <div className="panel overflow-hidden p-5 sm:p-7">
            <h3 className="text-base font-bold">{copy.statsTitle}</h3>
            <p className="mt-1 text-xs leading-5 text-ink/60">{copy.statsDesc}</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-xs uppercase tracking-wider text-ink/55">
                    <th className="py-2.5 pr-3">Scenario</th>
                    <th className="py-2.5 pr-3">N</th>
                    <th className="py-2.5 pr-3">YOLO11s</th>
                    <th className="py-2.5 pr-3">D-FINE-S</th>
                    <th className="py-2.5 pr-3">Diff</th>
                    <th className="py-2.5 pr-3">95% Bootstrap CI</th>
                    <th className="py-2.5 pr-3">Wilcoxon p</th>
                    <th className="py-2.5">Effect (r_rb)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 font-mono">
                  {STATISTICAL_TESTS.map((row) => (
                    <tr key={row.scenario} className="hover:bg-canvas/50">
                      <td className="py-2.5 pr-3 font-sans font-medium">{row.scenario}</td>
                      <td className="py-2.5 pr-3">{row.n}</td>
                      <td className="py-2.5 pr-3 font-semibold text-leaf">{row.yoloMean}</td>
                      <td className="py-2.5 pr-3">{row.dfineMean}</td>
                      <td className="py-2.5 pr-3">{row.meanDiff}</td>
                      <td className="py-2.5 pr-3 text-ink/70">{row.ci95}</td>
                      <td className="py-2.5 pr-3 font-bold text-citrus">{row.wilcoxonP}</td>
                      <td className="py-2.5">{row.rankBiserial}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold">{copy.fairnessTitle}</h3>
                <p className="mt-1 text-xs text-ink/60">{copy.fairnessDesc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-leaf/30 bg-leaf/10 px-3 py-1.5 text-xs font-bold text-leaf">
                <ShieldCheck size={14} /> {copy.fairnessBadge}
              </span>
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {FAIRNESS_AUDIT.map((item) => (
                <div key={item.check} className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-canvas/60 px-3.5 py-2.5 text-xs">
                  <span className="flex items-center gap-2 font-medium text-ink/85">
                    <CheckCircle2 size={15} className="shrink-0 text-leaf" />
                    {item.check}
                  </span>
                  <span className="shrink-0 rounded bg-leaf/15 px-2 py-0.5 font-mono text-[11px] font-bold text-leaf">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
