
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

const normalize = (value = "") =>
  String(value).toLowerCase().replace(/\s+/g, " ").trim();

function hasExpectedEvidence(text, keywords) {
  if (!keywords || keywords.length === 0) return false;

  const normalizedText = normalize(text);

  return keywords.some(keyword =>
    normalizedText.includes(normalize(keyword))
  );
}

function calculateOverlap(answer, evidence) {
  const answerTokens = normalize(answer)
    .split(/\W+/)
    .filter(token => token.length > 4);

  if (!answerTokens.length || !evidence) return 0;

  const uniqueTokens = [...new Set(answerTokens)];

  const matched = uniqueTokens.filter(token =>
    evidence.includes(token)
  );

  return matched.length / uniqueTokens.length;
}

function citationMatchesRetrieved(citation, retrieved) {
  return retrieved.some(chunk =>
    chunk.chunkId === citation.chunkId &&
    String(chunk.documentId) === String(citation.documentId)
  );
}

async function runEvaluation(role = "admin") {
  const rows = [];

  let answerableCases = 0;
  let retrievalHits = 0;

  let relevantChunks = 0;
  let retrievedChunksTotal = 0;

  let reciprocalRankTotal = 0;

  let citationCorrect = 0;
  let citationTotal = 0;

  let groundedAnswers = 0;
  let evaluatedAnswers = 0;

  let abstentionCorrect = 0;

  const configuredThreshold = Number(
    process.env.MIN_RETRIEVAL_SCORE
  );

  const threshold = Number.isFinite(configuredThreshold)
    ? configuredThreshold
    : 0.28;

  const topK = 5;

  for (const test of cases) {
    // 1. Retrieve relevant chunks
    const retrieved = await searchSimilar(
      test.question,
      role,
      topK
    );

    const top = (Array.isArray(retrieved) ? retrieved : [])
      .filter(chunk =>
        Number(chunk.score) >= threshold
      );

    const relevant = top.map(chunk =>
      hasExpectedEvidence(chunk.text, test.expectedKeywords)
    );

    const relevantCount = relevant.filter(Boolean).length;

    retrievedChunksTotal += top.length;
    relevantChunks += relevantCount;

    // 2. Calculate retrieval metrics for answerable questions
    let expectedEvidenceFound = false;
    let reciprocalRank = 0;

    if (!test.shouldAbstain) {
      answerableCases++;

      expectedEvidenceFound = relevantCount > 0;

      if (expectedEvidenceFound) {
        retrievalHits++;

        const firstRelevantIndex = relevant.findIndex(Boolean);

        reciprocalRank = 1 / (firstRelevantIndex + 1);
      }

      reciprocalRankTotal += reciprocalRank;
    }

    // 3. Generate answer
    const result = await answerQuestion(test.question, role);

    const answer = result?.answer || "";
    const citations = Array.isArray(result?.citations)
      ? result.citations
      : [];

    const abstained = Boolean(result?.abstained);

    // 4. Citation traceability
    const validCitations = citations.filter(citation =>
      citationMatchesRetrieved(citation, top)
    ).length;

    citationTotal += citations.length;
    citationCorrect += validCitations;

    // 5. Grounding proxy
    const evidenceText = top
      .map(chunk => chunk.text || "")
      .join(" ");

    const overlap = calculateOverlap(answer, evidenceText);

    let isGrounded = false;

    if (!abstained && answer.trim()) {
      evaluatedAnswers++;

      isGrounded =
        expectedEvidenceFound &&
        overlap >= 0.30;

      if (isGrounded) groundedAnswers++;
    }

    // 6. Abstention accuracy
    const abstentionCorrectForCase =
      abstained === test.shouldAbstain;

    if (abstentionCorrectForCase) {
      abstentionCorrect++;
    }

    // 7. Test case status
    let status = "Needs review";

    if (test.shouldAbstain) {
      status = abstained
        ? "Correctly abstained"
        : "Incorrectly answered";
    } else if (!expectedEvidenceFound) {
      status = "Expected evidence not retrieved";
    } else if (abstained) {
      status = "Unnecessary abstention";
    } else if (!isGrounded) {
      status = "Grounding needs review";
    } else {
      status = "Passed";
    }

    rows.push({
      name: test.name,
      question: test.question,
      expectedAbstention: test.shouldAbstain,
      retrievedChunks: top.length,
      relevantChunks: relevantCount,
      expectedEvidenceFound,
      abstained,
      citations: citations.length,
      validCitations,
      lexicalOverlap: Number(overlap.toFixed(3)),
      groundedProxy: isGrounded,
      abstentionCorrect: abstentionCorrectForCase,
      status
    });
  }

  // 8. Final metrics
  const retrievalHitRate = answerableCases
    ? retrievalHits / answerableCases
    : 0;

  const precisionAtK = retrievedChunksTotal
    ? relevantChunks / retrievedChunksTotal
    : 0;

  const mrr = answerableCases
    ? reciprocalRankTotal / answerableCases
    : 0;

  const citationTraceability = citationTotal
    ? citationCorrect / citationTotal
    : 0;

  const groundedAnswerProxy = evaluatedAnswers
    ? groundedAnswers / evaluatedAnswers
    : 0;

  const abstentionDecisionAccuracy =
    cases.length
      ? abstentionCorrect / cases.length
      : 0;

  const percentage = value =>
    Number((value * 100).toFixed(2));

  return {
    summary: {
      testCases: cases.length,
      answerableCases,
      retrievalHitRate: percentage(retrievalHitRate),
      precisionAtK: percentage(precisionAtK),
      meanReciprocalRank: Number(mrr.toFixed(3)),
      citationTraceability: percentage(citationTraceability),
      groundedAnswerProxy: percentage(groundedAnswerProxy),
      abstentionDecisionAccuracy: percentage(
        abstentionDecisionAccuracy
      )
    },

    evaluationDetails: {
      topK,
      minimumRetrievalScore: threshold,
      citationCount: citationTotal,
      validCitationCount: citationCorrect,
      evaluatedAnswers,
      groundedAnswers,
      note: "Grounding is a lexical-overlap proxy, not a semantic faithfulness measurement."
    },

    note: "Small synthetic demo evaluation. Results are not production benchmark scores.",

    results: rows
  };
}

module.exports = { runEvaluation };
