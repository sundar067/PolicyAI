import { useEffect, useState } from "react";
import {
  Search,
  FilePlus2,
  Trash2,
  Filter,
  FileText,
  FolderOpen,
  ArrowUpRight,
  ShieldCheck,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";
import DocumentCard from "../components/DocumentCard";

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [error, setError] = useState("");

  async function load() {
    try {
      setError("");
      const { data } = await api.get("/documents");
      setDocs(data.documents || []);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    if (!window.confirm("Delete this document and its indexed chunks?")) {
      return;
    }

    try {
      await api.delete(`/documents/${id}`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  }

  const filtered = docs.filter(
    (d) =>
      `${d.title || ""} ${d.originalName || ""}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (status === "All" || d.status === status),
  );

  const approvedCount = docs.filter((d) => d.status === "Approved").length;

  const pendingCount = docs.filter(
    (d) => d.status === "Draft" || d.status === "Review",
  ).length;

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8 text-slate-800">
      {/* ================= PAGE HEADER ================= */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck size={15} className="text-blue-600" />
            <span className="text-[11px] font-extrabold tracking-[2px] text-blue-600">
              KNOWLEDGE BASE
            </span>
          </div>

          <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight text-slate-900">
            My documents
          </h1>

          <p className="mt-2 text-sm sm:text-[15px] text-slate-500">
            Manage your policy files, versions, approval status and visibility.
          </p>
        </div>

        <Link
          to="/upload"
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-sm font-bold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <FilePlus2 size={18} />
          Add document
          <ArrowUpRight size={16} className="opacity-80" />
        </Link>
      </div>

      {/* ================= STATISTICS CARDS ================= */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-7">
        {/* Total Documents */}

        <div className="flex items-center gap-4 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FolderOpen size={23} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">
              Total documents
            </p>

            <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
              {docs.length}
            </h3>
          </div>
        </div>

        {/* Approved */}

        <div className="flex items-center gap-4 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck size={23} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">Approved</p>

            <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
              {approvedCount}
            </h3>
          </div>
        </div>

        {/* Draft / Review */}

        <div className="flex items-center gap-4 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow sm:col-span-2 xl:col-span-1">
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <FileText size={23} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">
              Draft / Review
            </p>

            <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
              {pendingCount}
            </h3>
          </div>
        </div>
      </div>

      {/* ================= MAIN DOCUMENT PANEL ================= */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Panel Heading */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-5 sm:px-6 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              All documents
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Browse and manage your uploaded policy documents.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-2 rounded-lg border border-blue-100 bg-blue-50 text-blue-700 text-xs font-bold">
            <FileText size={15} />
            {filtered.length} documents
          </div>
        </div>

        {/* ================= SEARCH AND FILTER ================= */}

        <div className="flex flex-col sm:flex-row gap-3 p-5 sm:px-6 border-b border-slate-100">
          {/* Search */}

          <div className="flex items-center gap-3 w-full sm:max-w-md h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
            <Search size={18} className="shrink-0 text-slate-400" />

            <input
              type="text"
              placeholder="Search by document name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full min-w-0 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          {/* Status Filter */}

          <div className="flex items-center gap-3 h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 sm:min-w-[175px]">
            <Filter size={17} className="shrink-0 text-slate-400" />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter documents by status"
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-600 cursor-pointer"
            >
              <option value="All">All statuses</option>
              <option value="Approved">Approved</option>
              <option value="Draft">Draft</option>
              <option value="Review">Review</option>
            </select>
          </div>
        </div>

        {/* ================= ERROR MESSAGE ================= */}

        {error && (
          <div className="flex items-center justify-between gap-3 mx-5 mt-4 sm:mx-6 p-3.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm">
            <span>{error}</span>

            <button
              type="button"
              onClick={load}
              className="font-bold hover:underline shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* ================= DOCUMENT LIST ================= */}

        {filtered.length > 0 ? (
          <div className="px-5 sm:px-6">
            {filtered.map((doc) => (
              <div
                key={doc._id}
                className="group flex items-center gap-3 py-4 border-b border-slate-100 last:border-b-0"
              >
                <div className="flex-1 min-w-0">
                  <DocumentCard doc={doc} />
                </div>

                <button
                  type="button"
                  title="Delete document"
                  aria-label={`Delete ${doc.title || "document"}`}
                  onClick={() => remove(doc._id)}
                  className="flex items-center justify-center gap-2 shrink-0 w-10 h-10 sm:w-auto sm:px-3 rounded-xl border border-red-100 bg-white text-red-500 hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-all"
                >
                  <Trash2 size={17} />

                  <span className="hidden sm:inline text-xs font-bold">
                    Delete
                  </span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          /* ================= EMPTY STATE ================= */

          <div className="flex flex-col items-center justify-center text-center px-5 py-16 sm:py-20">
            <div className="flex items-center justify-center w-[76px] h-[76px] rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-500 mb-5">
              <Search size={34} strokeWidth={1.6} />
            </div>

            <h3 className="text-lg font-extrabold text-slate-800">
              {query || status !== "All"
                ? "No matching documents"
                : "No documents yet"}
            </h3>

            <p className="max-w-sm mt-2 text-sm leading-6 text-slate-500">
              {query || status !== "All"
                ? "We couldn't find any documents matching your search. Try changing your search or filters."
                : "Your knowledge base is waiting. Upload your first policy document to get started."}
            </p>

            {query || status !== "All" ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus("All");
                }}
                className="mt-5 px-5 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-sm font-bold hover:bg-blue-100 transition-colors"
              >
                Clear filters
              </button>
            ) : (
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 mt-5 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors"
              >
                <FilePlus2 size={17} />
                Upload document
              </Link>
            )}
          </div>
        )}

        {/* ================= PANEL FOOTER ================= */}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 sm:px-6 border-t border-slate-100 bg-slate-50/70">
          <span className="text-[11px] font-medium text-slate-400">
            Showing {filtered.length} of {docs.length} documents
          </span>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <ShieldCheck size={14} className="text-emerald-600" />
            Evidence-first workspace
          </span>
        </div>
      </section>
    </div>
  );
}
