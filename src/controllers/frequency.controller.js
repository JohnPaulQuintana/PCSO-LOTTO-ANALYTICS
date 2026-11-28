const { getFrequencyByGame } = require("../services/frequency.service");

async function getFrequencyController(req, res, next) {
  try {
    const { game } = req.params;

    const result = await getFrequencyByGame(game);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: `Game '${game}' was not found.`,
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
  getFrequencyController,
};
