const express = require("express");
const cors = require("cors");

const routes = require("./routes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://lottoscoped.netlify.app",
  "https://bilanglabph.netlify.app",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (server-to-server).
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Parse JSON request bodies.
app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "PCSO Lotto Analytics API is running",
    timestamp: new Date().toISOString(),
  });
});

// API routes.
app.use("/api/v1", routes);

// Centralized error handler.
app.use((err, req, res, next) => {
  console.error(err);

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid request. Please check your submitted numbers.",
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request is too large.",
    });
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message: "Unable to process your request. Please try again.",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

module.exports = app;
