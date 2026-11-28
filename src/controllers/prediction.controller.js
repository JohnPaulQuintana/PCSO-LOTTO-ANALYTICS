const { getPredictionsByGame } = require("../services/prediction.service");

async function getPredictions(req, res, next) {
  try {
    const { game } = req.params;

    const candidateCount = Number(req.query.candidates ?? 1000);

    const resultCount = Number(req.query.limit ?? 20);

    const recentDrawCount = Number(req.query.recent ?? 20);

    // Validate candidate count.
    if (
      !Number.isInteger(candidateCount) ||
      candidateCount < 1 ||
      candidateCount > 100000
    ) {
      return res.status(400).json({
        success: false,
        message: "Candidates must be between 1 and 100000.",
      });
    }

    // Validate recommendation limit.
    if (
      !Number.isInteger(resultCount) ||
      resultCount < 1 ||
      resultCount > candidateCount
    ) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and candidate count.",
      });
    }

    // Validate recent draw count.
    if (!Number.isInteger(recentDrawCount) || recentDrawCount < 1) {
      return res.status(400).json({
        success: false,
        message: "Recent must be a positive integer.",
      });
    }

    const result = await getPredictionsByGame(game, {
      candidateCount,
      resultCount,
      recentDrawCount,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: `Lotto game '${game}' was not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPredictions,
};
