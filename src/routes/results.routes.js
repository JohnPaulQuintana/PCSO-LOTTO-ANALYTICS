const express = require("express");

const {
  getAllResultsController,
  getResultsByGameController,
} = require("../controllers/results.controller");

const router = express.Router();

// GET /api/results
router.get("/", getAllResultsController);

// GET /api/results/:game
router.get("/:game", getResultsByGameController);

module.exports = router;
