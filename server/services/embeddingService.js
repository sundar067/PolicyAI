let extractorPromise;

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      const { pipeline, env } = await import("@xenova/transformers");
      env.allowLocalModels = true;
      return pipeline("feature-extraction", process.env.EMBEDDING_MODEL || "Xenova/all-MiniLM-L6-v2");
    })();
  }
  return extractorPromise;
}

function normalize(vector) {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map(value => value / norm);
}

async function embedText(text) {
  const extractor = await getExtractor();
  const output = await extractor(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}

async function embedMany(texts) {
  const result = [];
  for (const text of texts) result.push(await embedText(text));
  return result;
}

module.exports = { embedText, embedMany, normalize };
