const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
  citations: { type: [mongoose.Schema.Types.Mixed], default: [] },
  warnings: { type: [String], default: [] },
  abstained: { type: Boolean, default: false },
  retrievalScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const chatSchema = new mongoose.Schema({
  title: { type: String, default: "New conversation" },
  messages: { type: [messageSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model("Chat", chatSchema);
