const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const accessMiddleware = require("./middleware/accessMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(require("path").join(__dirname, "uploads")));
app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 100 }));
app.use("/api", accessMiddleware);

app.get("/api/health", (_req, res) => res.json({ success: true, message: "PolicyAI API is running" }));
app.use("/api/documents", require("./routes/documentRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/compare", require("./routes/comparisonRoutes"));
app.use("/api/evaluation", require("./routes/evaluationRoutes"));
app.get("/api/audit", require("./controllers/evaluationController").audit);

app.use(errorMiddleware);
module.exports = app;
