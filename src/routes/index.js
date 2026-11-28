
const express = require("express");

const gamesRoutes = require("./games.routes");
const resultsRoutes = require("./results.routes");
const analyticsRoutes = require("./analytics.routes");
const predictionRoutes = require("./prediction.routes");

const router = express.Router();

router.use("/games", gamesRoutes);
router.use("/results", resultsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/predictions", predictionRoutes);

module.exports = router;
