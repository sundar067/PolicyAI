const fs = require("fs");
const Document = require("../models/Document");
const { extractDocument } = require("./extractionService");
const { splitText } = require("./chunkingService");
const { embedMany } = require("./embeddingService");

async function processUpload(file, metadata) {
  const extracted = await extractDocument(file.path, file.originalname);
  if (!extracted.text.trim()) throw new Error("No readable text found in this document.");

  const chunks = splitText(extracted.text, extracted.pages);
  if (!chunks.length) throw new Error("Document did not contain enough text to index.");

  const vectors = await embedMany(chunks.map(c => c.text));
  const storedChunks = chunks.map((chunk, i) => ({ ...chunk, embedding: vectors[i] }));

  const doc = await Document.create({
    title: metadata.title || file.originalname.replace(/\.[^.]+$/, ""),
    originalName: file.originalname,
    fileType: file.mimetype,
    filePath: file.path,
    version: metadata.version || "v1",
    effectiveDate: metadata.effectiveDate || null,
    status: metadata.status || "Approved",
    visibility: metadata.visibility || "Public",
    extractedText: extracted.text,
    chunks: storedChunks,
    chunkCount: storedChunks.length
  });
  return doc;
}

async function deleteDocument(id) {
  const doc = await Document.findByIdAndDelete(id);
  if (doc?.filePath && fs.existsSync(doc.filePath)) fs.unlinkSync(doc.filePath);
  return doc;
}

module.exports = { processUpload, deleteDocument };
