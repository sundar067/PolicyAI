const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat" },
  messageId: { type: mongoose.Schema.Types.ObjectId },
  rating: { type: String, enum: ["Helpful", "Not helpful"], required: true },
  comment: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Feedback", feedbackSchema);
