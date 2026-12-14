const { searchSimilar } = require("./vectorSearchService");
const { buildAnswerPrompt } = require("../utils/promptTemplates");
const { generateAnswer } = require("./groqService");
const { buildCitations } = require("./citationService");
const Document = require("../models/Document");

async function answerQuestion(question, role) {
  const passages = await searchSimilar(question, role);
  const minScore = Number(process.env.MIN_RETRIEVAL_SCORE) || 0.28;
  const relevant = passages.filter(p => p.score >= minScore);

  if (!relevant.length) {
    return {
      answer: "I cannot establish an answer from the available approved policy documents. Please check the relevant policy or contact the policy owner.",
      citations: [],
      warnings: ["Insufficient supporting evidence was retrieved."],
      abstained: true,
      retrievalScore: passages[0]?.score || 0
    };
  }

  const warnings = [];
  const grouped = {};
  relevant.forEach(p => {
    grouped[p.title] ||= [];
    grouped[p.title].push(p);
  });

  for (const [title, items] of Object.entries(grouped)) {
    const versions = [...new Set(items.map(x => x.version))];
    if (versions.length > 1) warnings.push(`${title}: multiple versions appear in retrieved evidence.`);
  }

  const docs = await Document.find({ _id: { $in: relevant.map(p => p.documentId) } }).lean();
  const sameTitle = {};
  docs.forEach(d => { sameTitle[d.title] ||= []; sameTitle[d.title].push(d); });
  for (const [title, versions] of Object.entries(sameTitle)) {
    const approved = versions.filter(d => d.status === "Approved");
    if (approved.length > 1) {
      const dates = approved.map(d => d.effectiveDate ? new Date(d.effectiveDate).getTime() : 0);
      if (new Set(dates).size > 1) warnings.push(`${title}: multiple approved versions exist; verify the effective date and policy owner.`);
    }
  }

  const answer = await generateAnswer(buildAnswerPrompt(question, relevant));
  const citations = buildCitations(relevant);
  return {
    answer,
    citations,
    warnings,
    abstained: false,
    retrievalScore: relevant[0]?.score || 0
  };
}

module.exports = { answerQuestion };
