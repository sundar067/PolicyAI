const Document = require("../models/Document");
const { generateAnswer } = require("./groqService");

function getDocumentText(document) {
  return String(document.extractedText || "").trim();
}

async function compareDocuments(idA, idB, role) {
  const [a, b] = await Promise.all([
    Document.findById(idA),
    Document.findById(idB),
  ]);

  // Check documents
  if (!a || !b) {
    throw new Error("Both documents must exist.");
  }

  // Access control
  if (
    role !== "admin" &&
    (a.visibility === "Restricted" || b.visibility === "Restricted")
  ) {
    const error = new Error(
      "You do not have permission to compare these documents.",
    );
    error.status = 403;
    throw error;
  }

  // IMPORTANT: Your schema uses "status", not "approvalStatus"
  const statusA = String(a.status || "")
    .trim()
    .toLowerCase();
  const statusB = String(b.status || "")
    .trim()
    .toLowerCase();

  if (statusA !== "approved" || statusB !== "approved") {
    throw new Error(
      `Only approved documents can be compared. Document A: ${a.status}, Document B: ${b.status}`,
    );
  }

  // Extract text
  const textA = getDocumentText(a);
  const textB = getDocumentText(b);

  console.log("COMPARISON DEBUG:", {
    documentA: a.title,
    versionA: a.version,
    statusA: a.status,
    textALength: textA.length,

    documentB: b.title,
    versionB: b.version,
    statusB: b.status,
    textBLength: textB.length,
  });

  if (!textA || !textB) {
    throw new Error(
      "Extracted text is missing. Please re-upload and index the documents.",
    );
  }

  // Send document content to Groq
  const MAX_CHARS = 20000;

  const contentA = textA.slice(0, MAX_CHARS);
  const contentB = textB.slice(0, MAX_CHARS);

  const systemPrompt = `
You are PolicyAI, an expert policy document comparison assistant.

Your task is to compare two supplied policy documents.

STRICT RULES:

1. Compare actual clauses, rules, amounts, dates,
   deadlines and approval requirements.

2. Identify all clearly supported changes.

3. Never invent policy information.

4. Do not report unchanged rules as changed.

5. If a clause is present in only one document,
   say it was not found in the other supplied text.
   Do not automatically claim formal deletion.

6. Mention page numbers only if explicitly available
   in the supplied source text.

7. Distinguish wording changes from actual policy changes.

8. Use clear professional language.

9. Do not give legal advice.

10. Do not return a generic insufficient-evidence response
    when the supplied documents contain comparable information.
`;

  const prompt = `
# POLICY DOCUMENT COMPARISON

Compare these two policy versions.

## DOCUMENT A
Title: ${a.title}
Version: ${a.version}
Effective Date: ${
    a.effectiveDate
      ? new Date(a.effectiveDate).toLocaleDateString("en-IN")
      : "Not specified"
  }

--- DOCUMENT A TEXT START ---
${contentA}
--- DOCUMENT A TEXT END ---


## DOCUMENT B
Title: ${b.title}
Version: ${b.version}
Effective Date: ${
    b.effectiveDate
      ? new Date(b.effectiveDate).toLocaleDateString("en-IN")
      : "Not specified"
  }

--- DOCUMENT B TEXT START ---
${contentB}
--- DOCUMENT B TEXT END ---


# REQUIRED REPORT

## 1. Executive Summary
Summarize the major policy changes.

## 2. Changed Rules
Create a table:

| Policy Area | Version A | Version B | Change |

## 3. Added or Removed Clauses
Mention clauses found in only one supplied document.
Do not assume formal deletion.

## 4. Unchanged Rules
List important rules that remain unchanged.

## 5. Practical Impact
Explain the supported practical implications.

## 6. Evidence
For each important change, provide:
- Document title
- Version
- Section or page, if available
- Supporting source excerpt

Do not invent citations or page numbers.
`;

  // Generate comparison report
  const summary = await generateAnswer(prompt, systemPrompt, {
    maxTokens: 3000,
  });

  if (!summary || summary.trim().length < 30) {
    throw new Error("AI failed to generate a valid comparison report.");
  }

  return {
    documentA: {
      id: a._id,
      title: a.title,
      version: a.version,
      status: a.status,
    },

    documentB: {
      id: b._id,
      title: b.title,
      version: b.version,
      status: b.status,
    },

    summary,
    status: "Complete",
  };
}

module.exports = { compareDocuments };
