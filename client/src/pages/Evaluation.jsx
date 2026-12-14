import { useState } from "react";
import {
  Play,
  ChartNoAxesCombined,
  Target,
  Quote,
  ShieldCheck,
  Ban,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

export default function Evaluation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/evaluation/run");
      setData(data.evaluation);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  const summary = data?.summary;

  const cards = summary
    ? [
        ["Retrieval hit rate", summary.retrievalHitRate, Target],
        ["Citation traceability", summary.citationTraceability, Quote],
        ["Grounded answer proxy", summary.groundedAnswerProxy, ShieldCheck],
        [
          "Abstention decision accuracy",
          summary.abstentionDecisionAccuracy,
          Ban,
        ],
      ]
    : [];

  return (
    <div className="w-full min-w-0 max-w-[1600px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* ================= PAGE HEADER ================= */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">
        <div>
          <div className="text-[11px] font-bold tracking-[2px] text-blue-600 mb-2">
            QUALITY & VALIDATION
          </div>

          <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-slate-900">
            System evaluation
          </h1>

          <p className="mt-2 text-sm sm:text-[15px] text-slate-500">
            Measure retrieval, citations, answer grounding and abstention
            behaviour.
          </p>
        </div>

        <button
          type="button"
          onClick={run}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-sm font-bold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
        >
          <Play size={17} />
          {loading ? "Running tests..." : "Run evaluation"}
        </button>
      </div>

      {/* ================= ERROR MESSAGE ================= */}

      {error && (
        <div className="flex items-center gap-3 mb-6 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm">
          <AlertCircle size={19} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}

      {!data ? (
        <section className="flex flex-col items-center justify-center text-center min-h-[380px] px-5 py-14 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600 mb-6">
            <ChartNoAxesCombined size={36} strokeWidth={1.7} />
          </div>

          <h3 className="text-xl font-extrabold text-slate-900">
            Evaluate your RAG pipeline
          </h3>

          <p className="max-w-lg mt-3 text-sm leading-6 text-slate-500">
            Run the built-in synthetic test cases after uploading the sample
            policy documents. The report includes answerable and unanswerable
            questions.
          </p>

          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 mt-7 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Play size={17} />
            {loading ? "Running tests..." : "Run evaluation"}
          </button>
        </section>
      ) : (
        /* ================= EVALUATION RESULTS ================= */

        <div className="space-y-7">
          {/* Metric Cards */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {cards.map(([label, value, Icon]) => (
              <div
                key={label}
                className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-500">
                    {label}
                  </span>

                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                    <Icon size={19} />
                  </div>
                </div>

                <strong className="block mt-5 text-3xl font-extrabold tracking-tight text-slate-900">
                  {Math.round(value * 100)}%
                </strong>

                <p className="mt-2 text-[11px] font-medium text-slate-400">
                  Measured on {summary.testCases} demo cases
                </p>
              </div>
            ))}
          </div>

          {/* Test Case Results */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Section Header */}

            <div className="px-5 py-5 sm:px-6 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900">
                Test case results
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Inspect each test rather than relying on a single score.
              </p>
            </div>

            {/* Results List */}

            <div className="divide-y divide-slate-100">
              {data.results.map((r, i) => (
                <div
                  key={i}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-5 sm:px-6 hover:bg-slate-50/70 transition-colors"
                >
                  {/* Test Details */}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold shrink-0">
                        {i + 1}
                      </span>

                      <h4 className="text-sm font-bold text-slate-800">
                        {r.name}
                      </h4>
                    </div>

                    <p className="mt-2 ml-9 text-xs leading-5 text-slate-500 break-words">
                      {r.question}
                    </p>
                  </div>

                  {/* Result Status */}

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[11px] font-bold ${
                        r.expectedEvidenceFound
                          ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                          : "border-amber-100 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {r.expectedEvidenceFound ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <AlertCircle size={14} />
                      )}

                      {r.expectedEvidenceFound
                        ? "Evidence found"
                        : "Evidence not found"}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[11px] font-bold ${
                        r.abstained
                          ? "border-amber-100 bg-amber-50 text-amber-700"
                          : "border-emerald-100 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {r.abstained ? (
                        <Ban size={14} />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}

                      {r.abstained ? "Abstained" : "Answered"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Evaluation Note */}

            <div className="px-5 py-4 sm:px-6 border-t border-slate-100 bg-slate-50/70">
              <p className="text-xs leading-5 text-slate-500">{data.note}</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
