import { useEffect, useState } from "react";
import {
  FileText,
  Database,
  MessageSquare,
  AlertTriangle,
  UploadCloud,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../services/api";
import DocumentCard from "../components/DocumentCard";

const HERO_IMAGE =
  "https://images.openai.com/static-rsc-4/RmzdwNfIWBAbGHhNPIeWk6cVnOkgmNsTXHHQ80jEyMQmRy-84QT11Kp2rJV944CzC-5NWu1aCOKifMZxBAT32gFKqrVUKydVWJUrAaeStbvSmTNw-0H2X_cF8l25AgFDf_14fDIoM1cg-9ZoZA8ibxxVu6Cec798OrTc1sR0oVwZLx7IRHlM9f_1nvnXTLWH?purpose=fullsize";

export default function Dashboard() {
  const [docs, setDocs] = useState([]);
  const [audit, setAudit] = useState([]);

  useEffect(() => {
    api
      .get("/documents")
      .then((r) => setDocs(r.data.documents || []))
      .catch(() => {});

    api
      .get("/audit")
      .then((r) => setAudit(r.data.logs || []))
      .catch(() => {});
  }, []);

  const stats = [
    ["Total documents", docs.length, FileText, "Uploaded policy files"],
    [
      "Indexed documents",
      docs.filter((d) => d.chunkCount > 0).length,
      Database,
      "Ready for semantic search",
    ],
    [
      "Questions asked",
      audit.filter((a) => a.action === "QUESTION_ANSWERED").length,
      MessageSquare,
      "Recorded interactions",
    ],
    [
      "Needs review",
      docs.filter((d) => d.status !== "Approved").length,
      AlertTriangle,
      "Draft or review status",
    ],
  ];

  return (
    <div className="page">
      {/* HERO SECTION */}
      <section className="dashboard-hero dashboard-hero-redesign">
        {/* LEFT CONTENT */}
        <div className="hero-content">
          <div className="eyebrow">OVERVIEW</div>

          <h1>
            Good morning, Welcome to{" "}
            <span className="text-blue-700">PolicyAI.</span>
          </h1>

          <p>Your policy knowledge workspace, grounded in trusted documents.</p>

          <Link to="/upload" className="button primary hero-upload-redesign">
            <UploadCloud size={17} />
            Upload document
          </Link>
        </div>

        {/* RIGHT IMAGE */}
        <div className="hero-visual">
          <img
            src={HERO_IMAGE}
            alt="Professionals working together with digital documents and information"
            loading="eager"
          />
        </div>
      </section>

      {/* STATISTICS */}
      <div className="stats-grid">
        {stats.map(([label, value, Icon, sub]) => (
          <div className="stat-card panel" key={label}>
            <div className="stat-top">
              <span>{label}</span>

              <div className="stat-icon">
                <Icon size={21} />
              </div>
            </div>

            <strong>{value}</strong>
            <small>{sub}</small>
          </div>
        ))}
      </div>

      {/* MAIN DASHBOARD */}
      <div className="dashboard-grid">
        {/* RECENT DOCUMENTS */}
        <section className="panel section-panel">
          <div className="section-heading">
            <div>
              <h3>Recent documents</h3>
              <p>Your latest uploaded policies</p>
            </div>

            <Link to="/documents" className="link-button">
              View all <ArrowUpRight size={15} />
            </Link>
          </div>

          {docs.slice(0, 5).map((doc) => (
            <DocumentCard key={doc._id} doc={doc} />
          ))}

          {!docs.length && (
            <div className="empty-state">
              <div className="empty-illustration">
                <FileText size={52} strokeWidth={1.5} />

                <span>
                  <UploadCloud size={22} />
                </span>
              </div>

              <b>No documents yet</b>

              <p>Upload your first policy to get started.</p>

              <Link to="/upload" className="button primary">
                <UploadCloud size={16} />
                Upload a document
              </Link>
            </div>
          )}
        </section>

        {/* RIGHT SIDE */}
        <div className="side-stack">
          {/* AI ASSISTANT */}
          <section className="panel quick-panel">
            <div className="quick-icon">
              <Sparkles size={25} />
            </div>

            <h3>Ask your policy assistant</h3>

            <p>
              Find precise answers across your uploaded policies with source
              citations.
            </p>

            <Link to="/chat" className="button primary full-width">
              <MessageSquare size={16} />
              Start a conversation
            </Link>
          </section>

          {/* RECENT ACTIVITY */}
          <section className="panel section-panel">
            <div className="section-heading">
              <div>
                <h3>Recent activity</h3>
                <p>Latest workspace events</p>
              </div>
            </div>

            {audit.slice(0, 5).map((log) => (
              <div className="activity-row" key={log._id}>
                <span className="activity-dot" />

                <div>
                  <b>{log.action.replaceAll("_", " ").toLowerCase()}</b>

                  <small>{new Date(log.createdAt).toLocaleString()}</small>
                </div>
              </div>
            ))}

            {!audit.length && (
              <p className="muted tiny">Activity will appear here.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
