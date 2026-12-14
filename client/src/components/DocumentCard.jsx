import { FileText, MoreHorizontal, CalendarDays, Layers3 } from "lucide-react";

export default function DocumentCard({ doc, onDelete }) {
  return (
    <div className="document-row">
      <div className="file-type">
        <FileText size={20} />
      </div>

      <div className="doc-main">
        <b>{doc.title}</b>
        <small>{doc.originalName}</small>
      </div>

      <div className="doc-meta">
        <span>
          <Layers3 size={13} />
          {doc.version}
        </span>

        <span>
          <CalendarDays size={13} />
          {doc.effectiveDate
            ? new Date(doc.effectiveDate).toLocaleDateString()
            : "Date unknown"}
        </span>
      </div>

      <span className={`status ${String(doc.status).toLowerCase()}`}>
        {doc.status}
      </span>

      <span className={`visibility ${String(doc.visibility).toLowerCase()}`}>
        {doc.visibility}
      </span>

      {onDelete && (
        <button
          className="icon-button danger-icon"
          title="Delete document"
          onClick={() => onDelete(doc._id)}
        >
          <MoreHorizontal size={18} />
        </button>
      )}
    </div>
  );
}
