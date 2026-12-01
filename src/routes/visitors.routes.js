const express = require("express");
const { validate: isUUID } = require("uuid");

const {
  trackVisitor,
  getVisitorStats,
} = require("../services/visitor.service");

const router = express.Router();

// POST /api/v1/visitors/track
router.post("/track", async (req, res, next) => {
  try {
    const { visitorId } = req.body;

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
