const express = require("express");
const cors = require("cors");

const routes = require("./routes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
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
