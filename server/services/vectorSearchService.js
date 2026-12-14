const Document = require("../models/Document");
const { embedText } = require("./embeddingService");

function cosine(a, b) {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / ((Math.sqrt(na) * Math.sqrt(nb)) || 1);
}

async function searchSimilar(question, role, topK = Number(process.env.RETRIEVAL_TOP_K) || 5) {
  const filter = { status: "Approved" };
  if (role !== "admin") filter.visibility = "Public";

  const docs = await Document.find(filter).lean();
  const queryVector = await embedText(question);
  const matches = [];

  for (const doc of docs) {
    for (const chunk of doc.chunks || []) {
      if (!chunk.embedding?.length) continue;
      matches.push({
        documentId: String(doc._id),
        title: doc.title,
        originalName: doc.originalName,
        version: doc.version,
        effectiveDate: doc.effectiveDate,
        status: doc.status,
        page: chunk.page,
        section: chunk.section,
        chunkId: chunk.chunkId,
        text: chunk.text,
        score: cosine(queryVector, chunk.embedding)
      });
    }
  }

  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, topK);
}

module.exports = { searchSimilar, cosine };
