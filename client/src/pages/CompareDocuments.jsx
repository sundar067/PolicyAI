import { GitCompareArrows } from "lucide-react";
import ComparisonPanel from "../components/ComparisonPanel";

export default function CompareDocuments() {
  return (
    <div className="w-full min-w-0 max-w-[1600px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <div className="text-[11px] font-bold tracking-[2px] text-blue-600 mb-2">
            CLAUSE ANALYSIS
          </div>

          <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-slate-900">
            Compare policies
          </h1>

          <p className="mt-2 text-sm sm:text-[15px] text-slate-500">
            Identify supported differences between two policy documents or
            versions.
          </p>
        </div>

        {/* Evidence-based Comparison Badge */}
        <div className="inline-flex items-center gap-2 self-start sm:self-center px-4 py-2.5 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold shadow-sm">
          <GitCompareArrows size={16} />
          Evidence-based comparison
        </div>
      </div>

      {/* Comparison Panel */}
      <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <ComparisonPanel />
      </div>
    </div>
  );
}
