const Chat = require("../models/Chat");
const AuditLog = require("../models/AuditLog");
const Feedback = require("../models/Feedback");
const { answerQuestion } = require("../services/ragService");

exports.askQuestion = async (req, res, next) => {
  try {
    const question = String(req.body.question || "").trim();
    if (!question) return res.status(400).json({ message: "Question is required." });

    const result = await answerQuestion(question, req.accessRole);
    let chat = req.body.chatId ? await Chat.findById(req.body.chatId) : null;
    if (!chat) chat = new Chat({ title: question.slice(0, 60) });

    chat.messages.push({ role: "user", content: question });
    chat.messages.push({
      role: "assistant",
      content: result.answer,
      citations: result.citations,
      warnings: result.warnings,
      abstained: result.abstained,
      retrievalScore: result.retrievalScore
    });
    await chat.save();

    await AuditLog.create({
      action: "QUESTION_ANSWERED",
      question,
      answer: result.answer,
      documentIds: result.citations.map(c => c.documentId),
      citations: result.citations,
      role: req.accessRole,
      details: { abstained: result.abstained, retrievalScore: result.retrievalScore }
    });

    res.json({ success: true, chatId: chat._id, message: chat.messages[chat.messages.length - 1], result });
  } catch (err) { next(err); }
};

exports.getHistory = async (_req, res, next) => {
  try {
    const chats = await Chat.find().sort({ updatedAt: -1 }).limit(30).select("title messages createdAt updatedAt");
    res.json({ success: true, chats });
  } catch (err) { next(err); }
};

exports.saveFeedback = async (req, res, next) => {
  try {
    const { chatId, messageId, rating, comment } = req.body;
    if (!["Helpful", "Not helpful"].includes(rating)) return res.status(400).json({ message: "Select valid feedback." });
    const feedback = await Feedback.create({ chatId, messageId, rating, comment: comment || "" });
    await AuditLog.create({ action: "FEEDBACK_SUBMITTED", details: { feedbackId: String(feedback._id), rating }, role: req.accessRole });
    res.status(201).json({ success: true, feedback });
  } catch (err) { next(err); }
};
