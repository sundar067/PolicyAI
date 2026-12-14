const { searchSimilar } = require("./vectorSearchService");
const { answerQuestion } = require("./ragService");

const cases = [
  {
    name: "Answerable question",
    question: "When must travel expense claims be submitted?",
    expectedKeywords: ["15 days", "trip completion"],
    shouldAbstain: false
  },
  {
    name: "Cross-document topic",
    question: "What is the deadline for travel expense claims?",
    expectedKeywords: ["15 days"],
    shouldAbstain: false
  },
  {
    name: "Unanswerable question",
    question: "Are travel expense exceptions automatically approved?",
    expectedKeywords: [],
    shouldAbstain: true
  }
];

async function runEvaluation(role = "admin") {
  const rows = [];
  let retrievedRelevant = 0;
  let retrievedTotal = 0;
  let citationCorrect = 0;
  let citationTotal = 0;
  let grounded = 0;
  let abstainCorrect = 0;

  for (const test of cases) {
    const retrieved = await searchSimilar(test.question, role, 5);
    const top = retrieved.filter(x => x.score >= (Number(process.env.MIN_RETRIEVAL_SCORE) || 0.28));
    const expectedFound = test.expectedKeywords.length
      ? top.some(p => test.expectedKeywords.some(k => p.text.toLowerCase().includes(k)))
      : top.length === 0;

    retrievedTotal += Math.max(1, top.length);
    if (expectedFound) retrievedRelevant++;

    const result = await answerQuestion(test.question, role);
    citationTotal += result.citations.length;
    citationCorrect += result.citations.filter(c => top.some(p => p.chunkId === c.chunkId && p.documentId === c.documentId)).length;
    const evidenceText = top.map(p => p.text.toLowerCase()).join(" ");
    const answerTokens = result.answer.toLowerCase().split(/\W+/).filter(t => t.length > 4);
    const overlap = answerTokens.filter(t => evidenceText.includes(t)).length;
    if (result.abstained || overlap / Math.max(1, answerTokens.length) >= 0.15) grounded++;
    if (result.abstained === test.shouldAbstain) abstainCorrect++;

    rows.push({
      name: test.name,
      question: test.question,
      retrievedChunks: top.length,
      expectedEvidenceFound: expectedFound,
      abstained: result.abstained,
      citations: result.citations.length
    });
  }

  return {
    summary: {
      testCases: cases.length,
      retrievalHitRate: Number((retrievedRelevant / cases.length).toFixed(3)),
      citationTraceability: citationTotal ? Number((citationCorrect / citationTotal).toFixed(3)) : 1,
      groundedAnswerProxy: Number((grounded / cases.length).toFixed(3)),
      abstentionDecisionAccuracy: Number((abstainCorrect / cases.length).toFixed(3))
    },
    note: "Small synthetic demo evaluation. Inspect each test result; these are not production benchmark scores.",
    results: rows
  };
}

module.exports = { runEvaluation };
