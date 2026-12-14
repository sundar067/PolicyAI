const Document = require("../models/Document");
const AuditLog = require("../models/AuditLog");
const { processUpload, deleteDocument } = require("../services/documentService");

exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Please select a file." });
    const doc = await processUpload(req.file, req.body);
    await AuditLog.create({ action: "DOCUMENT_UPLOADED", documentIds: [String(doc._id)], role: req.accessRole, details: { title: doc.title, version: doc.version } });
    res.status(201).json({ success: true, document: { ...doc.toObject(), chunks: undefined, extractedText: undefined } });
  } catch (err) { next(err); }
};

exports.listDocuments = async (req, res, next) => {
  try {
    const filter = req.accessRole === "admin" ? {} : { visibility: "Public" };
    const docs = await Document.find(filter).select("-chunks -extractedText").sort({ updatedAt: -1 });
    res.json({ success: true, documents: docs });
  } catch (err) { next(err); }
};

exports.getDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id).select("-chunks");
    if (!doc) return res.status(404).json({ message: "Document not found." });
    if (req.accessRole !== "admin" && doc.visibility === "Restricted") return res.status(403).json({ message: "Access denied." });
    res.json({ success: true, document: doc });
  } catch (err) { next(err); }
};

exports.removeDocument = async (req, res, next) => {
  try {
    if (req.accessRole !== "admin") return res.status(403).json({ message: "Only demo admin can delete documents." });
    const doc = await deleteDocument(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found." });
    await AuditLog.create({ action: "DOCUMENT_DELETED", documentIds: [String(doc._id)], role: req.accessRole, details: { title: doc.title } });
    res.json({ success: true, message: "Document deleted." });
  } catch (err) { next(err); }
};
