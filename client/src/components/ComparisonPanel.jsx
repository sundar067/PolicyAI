import { useEffect, useState } from "react";
import {
  GitCompareArrows,
  FileText,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import api from "../services/api";

export default function ComparisonPanel() {
  const [documents, setDocuments] = useState([]);
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load uploaded documents
  useEffect(() => {
    async function loadDocuments() {
      try {
        const { data } = await api.get("/documents");
        setDocuments(data.documents || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load documents.",
        );
      }
    }

    loadDocuments();
  }, []);

  // Compare selected documents
  async function compare(e) {
    e.preventDefault();

    if (!a || !b) {
      setError("Please select both documents.");
      return;
    }

    if (a === b) {
      setError("Please select two different documents.");
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const { data } = await api.post("/compare", {
        documentA: a,
        documentB: b,
      });

      if (!data.success || !data.comparison?.summary) {
        throw new Error(
          data.message || "Comparison report could not be generated.",
        );
      }

      setResult(data.comparison);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to compare documents.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      {/* Document Selection */}
      <form className="panel compare-select" onSubmit={compare}>
        <div className="section-heading">
          <div>
            <h3>Select policies to compare</h3>
            <p>
              Compare two uploaded documents or different versions of the same
              policy.
            </p>
          </div>

          <div className="compare-icon">
            <GitCompareArrows />
          </div>
        </div>

        <div className="compare-grid">
          {/* Document A */}
          <label className="field">
            Document A
            <select
              value={a}
              onChange={(e) => {
                setA(e.target.value);
                setResult(null);
                setError("");
              }}
              required
            >
              <option value="">Choose first document</option>

              {documents.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.title} · {d.version}
                </option>
              ))}
            </select>
          </label>

          <div className="versus">VS</div>

          {/* Document B */}
          <label className="field">
            Document B
            <select
              value={b}
              onChange={(e) => {
                setB(e.target.value);
                setResult(null);
                setError("");
              }}
              required
            >
              <option value="">Choose second document</option>

              {documents.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.title} · {d.version}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {/* Compare Button */}
        <button
          type="submit"
          className="button primary"
          disabled={loading || !a || !b || a === b}
        >
          {loading ? (
            <>
              <Loader2 size={17} className="comparison-spinner" />
              Comparing clauses...
            </>
          ) : (
            <>
              <GitCompareArrows size={17} />
              Compare documents
            </>
          )}
        </button>
      </form>

      {/* Comparison Result */}
      {result && (
        <div className="panel result-panel">
          {/* Result Header */}
          <div className="section-heading">
            <div>
              <h3>AI comparison summary</h3>
              <p>Differences generated from the selected source documents.</p>
            </div>

            <span className="status approved">
              <CheckCircle2 size={14} />
              Complete
            </span>
          </div>

          {/* Selected Documents */}
          <div className="compare-docs">
            <div>
              <FileText size={19} />

              <span>{result.documentA.title}</span>

              <b>{result.documentA.version}</b>
            </div>

            <div>
              <FileText size={19} />

              <span>{result.documentB.title}</span>

              <b>{result.documentB.version}</b>
            </div>
          </div>

          {/* Proper Markdown Rendering */}
          <div className="comparison-summary comparison-markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ children }) => (
                  <div className="comparison-table-wrapper">
                    <table>{children}</table>
                  </div>
                ),

                a: ({ children, ...props }) => (
                  <a {...props} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {result.summary}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
