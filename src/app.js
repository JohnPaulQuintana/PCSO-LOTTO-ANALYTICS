
const express = require("express");
const cors = require("cors");

const routes = require("./routes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://lottoscoped.netlify.app",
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

app.use(express.json());

app.get("/api/v1/health", (req, res) => {
  res.json({
    success: true,
    message: "PCSO Lotto Analytics API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1", routes);

app.use((err, req, res, next) => {
  console.error(err);

  res.status(502).json({
    success: false,
    message: "Unable to process request",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

module.exports = app;
