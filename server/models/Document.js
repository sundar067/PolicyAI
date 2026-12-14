const mongoose = require("mongoose");

const chunkSchema = new mongoose.Schema({
  chunkId: { type: String, required: true },
  text: { type: String, required: true },
  page: { type: Number, default: null },
  section: { type: String, default: "" },
  embedding: { type: [Number], default: [] }
}, { _id: false });

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  originalName: { type: String, required: true },
  fileType: { type: String, required: true },
  filePath: { type: String, required: true },
  version: { type: String, default: "v1" },
  effectiveDate: { type: Date, default: null },
  status: { type: String, enum: ["Approved", "Draft", "Review"], default: "Approved" },
  visibility: { type: String, enum: ["Public", "Restricted"], default: "Public" },
  owner: { type: String, default: "demo-workspace" },
  extractedText: { type: String, default: "" },
  chunkCount: { type: Number, default: 0 },
  chunks: { type: [chunkSchema], default: [] }
}, { timestamps: true });

documentSchema.index({ title: 1, version: 1 });
module.exports = mongoose.model("Document", documentSchema);
