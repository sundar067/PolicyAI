
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");

const accessMiddleware = require("./middleware/accessMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://policyai-web-client-2026.vercel.app",
  process.env.CLIENT_URL
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);

// Body parsing
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Access middleware
app.use("/api", accessMiddleware);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "PolicyAI API is running"
  });
});

// API routes
app.use("/api/documents", require("./routes/documentRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/compare", require("./routes/comparisonRoutes"));
app.use("/api/evaluation", require("./routes/evaluationRoutes"));

// Audit route
app.get(
  "/api/audit",
  require("./controllers/evaluationController").audit
);

// Error handling
app.use(errorMiddleware);

module.exports = app;
