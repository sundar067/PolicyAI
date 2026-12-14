import { useEffect, useState } from "react";
import { ClipboardList, Search, ShieldCheck, Clock } from "lucide-react";

import api from "../services/api";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api
      .get("/audit")
      .then((r) => setLogs(r.data.logs || []))
      .catch(() => {});
  }, []);

  const filtered = logs.filter((l) =>
    `${l.action} ${l.question} ${l.answer}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <div className="w-full min-w-0 max-w-[1600px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck size={15} className="text-blue-600" />

            <span className="text-[11px] font-extrabold tracking-[2px] text-blue-600">
              TRACEABILITY
            </span>
          </div>

          <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-slate-900">
            Audit & feedback
          </h1>

          <p className="mt-2 text-sm sm:text-[15px] text-slate-500">
            Review questions, retrieved evidence, answers and workspace actions.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center px-4 py-3 rounded-xl border border-blue-100 bg-white shadow-sm">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600">
            <ClipboardList size={21} />
          </div>

          <div>
            <p className="text-[11px] font-semibold text-slate-500">
              Total events
            </p>

            <p className="text-xl font-extrabold text-slate-900">
              {logs.length}
            </p>
          </div>
        </div>
      </div>

      {/* Audit Panel */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Panel Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-5 sm:px-6 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Audit events
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Monitor and review recorded workspace activities.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 self-start px-3 py-2 rounded-lg border border-blue-100 bg-blue-50 text-blue-700 text-xs font-bold">
            <ClipboardList size={15} />
            {filtered.length} events
          </span>
        </div>

        {/* Search Toolbar */}
        <div className="flex items-center gap-3 px-5 py-4 sm:px-6 border-b border-slate-100">
          <div className="flex items-center gap-3 w-full sm:max-w-md h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
            <Search size={18} className="shrink-0 text-slate-400" />

            <input
              type="text"
              placeholder="Search audit events..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full min-w-0 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Audit Table */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[760px]">
            {/* Table Header */}
            <div className="grid grid-cols-[1.1fr_2.5fr_0.8fr_1.2fr] gap-4 px-6 py-4 bg-slate-50/80 border-b border-slate-100">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Event
              </span>

              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Question / Details
              </span>

              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Role
              </span>

              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Time
              </span>
            </div>

            {/* Table Rows */}
            {filtered.length > 0 ? (
              filtered.map((log) => (
                <div
                  key={log._id}
                  className="grid grid-cols-[1.1fr_2.5fr_0.8fr_1.2fr] gap-4 items-start px-6 py-5 border-b border-slate-100 last:border-b-0 hover:bg-blue-50/30 transition-colors"
                >
                  {/* Event */}
                  <div>
                    <div className="inline-flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />

                      <span className="text-sm font-bold text-slate-800 capitalize">
                        {log.action.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 break-words">
                      {log.question ||
                        log.details?.title ||
                        log.details?.rating ||
                        "Workspace event"}
                    </p>

                    {log.answer && (
                      <p className="mt-2 text-xs leading-5 text-slate-500 break-words">
                        {log.answer.slice(0, 100)}
                        {log.answer.length > 100 ? "..." : ""}
                      </p>
                    )}
                  </div>

                  {/* Role */}
                  <div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full border border-emerald-100 bg-emerald-50 text-emerald-700 text-[10px] font-bold capitalize">
                      {log.role}
                    </span>
                  </div>

                  {/* Time */}
                  <div className="flex items-start gap-2 text-slate-500">
                    <Clock
                      size={14}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />

                    <span className="text-xs leading-5">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center text-center px-5 py-16">
                <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 mb-4">
                  <ClipboardList size={30} />
                </div>

                <h3 className="text-lg font-bold text-slate-800">
                  {query ? "No matching events" : "No audit events yet"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  {query
                    ? "Try another search term to find the audit events."
                    : "Workspace activities and recorded events will appear here."}
                </p>

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-4 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors"
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Panel Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 py-4 sm:px-6 border-t border-slate-100 bg-slate-50/70">
          <span className="text-[11px] font-medium text-slate-400">
            Showing {filtered.length} of {logs.length} events
          </span>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <ShieldCheck size={14} className="text-emerald-600" />
            Audit trail & traceability
          </span>
        </div>
      </section>
    </div>
  );
}
