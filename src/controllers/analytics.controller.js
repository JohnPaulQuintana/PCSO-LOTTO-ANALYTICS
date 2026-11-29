const { analyzeCombinationByGame } = require("../services/prediction.service");

async function analyzeCombinationController(req, res) {
  try {
    const { game } = req.params;
    const { combination } = req.body || {};

    if (!Array.isArray(combination)) {
      return res.status(400).json({
        success: false,
        message: "Combination must be an array of six numbers.",
      });
    }

    const result = await analyzeCombinationByGame(game, combination);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Lotto game not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to analyze combination.",
    });
  }
}

module.exports = {
  analyzeCombinationController,
};
