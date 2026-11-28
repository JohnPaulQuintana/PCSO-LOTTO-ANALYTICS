const express = require("express");

const { getPredictions } = require("../controllers/prediction.controller");

const router = express.Router();

// GET /api/v1/predictions/:game
// Generate and rank candidate combinations for a specific lotto game.
router.get("/:game", getPredictions);

module.exports = router;
