
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");

const accessMiddleware = require("./middleware/accessMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "https://policyai-web-client-2026.vercel.app",
  "http://localhost:5173",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (health checks, etc.)
    if (!origin) {
      return callback(null, true);
    }

    // Allow the main production URL and this project's Vercel preview URLs
    const isVercelPreview =
      /^https:\/\/policyai-web-client-2026-[a-z0-9-]+-sundar067s-projects\.vercel\.app$/.test(
        origin
      );

    if (allowedOrigins.includes(origin) || isVercelPreview) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS: " + origin));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Access-Role"],
  credentials: true,
};

app.use(cors(corsOptions));

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
  })
);

app.use("/api", accessMiddleware);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "PolicyAI API is running",
  });
});

// API routes
app.use("/api/documents", require("./routes/documentRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/compare", require("./routes/comparisonRoutes"));
app.use("/api/evaluation", require("./routes/evaluationRoutes"));

app.get(
  "/api/audit",
  require("./controllers/evaluationController").audit
);

// Error handling
app.use(errorMiddleware);

module.exports = app;
