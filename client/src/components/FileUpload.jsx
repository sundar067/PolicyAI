import { useRef, useState } from "react";
import { FileUp, FileText, X } from "lucide-react";
import api from "../services/api";

export default function FileUpload({ onUploaded }) {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);

  const [form, setForm] = useState({
    title: "",
    version: "v1",
    effectiveDate: "",
    status: "Approved",
    visibility: "Public",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");

  // Update form fields
  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Upload and index document
  async function submit(e) {
    e.preventDefault();

    if (!file) {
      return setError("Please choose a PDF, DOCX or TXT file.");
    }

    setLoading(true);
    setError("");
    setProgress("Extracting, chunking and creating embeddings...");

    try {
      const data = new FormData();

      data.append("file", file);

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      const response = await api.post("/documents/upload", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setProgress("Document indexed successfully.");

      setFile(null);

      setForm({
        title: "",
        version: "v1",
        effectiveDate: "",
        status: "Approved",
        visibility: "Public",
      });

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      onUploaded?.(response.data.document);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Upload failed.");

      setProgress("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="panel upload-form" onSubmit={submit}>
      {/* File Upload Area */}
      <div
        className="dropzone"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          setFile(e.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          hidden
          onChange={(e) => setFile(e.target.files[0])}
        />

        {file ? (
          <>
            <FileText size={30} />

            <b>{file.name}</b>

            <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>

            <button
              type="button"
              className="text-button"
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                inputRef.current.value = "";
              }}
            >
              <X size={14} />
              Remove
            </button>
          </>
        ) : (
          <>
            <div className="upload-icon">
              <FileUp size={25} />
            </div>

            <b>Drop your policy document here</b>

            <span>
              or <strong>browse files</strong>
            </span>

            <small>PDF, DOCX or TXT · Max 15 MB</small>
          </>
        )}
      </div>

      {/* Document Details */}
      <div className="section-heading">
        <div>
          <h3>Document details</h3>
          <p>Add metadata to make policies traceable.</p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="form-grid">
        <label className="field full">
          Document title
          <input
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="e.g. Travel Policy"
          />
        </label>

        <label className="field">
          Version
          <input
            value={form.version}
            onChange={(e) => update("version", e.target.value)}
            placeholder="v1"
          />
        </label>

        <label className="field">
          Effective date
          <input
            type="date"
            value={form.effectiveDate}
            onChange={(e) => update("effectiveDate", e.target.value)}
          />
        </label>

        <label className="field">
          Approval status
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value)}
          >
            <option>Approved</option>
            <option>Draft</option>
            <option>Review</option>
          </select>
        </label>

        <label className="field">
          Document visibility
          <select
            value={form.visibility}
            onChange={(e) => update("visibility", e.target.value)}
          >
            <option>Public</option>
            <option>Restricted</option>
          </select>
        </label>
      </div>

      {/* Error Message */}
      {error && <div className="alert error">{error}</div>}

      {/* Upload Progress */}
      {progress && <div className="alert success">{progress}</div>}

      {/* Form Footer */}
      <div className="form-footer">
        <span className="muted tiny">
          Only approved documents are used for standard Q&A.
        </span>

        <button className="button primary" disabled={loading}>
          {loading ? "Processing..." : "Upload & Index document"}
        </button>
      </div>
    </form>
  );
}
