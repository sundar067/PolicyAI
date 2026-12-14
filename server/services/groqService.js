const Groq = require("groq-sdk");

let client;

function getClient() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing in server/.env");
  }

  if (!client) {
    client = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  return client;
}

// Default system prompt for Policy Q&A
const DEFAULT_SYSTEM_PROMPT = `
You are PolicyAI, an evidence-first enterprise policy assistant.

Follow these rules strictly:

1. Answer questions only using the policy information
   provided in the user's prompt.

2. Never invent policy rules, dates, amounts,
   clauses, approvals, or citations.

3. If the provided evidence does not contain the answer,
   clearly state that insufficient supporting evidence
   is available.

4. If documents contain conflicting information,
   mention the conflict instead of guessing.

5. Prefer approved and current policy information
   when the prompt provides version details.

6. Keep answers clear, professional and concise.

7. Preserve exact amounts, dates and conditions
   mentioned in the source documents.

8. Do not present assumptions as facts.

Evidence is more important than generating an answer.
`.trim();

async function generateAnswer(
  prompt,
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  options = {},
) {
  try {
    // Validate prompt
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      throw new Error("Prompt cannot be empty.");
    }

    const groq = getClient();

    const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

    const maxTokens = options.maxTokens || 1800;

    // Groq API request
    const completion = await groq.chat.completions.create({
      model,

      temperature: 0.1,

      max_tokens: maxTokens,

      messages: [
        {
          role: "system",
          content: systemPrompt || DEFAULT_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const answer = completion.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      throw new Error("Groq returned an empty response.");
    }

    return answer;
  } catch (error) {
    console.error("Groq API Error:", {
      message: error.message,
      status: error.status,
      code: error.code,
    });

    throw new Error(`Groq API failed: ${error.message}`);
  }
}

module.exports = {
  generateAnswer,
};
