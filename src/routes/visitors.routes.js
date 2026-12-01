const express = require("express");
const { randomUUID } = require("crypto");

const {
  trackVisitor,
  getVisitorStats,
} = require("../services/visitor.service");

const router = express.Router();

// Validate UUID format
const isUUID = (value) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

// POST /api/v1/visitors/track
router.post("/track", async (req, res, next) => {
  try {
    const { visitorId } = req.body || {};

    if (!visitorId || !isUUID(visitorId)) {
      return res.status(400).json({
        success: false,
        message: "A valid visitor ID is required.",
      });
    }

    const result = await trackVisitor({
      visitorId,
      ip: req.ip,
      userAgent: req.get("user-agent") || "",
    });

    return res.status(200).json({
      success: true,
      message: result.isNewVisitor
        ? "Visitor registered successfully."
        : "Returning visitor recorded.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/visitors/stats
router.get("/stats", async (req, res, next) => {
  try {
    const stats = await getVisitorStats();

    return res.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
