function buildCitations(passages = []) {
  return passages.map(p => ({
    documentId: p.documentId,
    document: p.title,
    version: p.version,
    page: p.page ?? null,
    section: p.section || "",
    chunkId: p.chunkId,
    excerpt: p.text.slice(0, 360),
    score: Number(p.score?.toFixed?.(4) || 0)
  }));
}

module.exports = { buildCitations };
