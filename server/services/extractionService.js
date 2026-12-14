const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");

async function extractDocument(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();

  if (ext === ".txt") {
    const text = fs.readFileSync(filePath, "utf8");
    return { text, pages: [{ page: null, text }] };
  }

  if (ext === ".docx") {
    const result = await mammoth.extractRawText({ path: filePath });
    const text = result.value || "";
    return { text, pages: [{ page: null, text }] };
  }

  if (ext === ".pdf") {
    const pageTexts = [];
    const options = {
      pagerender: async (pageData) => {
        const content = await pageData.getTextContent();
        const pageText = content.items.map(item => item.str).join(" ");
        pageTexts.push({ page: pageTexts.length + 1, text: pageText });
        return pageText;
      }
    };
    const result = await pdf(fs.readFileSync(filePath), options);
    const pages = pageTexts.length ? pageTexts : [{ page: null, text: result.text || "" }];
    return { text: pages.map(p => p.text).join("\n"), pages };
  }

  throw new Error("Unsupported document format");
}

module.exports = { extractDocument };
