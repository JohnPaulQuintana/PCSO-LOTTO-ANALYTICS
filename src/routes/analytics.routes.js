const express = require("express");

const {
  getFrequencyController,
} = require("../controllers/frequency.controller");

const {
  getDistributionController,
} = require("../controllers/distribution.controller");

const {
  getPatternAnalysisController,
} = require("../controllers/pattern.controller");

const {
  analyzeCombinationController,
} = require("../controllers/analytics.controller");

const router = express.Router();

// GET /api/v1/analytics/frequency/:game
router.get("/frequency/:game", getFrequencyController);

// GET /api/v1/analytics/distribution/:game
router.get("/distribution/:game", getDistributionController);

// GET /api/v1/analytics/patterns/:game
router.get("/patterns/:game", getPatternAnalysisController);

// POST /api/v1/analytics/analyze/:game
router.post("/analyze/:game", analyzeCombinationController);

module.exports = router;
