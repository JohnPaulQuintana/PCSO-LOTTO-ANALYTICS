const express = require("express");

const gamesRoutes = require("./games.routes");
const resultsRoutes = require("./results.routes");
const analyticsRoutes = require("./analytics.routes");
const predictionRoutes = require("./prediction.routes");
const visitorsRoutes = require("./visitors.routes");

const { db } = require("../config/firebase");

const router = express.Router();

router.use("/games", gamesRoutes);
router.use("/results", resultsRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/predictions", predictionRoutes);
router.use("/visitors", visitorsRoutes);

// Firebase connection test.
router.get("/firebase-health", async (req, res, next) => {
  try {
    await db.collection("_system").doc("connection-test").get();

    res.json({
      success: true,
      message: "Firebase Firestore connection is working.",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
