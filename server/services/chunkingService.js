function splitText(text, pages = [], chunkSize = 900, overlap = 140) {
  const chunks = [];
  let index = 0;

  const sourcePages = pages.length ? pages : [{ page: null, text }];
  for (const source of sourcePages) {
    const clean = String(source.text || "").replace(/\s+/g, " ").trim();
    if (!clean) continue;

    let start = 0;
    while (start < clean.length) {
      const end = Math.min(start + chunkSize, clean.length);
      const part = clean.slice(start, end).trim();
      if (part.length > 30) {
        const sectionMatch = part.match(/(?:section|clause)\s+[\d.]+[^.:\n]*/i);
        chunks.push({
          chunkId: `chunk-${index++}`,
          text: part,
          page: source.page ?? null,
          section: sectionMatch ? sectionMatch[0] : ""
        });
      }
      if (end >= clean.length) break;
      start = Math.max(0, end - overlap);
    }
  }
  return chunks;
}

module.exports = { splitText };
