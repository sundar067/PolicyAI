import { FileText, ExternalLink } from "lucide-react";

export default function CitationCard({ citation }) {
  return (
    <div className="citation-card">
      <div className="citation-icon">
        <FileText size={16} />
      </div>

      <div className="citation-content">
        <b>
          {citation.document}
          <span className="version-tag">{citation.version}</span>
        </b>

        <small>
          {citation.page ? `Page ${citation.page}` : "Passage reference"}

          {citation.section ? ` · ${citation.section}` : ""}
        </small>

        <p>“{citation.excerpt}”</p>
      </div>

      <span className="citation-score">
        {Math.round((citation.score || 0) * 100)}% match
      </span>
    </div>
  );
}
