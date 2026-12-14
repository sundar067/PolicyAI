const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
  action: { type: String, required: true },
  question: { type: String, default: "" },
  answer: { type: String, default: "" },
  documentIds: { type: [String], default: [] },
  citations: { type: [mongoose.Schema.Types.Mixed], default: [] },
  role: { type: String, default: "employee" },
  details: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

module.exports = mongoose.model("AuditLog", auditLogSchema);
